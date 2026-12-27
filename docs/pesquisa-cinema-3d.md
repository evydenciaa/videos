# Produção de Reels com personagens 3D

Pesquisa de 27 de dezembro de 2026 · [Guia prático](cinema-3d.md) · [Direção do episódio](../.agents/skills/dirigir-cinema-3d/SKILL.md)

## Decisão

Para histórias reais de empresas com um personagem reconhecível, use **um modelo 3D reutilizável, narração antes da animação e montagem por planos**. O agente apura o relato, escreve a cena, cria a voz e programa o movimento. A câmera, os efeitos e as palavras respondem à mesma linha do tempo. Assim uma correção na data, na soletração ou no volume não obriga a gerar o filme inteiro de novo.

Comece com o modo `cinema` deste repositório. Para ampliar o elenco, a primeira tecnologia que eu testaria seria **Three.js com Remotion e React Three Fiber**, exportando MP4 por plano. O [pacote oficial](https://www.remotion.dev/docs/three) permite dirigir o mundo 3D pelo quadro do vídeo. Essa opção mantém o personagem e a câmera sob controle do código e permite organizar os planos como componentes. Use Blender quando o plano pedir tecido, reflexos complexos, física ou iluminação mais exigente. Reserve a geração livre de vídeo para inserções em que uma pequena variação de detalhe seja aceitável.

O piloto usa um renderizador original em C++ por CPU, Canvas e FFmpeg. O código é pequeno, roda sem uma placa gráfica dedicada e atende à cena de rua. Uma biblioteca de personagens, importação de malhas e animação de esqueletos justificariam recorrer a um motor maior. Manter as interfaces WAV/MP3 e MP4 evita vincular a edição a um único fornecedor.

## Como a pesquisa foi feita

Onze buscas no GitHub cruzaram agentes de vídeo, curtas em 3D, Blender, direção de arte, continuidade, sincronização facial, edição e tipografia. Foram selecionados 38 candidatos. Houve leitura de documentação ou código em 36 projetos distintos, com 56 arquivos acessados total ou parcialmente. As consultas incluíram 35 arquivos README.md, um README.adoc, orientações para agentes, código, manifestos e um fluxo do ComfyUI. Os dois candidatos sem material suficiente, ahujasid/blender-mcp e ModelEngine-Group/OpenParrot, ficaram fora da comparação técnica.

Os critérios foram continuidade do personagem, controle da fala PT-BR, precisão de câmera e texto, adaptação ao Windows, facilidade de correção e custo de repetir uma cena. O resultado é uma avaliação documental com ensaio do motor deste repositório. Não houve benchmark de velocidade ou qualidade comparando todos os projetos. Termos como “viral” em nomes de repositórios não são evidência de desempenho em redes sociais. Não instale todas as opções de uma vez.

## Os seis projetos que mais mudam a decisão

| Projeto | O que foi conferido | Decisão para o estúdio |
|---|---|---|
| [Kit Vídeo 3D](https://github.com/janailsonf-a/kit-video-3d) | O arquivo AGENTE.md descreve uma operação em português. O manifesto inclui Three.js e Puppeteer. O render abre um navegador e extrai quadros. Os comandos de voz separam Kokoro com Whisper e ElevenLabs. | Melhor ponto de partida externo para um primeiro teste em PT-BR. O próprio projeto relata testes em Linux e tratamento de Windows. Conferir a voz local, o navegador, as licenças de cada modelo e a qualidade do rosto antes de adotar. |
| [Claude Animation Viral Short Clips](https://github.com/Dibakar49/claude-animation-viral-short-clips) | O manifesto inclui Remotion, Three e React Three Fiber. A entrada do motor expõe câmera, legendas, margens e efeitos. Em `lipsync.ts` a forma da boca é estimada pelas letras e por intervalos de palavras. | Melhor referência para elenco cartunesco e tipografia sincronizada. O código de boca usa heurísticas. Avalie vogais nasais e sílabas rápidas do português. O número anunciado de efeitos não mede qualidade da cena. |
| [Smashcut](https://github.com/legostin/smashcut) | Integra Codex CLI ou Claude Code, clipes HTML/CSS/GSAP, revisão por quadro, Blender opcional e exportação. O README pede macOS ou Linux. | Melhor referência para revisar um vídeo inteiro com agentes. Fora do caminho principal para Windows nativo. Verificar custos externos de voz e geração em cada integração. |
| [Remotion Skills](https://github.com/remotion-dev/skills) | Instruções oficiais de composição. [ThreeCanvas](https://www.remotion.dev/docs/three) vincula a animação ao quadro, importante ao procurar um instante ou distribuir o render. | Escolha para uma próxima biblioteca de planos. Começar por uma tomada de quatro segundos. Checar a [licença do motor](https://www.remotion.dev/license) para o modelo de operação da equipe. |
| [Rhubarb Lip Sync](https://github.com/DanielSWolf/rhubarb-lip-sync) | Extrai marcações de boca em JSON. O reconhecimento `phonetic` é recomendado pela documentação para idiomas que não sejam inglês. | Candidato simples para aprimorar mascotes. Exige mapear cada forma ao rosto 3D e ajustar o português por escuta. A boca atual usa intensidade, sem esse componente. |
| [LTX-2](https://github.com/Lightricks/LTX-2) | A documentação e a classe `A2VidPipelineTwoStage` expõem geração guiada por áudio. O [exemplo oficial do ComfyUI](https://github.com/Comfy-Org/workflow_templates/blob/main/templates/video_ltx_2_audio_to_video.json) fornece outro ponto de entrada. | Testar uma cena curta com imagem e voz próprias se houver GPU e memória suficientes. Medir repetições, tempo e continuidade. Áudio condicionado não assegura que a boca de um objeto siga cada sílaba. |

## Outras abordagens úteis

| Grupo | Projetos avaliados | Aplicação e ressalvas |
|---|---|---|
| Curtas e direção de humor | [khoa9894](https://github.com/khoa9894/claude-3d-shorts), [3D Video Studio](https://github.com/codewithsiddique-04/3d-video-studio) | O primeiro reapresenta um kit com câmera, contornos e inspeção de quadros em Remotion. O segundo organiza reações, iluminação e fala via Cartesia. Seu roteiro inventa origens cômicas, algo que precisa ficar restrito à ficção. |
| Blender por código | [paullabs](https://github.com/paullabs/3d-animation), [NoRoboto](https://github.com/NoRoboto/claude-skills/tree/main/toon-explainer), [remi-kailli](https://github.com/remi-kailli/blender-procedural-animation-skill) | A primeira opção usa Blender 5.x, macOS e voz de teste do sistema. A segunda lê storyboard JSON e pressupõe uma instalação 5.1.x em caminho específico. A terceira ensina a dirigir e revisar animação criada em Python sem interface gráfica. Validar versão e caminhos. |
| Cenografia e objetos | [Blender Cinematographer](https://github.com/bmad-code-org/bmad-blender-cinematographer), [Blender Skills](https://github.com/kevinbadi/blender-skills) | Úteis para avaliar intenção dramática, iluminação e objetos. O segundo inclui serviços externos como Meshy para converter referências em modelos. Só enviar material autorizado. |
| Grafismos | [HyperFrames](https://github.com/heygen-com/hyperframes), [iArt](https://github.com/iart-ai/motion-skills), [Barty-Bart](https://github.com/Barty-Bart/motion-graphics), [OpenMotion](https://github.com/nexu-io/openmotion) | HTML e Canvas facilitam textos animados, gráficos e destaques guiados pela fala. São úteis para contagens e transições em primeiro plano. O corpo do mascote precisa de animação própria. |
| Planejamento e controle | [brief2mp4](https://github.com/qualixar/brief2mp4), [InkToFilm](https://github.com/yingwang/inktofilm), [AI Video Director](https://github.com/stimQQ/ai-video-director), [AI Film Skills](https://github.com/nigo-studio/ai-film-skills) | Conferir o pedido por item, desenhar primeiro e último quadros e manter ficha visual. AI Video Director centraliza um provedor e o projeto desaconselha seu uso para diálogo labial sincronizado. |
| Série longa e automação | [VideoAgents](https://github.com/AgenticsWorld/VideoAgents), [Story Claw](https://github.com/ZC89757/story-claw), [Varg](https://github.com/vargHQ/skills), [n8n](https://github.com/n8n-io/n8n) | Inspiram histórico por episódio, gestão de cenas, revisão e filas. Uma produção curta pode começar com diretórios, versões e recibos locais. Avaliar fila só quando houver volume e autorização de gastos. |
| Locução e alinhamento | [ElevenLabs](https://github.com/elevenlabs/skills), [Qwen3-TTS](https://github.com/QwenLM/Qwen3-TTS), [WhisperX](https://github.com/m-bain/whisperX), [Chatterbox](https://github.com/resemble-ai/chatterbox) | Para o adaptador ElevenLabs use a voz licenciada com tempos. Qwen declara português, que ainda exige teste de sotaque e pronúncia regional. WhisperX ajuda com marcação por palavra. Chatterbox anuncia no README o encerramento da manutenção, por isso não é a base indicada. |
| Animação facial | [Audio2Face-3D](https://github.com/NVIDIA/Audio2Face-3D), [InfiniteTalk](https://github.com/MeiGen-AI/InfiniteTalk), [Blender Rhubarb antigo](https://github.com/scaredyfish/blender-rhubarb-lipsync) | O primeiro interessa para um rosto articulado compatível. O segundo investiga dublagem em vídeo com áudio. Para um carro ou produto, prefira controlar formas desenhadas para o próprio objeto. O terceiro informa incompatibilidade com Blender 3.2 e posteriores. |
| Modelos e fluxos | [Wan2.2](https://github.com/Wan-Video/Wan2.2), [ComfyUI LTXVideo](https://github.com/Lightricks/ComfyUI-LTXVideo), [ComfyUI Templates](https://github.com/Comfy-Org/workflow_templates), [Gemini Skills](https://github.com/google-gemini/gemini-skills) | Laboratório para inserções e cenários. Confira versões de nós, pesos, licença de cada modelo, disponibilidade da API e custo antes do primeiro lote. O adaptador local para Gemini envia uma referência opcional por cena. |

## Da pesquisa à bancada de teste

**Validação realizada.** Render de um curta original em Linux, 19 segundos, dois mascotes, dez tomadas, locução em PT-BR, música e efeitos sintéticos, prévia 540 × 960 e versão 1080 × 1920. Foram verificados os 570 quadros a 30 fps, áudio AAC, decodificação integral e revisão de imagem e som. O filme limpo e as faixas separadas também foram remontados numa cópia independente. A faixa de áudio coincidiu e a similaridade visual SSIM ficou em aproximadamente 0,999995. Um teste separado uniu dois segmentos de vídeo de 24 fps, com recorte e locução de teste, em 90 quadros de saída a 30 fps. Fontes tipográficas, versão do codificador e sistema podem mudar o resultado.

**Teste seguinte recomendado.** Use a mesma fala original de quatro segundos e os mesmos desenhos de referência nos motores escolhidos. Faça o personagem virar para a câmera, fechar a boca em uma pausa, reagir ao objeto que cruza o quadro e pronunciar “papel”, “pão” e “Tijucas”. Confira o contato dos lábios no P, a abertura nasal, o olhar e a estabilidade do rosto. No Rhubarb, depois de instalar o executável oficial, experimente `rhubarb -r phonetic -f json -o movimentos.json voz.wav`. Converta as marcas de boca em poses do modelo e corrija os fechamentos mais visíveis. Esse adaptador fonético ainda não faz parte do comando cinema.

Registre segundos de render, uso máximo de memória, custo por segundo **aprovado** considerando descartes, tempo para substituir uma palavra e quantos quadros exigem correção. Elimine uma versão que mude o personagem ou erre a informação local. Entre as aprovadas, escolha a que permita fazer mais episódios no tempo disponível. Para desempenho de público, use o [teste de abertura](cinema-3d.md#revisão-e-teste-de-abertura).

## Rastreabilidade

Os links abrem a versão atual de cada arquivo na respectiva branch. O código abreviado ao lado identifica o conteúdo consultado no GitHub, não uma versão fixada de instalação. Alguns arquivos foram lidos por trechos. Antes de instalar um projeto, revise o código, as dependências, as permissões e as licenças de mídia separadamente. Nenhum desses pacotes de terceiros é instalado pelo comando cinema.

| Repositório | Arquivo consultado | Blob Git |
|---|---|---|
| [paullabs/3d-animation](https://github.com/paullabs/3d-animation) | [README.md](https://github.com/paullabs/3d-animation/blob/main/README.md) | `4d11caf99117` |
| [khoa9894/claude-3d-shorts](https://github.com/khoa9894/claude-3d-shorts) | [README.md](https://github.com/khoa9894/claude-3d-shorts/blob/main/README.md) | `223003f92b31` |
| [codewithsiddique-04/3d-video-studio](https://github.com/codewithsiddique-04/3d-video-studio) | [README.md](https://github.com/codewithsiddique-04/3d-video-studio/blob/main/README.md) | `8f6c8e7a499f` |
| [janailsonf-a/kit-video-3d](https://github.com/janailsonf-a/kit-video-3d) | [README.md](https://github.com/janailsonf-a/kit-video-3d/blob/main/README.md) | `fecfa227c344` |
| [Dibakar49/claude-animation-viral-short-clips](https://github.com/Dibakar49/claude-animation-viral-short-clips) | [README.md](https://github.com/Dibakar49/claude-animation-viral-short-clips/blob/main/README.md) | `c4272341e63f` |
| [NoRoboto/claude-skills](https://github.com/NoRoboto/claude-skills) | [README.md](https://github.com/NoRoboto/claude-skills/blob/main/README.md) | `1895e09f0d0d` |
| [qualixar/brief2mp4](https://github.com/qualixar/brief2mp4) | [README.md](https://github.com/qualixar/brief2mp4/blob/main/README.md) | `f7be6971f713` |
| [vargHQ/skills](https://github.com/vargHQ/skills) | [README.md](https://github.com/vargHQ/skills/blob/main/README.md) | `271bd1a110e4` |
| [remi-kailli/blender-procedural-animation-skill](https://github.com/remi-kailli/blender-procedural-animation-skill) | [README.md](https://github.com/remi-kailli/blender-procedural-animation-skill/blob/main/README.md) | `be9f7c1e7cbb` |
| [bmad-code-org/bmad-blender-cinematographer](https://github.com/bmad-code-org/bmad-blender-cinematographer) | [README.md](https://github.com/bmad-code-org/bmad-blender-cinematographer/blob/main/README.md) | `a1ee0f6efdcb` |
| [kevinbadi/blender-skills](https://github.com/kevinbadi/blender-skills) | [README.md](https://github.com/kevinbadi/blender-skills/blob/main/README.md) | `e6f337c49fca` |
| [Barty-Bart/motion-graphics](https://github.com/Barty-Bart/motion-graphics) | [README.md](https://github.com/Barty-Bart/motion-graphics/blob/main/README.md) | `7620a2f898b0` |
| [iart-ai/motion-skills](https://github.com/iart-ai/motion-skills) | [README.md](https://github.com/iart-ai/motion-skills/blob/master/README.md) | `ec664741a37b` |
| [nexu-io/openmotion](https://github.com/nexu-io/openmotion) | [README.md](https://github.com/nexu-io/openmotion/blob/main/README.md) | `9c5a2732cdd9` |
| [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes) | [README.md](https://github.com/heygen-com/hyperframes/blob/main/README.md) | `889aa140f105` |
| [remotion-dev/skills](https://github.com/remotion-dev/skills) | [README.md](https://github.com/remotion-dev/skills/blob/main/README.md) | `cdc1a0a15923` |
| [legostin/smashcut](https://github.com/legostin/smashcut) | [README.md](https://github.com/legostin/smashcut/blob/main/README.md) | `f5c5460ef911` |
| [yingwang/inktofilm](https://github.com/yingwang/inktofilm) | [README.md](https://github.com/yingwang/inktofilm/blob/main/README.md) | `8b091aeb3144` |
| [stimQQ/ai-video-director](https://github.com/stimQQ/ai-video-director) | [README.md](https://github.com/stimQQ/ai-video-director/blob/main/README.md) | `5f106c239ae1` |
| [AgenticsWorld/VideoAgents](https://github.com/AgenticsWorld/VideoAgents) | [README.md](https://github.com/AgenticsWorld/VideoAgents/blob/main/README.md) | `9c570f5a436c` |
| [ZC89757/story-claw](https://github.com/ZC89757/story-claw) | [README.md](https://github.com/ZC89757/story-claw/blob/main/README.md) | `89dd10a3b2ec` |
| [nigo-studio/ai-film-skills](https://github.com/nigo-studio/ai-film-skills) | [README.md](https://github.com/nigo-studio/ai-film-skills/blob/main/README.md) | `7b0c5055423d` |
| [NVIDIA/Audio2Face-3D](https://github.com/NVIDIA/Audio2Face-3D) | [README.md](https://github.com/NVIDIA/Audio2Face-3D/blob/release/README.md) | `336fed63a8a1` |
| [scaredyfish/blender-rhubarb-lipsync](https://github.com/scaredyfish/blender-rhubarb-lipsync) | [README.md](https://github.com/scaredyfish/blender-rhubarb-lipsync/blob/master/README.md) | `80065b1e2e87` |
| [resemble-ai/chatterbox](https://github.com/resemble-ai/chatterbox) | [README.md](https://github.com/resemble-ai/chatterbox/blob/master/README.md) | `0cd5bcc21c0a` |
| [QwenLM/Qwen3-TTS](https://github.com/QwenLM/Qwen3-TTS) | [README.md](https://github.com/QwenLM/Qwen3-TTS/blob/main/README.md) | `8287bac4e611` |
| [elevenlabs/skills](https://github.com/elevenlabs/skills) | [README.md](https://github.com/elevenlabs/skills/blob/main/README.md) | `a0321389347c` |
| [m-bain/whisperX](https://github.com/m-bain/whisperX) | [README.md](https://github.com/m-bain/whisperX/blob/main/README.md) | `931de933b73f` |
| [Lightricks/LTX-2](https://github.com/Lightricks/LTX-2) | [README.md](https://github.com/Lightricks/LTX-2/blob/main/README.md) | `de9c6d5b76e1` |
| [Wan-Video/Wan2.2](https://github.com/Wan-Video/Wan2.2) | [README.md](https://github.com/Wan-Video/Wan2.2/blob/main/README.md) | `c656fa3b1d12` |
| [MeiGen-AI/InfiniteTalk](https://github.com/MeiGen-AI/InfiniteTalk) | [README.md](https://github.com/MeiGen-AI/InfiniteTalk/blob/main/README.md) | `8a8b242a496f` |
| [Comfy-Org/workflow_templates](https://github.com/Comfy-Org/workflow_templates) | [README.md](https://github.com/Comfy-Org/workflow_templates/blob/main/README.md) | `e73ba32266ee` |
| [Lightricks/ComfyUI-LTXVideo](https://github.com/Lightricks/ComfyUI-LTXVideo) | [README.md](https://github.com/Lightricks/ComfyUI-LTXVideo/blob/master/README.md) | `c91093133fea` |
| [google-gemini/gemini-skills](https://github.com/google-gemini/gemini-skills) | [README.md](https://github.com/google-gemini/gemini-skills/blob/main/README.md) | `b09f21a56f31` |
| [n8n-io/n8n](https://github.com/n8n-io/n8n) | [README.md](https://github.com/n8n-io/n8n/blob/master/README.md) | `2d2053d58750` |
| [NoRoboto/claude-skills](https://github.com/NoRoboto/claude-skills) | [toon-explainer/SKILL.md](https://github.com/NoRoboto/claude-skills/blob/main/toon-explainer/SKILL.md) | `ad24a4d58162` |
| [janailsonf-a/kit-video-3d](https://github.com/janailsonf-a/kit-video-3d) | [AGENTE.md](https://github.com/janailsonf-a/kit-video-3d/blob/main/AGENTE.md) | `7a7fe01c82b7` |
| [codewithsiddique-04/3d-video-studio](https://github.com/codewithsiddique-04/3d-video-studio) | [SKILL.md](https://github.com/codewithsiddique-04/3d-video-studio/blob/main/SKILL.md) | `2903e5f95191` |
| [legostin/smashcut](https://github.com/legostin/smashcut) | [package.json](https://github.com/legostin/smashcut/blob/main/package.json) | `b2bc86ca8a2d` |
| [Lightricks/LTX-2](https://github.com/Lightricks/LTX-2) | [packages/ltx-pipelines/docs/pipelines.md](https://github.com/Lightricks/LTX-2/blob/main/packages/ltx-pipelines/docs/pipelines.md) | `9753d5300a82` |
| [elevenlabs/skills](https://github.com/elevenlabs/skills) | [text-to-speech/SKILL.md](https://github.com/elevenlabs/skills/blob/main/text-to-speech/SKILL.md) | `b3df511fda95` |
| [Dibakar49/claude-animation-viral-short-clips](https://github.com/Dibakar49/claude-animation-viral-short-clips) | [SKILL.md](https://github.com/Dibakar49/claude-animation-viral-short-clips/blob/main/SKILL.md) | `449f939e6f48` |
| [Comfy-Org/workflow_templates](https://github.com/Comfy-Org/workflow_templates) | [templates/video_ltx_2_audio_to_video.json](https://github.com/Comfy-Org/workflow_templates/blob/main/templates/video_ltx_2_audio_to_video.json) | `6e293cba5667` |
| [DanielSWolf/rhubarb-lip-sync](https://github.com/DanielSWolf/rhubarb-lip-sync) | [README.adoc](https://github.com/DanielSWolf/rhubarb-lip-sync/blob/master/README.adoc) | `e2bf071c78eb` |
| [google-gemini/gemini-skills](https://github.com/google-gemini/gemini-skills) | [skills/gemini-api-cli/SKILL.md](https://github.com/google-gemini/gemini-skills/blob/main/skills/gemini-api-cli/SKILL.md) | `47fd34ff73ec` |
| [janailsonf-a/kit-video-3d](https://github.com/janailsonf-a/kit-video-3d) | [tools/voz.mjs](https://github.com/janailsonf-a/kit-video-3d/blob/main/tools/voz.mjs) | `8776b6243f38` |
| [janailsonf-a/kit-video-3d](https://github.com/janailsonf-a/kit-video-3d) | [package.json](https://github.com/janailsonf-a/kit-video-3d/blob/main/package.json) | `aec8fece109a` |
| [Dibakar49/claude-animation-viral-short-clips](https://github.com/Dibakar49/claude-animation-viral-short-clips) | [engine/index.ts](https://github.com/Dibakar49/claude-animation-viral-short-clips/blob/main/engine/index.ts) | `92c534c0b236` |
| [Dibakar49/claude-animation-viral-short-clips](https://github.com/Dibakar49/claude-animation-viral-short-clips) | [package.json](https://github.com/Dibakar49/claude-animation-viral-short-clips/blob/main/package.json) | `8b76e5d3384d` |
| [Lightricks/LTX-2](https://github.com/Lightricks/LTX-2) | [packages/ltx-pipelines/src/ltx_pipelines/a2vid_two_stage.py](https://github.com/Lightricks/LTX-2/blob/main/packages/ltx-pipelines/src/ltx_pipelines/a2vid_two_stage.py) | `c0998d75dc58` |
| [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes) | [AGENTS.md](https://github.com/heygen-com/hyperframes/blob/main/AGENTS.md) | `fe741cdd2a3c` |
| [QwenLM/Qwen3-TTS](https://github.com/QwenLM/Qwen3-TTS) | [qwen_tts/inference/qwen3_tts_model.py](https://github.com/QwenLM/Qwen3-TTS/blob/main/qwen_tts/inference/qwen3_tts_model.py) | `f4d33bf3d60c` |
| [Dibakar49/claude-animation-viral-short-clips](https://github.com/Dibakar49/claude-animation-viral-short-clips) | [engine/core/lipsync.ts](https://github.com/Dibakar49/claude-animation-viral-short-clips/blob/main/engine/core/lipsync.ts) | `4661157d904a` |
| [janailsonf-a/kit-video-3d](https://github.com/janailsonf-a/kit-video-3d) | [tools/voz/gerar.mjs](https://github.com/janailsonf-a/kit-video-3d/blob/main/tools/voz/gerar.mjs) | `9d18ef6d1e82` |
| [janailsonf-a/kit-video-3d](https://github.com/janailsonf-a/kit-video-3d) | [tools/render.mjs](https://github.com/janailsonf-a/kit-video-3d/blob/main/tools/render.mjs) | `167b3c18357c` |
| [Dibakar49/claude-animation-viral-short-clips](https://github.com/Dibakar49/claude-animation-viral-short-clips) | [engine/core/safeZones.ts](https://github.com/Dibakar49/claude-animation-viral-short-clips/blob/main/engine/core/safeZones.ts) | `78ef966d4e8a` |

### Termos de busca

- AI movie agent storyboard video production
- Claude Code video skills cinematic shorts
- 3D animation agent Blender MCP
- AI video consistent characters storyboard agent
- AI short drama storyboard multi agent pipeline
- remotion skills motion graphics
- lip sync animation viseme blender
- AI storytelling video agent shorts
- 3D character motion from audio talking avatar
- open source video editing agent codex motion graphics
- Claude code 3D video shorts
