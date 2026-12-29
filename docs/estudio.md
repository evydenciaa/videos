# Operar o Em Tijucas

Use a raiz deste repositório no Codex ou no Antigravity. Abra [AGENTS.md](../AGENTS.md) se a leitura automática estiver desativada. Meta de entrada de até 4 mil caracteres para guia e ficha. Consulte as fontes que a tarefa exigir. Registre caracteres separadamente dos tokens efetivamente medidos.

## Primeiro uso

```powershell
npm ci
npm run check
node reel.js studio diagnostico
npm run demo
```

Node 22+, Python 3.10+ e FFmpeg com ffprobe, libx264 e AAC. O comando `studio` aceita `EM_PYTHON` para escolher o executável. O storyboard fictício funciona sem Drive ou serviço de voz. Só o palco `rua` exige g++ com OpenMP. O diagnóstico informa executáveis no PATH. Um editor instalado precisa abrir o projeto e executar uma tarefa para validar sua integração.

## De um pedido à revisão

1. `node reel.js new minha-historia` cria a pasta privada. Atualize `estado.json` com `step` (apuracao, roteiro, cinema ou revisao), `next`, `state`, `revision` e decisões breves em `decisions`. A ficha do acervo representa a revisão empacotada.
2. Consulte `node reel.js studio buscar minha-historia --termo "primeiro carro"`. O índice local lê SRT, VTT, JSONL, TXT, CSV e Markdown. Retorna até cinco trechos com arquivo, linha e tempo quando disponível. Arquivos alterados são reindexados por tamanho e data. Em caso de troca preservando ambos, recrie o índice privado. Escute o intervalo antes de usar. Registre pessoa, data, autorização, dúvidas e recriações. Não transforme relato atribuído em citação inventada.
3. Substitua todos os exemplos de `ganchos.json`. Pontue cada opção de 0 a 2 em fidelidade, surpresa, compreensão no mudo, movimento e resposta. Marque `verificado` só após conferir a fonte. `node reel.js studio gancho minha-historia` ordena as opções com fidelidade plena, fonte conferida e entrega possível. Registre a escolha e o momento da resposta. A nota é editorial, sem previsão de audiência.
4. Escreva `historia.json`. Execute `node reel.js plan minha-historia`. Fixe a locução autorizada, confira pronúncias e pausas, atualize os tempos e use `node reel.js decupar minha-historia`. Complete `cinema.json` conforme o [guia de cinema](cinema-3d.md). Observe abertura, plano mais difícil e virada em prévia. Confira personagens, épocas, medidas relativas, sombras, eixo, apoio e movimentos. A interação deve ter uma resposta no filme. Botões funcionais ficam no player.
5. `node reel.js cinema minha-historia` para revisão. `node reel.js cinema minha-historia --hd` para o mestre privado. Os projetos anteriores mantêm seus próprios motores e instruções. Um filme pode terminar na reação ou na homenagem. Ajuste a duração à história e teste a leitura da capa no recorte vertical.
6. `node reel.js studio qa build/minha-historia/cinema-hd.mp4 --completo` verifica imagem, áudio, sincronismo, FPS, decodificação, pausas e volume pós-codificação. Use `--quadros 900` se o corte previsto tiver 900 quadros. Referências de mixagem próximas a −14 LUFS e pico até −1,5 dBTP. Ouça em mono e confira a versão muda. Uma pausa intencional pode ser sinalizada. Compare o SRT com início, emendas e última fala.
7. Revise o filme inteiro, capa, legendas, post, créditos, fontes e pendências. Para uma cópia leve idêntica em cortes use `ffmpeg -n -i mestre.mp4 -vf scale=540:960 -c:v libx264 -crf 18 -c:a copy -movflags +faststart celular.mp4`. Registre como revisão privada. Aprovação editorial, uso de arquivo real e publicação são decisões distintas. Se houver métricas autorizadas, compare retenção, conclusão e compartilhamentos entre histórias semelhantes.

## Revisão incremental

`cinema` separa o áudio das composições em `build/<slug>/camadas`. Um clipe corresponde a um bloco. No filme externo a divisão ocorre a cada dez segundos. A chave inclui fontes, versões das ferramentas, entrada, tempos e os grafismos visíveis. O MP4 é verificado pelo conteúdo antes de ser reutilizado. Um título local muda só os blocos atingidos e a saída dependente. Mudar a voz exige nova mixagem e revisar marcações. A demonstração animada também usa a intensidade da voz. Mudanças globais de fonte ou temporização podem afetar vários blocos.

Use uma pasta de trabalho por revisão. Um bloqueio evita duas composições do mesmo episódio em paralelo. Se a máquina desligar no meio do trabalho, confira se o PID em `.cinema.lock` ainda está renderizando antes de retirar um bloqueio órfão. Não use caches como única cópia de um original. Para motores Python, `lib/camadas.py` oferece `stage`. Declare cada modelo, textura e código usado na cena, configurações, dispositivo, fontes e versão do renderizador. Gere no temporário fornecido e valide antes de registrar. Meça CPU, GPU, memória e disco antes de aumentar a concorrência.

