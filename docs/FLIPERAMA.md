# Fliperama do Registra

A coleção fica em `/jogos.html`. O menu da página inicial agrupa os nove jogos em Aventura, Mesa e Clássicos. Cada categoria mostra três atalhos. A tela cheia inclui a partida, seu placar e seus comandos. Quando o navegador não permite a tela cheia nativa, o jogo ocupa a área disponível da página.

Corrida Jurássica, Pares em Órbita, Pulso Neon, Quiz do Registra e Lobo do Eclipse oferecem recorde local e Top 10 entre dispositivos. O envio ao ranking é opcional e pede um apelido ao fim da partida. As mesas de cartas, o Templo e o Atlas exibem o resultado da partida e preservam seus históricos anteriores na API.

| Jogo | Como funciona | Modos |
| --- | --- | --- |
| Corrida Jurássica | Pular, abaixar e rolar entre obstáculos do Registra em quatro cenários. A distância define o placar. | Solo |
| Pares em Órbita | Quatro pares na primeira fase, mais dois por fase até doze. Depois doze pares continuam a ser embaralhados sem limite de fases. Cada par vale 100 pontos e cada fase dá até 50 de bônus. Encerrar permite registrar a partida. | Livre, tempo por par e limite de jogadas |
| Pulso Neon | Cada rodada mantém todo o padrão e acrescenta uma tecla no fim. As rodadas 5 e 9 apresentam a quinta e a sexta teclas. A nova partida começa com um sinal diferente do anterior na mesma sessão do jogo. | Livre e tempo por tecla |
| Quiz do Registra | Banco de 126 perguntas com alternativas embaralhadas. Escolha Geral ou um dos sete temas. Cada partida tem dez perguntas, ou doze em 6×6. As equipes podem passar e repassar. | Solo, local e online de 1×1 a 6×6 |
| Duelo dos Regis | Um baralho clássico de 108 cartas, com compra, bloqueio, inversão, coringas, desafio do +4, aviso “Regi!” e disputa até 500 pontos. O número ou símbolo determina o guardião ilustrado. | De 2 a 10 participantes, com bots no solo ou pessoas no local e online |
| Truco Paulista | Baralho de 40 cartas, vira, manilhas, vaza, pedidos de truco, seis, nove e doze. Inclui mão de onze e mão de ferro. Vence o primeiro lado a chegar a 12 tentos. | Individual ou duplas, com bots no solo e mesas locais ou online |
| Templo dos Envios | Faísca usa A/D/W e Gota usa as setas. Cada personagem atravessa seu elemento, busca o próprio cristal e segue até sua porta. Há alavancas, portões e três câmaras de plataformas. | Solo com dois personagens, duo no mesmo teclado ou duo online |
| Lobo do Eclipse | Corra pelas três zonas com ladeiras, loops, molas, robôs e marcos de retorno. As argolas protegem contra impactos. A cada terceiro ato, salte três vezes no topo da máquina do Agente Rocha para liberar o portal. | Solo |
| Pokémon — Atlas da Aurora | Três rotas com encontros na grama, captura, equipe de até seis, recuperação no posto de campo e desafio de Dragonite. Na arena, cada participante escolhe um Pokémon e joga em turnos pela equipe. | Aventura solo e arena local ou online de 1×1 a 6×6 |

## Toque e movimento

- No Templo dos Envios, arraste para os lados e deslize para cima ou toque para saltar. No mesmo aparelho, use a metade esquerda para Faísca e a direita para Gota. Online, a tela toda controla seu personagem. O salto aceita o comando na saída de uma borda ou pouco antes do pouso. Segurar o comando aumenta a altura.
- Em Lobo do Eclipse, arraste para correr, toque ou deslize para cima para saltar e deslize para baixo para carregar o giro. Na Corrida Jurássica, toque para pular, arraste para baixo e segure para se abaixar ou deslize para o lado para rolar.
- Nas mesas, toque na carta ou deslize para cima para jogá-la. Arraste a mão na horizontal para consultar mais cartas.
- No Atlas, toque numa trilha para caminhar até o destino ou deslize para dar um passo. A aventura solo é salva no navegador em `registra.atlas.solo.v1`. “Nova aventura” pede confirmação e só substitui a partida salva ao escolher o inicial. A conclusão encerra o salvamento. O modo arena usa as regras de equipes.
- As aventuras são jogos em JavaScript e Canvas 2D. Os endereços `argolas.html` e `expedicao.html` foram mantidos.

