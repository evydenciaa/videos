# Edição do Dino de Tijucas · V3

## Retomar a montagem

Use a raiz do repositório, com Node.js 22 ou superior, FFmpeg e FFprobe no PATH. Instale as dependências com `npm ci` uma vez. As saídas ficam em `episodios/dino-tijucas/filme3d/out/`.

| Comando na raiz | Resultado |
| --- | --- |
| `npm run dino -- --verificar` | Confere os 28 planos antes da montagem. |
| `npm run dino -- --so-juntar` | Une os planos em `limpo.mp4` sem recodificar, sem áudio ou legendas. |
| `npm run dino` | Monta `Dino_de_Tijucas_3D.mp4` com os planos de [planos/](planos), a mixagem e os elementos gráficos. |
| `npm run dino -- --planos-locais` | Dá preferência aos planos existentes em `out/` e usa os de `planos/` para completar os restantes. |

Guarde uma cópia das saídas que quiser preservar antes de repetir a montagem. A pasta `out/` fica fora do Git. Para voltar aos planos da V3, use o comando padrão.

## Editar em uma linha do tempo

1. Crie uma sequência vertical de 1080 × 1920 a 30 fps. Posicione `out/limpo.mp4` no tempo zero. Nilton na janela já faz parte da imagem.
2. Alinhe [mix.wav](som/mix.wav) ao mesmo ponto. Para controlar os níveis separadamente, silencie a mixagem e use [voz](som/voz.wav), [trilha](som/trilha.wav) e [efeitos](som/efeitos.wav). As pistas são estéreo a 48 kHz. A montagem automática aplica mais 1 dB à mixagem.
3. Importe [Dino_de_Tijucas.srt](Dino_de_Tijucas.srt). O arquivo traz as falas e os tempos. Em edição manual, recrie os elementos de [montar.cjs](montar.cjs), inclusive a foto de Nilton com o Dino de 21,67 a 23 s e o crédito de Anderson Marques Vieira ao final.

## Alterar um plano 3D

O renderizador usa Python 3 e um compilador C++17. O script procura `g++`, `clang++` ou `zig`. Para escolher o executável, defina a variável de ambiente `CXX`. O exemplo abaixo refaz o plano da janela, de índice 8. Execute a partir da raiz.

```sh
python episodios/dino-tijucas/filme3d/render.py 8
npm run dino -- --planos-locais
```

Confira quais outros arquivos `out/r??.mp4` existem antes de usar essa opção. Para refazer os 28 planos, execute o primeiro comando sem o número. A variável `JOBS` controla quantos planos são processados ao mesmo tempo. Use `JOBS=1` se precisar limitar o uso do computador.

| O que mudar | Onde editar |
| --- | --- |
| Câmera, materiais, luz e foco | [dino.cpp](dino.cpp), [stage.hpp](stage.hpp), [elenco.hpp](elenco.hpp) |
| Dino, expressões, menina e adulta | [personagem.hpp](personagem.hpp), [figurantes.hpp](figurantes.hpp) |
| Praça, enchente, carro e construção | [praca.hpp](praca.hpp), [sequencias.hpp](sequencias.hpp), [janela.hpp](janela.hpp) |
| Texto, fotos sobrepostas e créditos | [montar.cjs](montar.cjs) e [legendas](Dino_de_Tijucas.srt) |

## Voz e sincronia labial

Para atualizar apenas a articulação, instale NumPy e execute `python audio.py --visemas` dentro de `filme3d/`. O script usa a voz e os tempos do SRT para alinhar o mapa de sílabas às variações da fala. Produz [boca.txt](som/boca.txt) e [visemas.txt](som/visemas.txt). Se mudar o texto falado, atualize também a linha correspondente de `MAPA` em [audio.py](audio.py). Renderize de novo os planos afetados para ver a mudança na boca.

As tomadas brutas de [mixagem.py](mixagem.py) são privadas. A voz editada e a mixagem já estão disponíveis. O comando `python audio.py --mix` substitui a mixagem da V3 por uma soma simples das pistas. Mantenha o arquivo original se quiser preservar os ajustes de volume entre voz, trilha e efeitos.

## Abrir o reencontro no Blender

Abra [Praca_do_Dino.blend](Praca_do_Dino.blend) no Blender 4.3 ou compatível. A cena cobre os 95 quadros do reencontro, com o corte para a adulta no quadro 43. O restante do filme é animado em C++. Para exportar outra cópia da cena, execute `python geometria.py` em `filme3d/`, com o compilador e o Blender disponíveis. O script grava `out/Praca_do_Dino.blend`.