## Recuperação sob demanda

Aponte `EM_ACERVO` para a pasta privada sincronizada de sua conta, fora do repositório. Confirme conta, restrição de acesso, cota livre e sincronização. Prefira arquivos sob demanda com a área de edição no disco local. O modo de espelhamento pode baixar todo o conteúdo por conta própria. Não use credenciais em comandos ou fichas.

```powershell
$env:EM_ACERVO = 'G:\Meu Drive\Em Tijucas'
node reel.js studio listar
node reel.js studio status minha-historia --rev v1-0123456789ab
node reel.js studio simular minha-historia --grupo projeto --grupo plano-01
node reel.js studio recuperar minha-historia --grupo projeto --grupo plano-01
node reel.js studio conferir minha-historia --grupo plano-01
```

Troque o exemplo pela revisão retornada em `listar`. Se houver mais de uma, passe `--rev` em cada operação do acervo. Os grupos são definidos na ficha. Use `--arquivo caminho/relativo` para uma dependência específica ou repita o parâmetro. Sem filtros, o episódio inteiro é selecionado. Para restaurar em outra raiz passe `--destino`. `simular` verifica arquivos locais e estima os bytes de pacotes necessários. Os pequenos são agrupados por categoria, vídeos permanecem independentes. `recuperar` só grava material ausente, valida SHA-256, preserva edições divergentes e permite repetir uma operação interrompida. Confira os scripts recuperados antes de executá-los.

## Guardar uma edição

Em `projetos/minha-historia/acervo.json` selecione explicitamente os arquivos. Inclua fontes, direitos, roteiro, ferramentas específicas, referências, áudio, materiais de versões anteriores reutilizados, planos da última versão íntegra, filmes finais e legendas. Liste os ativos de cada etapa. Preserve todos os originais locais. Não inclua instalações, segredos, chaves, configurações de conta ou caches. A lista é privada e deve ser revisada, inclusive código e conteúdo de pacotes.

```json
{
  "slug": "minha-historia", "revision": "v1", "step": "revisao",
  "state": "revisão privada", "next": "Conferir o título do primeiro plano",
  "master": "build/minha-historia/cinema-hd.mp4",
  "files": [
    {"path":"projetos/minha-historia/cinema.json", "group":"projeto"},
    {"path":"projetos/minha-historia/media/abertura.mp4", "group":"plano-01"},
    {"path":"build/minha-historia/cinema-hd.mp4", "group":"finais"}
  ]
}
```

1. `node reel.js studio ficha minha-historia` calcula tamanhos e hashes em `.estudio/`. Para nova versão use outra revisão na seleção e `--rev v2` em `ficha` e `arquivar` para conservar a anterior.
2. `node reel.js studio arquivar minha-historia` copia a seleção verificada para uma revisão identificada por conteúdo. Reutiliza pacotes íntegros da mesma revisão e recusa sobrescrever um pacote divergente. Cada revisão completa é independente. Planeje espaço adicional. A presença local de `acervo.json` sinaliza a conclusão da cópia local.
3. Aguarde o Drive. Confira a existência remota e recupere em outra instalação usando `recuperar`. Compare o mestre, o áudio, os planos e os hashes. Só então marque a cópia remota como confirmada no relatório privado. Em caso de conflito, mantenha ambas as versões e retome a última validada. Nenhuma exclusão automática.

## Dependências opcionais

Motores OpenGL legados em Windows podem usar o ambiente de referência em [requirements-estudio.txt](../requirements-estudio.txt) com Python 3.13. Teste OpenGL 3.3 e as fontes da edição. Para alinhamento local com `lib/voz_local.py`, instale faster-whisper 1.2.1 e defina `EM_WHISPER` com uma pasta já convertida. Usa CPU por padrão. Para CUDA configure `EM_DISPOSITIVO=cuda` e `EM_MODELOS` se as bibliotecas locais estiverem em `gpu/nvidia` nessa raiz. Para o teste opcional de um player, instale Playwright no ambiente local, com Chrome ou `EM_BROWSER` compatível. O clone público não precisa dessas dependências.

## Antes do GitHub

Execute `npm test`, `python -m unittest discover -s tests`, `npm run smoke`, `git diff --cached --name-only`, `git diff --cached --check` e `python lib/publico.py`. Confira o diff por inteiro. A triagem conservadora não detecta toda informação pessoal. `npm run validar` reúne a conferência de dependências e os três testes em uma máquina com `python` no PATH. O [modelo de integração](estudio.actions.yml) usa amostras sintéticas, sem credencial de produção. Ele só ficará ativo quando uma conta com permissão de workflows o adicionar em `.github/workflows/estudio.yml`. O fluxo existente do Dino é independente. Mantenha o histórico autorizado do Dino. Os arquivos de produção privados e seus relatórios ficam fora dos commits.
