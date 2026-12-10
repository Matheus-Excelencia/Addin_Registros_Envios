'use strict';

// Dentro de cada tema, as perguntas avançam das pistas mais familiares às mais específicas.
// O motor embaralha as quatro alternativas ao montar a partida. Aqui, a primeira é o gabarito.
const QuizBanco = {
  ciencia: {
    nome: 'Ciência',
    perguntas: [
      ['Qual é o satélite natural da Terra?', 'Lua', 'Marte', 'Sol', 'Vênus'],
      ['O que aparece quando o vapor de água se condensa no espelho do banheiro?', 'Gotículas de água', 'Cristais de sal', 'Grãos de areia', 'Bolhas de oxigênio'],
      ['Qual órgão bombeia o sangue pelo corpo humano?', 'Coração', 'Pulmão', 'Estômago', 'Rim'],
      ['Qual destes animais é um mamífero?', 'Golfinho', 'Tubarão', 'Pinguim', 'Sardinha'],
      ['Qual instrumento amplia a imagem de células em uma lâmina?', 'Microscópio', 'Telescópio', 'Barômetro', 'Sismógrafo'],
      ['Por que a sombra de um poste muda de lugar ao longo de um dia?', 'A Terra gira em torno do próprio eixo', 'O poste gira em torno do próprio eixo', 'A Lua muda de fase', 'O campo magnético terrestre se inverte'],
      ['Na tabela periódica, qual elemento tem o símbolo Fe?', 'Ferro', 'Flúor', 'Fósforo', 'Frâncio'],
      ['Em uma cadeia alimentar, como se classificam as plantas que fazem fotossíntese?', 'Produtoras', 'Consumidoras primárias', 'Consumidoras secundárias', 'Decompositoras'],
      ['Qual gás constitui a maior parte da atmosfera seca da Terra?', 'Nitrogênio', 'Oxigênio', 'Argônio', 'Dióxido de carbono'],
      ['Qual propriedade física relaciona a massa de um objeto ao volume que ele ocupa?', 'Densidade', 'Velocidade', 'Temperatura', 'Potência'],
      ['Qual deles é o planeta mais distante do Sol?', 'Netuno', 'Urano', 'Saturno', 'Júpiter'],
      ['Qual corante natural dá o tom verde à maioria das folhas?', 'Clorofila', 'Melanina', 'Hemoglobina', 'Caroteno'],
      ['Uma onda sonora sai de uma nave para o vácuo. O que impede sua propagação?', 'A falta de um meio material', 'A falta de luz solar', 'A ausência de polos magnéticos', 'A rotação da nave'],
      ['Em qual planeta fica o enorme vulcão Olympus Mons?', 'Marte', 'Mercúrio', 'Terra', 'Vênus'],
      ['O que mede um ano-luz?', 'Distância', 'Duração', 'Intensidade luminosa', 'Velocidade'],
      ['Qual partícula determina o número atômico de um elemento pela sua quantidade no núcleo?', 'Próton', 'Nêutron', 'Elétron', 'Fóton'],
      ['Ao atingir a superfície de um lago, parte de um raio de luz muda de direção ao entrar na água. Qual fenômeno ocorreu?', 'Refração', 'Evaporação', 'Fusão', 'Sublimação'],
      ['Um objeto tem massa de 120 g e ocupa 40 cm³. Qual é a sua densidade?', '3 g/cm³', '0,3 g/cm³', '80 g/cm³', '160 g/cm³']
    ]
  },
  geografia: {
    nome: 'Geografia',
    perguntas: [
      ['Em qual continente fica o Brasil?', 'América do Sul', 'África', 'Oceania', 'Europa'],
      ['Qual oceano banha o litoral brasileiro?', 'Atlântico', 'Pacífico', 'Índico', 'Ártico'],
      ['Qual é a capital de Minas Gerais?', 'Belo Horizonte', 'Ouro Preto', 'Uberlândia', 'Juiz de Fora'],
      ['Qual país tem o formato frequentemente comparado a uma bota?', 'Itália', 'Portugal', 'Grécia', 'Irlanda'],
      ['Que linha imaginária divide a Terra nos hemisférios Norte e Sul?', 'Equador', 'Trópico de Câncer', 'Meridiano de Greenwich', 'Círculo Polar Ártico'],
      ['Qual é o maior oceano em área?', 'Pacífico', 'Atlântico', 'Índico', 'Ártico'],
      ['Em qual estado brasileiro fica a cidade de Manaus?', 'Amazonas', 'Pará', 'Roraima', 'Acre'],
      ['Qual cordilheira acompanha a costa oeste da América do Sul?', 'Andes', 'Alpes', 'Himalaia', 'Montes Urais'],
      ['Qual dessas capitais fica na África?', 'Nairóbi', 'Lima', 'Hanói', 'Helsinque'],
      ['Qual bioma brasileiro ocupa extensas áreas do semiárido nordestino?', 'Caatinga', 'Pampa', 'Pantanal', 'Amazônia'],
      ['Qual destes países não tem saída para o mar?', 'Bolívia', 'Equador', 'Uruguai', 'Chile'],
      ['Que instrumento registra os movimentos do solo durante terremotos?', 'Sismógrafo', 'Anemômetro', 'Pluviômetro', 'Higrômetro'],
      ['Que medida indica a distância angular de um ponto até a linha do Equador?', 'Latitude', 'Longitude', 'Altitude', 'Profundidade'],
      ['O estreito de Gibraltar liga o Atlântico a qual mar?', 'Mediterrâneo', 'Báltico', 'Negro', 'Vermelho'],
      ['Qual é o único dos quatro países a seguir que faz fronteira terrestre com Portugal?', 'Espanha', 'França', 'Andorra', 'Itália'],
      ['Em qual país africano fica a cidade histórica de Tombuctu?', 'Mali', 'Marrocos', 'Quênia', 'Egito'],
      ['Um mapa tem escala de 1 para 100.000. A quantos quilômetros reais correspondem 3 cm no papel?', '3 km', '30 km', '300 m', '300 km'],
      ['Qual par de estados fica nas margens opostas da foz do rio São Francisco?', 'Alagoas e Sergipe', 'Bahia e Espírito Santo', 'Pernambuco e Paraíba', 'Ceará e Piauí']
    ]
  },
  historia: {
    nome: 'História',
    perguntas: [
      ['Qual civilização antiga construiu as pirâmides de Gizé?', 'Egípcia', 'Romana', 'Inca', 'Viking'],
      ['Quem foi o primeiro imperador do Brasil?', 'Dom Pedro I', 'Dom Pedro II', 'Dom João VI', 'Deodoro da Fonseca'],
      ['Em que ano foi proclamada a Independência do Brasil?', '1822', '1500', '1888', '1889'],
      ['Qual povo da Antiguidade tinha Roma como centro de seu império?', 'Romanos', 'Persas', 'Astecas', 'Fenícios'],
      ['Como ficou conhecida a lei que aboliu a escravidão no Brasil em 1888?', 'Lei Áurea', 'Lei de Terras', 'Lei do Ventre Livre', 'Lei dos Sexagenários'],
      ['Que cidade foi capital do Brasil imediatamente antes de Brasília?', 'Rio de Janeiro', 'Salvador', 'São Paulo', 'Recife'],
      ['Qual conflito mundial terminou em 1945?', 'Segunda Guerra Mundial', 'Primeira Guerra Mundial', 'Guerra da Crimeia', 'Guerra dos Cem Anos'],
      ['Em qual civilização ficava a cidade de Machu Picchu?', 'Inca', 'Maia', 'Asteca', 'Olmeca'],
      ['A queda da Bastilha, em 1789, é associada a qual revolução?', 'Revolução Francesa', 'Revolução Russa', 'Revolução Haitiana', 'Revolução Industrial'],
      ['Em qual país começou a Revolução Industrial no século XVIII?', 'Grã-Bretanha', 'Japão', 'Itália', 'Estados Unidos'],
      ['Qual líder é associado à resistência do Quilombo dos Palmares no século XVII?', 'Zumbi', 'Tiradentes', 'José Bonifácio', 'Bento Gonçalves'],
      ['Qual cidade alemã ficou dividida por um muro de 1961 a 1989?', 'Berlim', 'Hamburgo', 'Munique', 'Frankfurt'],
      ['Em qual cidade grega antiga se desenvolveu a democracia associada a Péricles?', 'Atenas', 'Esparta', 'Tebas', 'Corinto'],
      ['Que tratado de 1494 dividiu áreas de exploração entre Portugal e Castela?', 'Tratado de Tordesilhas', 'Tratado de Madri', 'Tratado de Versalhes', 'Tratado de Utrecht'],
      ['A primeira Constituição brasileira foi outorgada em qual ano?', '1824', '1822', '1891', '1934'],
      ['Quem liderou a campanha não violenta conhecida como Marcha do Sal na Índia?', 'Mahatma Gandhi', 'Nelson Mandela', 'Simón Bolívar', 'Martin Luther King Jr.'],
      ['Que rios deram à Mesopotâmia antiga sua conhecida posição entre duas águas?', 'Tigre e Eufrates', 'Nilo e Níger', 'Indo e Ganges', 'Reno e Danúbio'],
      ['Qual destas sequências está em ordem cronológica, da mais antiga para a mais recente?', 'Independência, abolição, República', 'Abolição, Independência, República', 'República, abolição, Independência', 'Independência, República, abolição']
    ]
  },
  cultura: {
    nome: 'Arte e cultura',
    perguntas: [
      ['Qual instrumento tem teclas pretas e brancas e cordas percutidas por martelos?', 'Piano', 'Clarinete', 'Violoncelo', 'Trombone'],
      ['Como se chama a pessoa que conduz uma orquestra?', 'Maestrina ou maestro', 'Cenógrafa ou cenógrafo', 'Editora ou editor', 'Figurinista'],
      ['Qual festa brasileira é conhecida pelos desfiles de escolas de samba?', 'Carnaval', 'Festa Junina', 'Círio de Nazaré', 'Festa do Divino'],
      ['Qual material é tradicionalmente dobrado para criar um origami?', 'Papel', 'Argila', 'Madeira', 'Vidro'],
      ['Na história de Chapeuzinho Vermelho, quem se disfarça de avó?', 'O lobo', 'O caçador', 'O lenhador', 'A raposa'],
      ['Que profissional cria as roupas usadas pelos personagens de uma peça?', 'Figurinista', 'Iluminador', 'Sonoplasta', 'Contrarregra de som'],
      ['Quem pintou a Mona Lisa?', 'Leonardo da Vinci', 'Vincent van Gogh', 'Claude Monet', 'Salvador Dalí'],
      ['De que país vem o gênero de animação chamado anime?', 'Japão', 'México', 'Itália', 'Canadá'],
      ['Quem escreveu o romance Dom Casmurro?', 'Machado de Assis', 'Graciliano Ramos', 'Clarice Lispector', 'Lima Barreto'],
      ['Qual instrumento de uma corda é característico das rodas de capoeira?', 'Berimbau', 'Cavaquinho', 'Pandeiro', 'Triângulo'],
      ['Qual pintora brasileira criou o quadro Abaporu?', 'Tarsila do Amaral', 'Anita Malfatti', 'Djanira', 'Lygia Clark'],
      ['Quem escreveu O Auto da Compadecida?', 'Ariano Suassuna', 'Jorge Amado', 'Guimarães Rosa', 'Carlos Drummond de Andrade'],
      ['Qual cidade recebeu a Semana de Arte Moderna de 1922?', 'São Paulo', 'Salvador', 'Belo Horizonte', 'Porto Alegre'],
      ['Na xilogravura, o artista entalha a matriz em qual material?', 'Madeira', 'Vidro', 'Tecido', 'Mármore'],
      ['Qual obra de Miguel de Cervantes tem Sancho Pança como escudeiro?', 'Dom Quixote', 'Os Lusíadas', 'A Divina Comédia', 'Odisseia'],
      ['Qual técnica de pintura aplica pigmentos sobre uma camada de reboco ainda úmida?', 'Afresco', 'Aquarela sobre papel', 'Colagem', 'Mosaico'],
      ['Em música, um acorde é formado por quê?', 'Notas tocadas em conjunto', 'Uma pausa entre compassos', 'Uma mudança de andamento', 'Um silêncio no fim da peça'],
      ['Quantos versos tem um soneto tradicional?', '14', '10', '12', '16']
    ]
  },
  games: {
    nome: 'Videogames',
    perguntas: [
      ['Que objeto dourado Sonic coleta nos jogos clássicos de plataforma?', 'Anéis', 'Estrelas de papel', 'Moedas quadradas', 'Diamantes roxos'],
      ['Qual Pokémon amarelo é conhecido por suas bochechas elétricas?', 'Pikachu', 'Squirtle', 'Snorlax', 'Gastly'],
      ['Qual encanador é irmão de Mario?', 'Luigi', 'Wario', 'Toad', 'Yoshi'],
      ['Em qual jogo clássico você encaixa peças que caem para completar linhas?', 'Tetris', 'Pac-Man', 'Pong', 'Space Invaders'],
      ['O que significa jogar em modo cooperativo?', 'Atuar junto com outros jogadores por um objetivo', 'Jogar obrigatoriamente com tempo limitado', 'Disputar apenas contra outros humanos', 'Sortear os controles a cada fase'],
      ['Que criatura verde de Minecraft é conhecida por se aproximar e explodir?', 'Creeper', 'Enderman', 'Aldeão', 'Golfinho'],
      ['Quem usa duas caudas para voar nas aventuras de Sonic?', 'Tails', 'Knuckles', 'Shadow', 'Amy'],
      ['Qual é a primeira evolução de Charmander?', 'Charmeleon', 'Charizard', 'Dragonite', 'Magmar'],
      ['Qual personagem costuma empunhar a Master Sword em The Legend of Zelda?', 'Link', 'Ganondorf', 'Samus', 'Kirby'],
      ['Em jogos de plataforma, para que costuma servir um checkpoint?', 'Retomar a fase daquele ponto após falhar', 'Mudar o idioma do jogo', 'Desbloquear todos os finais', 'Duplicar o número de controles'],
      ['Qual destes jogos se passa, em grande parte, nos laboratórios da Aperture Science?', 'Portal', 'BioShock', 'Metroid', 'Celeste'],
      ['O que a sigla NPC indica em um videogame?', 'Personagem controlado pelo jogo', 'Nível de precisão do controle', 'Novo pacote de cartas', 'Número de pontos da campanha'],
      ['Quantos quadrados formam cada uma das sete peças clássicas de Tetris?', 'Quatro', 'Três', 'Cinco', 'Seis'],
      ['Quais são os dois tipos de Bulbasaur nos jogos principais de Pokémon?', 'Planta e Venenoso', 'Planta e Terra', 'Inseto e Venenoso', 'Água e Planta'],
      ['Como se chama o recurso que faz cenários distantes deslizarem mais devagar que os próximos em um jogo 2D?', 'Paralaxe', 'Antisserrilhamento', 'Interpolação de áudio', 'Espelhamento'],
      ['Qual personagem é a caçadora de recompensas que protagoniza Metroid?', 'Samus Aran', 'Lara Croft', 'Jill Valentine', 'Chun-Li'],
      ['Em um jogo que roda a 60 quadros por segundo, quanto tempo dura aproximadamente cada quadro?', '16,7 milissegundos', '6 milissegundos', '60 milissegundos', '1,6 segundo'],
      ['Na animação 2D, o que é uma folha de sprites?', 'Uma imagem que reúne vários quadros ou desenhos', 'Uma planilha com o placar online', 'Um arquivo que guarda apenas vozes', 'Um mapa exclusivo de colisões']
    ]
  },
  esportes: {
    nome: 'Esportes',
    perguntas: [
      ['Em qual esporte se pontua arremessando a bola em uma cesta?', 'Basquete', 'Handebol', 'Vôlei', 'Polo aquático'],
      ['Qual equipamento um atleta passa ao companheiro em um revezamento olímpico de pista?', 'Bastão', 'Disco', 'Dardo', 'Arco'],
      ['Qual desses esportes é praticado com raquete e peteca?', 'Badminton', 'Tênis de mesa', 'Squash', 'Tênis'],
      ['Em uma partida de futebol de campo, quantos jogadores por equipe começam em campo com o time completo?', 'Onze', 'Sete', 'Nove', 'Quinze'],
      ['Na natação, qual estilo é disputado com o nadador de costas para o fundo da piscina na maior parte da prova?', 'Costas', 'Peito', 'Borboleta', 'Crawl'],
      ['Qual destes esportes usa uma prancha e ondas do mar?', 'Surfe', 'Remo', 'Polo aquático', 'Nado artístico'],
      ['Quantos pontos vale uma cesta feita de fora da linha de três pontos, com o jogo em andamento?', 'Três', 'Um', 'Dois', 'Quatro'],
      ['Que cor de cartão indica a expulsão no futebol?', 'Vermelho', 'Amarelo', 'Azul', 'Branco'],
      ['Quantos jogadores de uma equipe ficam em quadra no vôlei de quadra, com a formação completa?', 'Seis', 'Dois', 'Cinco', 'Sete'],
      ['No atletismo, qual prova combina corrida, chamada e queda em uma caixa de areia para medir distância horizontal em um só salto?', 'Salto em distância', 'Salto em altura', 'Salto com vara', 'Lançamento de disco'],
      ['Qual destes instrumentos pertence à esgrima esportiva?', 'Florete', 'Taco', 'Raquete', 'Dardo'],
      ['Qual é a distância oficial de uma maratona?', '42,195 km', '40 km', '21,0975 km', '50 km'],
      ['Qual ordem das modalidades é usada no triatlo olímpico?', 'Natação, ciclismo, corrida', 'Corrida, natação, ciclismo', 'Ciclismo, corrida, natação', 'Natação, corrida, ciclismo'],
      ['No futebol, como é chamado o jogador que marca três gols na mesma partida em uma expressão inglesa?', 'Autor de um hat-trick', 'Autor de um tie-break', 'Autor de um grand slam', 'Autor de um touchdown'],
      ['No tênis, qual é o nome do ponto de saque que cai dentro e não é tocado pelo recebedor?', 'Ace', 'Let', 'Break point', 'Volley'],
      ['O biatlo dos Jogos Olímpicos de Inverno combina esqui de fundo com qual disciplina?', 'Tiro', 'Salto com esquis', 'Curling', 'Patinação de velocidade'],
      ['Quantas provas compõem um decatlo de atletismo?', 'Dez', 'Sete', 'Oito', 'Doze'],
      ['No golfe, completar um buraco com uma tacada a menos que o par recebe qual nome?', 'Birdie', 'Bogey', 'Eagle', 'Albatroz']
    ]
  },
  registra: {
    nome: 'Registra',
    perguntas: [
      ['Em qual aplicativo de planilhas o suplemento Registra é utilizado?', 'Excel', 'PowerPoint', 'Word', 'Outlook'],
      ['O que o Registra guarda na planilha corporativa?', 'Os dados dos envios realizados', 'Os arquivos de áudio do computador', 'As senhas dos destinatários', 'Os anexos de todas as mensagens recebidas'],
      ['Para registrar uma mensagem curta enviada a um celular, qual formulário escolher?', 'SMS', 'E-mail', 'Resumo', 'Configurações'],
      ['Qual campo de um e-mail apresenta o tema da mensagem antes de sua abertura?', 'Assunto', 'Assinatura', 'Anexo', 'CCO'],
      ['Em qual área do Registra você procura uma operação que já foi registrada?', 'Histórico', 'Novo registro', 'Configurações', 'Instalação'],
      ['Na referência de célula B7, o que identifica a letra B?', 'Coluna', 'Linha', 'Arquivo', 'Intervalo de datas'],
      ['Você quer reunir os envios de um período em cards e gráficos. Qual área do Registra abrir?', 'Resumo', 'Manifesto', 'Novo SMS', 'Novo e-mail'],
      ['Qual ação do Histórico reaproveita os dados de um registro para iniciar outro?', 'Duplicar', 'Ordenar', 'Filtrar', 'Localizar linha'],
      ['Como ver apenas os registros de uma empresa mantendo as outras linhas na planilha?', 'Aplicar um filtro', 'Apagar as outras empresas', 'Esvaziar a coluna Empresa', 'Excluir a planilha'],
      ['Você precisa incluir uma pergunta personalizada no formulário. Em que área ela é definida?', 'Configurações', 'Gráfico do Resumo', 'Ranking de jogos', 'Filtro do Histórico'],
      ['Qual campo de e-mail oculta os destinatários que foram colocados nele dos demais destinatários?', 'CCO', 'CC', 'Assunto', 'Para'],
      ['Em uma semana, houve 30 envios de e-mail e 45 de SMS. Qual foi o total?', '75', '65', '15', '90'],
      ['Um identificador precisa aparecer como 0007 mesmo depois de ser salvo no Excel. Qual formato de célula preserva os zeros ao digitá-lo?', 'Texto', 'Geral', 'Moeda', 'Porcentagem'],
      ['Para localizar primeiro o último envio do dia, como ordenar a data e a hora?', 'Da mais recente para a mais antiga', 'Da mais antiga para a mais recente', 'Pelo nome da empresa de A a Z', 'Pela quantidade em ordem crescente'],
      ['De 80 envios, 20 foram SMS. Que percentual do total eles representam?', '25%', '20%', '40%', '75%'],
      ['O contador mostra 161 caracteres com o limite de SMS configurado em 160. O que é preciso fazer para salvar com esse limite?', 'Reduzir o texto para até 160 caracteres', 'Somar mais um destinatário', 'Mudar a ordenação do Histórico', 'Dividir a quantidade de envios por dois'],
      ['Em uma fórmula que será copiada na planilha, qual referência mantém tanto a coluna quanto a linha fixas?', '$A$1', 'A1', '$A1', 'A$1'],
      ['O total semanal de envios cresceu de 120 para 150. Qual foi o aumento percentual sobre os 120 iniciais?', '25%', '20%', '30%', '125%']
    ]
  }
};

if (typeof module !== 'undefined' && module.exports) module.exports = QuizBanco;
