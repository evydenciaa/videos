"""Mixagem privada da edição cinematográfica, com Python 3, NumPy e SciPy.

python -B mixagem.py [pasta_com_os_tres_wavs]
As gravações originais permanecem fora do repositório. O SRT editado é a
fonte dos tempos para os visemas e para os textos em montar.cjs.
"""
import argparse
import sys
import wave
from pathlib import Path

RAIZ = Path(__file__).resolve().parent
LOCAL = RAIZ.parents[3]
if (LOCAL / "local-tools").is_dir():
    sys.path.insert(0, str(LOCAL / "local-tools"))

import numpy as np
from scipy import signal, ndimage
from audio import SOM, SAMPLES, SAMPLE_RATE as SR, ler_wav, ler_legendas, curvas

# (origem em s, fim em s, início de destino em s, velocidade, ganho expressivo em dB)
# São cortes em pausas. A pequena desaceleração das falas mais agudas
# da abertura aproxima o timbre das falas narrativas, sem cortar sílabas.
TOMADAS = [
    ('21.6', [
        (.065, 2.260, .002, .955, .45),
        (2.395, 4.064, 2.220, .950, .40),
        (4.145, 5.073, 4.110, .942, .40),
        (5.170, 6.300, 5.130, .938, 1.25),
        (6.450, 7.625, 6.285, .945, .40),
        (7.640, 9.125, 7.590, .952, .20),
        (9.125, 11.535, 9.117, 1, -.15),
        (11.535, 13.615, 11.540, 1, .05),
        (13.615, 14.955, 13.645, 1, .15),
        (14.975, 15.800, 14.850, 1, .80),
        (15.830, 17.403, 15.810, 1, .15),
        (17.403, 19.085, 17.380, 1, -.25),
        (19.085, 20.128, 19.070, 1, .60),
        (20.128, 21.600, 20.095, 1, .15),
    ]),
    ('19.6', [
        (.024, 1.348, 21.604, 1, 0),
        (1.348, 3.021, 23.006, 1, .10),
        # Corte no silêncio a 3,84 s, após a palavra extra e antes do /p/ a 3,87 s.
        (3.840, 5.065, 24.980, .988, .65),
        (5.065, 6.666, 26.535, 1, .05),
        (6.666, 8.302, 28.300, 1, 0),
        (8.302, 10.378, 29.887, 1, .70),
        (10.378, 11.793, 31.968, 1, -.10),
        (11.793, 15.177, 33.355, 1, .05),
        (15.177, 16.900, 36.745, 1, -.90),
        (16.900, 18.280, 38.560, 1, -.45),
        (18.280, 19.600, 39.818, 1, .65),
    ]),
    ('18.6', [
        (.000, 1.423, 41.180, 1, .70),
        (1.423, 2.834, 42.572, 1, .50),
        (2.834, 4.502, 43.989, 1, .35),
        (4.502, 6.135, 45.555, 1, .15),
        (6.135, 8.147, 47.298, 1, -.30),
        (8.147, 10.490, 49.335, 1, .25),
        (10.490, 11.940, 51.605, 1, -.90),
        (11.940, 13.221, 53.008, 1, -.65),
        (13.221, 14.813, 54.358, 1, -.40),
        (14.813, 16.417, 55.980, 1, .25),
        (16.417, 18.600, 57.588, 1, .50),
    ])
]


def ganho(db):
    return 10**(db/20)


def eq(x, hz, db, q=.75):
    a = np.sqrt(ganho(db))
    w = 2*np.pi*hz/SR
    alpha = np.sin(w)/(2*q)
    k = -2*np.cos(w)
    return signal.lfilter([1+alpha*a, k, 1-alpha*a], [1+alpha/a, k, 1-alpha/a], x)


def timbre(x, tomada):
    x = signal.sosfilt(signal.butter(2, 75, btype="highpass", fs=SR, output="sos"), x)
    # Ajustes largos e discretos de corpo, nasalidade e presença.
    if tomada == "21.6":
        x = eq(eq(x, 300, 1.4), 1370, -1.5, .94)
    elif tomada == "19.6":
        x = eq(eq(x, 355, -1.5), 1220, 1.6)
    else:
        x = eq(x, 450, -.8)
    return eq(eq(x, 2850, 1.35), 5600, 1.1)