## Salas e placares

O seletor oferece Solo, Local e Online nos jogos com mesa ou cooperação. No Quiz e na arena Pokémon as formações são 1×1, 2×2, 3×3, 4×4 e 6×6. O Truco reúne dois ou quatro jogadores, o Templo reúne dois e o Duelo admite até dez. Para jogar online, o anfitrião informa o apelido, escolhe a formação e cria a sala. Os convidados entram no mesmo jogo com seu próprio apelido e o código de seis caracteres. A partida começa com as vagas preenchidas. Atualizar a aba recupera a sessão. As salas expiram após 24 horas.

No Templo, o cliente simula a física a passos de 1/60 s. Em uma sala online ele envia os comandos numerados em lotes. O servidor os executa e o cliente sincroniza a posição prevista com o estado confirmado. As partidas de cartas mostram uma mão por vez ao passar o aparelho. O servidor restringe os dados da mão online ao seu dono e às revelações previstas nas regras.

As regras compartilhadas ficam em `public/jogos/mesa-regras.js`. A função `api/salas.js` valida o participante e a jogada, atualiza a revisão usando o ETag e entrega somente a visão daquele jogador. As chaves de acesso ficam na sessão do navegador e só seus hashes ficam na sala. Os resultados online são assinados e individualizados por sala e participante, inclusive quando se reconecta para enviar o resultado. O servidor usa Blob privado com expiração de um dia para salas e sem expiração para os placares. O ranking casual dos modos offline valida o ticket, o apelido e os limites de pontuação.

`BLOB_READ_WRITE_TOKEN` é uma variável exclusiva do servidor. Os dados de produção usam `fliperama/producao/` e os de prévia usam `fliperama/` com caminhos distintos. Os históricos dos jogos descontinuados permanecem legíveis na API. O material do jogo usa sprites e capas em pixel art desenhados para o fliperama.

## Continuidade na Alpha 3.0

O código publicado fica na `main`, e a base de expansão em `feat/jogos-de-navegador`. As salas da edição anterior usam a implementação preservada em `lib/mesa-legado.cjs`. Os placares da edição nova são separados por modo e formação, e no quiz também por tema. Os jogos ficam em `public/jogos/`. Para incorporar a edição à Alpha 3.0, leve também `api/ranking.js`, `api/salas.js`, `lib/arcade-result.cjs`, os testes e as entradas da coleção e do menu. Preserve os scripts e dependências existentes na branch de destino.

Novos jogos reutilizam `fliperama.js` para tema e tela cheia. Em jogos com pontuações comparáveis, use também o recorde local e `ranking.js` para inscrição no Top 10. Adicione novos placares com limites adequados em `api/ranking.js`. Na main, verifique a demonstração com `node scripts/sync-demo.cjs --check` e execute `node --test tests/*.test.cjs`. Na branch de expansão, execute também o typecheck e o build da fundação antes da suíte. Na prévia, teste duas sessões independentes para entrada por código, alternância de jogadores e sincronização dos resultados.

## Fliperama Retrô

A sala em `public/retro.html` tem dois acessos, pelo menu do início e pela coleção em `jogos.html`. Ao integrar à Alpha 3.0, leve também a pasta `public/retro/`, os estilos dos dois acessos e `tests/fliperama-retro.test.cjs`. O acervo retrô é independente das nove experiências do fliperama principal. Não usa login, planilhas, API de ranking ou salas.

