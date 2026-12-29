# Como produzir um Reel narrado em 3D

O agente trabalha como roteirista e diretor. O programa local lê as decisões dele, renderiza ou monta os planos, desenha texto animado e sincroniza o som. Não há envio automático. Para a seleção de motores, veja a [pesquisa no GitHub](pesquisa-cinema-3d.md).

## Escolha o palco

| `palco` em cinema.json | Entrada | Para que serve |
|---|---|---|
| `clipes` | Um MP4 vertical por corte | Caminho recomendado para outras empresas. O agente cria cada plano por código ou usa um gerador com referência comum. Permite trocar só um plano. |
| `externo` | `media/filme.mp4` já montado, vertical | Remontar títulos e som sem recompilar os personagens. Aceita um filme vindo de Blender, Three.js ou outro produtor de vídeo. |
| `rua` | Compilador g++ C++17 com OpenMP | Exemplo fechado de 19 s com carro coral e carta, dez planos, atuação, rua e objetos em 3D. Render por CPU, sem janela e sem GPU dedicada. Trocar o nome do personagem no JSON não muda o modelo. |

Para os três modos instale Node 22+, dependências npm, FFmpeg e FFprobe. Confira `npm run check`. No Windows, use os executáveis no PATH. O compilador só entra no modo rua. Uma distribuição MinGW-w64 com OpenMP pode atender, confira `g++ --version`. Em macOS o compilador Apple Clang padrão pode não fornecer OpenMP. Os testes desta versão foram feitos em Linux. Use Barlow Condensed Bold para reproduzir o desenho dos títulos e revise o encaixe se usar outra fonte.

## Primeira produção

1. Execute `node reel.js new episodio`. Guarde o material em `projetos/episodio/fontes/`. O [fluxo de apuração](../README.md) explica a extração. Mantenha as fontes fora do Git público.
2. Peça ao agente a apuração, três aberturas e o roteiro `historia.json`. Gere `node reel.js plan episodio`. O agente decide as falas e os movimentos. Aplique um único estilo ao elenco. Uma padaria pode ter um pão impaciente e um relógio sonolento. Uma cerâmica pode ter uma peça de argila que ainda desconhece a cor que terá ao sair do forno. Só use fatos pertinentes ao caso.
3. **Primeiro, a voz.** Use voz sintética original em `media/voz.wav` ou `media/voz.mp3`. O comando `node reel.js voz episodio` mostra a simulação para ElevenLabs. O envio exige autorização e `--enviar`. Se houver alinhamento, use `node reel.js sync episodio` e revise o arquivo proposto antes de atualizar `historia.json`. Sem alinhamento, cronometre por escuta e corrija os tempos. Ajuste o total à duração da fala, com até um segundo de respiro.
4. Execute `node reel.js decupar episodio`. Ele cria `projetos/episodio/cinema.json` uma única vez, aproveita os fatos, pendências e cortes e quebra as legendas com base nos tempos de palavras ou numa estimativa. Complete o elenco, as três aberturas e os efeitos. Ajuste quebras de linha, sincronia e duração. Use [o exemplo de cinema](../exemplo/cinema.json) como referência de campos. Esse exemplo é uma ficção separada do exemplo vetorial.
5. **Depois, a cena.** Para `clipes`, use a direção atualizada em `build/episodio/direcao.md` e coloque `media/<id>.mp4` para cada ID. Aponte o primeiro plano para a emoção do protagonista. Se preferir IA generativa, consulte os comandos de simulação `omni` no README. Os clipes devem trazer a animação facial pronta quando houver fala em quadro. Se a boca não encaixar, faça uma reação sem fala no trecho ou use voz em off.
6. Use `media/trilha.wav` ou `trilha.mp3` para música original cobrindo a duração e `media/efeitos.wav` para um banco de efeitos que o plano recorta. Mantenha só um arquivo por função. WAV tem prioridade. Escute antes e depois da mixagem, principalmente se trocar o nível de entrada da voz.
7. Execute `node reel.js cinema episodio` e depois `node reel.js cinema episodio --hd`. Veja `build/episodio/cinema-hd.mp4`, a capa PNG, o arquivo de legendas SRT, a sugestão de post e o relatório JSON. O comando mantém o estado de prévia inclusive em HD. A entrega para publicação depende da revisão. O comando separado `final` pertence ao fluxo de storyboard e não recompõe o cinema.
8. Para remontar um pacote privado já com `cinema.json` e mídia, extraia na raiz com a pasta `projetos/` preservada. Vá direto ao passo 7 com o nome correto. Assim você dispensa a geração de nova voz e as chamadas pagas.

