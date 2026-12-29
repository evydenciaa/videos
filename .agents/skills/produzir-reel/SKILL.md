---
name: produzir-reel
description: Montar e conferir Reels a partir de historia.json, com prévia local, cenas opcionais de Flow ou Gemini Omni, narração, trilha, legendas, aprovação e exportação MP4.
---

# Revisão de filme 3D

Para uma entrega já montada, use a revisão e o mestre da ficha. Rode `node reel.js studio qa <mp4> --completo`, compare as duas pontas e as emendas com o SRT, ouça em mono e veja também sem som. Revise a pergunta inicial e sua resposta, a legibilidade em celular, os créditos, as fontes e as permissões. A entrega leve mantém o mesmo corte. Corrija apenas as camadas afetadas e registre o resultado em privado. O restante deste guia se aplica ao storyboard vetorial.

# Produzir e revisar

1. Rodar `npm run check`, `node reel.js plan <slug>` e `node reel.js preview <slug>`. Corrigir textos longos. Verificar a abertura, as junções e o encerramento. O desenho padrão é uma prévia quando não representa a empresa.
2. Apresentar o roteiro, as pendências, a quantidade de cenas que precisam de geração e o que pode ser feito com material próprio. Selecionar um plano difícil para teste antes de ampliar uma produção paga. Ler [o guia de operação](../../../README.md). Nenhum gasto sem autorização para o provedor, os dados e o escopo.
3. Depois de travar o texto, colocar a locução autorizada em `media/voz.wav` ou `voz.mp3`. Se houver tempos ElevenLabs, executar `node reel.js sync <slug>`, revisar `sincronizada.json` e aplicar em `historia.json` antes de gerar vídeo. Conferir sílabas, pausas, nomes e pronúncia de Tijucas. Só admita silêncio como rascunho ou quando solicitado. Para o episódio 3D com voz use o [modo cinema](../dirigir-cinema-3d/SKILL.md). Usar música própria ou autorizada no tempo do vídeo.
4. Gerar só os planos necessários. Usar o prompt de `direcao.md` no Flow ou simular `node reel.js omni <slug> <id>`. O envio real exige `--enviar`. Manter a mesma referência autorizada quando houver. Se o provedor demorar ou falhar, conferir o recibo antes de repetir. Salvar cada clipe em `media/<id>.mp4`. O áudio do clipe é descartado.
5. Renderizar novamente. Conferir cortes em tela pequena com e sem som, área das legendas, grafias, identidade visual, continuidade, sincronismo, licenças e autoria. Inspecionar `previa-qa.json` e informar o que mudou. O controlador checa estrutura, duração e decodificação. Uma escuta humana ainda é necessária para avaliar a mixagem.
6. Depois da aprovação expressa da versão atual, resolver as pendências e registrar as escolhas de áudio e ilustração em `build/<slug>/revisao.json`. Se mudar algo no roteiro ou mídia, gerar nova prévia e obter revisão atualizada. Executar `node reel.js final <slug>` e conferir o MP4, a capa e as legendas. Não publicar automaticamente.