def nivel(x):
    # Ganho da fala ativa, sem subir o ruído das pausas.
    z = eq(x, 2400, 2.3)
    frames = z[:len(z)//2400*2400].reshape(-1, 2400)
    p = np.mean(frames**2, axis=1)
    return 10*np.log10(max(1e-10, np.mean(p[p > np.max(p)*.012])))


def montar(origem):
    voz = np.zeros(SAMPLES)
    for duracao, lista in TOMADAS:
        caminhos = list(origem.glob(f"music-{duracao}s-*.wav"))
        if len(caminhos) != 1:
            raise ValueError(f"Esperado um WAV com {duracao}s em {origem}")
        with wave.open(str(caminhos[0]), "rb") as f:
            if (f.getframerate(),f.getsampwidth(),f.getnframes())!=(SR,2,round(float(duracao)*SR)):
                raise ValueError(f"Formato inesperado em {caminhos[0].name}")
            x = np.frombuffer(f.readframes(f.getnframes()), "<i2").reshape(-1,f.getnchannels()).mean(axis=1)/32768
        x = timbre(x, duracao)
        for a,b,t,vel,db in lista:
            p = x[round(a*SR):round(b*SR)].copy()
            if vel != 1:
                p = signal.resample_poly(p,1000,round(vel*1000))
            fade = np.sin(np.linspace(0,np.pi/2,round(.012*SR)))**2
            p[:len(fade)] *= fade
            p[-len(fade):] *= fade[::-1]
            p *= ganho(-18.45 + db - nivel(p))
            i = round(t*SR)
            voz[i:i+len(p)] += p
    # Controle gradual dos acentos mais fortes, com antecipação de 35 ms.
    rms = np.sqrt(np.maximum(0, ndimage.uniform_filter1d(voz**2,round(.07*SR))))
    reduzir = np.maximum(0, 20*np.log10(rms+1e-7)+15.3)*.49
    voz *= ganho(-ndimage.uniform_filter1d(reduzir,round(.079*SR)))
    return voz


def limitar(x):
    # Curva suave com margem para o aumento de 1 dB na saída AAC.
    return np.sign(x)*np.where(abs(x)<.52,abs(x),.52+.21*np.tanh((abs(x)-.52)/.21))


def escrever(nome,x):
    if x.ndim == 1:
        x = np.column_stack((x,x))
    with wave.open(str(SOM/nome), "wb") as f:
        f.setparams((2,2,SR,0,"NONE","not compressed"))
        f.writeframes(np.rint(x*32767).astype("<i2").tobytes())


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("gravacoes",type=Path,nargs="?",default=LOCAL/"producao-local"/"gravacoes")
    args = ap.parse_args()
    voz = limitar(montar(args.gravacoes))
    musica = ler_wav(SOM/"trilha.wav")
    efeitos = ler_wav(SOM/"efeitos.wav")
    # Sobe a música nas pausas e protege a fala dos picos de efeito.
    ativo = ndimage.uniform_filter1d(abs(voz),round(.25*SR))
    ativo = np.clip(ativo/.05, 0, 1)[:, None]
    mix = limitar(voz[:,None]+musica*ganho(4.1-2.0*ativo)+efeitos*ganho(1.1-.9*ativo))
    legendas = ler_legendas(RAIZ/"Dino_de_Tijucas.srt")
    dados = curvas(np.rint(voz*32767)/32768, legendas)
    assert dados.shape==(1794,6) and np.isfinite(dados).all() and np.isfinite(mix).all()
    escrever("voz.wav",voz)
    escrever("mix.wav",mix)
    np.savetxt(SOM/"boca.txt",dados[:,0],fmt="%.4f")
    np.savetxt(SOM/"visemas.txt",dados[:,1:],fmt="%.4f")
    print(f"59,8 s, 1794 quadros. Pico do mix {20*np.log10(abs(mix).max()):.1f} dBFS.")


if __name__ == "__main__":
    main()
