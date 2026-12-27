"""Dino de Tijucas: sincronismo labial a 30 fps.

python audio.py --visemas      # só curvas, usa som/voz.wav e o SRT
python audio.py --visemas --voz caminho.wav
python audio.py --mix          # recalcula também som/mix.wav a partir das três pistas

Cada linha do mapa corresponde a uma legenda. Os núcleos vocálicos manuais
são alinhados aos picos da voz. Refaça a linha se mudar o texto falado.
Ajustes de interpretação podem ser feitos em MARCAS, em segundos absolutos.
"""
from pathlib import Path
import argparse
import re
import wave
import numpy as np

ROOT = Path(__file__).resolve().parent
SOM = ROOT / "som"
FPS = 30
FRAMES = 1794
SAMPLE_RATE = 48000
HOP = 480                         # 10 ms por passo
SAMPLES = FRAMES * SAMPLE_RATE // FPS

# Última letra = vogal. m/b/p fecham os lábios, f/v aproximam os dentes,
# t/d/n/l levantam a ponta da língua. Nasais finais não fecham como /m/.
MAPA = """
o ti ju ka
tu te fo tu
nu me ra bi nhu
mi nha ka ra
ko ta ra
so u di nu
ko mu vi pa ra a ki
e miu no ve se tu zi oi te ta i sei
e sa tu a ma ru da i pe ra tri
u pre fei tu ni to
u go du
i lu i ka lu vai la ti
vi ra u di no sau ru nu ma tu
u ma e ta tua
ki ze ra u ma a ki ta be
se gu du u ni to
mu ri lu fu ta du u po ta
pa go ko u xe ki
u e ku to ka lu
mo to mi nha e tru tu ra
e me nu di
tre di a
te ve ke di se si
ki di no sau ru na ti nha
na da a ve ko ti ju ka
e doi miu i oi tu
u ri u su bi u
eu fi kei di pe
ja fui rei mo mu
bri lhei nu na tau
i a te u zei ma ka ra
na da a ve ne
e doi miu i vi te i doi
vi rei pa tri mo ni u
di ti ju ka
o lha tu a i
tu kre seu
eu ko ti nuei a ki
a go ra mi ko ta
ke ba teu e sa fo tu
""".strip().splitlines()

# Tuplas (legenda a partir de 1, sílaba a partir de 1) -> tempo do núcleo.
MARCAS = {}

# Abertura, arredondamento, extensão lateral. Abertura combina a forma
# da vogal e a dinâmica da interpretação, preservando falas baixas.
FORMAS = {
    "a": (.95, .04, .38), "e": (.66, .01, .72), "i": (.42, 0, .97),
    "o": (.75, .82, .03), "u": (.45, 1, .0),
}


def ler_wav(path):
    with wave.open(str(path), "rb") as f:
        if f.getframerate() != SAMPLE_RATE or f.getsampwidth() != 2:
            raise ValueError(f"{path}: use PCM 16 bits, 48 kHz.")
        n = f.getnchannels()
        x = np.frombuffer(f.readframes(f.getnframes()), dtype="<i2").reshape(-1, n)
    if len(x) != SAMPLES:
        raise ValueError(f"{path}: esperadas {SAMPLES} amostras por canal, recebi {len(x)}.")
    return x.astype(np.float32) / 32768.


def mixar(voz):
    som = voz + ler_wav(SOM / "trilha.wav") + ler_wav(SOM / "efeitos.wav")
    ganho = .87 / max(.87, np.abs(som).max())
    with wave.open(str(SOM / "mix.wav"), "wb") as f:
        f.setparams((2, 2, SAMPLE_RATE, 0, "NONE", "not compressed"))
        f.writeframes((som * ganho * 32767).astype("<i2").tobytes())


def ler_legendas(path):
    padrao = r"(\d\d):(\d\d):(\d\d),(\d\d\d)"
    def segundos(h, m, s, ms):
        return int(h)*3600 + int(m)*60 + int(s) + int(ms)/1000
    dados = re.findall(padrao + r"\s*-->\s*" + padrao, path.read_text(encoding="utf-8-sig"))
    if len(dados) != len(MAPA):
        raise ValueError("Cada legenda precisa de uma linha de articulações em MAPA.")
    return [(segundos(*x[:4]), segundos(*x[4:])) for x in dados]


def energia(v):
    # Espectro em janelas de 30 ms com sobreposição de 20 ms.
    x = np.pad(v, (HOP, HOP))
    janelas = np.lib.stride_tricks.sliding_window_view(x, 3*HOP)[::HOP]
    fft = np.abs(np.fft.rfft(janelas * np.hanning(3*HOP), axis=1))**2
    graves = np.sqrt(fft[:, 3:64].sum(axis=1))
    agudos = np.sqrt(fft[:, 64:231].sum(axis=1))
    return graves, agudos


