'use strict';
const TelasArcade=(()=>{
  const $=id=>document.getElementById(id);
  function quiz({v,node,btn,arena,dispatch,active,player,team}){
    $('level').textContent=(v.round+1)+' / '+v.total;
    const panel=node('div','quiz-panel studio'),header=node('div','studio-head');
    header.append(node('span','on-air',v.question.theme),node('span','question-prize','VALE '+(1+Math.floor(v.round/2))+' PT'));
    const progress=node('div','round-dots');for(let i=0;i<v.total;i++)progress.append(node('i',i<=v.round?'past':''));
    panel.append(header,progress,node('h2','',v.question.title));
    const grid=node('div','quiz-choices');
    v.question.choices.forEach((c,i)=>{const b=btn('',()=>dispatch({type:'answer',index:i}),'answer-key');b.disabled=!active;
      b.append(node('b','',String.fromCharCode(65+i)),node('span','',c));grid.append(b);});
    panel.append(grid);
    if(v.solo?v.skip:v.passes<2){const b=btn(v.solo?'Pular pergunta':v.passes?'Repassar':'Passar',()=>dispatch({type:'pass'}),'secondary');b.disabled=!active;panel.append(b);}
    if(!v.solo)panel.append(node('span','studio-turn',team(v.turn)+' · '+player(v.turn)));
    arena.append(panel);
  }
  return {
    quiz,
    duelo:ui=>Cartas.duelo(ui),
    truco:ui=>Cartas.truco(ui),
    expedicao:ui=>Atlas.show(ui)
  };
})();
