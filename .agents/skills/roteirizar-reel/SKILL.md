---
name: roteirizar-reel
description: Transformar uma apuração ou briefing empresarial em história de Tijucas com gancho, virada, roteiro narrado, storyboard vertical, prompts de animação e convite aos comentários.
---

# Roteirizar um episódio

Ler `apuracao.md`, o briefing e [o modelo](../../../exemplo/historia.json). Criar três aberturas com impacto nos primeiros dois segundos em `roteiro.md`. Experimentar uma pergunta com objeto, uma surpresa verdadeira e uma escolha difícil. Escolher a mais específica que se entende sem som. Dar uma primeira resposta em até quatro segundos.

Preencher `ganchos.json` com material próprio, sem manter texto do exemplo. Conferir as fontes antes de marcar `verificado`. Usar `node reel.js studio gancho <slug>` para comparar. Dar notas de 0 a 2 para fidelidade, surpresa, leitura sem som, movimento e entrega da promessa. Justificar a escolha, o momento da resposta e como testá-la.

## Estrutura sugerida

- Abrir com ação. Usar como fio condutor um objeto que exista no relato, por exemplo uma chave, uma peça de cerâmica ou uma receita.
- Mostrar a situação anterior. Localizar Tijucas por um detalhe confirmado ou pelo título da série.
- Construir a virada com uma ação real, sem inventar dificuldades. Contar o que mudou e para quem. Usar o nome da empresa no momento em que ele adquire significado.
- Incluir uma pergunta curta, fácil de responder a partir da memória do espectador. Relacionar o desfecho à primeira imagem quando ajudar a história. Para Stories, propor uma enquete separada. Elementos desenhados no MP4 não recebem cliques.

## Arquivo de produção

Escrever `projetos/<slug>/historia.json`. Cada cena exige ID simples e único, `seg`, `arte`, `titulo`, `fala`, `acao` e IDs de `fatos`. O título tem até duas linhas separadas por `\n`. A fala é uma frase oral curta de uma linha. Ela será narrada e legendada. Confirmar que a locução sozinha também conte a história. Reservar de 1,5 a 15 segundos por plano, normalmente de 2 a 4. Usar quantos planos a história exigir. A homenagem pode vir depois da interação. Mirar 12 a 16 caracteres por segundo e no máximo duas linhas visíveis de legenda.

Definir em `estilo` a técnica da animação, paleta, luz, escala e elementos que não podem mudar. Em `acao`, descrever um movimento principal, enquadramento, movimento de câmera e estado final. Manter direção de tela, proporção, roupa e cor dos objetos recorrentes. Evitar texto gerado dentro das imagens. Sinalizar reconstituições e separar cor, ambiente ou figurino imaginados de alegações históricas.

Escolher a ilustração local em `arte` entre `estrada`, `papel`, `tempo`, `telefone`, `loja`, `placa` e `grafismo`. Usar grafismo neutro se o desenho puder induzir erro. Preparar uma cena específica ou um clipe para planos sem representação fiel.

Escrever `post` com uma frase complementar e a pergunta. Conferir títulos, narração e texto social contra a apuração. Executar `node reel.js plan <slug>`, corrigir avisos e revisar `build/<slug>/direcao.md`.
