# Escolhas para a série

**Critério principal** — partir de entrevistas longas, testar uma narrativa curta e conseguir mudar uma frase sem pagar novamente por todas as cenas. O agente cuida da interpretação. Uma lista de cenas em JSON separa os fatos, o texto, a direção visual e a montagem. O mesmo plano serve para testar um desenho, importar um clipe do Flow ou pedir um clipe pela API.

## O que usar e quando

| Projeto ou guia | O que resolve | Decisão para esta base |
|---|---|---|
| [Social Content Studio](https://github.com/VirtuousVictor/social-content-studio) | Apuração, formatos sociais, roteiro e prompts | Referência para separar evidências, ganchos e legenda do post. O fluxo local acrescenta minutagem e incertezas. |
| [Video Production Skills](https://github.com/sb-dev/video-production-skills) | Planejamento, continuidade e avaliação por plano | Adotar a prova de uma cena e revisão por etapa. Nenhuma dependência de Replicate. |
| [Take](https://github.com/XucroYuri/take) | Agente, CLI e MCP para storyboard e produção de cinema | Avaliar em projetos longos com muitos personagens. Para episódios curtos, o roteiro local já organiza a fila de planos. |
| [Gemini API Skills](https://github.com/google-gemini/gemini-skills) e [Gen AI SDK](https://github.com/googleapis/python-genai) | Ferramentas oficiais, análise de links públicos e vídeo generativo | Referência de integração. O adaptador usa HTTP diretamente. O modo local funciona sem credenciais. |
| [ElevenLabs Skills](https://github.com/elevenlabs/skills) | Voz e transcrição | Integração opcional de [voz com marcações por caractere](https://elevenlabs.io/docs/api-reference/text-to-speech/convert-with-timestamps). Não clonar entrevistados. |
| [youtube-transcript-api](https://github.com/jdepoix/youtube-transcript-api) e [faster-whisper](https://github.com/SYSTRAN/faster-whisper) | Legendas acessíveis e reconhecimento de fala em arquivo local | Usar legendas primeiro. Conferir nomes e datas. Se necessário transcrever uma cópia autorizada em português. |
| [PySceneDetect](https://github.com/Breakthrough/PySceneDetect) | Detectar mudanças de plano em material filmado | Útil para material de apoio. Uma entrevista pode conter a melhor passagem sem nenhuma troca de câmera. |
| [Canvas para Node](https://github.com/Brooooooklyn/canvas) e [FFmpeg](https://ffmpeg.org/documentation.html) | Animação vetorial, edição, legendas embutidas e controle do arquivo | Caminho implementado e testado. Apenas uma dependência direta do npm, sem navegador para renderizar. |
| [HyperFrames](https://github.com/heygen-com/hyperframes) e [guia para Codex](https://github.com/heygen-com/hyperframes/blob/main/docs/guides/with-codex.mdx) | Animações em HTML, CSS e JS e exportação local | Boa evolução quando a equipe quiser editar cenas visualmente com tecnologias web. |
| [Remotion Skills](https://github.com/remotion-dev/skills) | Composição em React e automação com componentes | Escolher se a série passar a exigir várias identidades, layouts e composição interativa. Conferir [licenciamento](https://www.remotion.dev/docs/license) para a equipe. |
| [ComfyUI](https://github.com/Comfy-Org/ComfyUI) | Fluxos de geração por nós e modelos locais | Considerar depois de medir VRAM, tempo de geração e licenças dos modelos disponíveis. Importar somente o MP4 pronto. |

## Decisões verificáveis

- O [Codex](https://developers.openai.com/codex/skills/) e o [Antigravity](https://antigravity.google/docs/skills/?tab=ide) reconhecem skills da raiz em `.agents/skills`. As [regras do Antigravity](https://antigravity.google/docs/rules/?tab=ide) também reconhecem `AGENTS.md`. Os três arquivos de instruções da série foram escritos para este projeto. Não há instalação global de pacotes de skills.
- O guia de [vídeo do Google](https://ai.google.dev/gemini-api/docs/video) encaminha geração de clipes para [Gemini Omni Flash](https://aistudio.google.com/docs/omni). O adaptador segue o formato de interações, pede formato vertical e lê o MP4 dos passos de saída. [Análise multimodal de URLs públicas](https://aistudio.google.com/docs/video-understanding#youtube) é outra possibilidade quando há permissão para usar a API. Essa análise remota não faz parte do extrator de texto.
- O piloto local valida a montagem, a leitura do formato de roteiro e a conferência do arquivo. A qualidade do movimento generativo, o timbre da voz, o preço e a latência dependem de teste real com o fornecedor. Não há comparação medida de velocidade ou de custo entre os renderizadores alternativos.

## Como escolher a próxima melhoria

Para cada episódio registre no projeto privado tempo de edição, segundos solicitados aos modelos, custo efetivo, cenas refeitas e razão do retrabalho. Após publicação autorizada, compare retenção nos primeiros segundos, conclusão, compartilhamentos e comentários com lembranças reais. Teste uma abertura por vez mantendo o resto do vídeo constante. Se o problema for compreensão, ajuste o texto antes de investir em novos clipes.
