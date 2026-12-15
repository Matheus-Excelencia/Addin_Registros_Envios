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

A sala em `public/retro.html` tem dois acessos, pelo menu do início e pela coleção em `jogos.html`. Ao integrar à Alpha 3.0, leve também a pasta `public/retro/`, os estilos dos dois acessos, `scripts/acervo-retro.cjs` e `tests/fliperama-retro.test.cjs`. O acervo retrô é independente das nove experiências do fliperama principal. Não usa login, planilhas, API de ranking ou salas.

### Jogos locais

Selecione **Registra** no filtro de site para ver apenas os jogos locais e filtrar por gênero. A seleção inicial tem 16 jogos independentes de Game Boy e Game Boy Color. As capas são ilustrações próprias. Ao escolher um título, o navegador carrega o cartucho local compactado em gzip, valida o SHA-256 dos bytes originais e inicia uma instância de binjgb em WebAssembly. O emulador vem de [binjgb](https://github.com/binji/binjgb), com os arquivos de execução de [sua demonstração](https://binji.github.io/binjgb/). As versões dos jogos constam no [acervo do gbdev](https://github.com/gbdev/database/tree/d345ef2a03a97ede6977c7130e7055e065afa87d). Os créditos de código, som, ilustrações e fonte estão em `retro/CREDITOS.txt`, `retro/motor/LICENSE.txt` e `retro/OFL.txt`.

- Use um navegador recente em HTTPS ou localhost com WebAssembly, Web Crypto e DecompressionStream. Sirva os arquivos .cart como binários sem aplicar o cabeçalho Content-Encoding ao gzip interno.
- No teclado use as setas para mover, X para A, Z para B, Enter para Start, Shift para Select e P para pausar. Em tela sensível ao toque o direcional aceita arraste e os botões permitem multitoque. Há suporte a gamepad de mapeamento padrão. A tela cheia inclui o jogo e os controles. Sem a API de tela cheia, o console ocupa a área visível da aba.
- Favoritos, recentes e som usam localStorage no prefixo `registra.retro.`. O IndexedDB `registra.retro` armazena a partida a cada 15 segundos, ao pausar ou fechar pelo botão. A chave inclui a versão, o ID e o hash do jogo. Limpar os dados do navegador remove esse progresso. Se o armazenamento estiver bloqueado, o jogo ainda pode abrir. Não há sincronização entre aparelhos.
- Para incluir um jogo, verifique a licença de distribuição do cartucho e dos recursos. Preserve o original, registre a procedência e todos os créditos e adicione o jogo a `jogos.json`. Inclua uma capa WebP e um arquivo gzip com extensão .cart na pasta `jogos/`, com o mesmo ID. O SHA-256 em JSON corresponde ao cartucho descompactado. Atualizações incompatíveis do formato de salvamento exigem nova versão de chave.

### Escolher onde jogar

O catálogo **Jogos** reúne os jogos locais e as referências externas. O filtro [Jogar sem sair da página](https://addin-registros-envios.vercel.app/retro.html#integrados) mostra os jogos locais e os que têm ao menos um player integrado. O filtro mantém a busca, o site e o console quando compatíveis e também funciona em Favoritos e Recentes. **Limpar filtros** restaura o catálogo completo. Os destaques incluem [Sonic Advance](https://addin-registros-envios.vercel.app/retro.html?jogo=sonicadvance), [Pokémon FireRed](https://addin-registros-envios.vercel.app/retro.html?jogo=pokemonfirered) e [Super Mario World](https://addin-registros-envios.vercel.app/retro.html?jogo=supermarioworld). O parâmetro `jogo` identifica um cartão do índice. Abrir o link exibe a escolha de site, sem redirecionar a pessoa.

- A busca normaliza acentos, pontuação e espaços e prioriza a correspondência exata. São exibidos até 24 cartões por página. Favoritos e recentes guardam o identificador do jogo. Os recentes registram a abertura de uma página externa, de um player integrado ou de um jogo local.
- Site e console devem corresponder à mesma página. Um filtro de console restringe as versões visíveis. O site filtrado aparece primeiro no seletor. Quando houver mais de uma versão, escolha a região ou plataforma na linha do servidor. A opção **Nova aba** abre a página externa correspondente.
- Os servidores externos controlam reprodução, anúncios, cookies e salvamento. A página do catálogo consulta apenas arquivos do Registra até que a pessoa abra um destino ou escolha um player externo. Os cenários em `mundos.webp` são ilustrações temáticas. O emulador e os controles de **Jogar aqui** continuam exclusivos dos cartuchos locais.
- O link [Fontes e créditos](https://addin-registros-envios.vercel.app/retro.html#catalogos) no rodapé abre os créditos e licenças dos jogos locais e a relação de sites com termos, privacidade, direitos autorais ou contato. A busca por site é independente da busca de jogos. **Voltar aos jogos** mantém a página e os filtros da coleção. O rodapé e os cartões exibem links de apoio aos criadores, quando disponíveis. Os avisos do Registra são próprios. Uma referência externa não atesta licença, parceria ou autorização de redistribuição.

### Player integrado

O cartão **Integrado** indica que ao menos um site oferece um player compatível. **Player integrado** e **Nova aba** mostram as respectivas contagens de sites. A versão selecionada é mantida quando existir nos dois modos. Mesmo nos cartões compartilhados, o player só é carregado após clicar em **Jogar**. No Retro Games Nexus, pressione também **Start Game** na interface do provedor.

- Em 15/12/2026 o índice tinha 2.101 cartões com a opção integrada e 2.254 combinações de versão e servidor. As listagens por console do provedor permitiram preencher 1.933 plataformas e corrigir outras oito. Uma versão sem plataforma identificada continua disponível na busca geral. Para o Retro Games Nexus, o Registra aplica o formato divulgado em “Embed This Retro Game” às páginas de jogos do catálogo. A compatibilidade foi conferida por amostragem. Para o RetroGames.cc, `players.json` associa 42 páginas selecionadas ao número exibido no “Embed Code” de cada versão. O número deve ser obtido na página original. Preserve o link externo de versões que não ofereçam o recurso.
- O Registra não hospeda nem repassa os arquivos de jogos desses sites. A incorporação é fornecida por terceiros. A disponibilidade de um player não comprova uma licença dos titulares sobre cada obra. Consulte os termos das fontes e respeite os direitos de acesso. Priorize links oficiais de apoio aos criadores.
- `acervo.js` restringe a montagem do endereço a duas origens e formatos de caminho. `retro.html` limita a origem dos quadros via `frame-src`. `integrado.js` cria uma única janela externa com restrições de navegação, sem enviar o endereço de referência. Não há compartilhamento dos dados do suplemento, variáveis de sessão ou mensagens entre janelas. A conexão direta expõe ao provedor dados de rede do visitante e pode usar cookies ou armazenamento próprios.
- Os controles, áudio e salvamentos integrados pertencem ao servidor. Fechar ou trocar de servidor encerra a sessão e pode perder progresso. A tela cheia exibe somente a área do player, com alternativa para ampliar na aba. O evento de carregamento do quadro não comprova que um jogo iniciou. Se houver erro, use **Abrir no site**, **Outros sites** ou **Trocar servidor**.
- Para validar, execute a suíte de testes e experimente Mario Kart: Super Circuit e Pokémon FireRed via Retro Games Nexus. Em Sonic Advance confira os dois servidores, a versão regional, a tela cheia e o encerramento da sessão. Verifique também a abertura de um título exclusivamente externo e o salvamento de Flooder. Não inclua código de incorporação arbitrário, arquivos comerciais ou endereços vindos da consulta da página.

### Cobertura do índice

Em 14/12/2026, a seleção inicial agrupou 47.621 endereços em 38.017 cartões externos. São números de uma coleta pontual de listagens e mapas de páginas públicas. Há edições regionais, variações e projetos de fãs. A normalização de nomes e plataformas é aproximada e pode juntar homônimos ou separar versões. A cobertura é parcial e não há verificação contínua da disponibilidade ou do conteúdo de terceiros.

| Fonte | Páginas | Recorte |
| --- | ---: | --- |
| GBA Online | 97 | Menu de jogos, sem vídeos e depuração |
| Culga | 10.195 | Páginas de jogos em português do Brasil |
| GBA Pokémon | 29 | Seção Play |
| Classic Game Zone | 99 | Seleção de páginas públicas |
| Retro Games Nexus | 2.212 | Índice público de jogos |
| Play Sonic Games | 166 | Páginas de jogos em inglês |
| RetroGames.cc | 32.659 | Listas de consoles e arcade, incluindo regiões |
| EmulatorGamesX | 457 | Páginas do domínio de jogos |
| itch.io | 1.707 | Seleção HTML5 das categorias Sonic, Mario, Pokémon e retrô |

### Atualização e retirada

Cada item no JSON de manutenção tem a forma `"id": ["nome", [[fonte, "URL HTTPS", "console", "região"]]]`. A posição da fonte em `public/retro/catalogos.json` é um número a partir de zero. Preserve a ordem das fontes. O ID deve permanecer estável para manter links e favoritos. Compare as páginas antes de agrupar variantes. Mantenha continuações e edições distintas em cartões próprios. O destino precisa ser uma página de jogo, sem download ou intermediário de redirecionamento.

1. Exporte com `node scripts/acervo-retro.cjs exportar > /tmp/colecao.json`. Revise os títulos e endereços no arquivo de trabalho e execute `node scripts/acervo-retro.cjs gerar /tmp/colecao.json`. A validação rejeita links repetidos, origens estranhas e caminhos incompatíveis antes de escrever os blocos.
2. Versione `public/retro/indice.json` junto dos blocos em `public/retro/indices/` e das alterações em `public/retro/players.json`. O processo de geração remove os identificadores de players cujas URLs saíram do catálogo. Cada arquivo `.idx` contém JSON em gzip com até 6.000 cartões. Sirva os bytes como arquivo binário, sem anunciar o gzip interno como compressão HTTP. Se um bloco falhar, o restante da coleção continua disponível e a tela mostra um aviso.
3. **Informar problema** no seletor prepara uma issue pública com título e link. **Solicitar remoção** no rodapé atende também a jogos locais. O solicitante precisa revisar e enviar o pedido no GitHub com sua conta, sem dados pessoais ou anexos confidenciais. Use o título, endereço, site ou versão, motivo e links públicos que comprovem autoria ou representação quando aplicável.
4. Após conferir o pedido, use `node scripts/acervo-retro.cjs retirar "URL"` para um destino específico ou `node scripts/acervo-retro.cjs retirar "ID"` para o cartão inteiro. A última referência retirada apaga o cartão. Para jogo local, remova a entrada em `jogos.json`, capa e cartucho e revise os créditos. Confira os dois ramos do projeto, a publicação e os destaques antes de encerrar o pedido.

Execute `node --test tests/fliperama-retro.test.cjs` para validar o índice, as regras de destino, a retirada em uma cópia temporária e os cartuchos locais. Na revisão visual, abra o cartão de Sonic Advance e alterne entre EUA e Europa no RetroGames.cc. Teste o link copiado, o botão Voltar, favoritos, filtros, navegação entre páginas e a exibição em retrato e paisagem. Em Flooder, use Start, mude uma cor e confira o contador, pausa, tela cheia e restauração.
