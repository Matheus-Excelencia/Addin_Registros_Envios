'use strict';
// O navegador local e a sala online executam as mesmas regras.
const Mesa = (() => {
  const games = ['quiz','duelo','templo'];
  const guardians = ['Regirock','Regice','Registeel','Regigigas','Regieleki','Regidrago'];
  const suits = ['Pedra','Gelo','Aço','Normal','Elétrico','Dragão'];
  const powers = ['Rival compra duas cartas','Pula a vez do rival','Escudo contra a próxima compra forçada','Coringa: escolha o próximo elemento','Descarta junto a primeira carta numérica elétrica','Rival compra três e você compra uma'];
  const questions = [
    [
      ['Qual canal envia mensagens curtas para um número de celular?','SMS','E-mail','Planilha','Arquivo ZIP'],
      ['Em qual campo do e-mail você resume o motivo da mensagem?','Assunto','CCO','Anexo','Assinatura'],
      ['Em uma planilha, o encontro de uma linha com uma coluna forma o quê?','Célula','Página','Pasta','Gráfico'],
      ['Qual item normalmente acompanha um endereço de e-mail?','Arroba (@)','Cerquilha (#)','Barra dupla (//)','Porcentagem (%)'],
      ['Para colocar os nomes de A até Z, qual comando usar?','Ordenar','Filtrar vazios','Somar','Mesclar'],
      ['Que ferramenta mostra compromissos organizados por dia?','Agenda','Discador','Lixeira','Calculadora'],
      ['Você precisa anexar um relatório que preserve a aparência das páginas. Qual formato escolher?','PDF','CSV','MP3','TXT'],
      ['Qual tecla costuma confirmar a edição de uma célula?','Enter','Esc','Shift','Caps Lock']
    ],[
      ['Você quer ver somente os envios de hoje sem apagar os anteriores. O que usar?','Filtro de data','Excluir linhas','Mesclar colunas','Renomear arquivo'],
      ['Qual campo do e-mail oculta os destinatários uns dos outros?','CCO','CC','Assunto','Para'],
      ['Uma linha tem quantidade 12 e outra tem 8. Qual é o total no resumo?','20','4','128','96'],
      ['Há dois contatos chamados Ana. Qual dado ajuda a distinguir seus registros?','Um identificador único','A cor da linha','O primeiro nome','A posição na tela'],
      ['Na referência C7, o número 7 indica o quê?','Linha','Coluna','Quantidade de páginas','Número de filtros'],
      ['Ao ordenar uma tabela por empresa, o que deve acompanhar o nome?','A linha inteira do registro','Só os cabeçalhos','Apenas as células vazias','As cores do tema'],
      ['Para comparar a quantidade de SMS e e-mails, qual gráfico facilita a leitura?','Barras','Mapa sem legenda','Relógio','Imagem de fundo'],
      ['O histórico tem data e hora. Como mostrar primeiro o envio mais recente?','Ordenar por data e hora decrescentes','Ordenar empresa de A a Z','Ocultar a data','Somar as horas']
    ],[
      ['De 40 envios, 10 são SMS. Qual é o percentual de SMS?','25%','10%','40%','75%'],
      ['Um código precisa manter os zeros iniciais, como 0042. Que formato usar?','Texto','Moeda','Data','Percentual'],
      ['As quantidades de três dias foram 8, 10 e 12. Qual é a média diária?','10','30','12','8'],
      ['Em uma fórmula copiada para baixo, qual referência permanece fixa?','$A$1','A1','A2','B3'],
      ['Duas tentativas têm o mesmo identificador de envio. O que verificar antes de somar?','Se representam o mesmo envio','Se a fonte é azul','Se os nomes têm acento','Se a planilha está ampliada'],
      ['O total passou de 80 para 100. Qual foi o crescimento percentual?','25%','20%','80%','125%']
    ]
  ];
  function shuffle(items) {
    const result=items.slice();
    for(let i=result.length-1;i>0;i--) {
      const j=Math.floor(Math.random()*(i+1));
      [result[i],result[j]]=[result[j],result[i]];
    }
    return result;
  }
  function makeQuiz() {
    const rounds=questions.flatMap((tier,i)=>shuffle(tier).slice(0,i===2?2:4)).map(([title,...options])=>{
      const choices=shuffle(options);
      return {title,choices,answer:choices.indexOf(options[0])};
    });
    return {rounds,round:0,passes:0,skip:true};
  }
  function quizMove(s,actor,a) {
    const q=s.rounds[s.round], value=1+Math.floor(s.round/2);
    if(a.type==='pass' && !s.solo && s.passes<2) {
      s.passes++; s.turn=1-actor; s.note=s.passes===1?'Passou a pergunta!':'Repassou! Agora é preciso responder.'; return true;
    }
    if(a.type==='pass' && s.solo && s.skip) {
      s.skip=false; s.note='Pergunta pulada. Resposta: '+q.choices[q.answer]+'.';
    } else if(a.type==='answer' && Number.isInteger(a.index) && a.index>=0 && a.index<4) {
      const right=q.answer===a.index;
      if(right) s.points[actor]+=value;
      s.note=right?'Acertou! +'+value+' ponto(s).':'Resposta correta: '+q.choices[q.answer]+'.';
    } else return false;
    s.round++; s.passes=0;
    if(s.round===s.rounds.length) s.done=true;
    else s.turn=s.solo?0:s.round%2;
    return true;
  }
  function makeDeck() {
    const deck=[];
    for(let suit=0;suit<6;suit++) for(let copy=0;copy<2;copy++) for(let face=1;face<=7;face++)
      deck.push({id:suit*14+copy*7+face,suit,face});
    return shuffle(deck);
  }
  function makeDuel() {
    const deck=makeDeck(), hands=[deck.splice(0,7),deck.splice(0,7)];
    const first=deck.findIndex(c=>c.face!==7);
    const pile=deck.splice(first,1);
    return {deck,hands,pile,suit:pile[0].suit,shields:[false,false],turns:0,event:null,stalls:0};
  }
  function legal(card,top,suit) {
    return card.suit===suit || card.face===top.face || (card.face===7 && card.suit===3);
  }
  function take(s,actor,count,attack=false) {
    if(attack && s.shields[actor]) { s.shields[actor]=false; return 0; }
    let n=0;
    while(n<count) {
      if(!s.deck.length && s.pile.length>1) s.deck=shuffle(s.pile.splice(0,s.pile.length-1));
      if(!s.deck.length) break;
      s.hands[actor].push(s.deck.pop()); n++;
    }
    return n;
  }
  function duelEnd(s,winner) {
    s.done=true;
    if(winner!==null) s.points[winner]=Math.max(10,80-Math.floor(s.turns/3))+s.hands[1-winner].length*2;
  }
  function duelMove(s,actor,a) {
    const hand=s.hands[actor], other=1-actor;
    if(a.type==='draw') {
      const n=take(s,actor,1);
      s.stalls=n?0:s.stalls+1;
      s.note=n?'Uma carta comprada.':'Monte vazio. Vez passada.'; s.event=null;
      if(s.stalls>=2 && !s.hands.some(h=>h.some(c=>legal(c,s.pile.at(-1),s.suit)))) {
        duelEnd(s,hand.length===s.hands[other].length?null:hand.length<s.hands[other].length?actor:other);
      }
      s.turn=other; s.turns++; return true;
    }
    if(a.type!=='play') return false;
    const i=hand.findIndex(c=>c.id===a.card), card=hand[i];
    if(!card || !legal(card,s.pile.at(-1),s.suit)) return false;
    if(card.face===7 && card.suit===3 && (!Number.isInteger(a.suit)||a.suit<0||a.suit>5)) return false;
    s.turns++; s.stalls=0; hand.splice(i,1); s.pile.push(card); s.suit=card.suit; s.turn=other;
    s.event=null; s.note=suits[card.suit]+' '+(card.face===7?'· poder ativado':card.face)+'.';
    if(card.face===7) {
      s.event={guardian:card.suit,cry:false}; s.note=guardians[card.suit]+'! '+powers[card.suit]+'.';
      switch(card.suit) {
        case 0: take(s,other,2,true); break;
        case 1: s.turn=actor; break;
        case 2: s.shields[actor]=true; break;
        case 3: s.suit=a.suit; break;
        case 4: {
          const extra=hand.findIndex(c=>c.suit===4 && c.face!==7);
          if(extra!==-1) s.pile.push(hand.splice(extra,1)[0]);
          break;
        }
        case 5: take(s,other,3,true); if(hand.length) take(s,actor,1); break;
      }
    }
    if(hand.length===1) {
      if(a.cry===true) { s.event={guardian:1,cry:true}; s.note+=' REGICE! Última carta!'; }
      else { take(s,actor,2); s.note+=' Faltou chamar Regice! Penalidade de duas cartas, enquanto houver no monte.'; }
    }
    if(!hand.length) duelEnd(s,actor);
    return true;
  }
  // Cada trilha tem um cristal (*), um piso de comando (s) e uma saída (D).
  const temples=[
    {name:'Arquivo das Fontes',lanes:['..s.*.g.D','..g.*s..D'],heights:['001111000','000011100']},
    {name:'Galeria de Basalto',lanes:['.*s~..g..D','..g.^.*s.D'],heights:['0110000111','0001100011']},
    {name:'Câmara dos Selos',lanes:['..*~s..g.^.D','.*g..^s.~..D'],heights:['000011111000','011111100000']}
  ];
  function nextTemple(s) {
    s.pos=[0,0]; s.crystals=[false,false]; s.switches=[false,false]; s.arrived=[false,false];
  }
  function templeMove(s,actor,a) {
    if(a.type!=='move' || ![-2,-1,1,2].includes(a.step) || s.arrived[actor]) return false;
    const map=temples[s.stage], lane=map.lanes[actor], levels=map.heights[actor];
    const from=s.pos[actor], to=from+a.step, tile=lane[to], jump=Math.abs(a.step)===2;
    if(to<0 || to>=lane.length) return false;
    if(!s.switches[1-actor] && lane.slice(Math.min(from,to),Math.max(from,to)+1).includes('g')) return false;
    if(Number(levels[to])-Number(levels[from])>(jump?2:1)) return false;
    if(tile==='D' && !s.crystals[actor]) return false;
    s.steps++;
    if((tile==='~' && actor===0)||(tile==='^' && actor===1)) {
      s.pos[actor]=0; s.note='Elemento oposto! Volte pela trilha e salte sobre ele.'; return true;
    }
    s.pos[actor]=to;
    s.note=''; if(tile==='s') {s.switches[actor]=true;s.note='Trava da outra trilha aberta!';}
    if(tile==='*') {s.crystals[actor]=true;s.note='Cristal recuperado!';}
    if(tile==='D') {s.arrived[actor]=true;s.note='Na saída. Falta seu parceiro!';}
    if(s.arrived.every(Boolean)) {
      s.points[0]+=Math.max(30,150-s.steps);s.points[1]=s.points[0];s.steps=0;
      if(s.stage+1===temples.length) {s.done=true;s.note='Os dois selos do arquivo estão a salvo!';}
      else {s.stage++;nextTemple(s);s.note='Próxima câmara desbloqueada!';}
    }
    return true;
  }
  function create(game,solo=false) {
    if(!games.includes(game)) throw new Error('Jogo desconhecido');
    const s={game,solo,turn:0,points:[0,0],done:false,note:''};
    if(game==='quiz') Object.assign(s,makeQuiz());
    if(game==='duelo') Object.assign(s,makeDuel());
    if(game==='templo') {Object.assign(s,{stage:0,steps:0}); nextTemple(s);}
    return s;
  }
  function move(s,actor,action) {
    if(!action || ![0,1].includes(actor) || s.done || (s.game!=='templo' && s.turn!==actor)) return false;
    return ({quiz:quizMove,duelo:duelMove,templo:templeMove})[s.game](s,actor,action);
  }
  function view(s,seat) {
    const v={game:s.game,solo:s.solo,turn:s.turn,points:[...s.points],done:s.done,note:s.note};
    if(s.game==='quiz') {
      const q=s.rounds[s.round];
      return {...v,round:s.round,total:s.rounds.length,passes:s.passes,skip:s.skip,question:q?{title:q.title,choices:q.choices}:null};
    }
    if(s.game==='duelo') return {...v,top:s.pile.at(-1),hand:s.hands[seat],sizes:s.hands.map(h=>h.length),suit:s.suit,shields:s.shields,event:s.event,turns:s.turns};
    return {...v,map:temples[s.stage],stage:s.stage,pos:s.pos,crystals:s.crystals,switches:s.switches,arrived:s.arrived,steps:s.steps};
  }
  function computer(s) {
    const actor=s.turn, card=s.hands[actor].find(c=>legal(c,s.pile.at(-1),s.suit));
    if(!card) return {type:'draw'};
    const counts=suits.map((_,i)=>s.hands[actor].filter(c=>c.suit===i && c!==card).length);
    return {type:'play',card:card.id,cry:true,suit:counts.indexOf(Math.max(...counts))};
  }
  return {games,guardians,suits,powers,create,move,view,legal,computer};
})();
if(typeof module!=='undefined' && module.exports) module.exports=Mesa;
