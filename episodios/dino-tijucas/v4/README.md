# O Dino de Tijucas • V4

**Criação do vídeo por Anderson Marques Vieira**

[Filme](https://github.com/evydenciaa/videos/releases/download/dino-tijucas-3d-v4/Dino_de_Tijucas_V4.mp4) · [Pacote editável](https://github.com/evydenciaa/videos/releases/download/dino-tijucas-3d-v4/Dino_de_Tijucas_V4_Projeto.zip) · [Release e arquivos separados](https://github.com/evydenciaa/videos/releases/tag/dino-tijucas-3d-v4) · [Acervo V3](https://github.com/evydenciaa/videos/releases/tag/dino-tijucas-3d-v3)

A versão de publicação tem 49 planos, 3.096 quadros a 30 fps e 64 entradas de legenda. A versão `_limpo` preserva som, chuva, luz e fotos em cena, sem títulos, crédito ou legendas. A versão `_imagem_limpa` também retira o áudio. Para colocar o SRT no editor, use um desses dois arquivos. O MP4 principal já tem legendas animadas.

## Remontar os planos prontos

1. Baixe o arquivo **Dino_de_Tijucas_V4_Projeto.zip** da Release. O botão genérico de código-fonte do GitHub deixa de fora os MP4 da V4 e o Blender. Confira o SHA-256 com `Get-FileHash .\Dino_de_Tijucas_V4_Projeto.zip` ou `sha256sum` e compare a linha correspondente de SHA256SUMS.txt.
2. Extraia em um caminho curto, por exemplo `C:\Dino`. Reserve cerca de 8 GB livres para a remontagem e mais para recriar as malhas. Instale Node 22, Python 3.11 ou superior, FFmpeg e FFprobe no PATH. Use uma distribuição do FFmpeg com libx264, QTRLE e AAC. A montagem usa somente a biblioteca padrão do Python.
3. Na pasta que contém package.json, rode os comandos abaixo. Em alguns sistemas o comando é `python3`. O resultado vai para `episodios/dino-tijucas/v4/entrega`. A remontagem substitui os vídeos, o SRT e os WAV dessa pasta. Guarde uma cópia antes de testar alterações.

```sh
npm ci
cd episodios/dino-tijucas/v4
python montar.py --camadas
python validar.py
node cartaz.cjs
```

Use `python montar.py --camadas --nvenc` para codificar numa NVIDIA compatível. A montagem sem essa opção usa a CPU. Se somente a trilha mudou e os dois arquivos MOV em `out` continuam válidos, execute `python montar.py`. O zip inclui os 49 MP4 individuais em `out/planos`. Para partir de um clone, extraia essa pasta do zip no mesmo caminho e copie o .blend para `entrega`.

O [modelo de fluxo manual de montagem](workflow-v4.yml) confere a soma do ZIP, extrai só os planos, monta em Linux e valida as versões com as fontes da branch selecionada. O fluxo da V3 continua separado. O modelo não está instalado. Para ativá-lo com uma conta autorizada a editar workflows, copie workflow-v4.yml para .github/workflows/dino-tijucas-v4.yml na branch principal após a publicação da Release. O uso é opcional.

## Alterar a animação

O código C++17 desenha a maior parte do filme. Instale um compilador como G++, Clang++ ou Zig e configure `CXX` com o caminho do executável, sem argumentos. No Windows, use por exemplo `$env:CXX='C:\zig\zig.exe'` e `$env:BLENDER='C:\Program Files\Blender Foundation\Blender 4.5\blender.exe'`. Para os scripts de animação e diagnóstico, use um ambiente virtual e instale as dependências a seguir dentro de v4.

```sh
python -m pip install numpy==2.2.6 scipy==1.16.3 pyphen==0.19.0 opencv-python==4.12.0.88
python preparar.py
python render.py --build --prova --jobs 2 0 8 35
python render.py --forcar --jobs 2 0 8 35
python montar.py --camadas
python validar.py
```

- `fala.txt` dá o segundo de entrada de cada trecho e `|` quebra a legenda. A última linha dá o limite exclusivo. `planos.txt` separa a posição no novo filme do intervalo de atuação herdado. `preparar.py` gera corte.json, locução em texto, SRT e as curvas em som. Se a fala mudar, atualize o WAV editado, os tempos, os destaques em arte.cjs e os dados editoriais correspondentes.
- `dino.cpp` escolhe as câmeras. `stage.hpp` cuida de projeção, superfícies e luz. `personagem.hpp` controla atuação, boca e olhos. `janela.hpp` dá o encaixe da foto e `vale.hpp` traz a nova viagem. `praca.hpp` concentra o ambiente. A janela usa a foto da pasta fontes do episódio.
- Os índices vão de **0 a 48**. A opção `--prova` usa 360 × 640 e substitui os dois planos do álbum por poses de referência. Para todas as prévias use `python render.py --build --prova` e depois `python render.py --prova --juntar`. Para os 49 planos finais, depois do álbum, use `python render.py --build --jobs 4`. Adicione `--nvenc` se disponível. Para forçar o recálculo de todos, acrescente `--forcar`.
- Uma interrupção deixa o plano parcial fora da montagem. Repita o comando para aproveitar os arquivos completos. O cache verifica dimensões, taxa e quantidade de quadros. Após editar código ou áudio, use `--forcar` nos índices afetados. Evite misturar tipos de codificador dentro de um mesmo lote. A lista de remontagem V3 está em `archive` no render.py. Os trechos aproveitados vêm dos planos r09 a r13. Para alterar a animação dessas fontes em outra máquina, trabalhe numa cópia da árvore do episódio.
- `arte.cjs` desenha uma passagem para fotografia e luz e outra para textos. Para conferir quadros isolados antes de compor, rode `node arte.cjs teste 0.5 14.3 30.6 50.5 95.7` e `python conferir.py 0.5 14.3 30.6 50.5 95.7`. Veja `out/composicao.jpg`. O SRT não carrega cor, animação nem crédito.
- `som.py` refaz a mixagem com os WAV públicos de voz, trilha e efeitos já tratados, estéreo a 48 kHz, incluindo as automações. Não reaplique a automação dos efeitos. Os modos de estúdio usam material bruto privado, dispensável para remisturar ou remontar. Modelos, identificadores e credenciais de voz ficam fora da distribuição.
- `python comparar.py caminho/do/Dino_de_Tijucas_V3.mp4` reconstrói o HTML depois que o vídeo final V4 estiver em entrega.

## Reencontro no Blender

O .blend V4 é uma cena de 95 quadros. A adulta entra no 43. Os planos 44 e 45 adaptam a cena a 92 quadros de montagem. A luz do ambiente é separada do céu e os materiais são editáveis. O restante do filme é editado nas fontes e nos planos individuais.

Para recriar a cena a partir da geometria, use **Blender 4.5**, C++17 e as dependências anteriores. O script `malha.py` trabalha em uma cópia dos geradores do acervo, aplica as curvas de atuação V4 e regrava o .blend. Pule esse comando se quiser manter sua edição manual. Em caso de alteração retire do cache em `out/album` apenas os PNG que precisarem ser refeitos.

```sh
python malha.py
blender -b --factory-startup --python-exit-code 1 -P album.py -- --filme
python render.py --forcar 44 45
python montar.py --camadas
```

Para renderizar diretamente o **.blend editado** em NVIDIA com OptiX, rode `blender -b --factory-startup --python-exit-code 1 -P ciclos.py` no lugar de malha.py e album.py. Em outra GPU ou CPU, abra o .blend e renderize PNGs de 001.png até 095.png em `out/album`, sem prefixo. O gerador album.py reconstrói a iluminação e substitui o arquivo de edição. O .blend arquivado da V3 mostrou dados zerados no clone verificado. A reconstrução usa as fontes originais, que permanecem intactas.

## Continuidade

O [roteiro](roteiro.md) traz as alternativas de abertura e as perguntas para Stories. A [apuração](apuracao.md) distingue relato, documento, fotografia e dramatização. `historia.json` e `cinema.json` registram a direção. `corte.json` é a referência de execução. Para outra história, copie os módulos necessários, crie um mapa de poses independente e use somente imagens e vozes autorizadas para o episódio.