### Jogar aqui

A seleção inicial tem 16 jogos independentes de Game Boy e Game Boy Color. As capas são ilustrações próprias. Ao escolher um título, o navegador carrega o cartucho local compactado em gzip, valida o SHA-256 dos bytes originais e inicia uma instância de binjgb em WebAssembly. O emulador vem de [binjgb](https://github.com/binji/binjgb), com os arquivos de execução de [sua demonstração](https://binji.github.io/binjgb/). As versões dos jogos constam no [acervo do gbdev](https://github.com/gbdev/database/tree/d345ef2a03a97ede6977c7130e7055e065afa87d). Os créditos de código, som, ilustrações e fonte estão em `retro/CREDITOS.txt`, `retro/motor/LICENSE.txt` e `retro/OFL.txt`.

- Use um navegador recente em HTTPS ou localhost com WebAssembly, Web Crypto e DecompressionStream. Sirva os arquivos .cart como binários sem aplicar o cabeçalho Content-Encoding ao gzip interno.
- No teclado use as setas para mover, X para A, Z para B, Enter para Start, Shift para Select e P para pausar. Em tela sensível ao toque o direcional aceita arraste e os botões permitem multitoque. Há suporte a gamepad de mapeamento padrão. A tela cheia inclui o jogo e os controles. Sem a API de tela cheia, o console ocupa a área visível da aba.
- Favoritos, recentes e som usam localStorage no prefixo `registra.retro.`. O IndexedDB `registra.retro` armazena a partida a cada 15 segundos, ao pausar ou fechar pelo botão. A chave inclui a versão, o ID e o hash do jogo. Limpar os dados do navegador remove esse progresso. Se o armazenamento estiver bloqueado, o jogo ainda pode abrir. Não há sincronização entre aparelhos.
- Para incluir um jogo, verifique a licença de distribuição do cartucho e dos recursos. Preserve o original, registre a procedência e todos os créditos e adicione o jogo a `jogos.json`. Inclua uma capa WebP e um arquivo gzip com extensão .cart na pasta `jogos/`, com o mesmo ID. O SHA-256 em JSON corresponde ao cartucho descompactado. Atualizações incompatíveis do formato de salvamento exigem nova versão de chave.

### Catálogos e pedidos de remoção

O arquivo `catalogos.json` reúne nove sites. As 382 referências da seleção inicial são títulos das páginas consultadas, com possíveis repetições entre sites. Cada catálogo informa plataformas e links para as páginas públicas. A busca sem acentos filtra os títulos de cada fonte. O filtro de console se aplica ao catálogo inteiro. O índice é manual e parcial. Para revisá-lo, consulte a página de origem, confira o endereço e ajuste as listas de títulos, plataformas e seções. Os links abrem em outra aba. Evite incluir cópias de sites, links de download e arquivos sem autorização.

O rodapé leva às páginas oficiais e à ação **Solicitar remoção**. A ação prepara uma issue pública no GitHub para o solicitante revisar e enviar com a própria conta. Oriente o solicitante a indicar apenas o título, o endereço, o motivo e links públicos que demonstrem autoria ou representação. O responsável pelo repositório deve analisar o pedido e retirar o item confirmado nas duas branches. Para um jogo, remova a entrada, a capa e o cartucho. Para uma referência, ajuste ou retire a fonte. Revise os créditos restantes, as contagens da documentação e as verificações da suíte. Confirme a retirada na versão publicada antes de encerrar o pedido.

Execute `node --test tests/fliperama-retro.test.cjs` para conferir integridade, busca, separação dos catálogos, emulação, entrada e restauração. Na revisão visual, abra Flooder, use Start, mude uma cor e verifique o contador. Teste pausa, tela cheia, confirmação de reinício, retorno aos recentes, favoritos e os resultados externos ao pesquisar Pokémon, Mario e Sonic.
