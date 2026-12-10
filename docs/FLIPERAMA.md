# Fliperama do Registra

A coleção fica em `/jogos.html`. O menu da página inicial abre os nove jogos, cada um em sua própria página. Todos oferecem tela cheia, recorde local e Top 10 entre dispositivos. O envio ao ranking é opcional e pede um apelido ao fim da partida.

| Jogo | Como funciona | Modos |
| --- | --- | --- |
| Corrida Jurássica | Pular, abaixar e rolar entre obstáculos do Registra em quatro cenários. A distância define o placar. | Solo |
| Pares em Órbita | Quatro pares na primeira fase, mais dois por fase até doze. Depois doze pares continuam a ser embaralhados sem limite de fases. Cada par vale 100 pontos e cada fase dá até 50 de bônus. Encerrar permite registrar a partida. | Livre, tempo por par e limite de jogadas |
| Pulso Neon | Cada rodada mantém todo o padrão e acrescenta uma tecla no fim. As rodadas 5 e 9 apresentam a quinta e a sexta teclas. A nova partida começa com um sinal diferente do anterior na mesma sessão do jogo. | Livre e tempo por tecla |
| Quiz do Registra | Banco de 126 perguntas com alternativas embaralhadas. Escolha Geral ou um dos sete temas. Cada partida tem dez perguntas, ou doze em 6×6. As equipes podem passar e repassar. | Solo, local e online de 1×1 a 6×6 |
| Duelo dos Regis | Um baralho clássico de 108 cartas, com compra, bloqueio, inversão, coringas, desafio do +4, aviso “Regi!” e disputa até 500 pontos. O número ou símbolo determina o guardião ilustrado. | De 2 a 10 participantes, com bots no solo ou pessoas no local e online |
| Truco Paulista | Baralho de 40 cartas, vira, manilhas, vaza, pedidos de truco, seis, nove e doze. Inclui mão de onze e mão de ferro. Vence o primeiro lado a chegar a 12 tentos. | Individual ou duplas, com bots no solo e mesas locais ou online |
| Templo dos Envios | Faísca usa A/D/W e Gota usa as setas. Cada personagem atravessa seu elemento, busca o próprio cristal e segue até sua porta. Há alavancas, portões e três câmaras de plataformas. | Solo com dois personagens, duo no mesmo teclado ou duo online |
| Circuito das Argolas | Um ouriço corre por três zonas com ladeiras, loops, molas, robôs e checkpoints. Segurar e soltar o giro carrega o impulso. As argolas protegem contra impactos. | Solo |
| Expedição Pokémon | Três rotas com encontros na grama, captura, equipe de até seis, recuperação no posto de campo e desafio de Dragonite. Na arena, cada participante escolhe um Pokémon e joga em turnos pela equipe. | Aventura solo e arena local ou online de 1×1 a 6×6 |

## Salas e placares

O seletor oferece Solo, Local e Online nos jogos com mesa ou cooperação. No Quiz e na arena Pokémon as formações são 1×1, 2×2, 3×3, 4×4 e 6×6. O Truco reúne dois ou quatro jogadores, o Templo reúne dois e o Duelo admite até dez. Para jogar online, o anfitrião informa o apelido, escolhe a formação e cria a sala. Os convidados entram no mesmo jogo com seu próprio apelido e o código de seis caracteres. A partida começa com as vagas preenchidas. Atualizar a aba recupera a sessão. As salas expiram após 24 horas.

No Templo, o cliente simula a física a passos de 1/60 s. Em uma sala online ele envia os comandos numerados em lotes. O servidor os executa e o cliente sincroniza a posição prevista com o estado confirmado. As partidas de cartas mostram uma mão por vez ao passar o aparelho. O servidor restringe os dados da mão online ao seu dono e às revelações previstas nas regras.

As regras compartilhadas ficam em `public/jogos/mesa-regras.js`. A função `api/salas.js` valida o participante e a jogada, atualiza a revisão usando o ETag e entrega somente a visão daquele jogador. As chaves de acesso ficam na sessão do navegador e só seus hashes ficam na sala. Os resultados online são assinados e individualizados por sala e participante, inclusive quando se reconecta para enviar o resultado. O servidor usa Blob privado com expiração de um dia para salas e sem expiração para os placares. O ranking casual dos modos offline valida o ticket, o apelido e os limites de pontuação.

`BLOB_READ_WRITE_TOKEN` é uma variável exclusiva do servidor. Os dados de produção usam `fliperama/producao/` e os de prévia usam `fliperama/` com caminhos distintos. Os históricos dos jogos descontinuados permanecem legíveis na API. O material do jogo usa sprites e capas em pixel art desenhados para o fliperama.

## Continuidade na Alpha 3.0

O código publicado fica na `main`, e a base de expansão em `feat/jogos-de-navegador`. As salas da edição anterior usam a implementação preservada em `lib/mesa-legado.cjs`. Os placares da edição nova são separados por modo e formação, e no quiz também por tema. Os jogos ficam em `public/jogos/`. Para incorporar a edição à Alpha 3.0, leve também `api/ranking.js`, `api/salas.js`, `lib/arcade-result.cjs`, os testes e as entradas da coleção e do menu. Preserve os scripts e dependências existentes na branch de destino.

Novos jogos reutilizam `fliperama.js` para tema, recorde e tela cheia, e `ranking.js` para inscrição no Top 10. Adicione novos placares com limites adequados em `api/ranking.js`. Na main, verifique a demonstração com `node scripts/sync-demo.cjs --check` e execute `node --test tests/*.test.cjs`. Na branch de expansão, execute também o typecheck e o build da fundação antes da suíte. Na prévia, teste duas sessões independentes para entrada por código, alternância de jogadores e sincronização dos resultados.