def centros(silabas, curva, tempos, numero):
    """Melhor sequência de núcleos em ordem, sem juntar duas vogais no mesmo pico."""
    n = len(silabas)
    indices = np.flatnonzero(curva > .085)
    a, b = indices[0], indices[-1]
    # Consome menos tempo nas pausas internas, preservando os limites da legenda.
    ritmo = np.cumsum(np.where(curva > .09, 1., .19))
    local = (ritmo - ritmo[a]) / max(1., ritmo[b] - ritmo[a])
    peso = np.array([1.15 if len(s) > 1 else .82 for s in silabas])
    alvo = (np.cumsum(peso) - .5*peso) / peso.sum()
    custo = ((local[None, :] - alvo[:, None])*n)**2 * 1.3 - curva[None, :]*1.9
    minpasso = max(1, min(7, int((b-a+1)*.58/n)))
    for i in range(n):
        if (numero, i+1) in MARCAS:
            custo[i] = ((tempos - MARCAS[numero, i+1])/.01)**2
    trilha = []
    ids = np.arange(len(curva))
    for i in range(1, n):
        anterior = custo[i-1]
        menor = np.minimum.accumulate(anterior)
        onde = np.maximum.accumulate(np.where(anterior <= menor, ids, 0))
        custo[i, minpasso:] += menor[:-minpasso]
        custo[i, :minpasso] = np.inf
        trilha.append(onde)
    resultado = [np.argmin(custo[-1])]
    for onde in trilha[::-1]:
        resultado.append(onde[resultado[-1]-minpasso])
    return resultado[::-1]


def curvas(v, legendas):
    grave, agudo = energia(v)
    tempos = (np.arange(len(grave))+.5)/100
    boca = np.zeros((len(grave), 6))
    # A articulação visual precede o som em cerca de meio quadro.
    for num, ((inicio, fim), texto) in enumerate(zip(legendas, MAPA), 1):
        janela = (tempos >= inicio) & (tempos < fim)
        t = tempos[janela]
        vol = grave[janela]
        nivel = max(.15, np.percentile(vol, 93))
        env = np.minimum(1., (vol/nivel)**.70)
        if env.max() < .085:
            continue
        silabas = texto.split()
        pos = centros(silabas, env, t, num)
        vozes = np.array([FORMAS[next(c for c in s if c in FORMAS)] for s in silabas])
        # Mantém a forma de cada vogal; a interpolação cria coarticulação.
        formas = np.array([np.interp(t, t[pos], col) for col in vozes.T])
        fecha = np.zeros_like(t)
        labial = np.zeros_like(t)
        lingua = np.zeros_like(t)
        for j, (s, k) in enumerate(zip(silabas, pos)):
            if s[0] not in "mpbfvdtln":
                continue
            inicio_busca = max(0, k-11, pos[j-1]+2 if j else 0)
            fim_busca = max(inicio_busca+1, k-2)
            trecho = np.arange(inicio_busca, fim_busca)
            trecho = trecho[trecho < len(t)]
            if not len(trecho):
                continue
            centro = trecho[np.argmin(env[trecho] + .026*np.abs(k-7-trecho))]
            dist = np.abs(t - t[centro])
            if s[0] in "mpb":
                fecha = np.maximum(fecha, np.clip((.064-dist)/.037, 0, 1))
            elif s[0] in "fv":
                labial = np.maximum(labial, np.exp(-(dist/.049)**2))
            else:
                lingua = np.maximum(lingua, np.exp(-(dist/.045)**2))
        presenca = np.clip((env-.045)/.21, 0, 1)
        # Fricativas podem ter pouca energia grave. Evita travar a mandíbula.
        ar = np.clip((agudo[janela]/nivel-.035)*5, 0, 1)
        abertura = formas[0]*(.31*presenca+.69*env)*(1-.58*labial)
        abertura = np.maximum(abertura, .145*ar)
        boca[janela] = np.column_stack((abertura, formas[1]*presenca,
                      formas[2]*presenca, fecha, lingua*presenca, env))
    quadro = np.arange(FRAMES)/FPS + .018
    saida = np.zeros((FRAMES, 6))
    for i, sigma in enumerate([.018, .027, .027, .009, .019, .11]):
        x = np.arange(-round(sigma*300), round(sigma*300)+1)/100
        kernel = np.exp(-.5*(x/sigma)**2)
        curva = np.convolve(boca[:, i], kernel/kernel.sum(), "same")
        saida[:, i] = np.interp(quadro, tempos, curva)
    saida[:, 3] = np.minimum(1., saida[:, 3]*1.1)
    saida[:, :3] *= 1.-saida[:, 3:4]
    saida[saida < .007] = 0
    return np.clip(saida, 0, 1)


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    g = ap.add_mutually_exclusive_group()
    g.add_argument("--visemas", action="store_true", help="Somente curvas, modo padrão.")
    g.add_argument("--mix", action="store_true", help="Curvas e atualização de som/mix.wav.")
    ap.add_argument("--voz", type=Path, default=SOM / "voz.wav")
    args = ap.parse_args()
    voz = ler_wav(args.voz)
    legendas = ler_legendas(ROOT / "Dino_de_Tijucas.srt")
    dados = curvas(voz.mean(axis=1), legendas)
    np.savetxt(SOM / "boca.txt", dados[:, 0], fmt="%.4f")
    np.savetxt(SOM / "visemas.txt", dados[:, 1:], fmt="%.4f")
    print(f"{len(dados)} quadros, {len(legendas)} legendas, {sum(len(s.split()) for s in MAPA)} núcleos.")
    if args.mix:
        mixar(voz)


if __name__ == "__main__":
    main()
