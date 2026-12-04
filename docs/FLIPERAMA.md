# Fliperama do Registra

A coleção fica em `/jogos.html`. O menu da página inicial abre os sete jogos, cada um em sua própria página. Todos oferecem tela cheia, recorde local e Top 10 entre dispositivos. O envio ao ranking é opcional e pede um apelido ao fim da partida.

| Jogo | Como funciona | Modos |
| --- | --- | --- |
| Corrida Jurássica | Pular, abaixar e rolar entre obstáculos do Registra em quatro cenários. A distância define o placar. | Solo |
| Pares em Órbita | Quatro pares na primeira fase, mais dois por fase até doze. Depois doze pares continuam a ser embaralhados sem limite de fases. Cada par vale 100 pontos e cada fase dá até 50 de bônus. Encerrar permite registrar a partida. | Livre, tempo por par e limite de jogadas |
| Pulso Neon | Cada rodada mantém todo o padrão e acrescenta uma tecla no fim. As rodadas 5 e 9 apresentam a quinta e a sexta teclas. A nova partida começa com um sinal diferente do anterior na mesma sessão do jogo. | Livre e tempo por tecla |
| Quiz do Registra | Dez perguntas de dificuldade crescente sorteadas de três grupos, com alternativas embaralhadas. Em dupla há passe e repasse. Cada acerto rende de um a cinco pontos. O endereço anterior da Triagem Expressa abre o quiz. | Solo, dupla local e dupla online |
| Duelo dos Regis | Combine número, poder ou elemento, ative os seis guardiões e chame Regice ao ficar com uma carta. A mão do outro jogador fica oculta. | Solo contra o computador, dupla local passando o aparelho e dupla online |
| Templo dos Envios | Faísca e Gota recuperam cristais, ativam os interruptores um do outro e chegam às saídas de três câmaras. O movimento é por casas, com saltos de duas casas. | Solo com controle da dupla, dupla local e dupla online |
| Circuito das Argolas | Corra em ambas as direções, salte sobre fendas, recolha todas as argolas e atravesse o portal antes do fim do tempo. As voltas aumentam a distância até quinze plataformas. | Solo contra o relógio |

## Salas e placares

Em Dupla online, um jogador cria a sala. O parceiro abre o mesmo jogo no outro aparelho, escolhe Dupla online e digita o código de seis caracteres. Cada sala admite duas pessoas, expira após 24 horas e pode ser encerrada por um participante. Atualizar a página na mesma aba recupera a sessão enquanto ela estiver válida. O templo sincroniza movimentos discretos, com atualização automática do parceiro a cada dois segundos. Nas mesas de quiz e cartas, o intervalo é de 3,5 segundos. A aba oculta suspende as consultas periódicas.

As regras compartilhadas ficam em `public/jogos/mesa-regras.js`. A função `api/salas.js` valida o participante e a jogada, atualiza a revisão usando o ETag e entrega somente a visão daquele jogador. As chaves de acesso ficam na sessão do navegador e só seus hashes ficam na sala. Os resultados online são assinados e individualizados por sala e participante, inclusive quando se reconecta para enviar o resultado. O servidor usa Blob privado com expiração de um dia para salas e sem expiração para os placares. O ranking casual dos modos offline valida o ticket, o apelido e os limites de pontuação.

`BLOB_READ_WRITE_TOKEN` é uma variável exclusiva do servidor. Os dados de produção usam `fliperama/producao/` e os de prévia usam `fliperama/` com caminhos distintos. Os históricos dos jogos descontinuados permanecem legíveis na API. O material do jogo usa sprites e capas em pixel art desenhados para o fliperama.

## Continuidade na Alpha 3.0

O código publicado fica na `main`, e a base de expansão em `feat/jogos-de-navegador`. Os jogos ficam em `public/jogos/`. Para incorporar a edição à Alpha 3.0, leve também `api/ranking.js`, `api/salas.js`, `lib/arcade-result.cjs`, os testes e as entradas da coleção e do menu. Preserve os scripts e dependências existentes na branch de destino.

Novos jogos reutilizam `fliperama.js` para tema, recorde e tela cheia, e `ranking.js` para inscrição no Top 10. Adicione novos placares com limites adequados em `api/ranking.js`. Na main, verifique a demonstração com `node scripts/sync-demo.cjs --check` e execute `node --test tests/*.test.cjs`. Na branch de expansão, execute também o typecheck e o build da fundação antes da suíte. Na prévia, teste duas sessões independentes para entrada por código, alternância de jogadores e sincronização dos resultados.
