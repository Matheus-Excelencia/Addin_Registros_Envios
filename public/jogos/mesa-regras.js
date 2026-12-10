'use strict';
const Mesa=(()=>{
  const server=typeof module!=='undefined';
  const shuffle=server?require('./sorteio-mesa'):embaralhaMesa;
  const bank=server?require('./quiz-banco'):QuizBanco;
  const rules={
    duelo:server?require('./regi-regras'):RegiCartas,truco:server?require('./truco-regras'):TrucoPaulista,
    expedicao:server?require('./expedicao-regras'):PokemonExpedicao,templo:server?require('./templo-fisica'):TemploFisica
  };
  const formats={quiz:[2,4,6,8,12],duelo:[2,3,4,5,6,7,8,9,10],truco:[2,4],templo:[2],expedicao:[2,4,6,8,12]};
  const themes=['geral',...Object.keys(bank)];
  function prepareQuiz(s) {
    const list=s.theme==='geral'?Object.values(bank):[bank[s.theme]];
    const length=Math.max(10,s.count),rounds=[];
    for(let tier=0;tier<3;tier++){
      const pool=list.flatMap(group=>group.perguntas.slice(tier*6,tier*6+6).map(q=>({q,theme:group.nome})));
      const size=Math.floor(length/3)+(tier<length%3?1:0);
      for(const {q,theme} of shuffle(pool).slice(0,size)){
        const choices=shuffle(q.slice(1));rounds.push({title:q[0],theme,choices,answer:choices.indexOf(q[1])});
      }
    }
    Object.assign(s,{rounds,round:0,passes:0,skip:true});
  }
  function quizMove(s,p,a){
    if(p!==s.turn)return false;const q=s.rounds[s.round];
    if(a.type==='pass'&&!s.solo && s.passes<2){
      s.passes++;s.turn=s.passes===2?s.round%s.count:(p+1)%s.count;s.note=s.passes===1?'Passou!':'Repassou!';return true;
    }
    if(a.type==='pass'&&s.solo&&s.skip){s.skip=false;s.note='Pergunta pulada.';}
    else if(a.type==='answer'&&Number.isInteger(a.index)&&a.index>=0&&a.index<4){
      const right=a.index===q.answer,value=1+Math.floor(s.round/2);
      if(right)s.points=s.points.map((n,i)=>s.solo||i%2===p%2?n+value:n);
      s.note=right?'Acertou! +'+value+' ponto(s).':'A resposta era '+q.choices[q.answer]+'.';
    }else return false;
    s.round++;s.passes=0;s.done=s.round===s.rounds.length;if(!s.done)s.turn=s.solo?0:s.round%s.count;return true;
  }
  function size(game,solo,wanted){
    if(solo&&['quiz','expedicao'].includes(game))return 1;
    const n=wanted??(game==='truco'?4:2);
    if(!formats[game]?.includes(n))throw Error('Formato indisponível.');return n;
  }
  function board(game,mode,count,theme='geral'){return ['arc2',game,mode,count,...(game==='quiz'?[theme]:[])].join('-');}
  function create(game,solo=false,opts={}){
    if(!Object.hasOwn(formats,game))throw Error('Jogo desconhecido.');
    const count=size(game,solo,opts.count),theme=opts.theme??'geral';if(!themes.includes(theme))throw Error('Tema inválido.');
    const s={version:2,game,solo,count,theme,done:false,turn:0,note:'',points:Array(count).fill(0)};
    if(game==='quiz')prepareQuiz(s);else rules[game].setup(s);return s;
  }
  function move(s,p,a){if(s.done||!a||typeof a.type!=='string'||!Number.isInteger(p)||p<0||p>=s.count)return false;
    return s.game==='quiz'?quizMove(s,p,a):rules[s.game].move(s,p,a);}
  function view(s,p){
    const base={version:2,game:s.game,count:s.count,solo:s.solo,theme:s.theme,turn:s.turn,note:s.note,done:s.done,points:[...s.points]};
    if(s.game!=='quiz')return {...base,...rules[s.game].view(s,p)};
    const q=s.rounds[s.round];return {...base,round:s.round,total:s.rounds.length,passes:s.passes,skip:s.skip,question:q?{title:q.title,choices:q.choices,theme:q.theme}:null};
  }
  function computer(s){return rules[s.game].bot(s);}
  return {games:Object.keys(formats),themes,formats,create,move,view,size,board,computer};
})();
if(typeof module!=='undefined')module.exports=Mesa;
