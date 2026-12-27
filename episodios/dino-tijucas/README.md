# O Dino de Tijucas · V3

**Criação do vídeo por Anderson Marques Vieira**<br>
59,8 segundos · 1080 × 1920 · 30 quadros por segundo · 1.794 quadros

Os [28 planos em 3D](filme3d/planos) já estão renderizados. Dá para retomar a montagem em outro computador sem instalar o Blender e sem recompilar o filme.

[Arquivos para download](https://github.com/evydenciaa/videos/releases/tag/dino-tijucas-3d-v3) · [Guia de edição](filme3d/LEIA-ME.md) · [Roteiro](roteiro.md) · [Legenda para o post](post.txt)

<p>
  <img src="previas/dino.png" width="238" alt="Prévia da abertura aos 3,3 segundos">
  <img src="previas/nilton.png" width="238" alt="Nilton José Fagundes na janela do carro aos 15,2 segundos">
</p>

## Baixar ou montar na nuvem

- Para editar, baixe o [projeto V3 em ZIP](https://github.com/evydenciaa/videos/archive/refs/tags/dino-tijucas-3d-v3.zip) ou clone o repositório. A V1 fica separada nos arquivos da versão original.
- Para uma nova montagem no GitHub, abra [Actions · Montar O Dino de Tijucas](https://github.com/evydenciaa/videos/actions/workflows/dino-tijucas.yml). Com acesso de escrita, clique em **Run workflow**, selecione o ramo que contém suas edições e confirme. Abra a execução concluída e baixe **Dino-de-Tijucas-V3** em **Artifacts**.
- A montagem usa os planos já renderizados. Se modificar as cenas em C++, renderize os planos afetados, confira o resultado e atualize os arquivos correspondentes em `filme3d/planos/` antes de disparar a montagem.

## Montar em outro computador

Baixe e extraia o código-fonte completo da versão V3. Instale Node.js 22 ou superior e FFmpeg com libx264 e AAC. Confirme que os comandos `ffmpeg` e `ffprobe` estão disponíveis no terminal. Na raiz do repositório, onde fica `package.json`, execute uma linha de cada vez.

```sh
npm ci
npm run dino
```

O vídeo com voz, trilha, efeitos, fotos, legendas animadas e créditos fica em **`episodios/dino-tijucas/filme3d/out/Dino_de_Tijucas_3D.mp4`**. Para levar a imagem a um editor, use `npm run dino -- --so-juntar` no lugar do segundo comando. O arquivo `out/limpo.mp4` fica pronto sem recodificar o 3D.

## Conferência da montagem

| Tempo | O que conferir |
| --- | --- |
| 14,23–15,87 s | Na viagem por Santo Amaro da Imperatriz, o [retrato colorido](fontes/recorte.md) de Nilton José Fagundes aparece na janela quando o Dino diz o nome e o apelido “Gordo”. |
| 21,67–23,00 s | A foto de Nilton com o Dino aparece na fala “Segundo o Nilton”. |
| 51,70–54,87 s | O corte da menina para a adulta repete a pose no rabinho. Essa sequência também está no [arquivo Blender](filme3d/Praca_do_Dino.blend). |
| 56,07–59,80 s | A pergunta final acompanha o crédito de Anderson Marques Vieira. |

A voz do Dino é fictícia, gerada com o Sound e editada em três tomadas. Pode haver uma pequena mudança de timbre entre elas. A viagem, o cheque e a construção são reconstituições artísticas. A [apuração](apuracao.md) e as [referências](fontes/referencias.json) registram as fontes.

Use o [SRT](filme3d/Dino_de_Tijucas.srt) para os tempos de fala. [historia.json](historia.json) e [cinema.json](cinema.json) guardam o planejamento anterior à montagem e podem ter tempos e indicações de mídia diferentes.
