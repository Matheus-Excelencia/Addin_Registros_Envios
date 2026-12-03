# Fliperama do Registra

Os jogos do site ficam em `public/jogos/`. A entrada pública é `/jogos.html`, e o menu do site fica em `public/index.html`. Os arquivos soltos na raiz do repositório são anteriores a esta versão. A Vercel serve o conteúdo de `public/` e a função em `api/ranking.js`.

| Jogo | Progressão | Ranking |
| --- | --- | --- |
| Corrida Jurássica | Aceleração gradual, quatro cenários e obstáculos de chão e de três alturas | Distância em metros |
| Pares em Órbita | 4, 6 e 8 pares, com mudanças automáticas de fase | Pontos em Livre, Tempo por par e Jogadas limitadas |
| Pulso Neon | Nova sequência com um sinal adicional por rodada, mais rápida nas rodadas 5 e 9 | Rodadas completas, separadas por modo |
| Triagem Expressa | Encaminhamento para E-mail, SMS ou URA, três chances e dificuldade por nível | Acertos, em Livre ou Contra o relógio |
| Confere ou Corrige | Comparação de quantidade crescente de campos do registro | Acertos, em Livre ou Contra o relógio |

## Manutenção e Alpha 3.0

A branch de desenvolvimento do Fliperama é `feat/jogos-de-navegador`. A versão pública fica na `main`. O Fliperama é uma expansão do site com ciclo próprio. O suplemento, o manifesto do Office e o SSO têm versionamento independente. Para incorporar esta edição à Alpha 3.0, partir da versão do Fliperama registrada na main, mantendo as dependências e os scripts de fundação que já existirem na branch de destino.

Para um novo jogo, criar sua página e lógica em `public/jogos/`, adicionar capa e links à coleção e ao menu. Reutilizar `fliperama.js` para tema, recorde local e tela cheia, `desafios.js` para sorteio e relógio, e `ranking.js` para a partida identificada por apelido. Registrar cada novo modo no servidor, com limites de pontuação adequados e testes. A tela cheia tem uma alternativa que expande a área do jogo em navegadores sem suporte à API nativa.

O Top 10 usa a Vercel Function `/api/ranking` e armazenamento Blob privado. A variável de servidor `BLOB_READ_WRITE_TOKEN` é necessária nos ambientes utilizados. Produção usa o prefixo `fliperama/producao/v1/`. A prévia usa `fliperama/v1/`. Os placares anteriores de memória continuam legíveis pela API. Antes de promover uma expansão, verificar em prévia dois navegadores independentes, teclado, toque, limites de tempo, colisões, progressão e tela cheia. Na main, executar `node scripts/sync-demo.cjs --check` e `node --test tests/*.test.cjs`; na fundação, executar também os scripts de TypeScript do projeto.
