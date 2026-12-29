# Em Tijucas · estúdio de histórias em 3D

Um filme vertical por história, do primeiro indício ao último quadro. O fluxo combina pesquisa local, roteiro, voz em português, animação, montagem incremental e conferência. Codex e Antigravity usam a [mesma entrada](AGENTS.md).

**[Começar um episódio](docs/estudio.md) · [Direção de cinema](docs/cinema-3d.md) · [Instalação](#rodar-no-windows-macos-ou-linux)**

| Tarefa | Na raiz do repositório |
| --- | --- |
| Validar o estúdio localmente | `npm run validar` |
| Diagnosticar o computador | `node reel.js studio diagnostico` |
| Abrir uma nova história | `node reel.js new minha-historia` |
| Retomar a produção | `node reel.js studio status minha-historia` |
| Localizar revisões privadas | `node reel.js studio listar` |
| Conferir o mestre | `node reel.js studio qa caminho/filme.mp4 --completo` |

O índice público abaixo contém as edições liberadas. Cada produção privada tem ficha própria no acervo do responsável. Um clone funciona com o exemplo fictício mesmo sem o Drive.

## O Dino de Tijucas • V4

[Filme em 1080 × 1920](https://github.com/evydenciaa/videos/releases/download/dino-tijucas-3d-v4/Dino_de_Tijucas_V4.mp4) · [Projeto com 49 planos e Blender](https://github.com/evydenciaa/videos/releases/download/dino-tijucas-3d-v4/Dino_de_Tijucas_V4_Projeto.zip) · [Todos os downloads](https://github.com/evydenciaa/videos/releases/tag/dino-tijucas-3d-v4) · [Guia de montagem](episodios/dino-tijucas/v4/README.md)

O Dino conta sua história em 1min43s e lembra as viagens de quem passava pela Avenida Beira-Rio rumo à BR-101. O episódio tem roteiro, narração, áudio separado, capas e comparativo com a V3. Criação do vídeo por Anderson Marques Vieira.

## O Dino de Tijucas • V3

[Assistir e baixar o filme](https://github.com/evydenciaa/videos/releases/tag/dino-tijucas-3d-v3) · [Baixar o projeto V3 em ZIP](https://github.com/evydenciaa/videos/archive/refs/tags/dino-tijucas-3d-v3.zip) · [Guia de edição e montagem na nuvem](episodios/dino-tijucas/README.md)

O episódio de 59,8 segundos reúne 28 planos, voz em português, legendas e o reencontro de duas gerações na Beira-Rio. O código usa o mesmo formato vertical da série e mantém a demonstração original independente.

## Série em 3D com voz

**Comece pelo [guia de cinema 3D](docs/cinema-3d.md)** e pela [pesquisa de ferramentas no GitHub](docs/pesquisa-cinema-3d.md). O padrão editorial é um personagem autoral em ação no primeiro segundo, locução sintética em português, cortes dirigidos pela voz, efeitos sonoros, legendas em movimento e uma pergunta que convide a comentar.

O modo `cinema` aceita três entradas. Monte clipes independentes para cada empresa, finalize um filme 3D pronto ou renderize no próprio computador o exemplo de rua, com carro e carta em 3D. [Veja o exemplo de roteiro narrado](exemplo/cinema.json). A voz é obrigatória nesse modo e deve ser gerada ou fornecida separadamente. Depois de preparar o projeto, use `node reel.js cinema episodio --hd`.

**Para testar a instalação sem modelos ou chaves, use o [storyboard fictício](exemplo/historia.json).** Uma oficina recebe um pedido de uma avó para consertar um carro parado há 20 anos. A escala do carro muda tudo. O exemplo não contém dados de clientes.

[Diretrizes do agente](AGENTS.md) · [Pauta](docs/briefing.md) · [Comparação de ferramentas e fontes](docs/ferramentas.md)

## Rodar no Windows, macOS ou Linux

Abra a raiz da pasta no Codex ou Antigravity. Use Node.js 22 ou mais recente e FFmpeg com `ffprobe`, `libx264` e AAC no PATH. Para textos e transcrição, use também Python 3.10+ (no Windows pode ser `py`). A aparência tipográfica da demonstração usa Barlow Condensed Bold e DM Sans Bold, com alternativas do sistema. Se instalar fontes, reinicie o processo de renderização.

### Instalação leve recomendada

O clone parcial baixa as ferramentas e deixa as mídias históricas do Dino para quando precisar delas. Testado com o exemplo e o mesmo conjunto de validações do clone completo.

```powershell
git clone --filter=blob:none --sparse --depth=1 https://github.com/evydenciaa/videos.git
cd videos
git sparse-checkout set .agents .github .claude docs exemplo lib tests
npm ci
npm run check
npm run demo
```

Abra **build/exemplo/previa.mp4**. Essa demonstração de storyboard é local, vetorial, silenciosa e dispensa chaves. O primeiro `npm ci` requer internet. Se o PowerShell bloquear o atalho de npm, use `npm.cmd`.

Para trabalhar também no Dino, use `git sparse-checkout add episodios/dino-tijucas` com internet. Em uma máquina de desenvolvimento que precise do histórico inteiro, use `git clone https://github.com/evydenciaa/videos.git` sem filtros em uma nova pasta. As produções privadas continuam sob demanda em qualquer modo.

## Pedido para colar no agente

> Leia AGENTS.md. Crie um filme sobre [tema] no padrão Em Tijucas. Confira os relatos e escolha a melhor das três aberturas. Mostre a primeira pista nos quatro segundos iniciais. Deixe a história determinar a duração. Prepare a revisão privada com as fontes e o que precisa de confirmação. Materiais disponíveis em [local].

O Codex e o Antigravity podem ler as mesmas quatro skills de projeto em [`.agents/skills`](.agents/skills). Se o cliente não as listar, peça que leia os arquivos indicados em `AGENTS.md`. A instalação global de skills de terceiros é opcional.

No Claude Code, há também o atalho de projeto `/reel-3d`. Cada aplicativo pode ter uma configuração própria de descoberta. As instruções podem ser lidas diretamente.

## Apuração e storyboard por empresa

No fluxo 3D, após a etapa 4 siga a [produção narrada](docs/cinema-3d.md). As etapas 5 a 8 abaixo explicam a alternativa de storyboard e montagem vetorial.

1. `node reel.js new oficina` cria `projetos/oficina/`. Escolha um nome em minúsculas sem espaços. Preencha o briefing ou entregue os materiais ao agente.
2. Coloque textos, SRT, VTT, áudio e vídeo em `fontes/`. Para vídeos públicos, use `fontes/links.txt` com uma URL por linha. Rode `python fontes.py oficina` para arquivos de texto e legendas locais. O índice em `evidencias.json` registra os trechos e avisos. Cada execução substitui o índice, por isso combine as opções ao usar fontes mistas.
3. Para buscar legendas do YouTube, instale `python -m pip install "youtube-transcript-api>=1.2,<2"` e use `python fontes.py oficina --youtube`. Para transcrever mídia local, instale `python -m pip install "faster-whisper>=1.1,<2"` e use `python fontes.py oficina --transcrever`. Pode combinar `--youtube --transcrever`. O Whisper baixa o modelo no primeiro uso. O leitor de legendas pode falhar por idioma, bloqueio ou falta de transcrição. Nesse caso, importe uma cópia autorizada ou consulte a transcrição visível no YouTube.
4. O agente lê os trechos, verifica fatos e escreve `projetos/oficina/historia.json` conforme [o modelo](exemplo/historia.json). O comando `plan` compila o roteiro que o agente escreveu. Sozinho, não interpreta a entrevista.
5. Rode `node reel.js plan oficina` e `node reel.js preview oficina`. A opção `--hd` exporta a prévia a 1080 × 1920. A prévia normal é 540 × 960 e ambas usam 30 fps. Confira texto, recortes e áudio no celular.
6. Se quiser animação generativa, use os prompts em `build/oficina/direcao.md`. Importe clipes verticais em `projetos/oficina/media/<id>.mp4` com pelo menos a duração da cena. O render usa o início do arquivo, corta o excesso, ignora o som do clipe e sobrepõe títulos e legendas. Onde não houver MP4, usa a ilustração local escolhida. Para uma cena própria, adicione o desenho em `lib/art.js` e registre o nome em `lib/story.js`.
7. Refaça a prévia quando trocar mídia ou texto. Resolva as pendências com as fontes. Após aprovação, edite `build/oficina/revisao.json` mantendo a versão. Marque `aprovado` como `true` e indique explicitamente `aceitarVetor` se restarem cenas desenhadas e `semVoz` se não houver locução. Rode `node reel.js final oficina`. A versão cobre o roteiro e os arquivos de áudio e vídeo usados. Alterações no programa ou em fontes tipográficas exigem nova conferência visual.
8. Confira `build/oficina/final.mp4`, `final-capa.png`, `final-qa.json`, `legendas.srt`, `narracao.txt` e `post.txt`. O JSON de controle informa quadros, formatos, duração, arquivos de som e cenas vetoriais. O SRT contém uma entrada por plano. Não há envio automático a redes.

## Geração opcional

| Objetivo | Comando de simulação ou operação local |
|---|---|
| Ver o texto de uma locução em português | `node reel.js voz oficina` |
| Propor tempos com dados da ElevenLabs | `node reel.js sync oficina` |
| Conferir o prompt de um plano com ID pedido | `node reel.js omni oficina pedido` |
| Usar uma referência visual autorizada, comum aos planos | `node reel.js omni oficina pedido --referencia` |

Somente os comandos `omni` e `voz` aceitam envio pago com **`--enviar`**. Cada execução solicita uma única geração. Verifique preço e autorização antes de usar. Defina as variáveis no ambiente do processo. O programa não lê arquivos .env automaticamente.

- **Voz** — use `ELEVENLABS_API_KEY` e `ELEVENLABS_VOICE_ID` de voz licenciada. Depois da geração real, `sync` lê `media/voz-tempos.json` e oferece `build/oficina/sincronizada.json`. Confira e aplique a proposta em `historia.json` antes dos clipes. Alterou o texto? Refaça os tempos. Sem marcações, o destaque é estimado por palavra dentro da cena. Também pode usar uma gravação completa em `media/voz.wav` ou `voz.mp3`, alinhada ao roteiro.
- **Clipes** — use `GEMINI_API_KEY` para Gemini Omni 1.2 Flash. A opção de referência inclui `media/referencia.png`. O pedido é 9:16, 720p, duração arredondada para cima com mínimo de 3 s. O master amplia os clipes de 720p e desenha a tipografia na resolução de saída. Um clipe de 2,5 s usa 3 s de geração. Para usar Flow manualmente, cole cada prompt e salve os arquivos com os IDs correspondentes.
- **Som** — guarde a trilha original ou autorizada como `media/trilha.wav` ou `trilha.mp3`, cobrindo o episódio. A mistura reduz a trilha quando há voz e aplica um limitador. Faça a escuta final. Um áudio curto não é repetido automaticamente.
- **Falha ou custo incerto** — o recibo `*.pedido.json` fica ao lado da mídia. Se houver timeout, examine o histórico do provedor e o arquivo `*.recebido` antes de arquivar o pedido. Evite disparo duplicado. O programa não reenvia sozinho.

## Verificar a instalação

```powershell
npm test
python -m unittest discover -s tests
npm run smoke
```

O teste integrado usa um clipe sintético a 24 fps, ilustrações e duas faixas de áudio de teste. Ele valida renderização, restrições de revisão e decodificação do master. Os testes de provedores são simulações locais.

**Privacidade** — este repositório é público. Não compartilhe `projetos/`, `build/`, chaves, gravações ou recibos no Git. Mantenha cópia privada desses diretórios. A prévia é recriável com os arquivos do projeto, os modelos visuais e as fontes usadas na produção.