## Convenções de montagem

- Os tempos estão em segundos. A última legenda define a duração, a partir de 1 s, com quantização em 30 fps. O programa verifica a presença de três alternativas, um sinal de impacto no começo e uma pergunta em algum momento da história. A qualidade do gancho e a exatidão da fonte exigem revisão editorial.
- `falas` contém listas como `[0, 1.5, "VOCÊ|LEMBRA?", "VOCÊ"]`. A barra vertical quebra a linha. O quarto valor opcional destaca uma linha inteira. O texto deve acompanhar a voz. Revise especialmente os cortes entre sílabas e pausas.
- `efeitos` recebe listas como `[0, 1.5, "faixa", "SABIA?"]`. Os tipos são `local`, `pergunta`, `explosao`, `faixa` e `contagem`. A contagem mostra dias e espera um número inteiro escrito como string. Use-a só para prazos em dias. Planeje as sobreposições para não ocultar olhos ou legendas.
- `sons` recebe `[início no WAV, fim no WAV, entrada no filme, ganho linear]`. Por exemplo, `[0.2, 0.7, 1.1, 0.6]` toca meio segundo de efeito a partir de 1,1 s de filme. Deixe `[]` se não houver efeitos.
- No modo `clipes`, `cortes` contém pelo menos dois itens. Para um filme de 6 s, use por exemplo `[{"id":"pergunta","de":0.2,"ate":2},{"id":"resposta","ate":6}]`. A entrada opcional `de` usa o tempo local do arquivo, enquanto `ate` marca o fim absoluto na montagem. O áudio dos vídeos é descartado. O programa normaliza os quadros e só tolera pequena diferença de proporção vertical.
- Para testar o modo `rua`, use uma pasta nova, copie apenas [cinema.json](../exemplo/cinema.json) e crie uma narração do texto com a duração indicada. O programa calcula a abertura da boca pela energia da voz a cada quadro e suaviza a transição. Não identifica os fonemas. A cache do cenário considera voz e fontes C++. Mudança de volume pode alterar a expressão.
- A câmera e os tempos do palco de rua estão em [curta.cpp](../lib/cinema/curta.cpp), o rosto e os corpos em [elenco.hpp](../lib/cinema/elenco.hpp), a projeção e luz em [stage.hpp](../lib/cinema/stage.hpp) e a tipografia em [titulos.js](../lib/cinema/titulos.js). Ao criar uma nova cena para um cliente, mantenha a arte e o código específicos na pasta privada e exporte filmes ou clipes para a montagem.

## Revisão e teste de abertura

Veja no celular em tamanho real, com interface sobreposta. Se o nome e a pergunta somem sob os controles, suba a legenda. Confira volume e pausa, direção dos olhos, contato no chão, cruzamentos, integridade dos modelos e se o último plano emenda com o início. Abra o MP4 inteiro. Um relatório de codecs não avalia esses critérios.

Para comparar duas versões, mantenha corpo, duração, capa e público tão próximos quanto possível. Varie apenas fala e imagem inicial nos primeiros segundos. Registre data, público, alcance, retenção aos 3 s quando disponível, tempo médio, conclusões, compartilhamentos e comentários por mil contas alcançadas. A conta para esta última métrica é `1000 × comentários / alcance`. Sem alcance ou métrica disponível, marque como indisponível. Trate resultados orgânicos como indícios, pois a distribuição muda. Se a abertura atrai e a retenção cai na promessa, antecipe a resposta na próxima edição.
