'use strict';
const RegiCartas=(()=>{
  const shuffle=typeof module==='undefined'?embaralhaMesa:require('./sorteio-mesa.js');
  const colors=['Vermelho','Amarelo','Verde','Azul'];
  const faces=['0','1','2','3','4','5','6','7','8','9','Bloqueio','Inverter','+2','Coringa','+4'];
  const guardians=['Regirock','Regice','Registeel','Regigigas','Regieleki','Regidrago'];
  // Os guardiões ilustram as cartas; cor e símbolo determinam todas as jogadas.
  function guardian(c) {return c.face<10?0:[1,2,4,3,5][c.face-10];}
  function deck() {
    const cards=[];
    for(let color=0;color<4;color++) for(let face=0;face<=12;face++) {
      for(let n=0;n<(face===0?1:2);n++) cards.push({id:cards.length,color,face});
    }
    for(const face of [13,14]) for(let n=0;n<4;n++) cards.push({id:cards.length,color:-1,face});
    return cards;
  }
  function next(s,player=s.turn,n=1) {return (player+s.dir*n+s.count*2)%s.count;}
  function take(s,p,n) {
    for(let i=0;i<n;i++) {
      if(!s.deck.length) s.deck=shuffle(s.pile.splice(0,s.pile.length-1));
      if(!s.deck.length) return;
      s.hands[p].push(s.deck.pop());
    }
  }
  function deal(s) {
    s.round++;s.dealer=(s.dealer+1)%s.count;s.dir=1;s.turn=next(s,s.dealer);
    s.deck=shuffle(deck());s.hands=Array.from({length:s.count},()=>s.deck.splice(0,7));s.pile=[];
    const index=s.deck.findLastIndex(c=>c.face!==14),first=s.deck.splice(index,1)[0];
    s.pile.push(first);s.color=first.color;s.pending=null;s.drawn=null;s.vulnerable=null;s.evidence=null;s.event=null;s.lastWinner=null;
    s.note='Começa a mão '+s.round+'.';s.phase='play';
    switch(first.face) {
      case 10:s.turn=next(s);break;
      case 11:s.dir=-1;s.turn=s.dealer;break;
      case 12:take(s,s.turn,2);s.turn=next(s);break;
      case 13:s.phase='opening';break;
    }
  }
  function setup(s) {s.round=0;s.dealer=Math.floor(Math.random()*s.count);deal(s);}
  function legal(c,top,color) {return c.color===-1||c.color===color||c.face===top.face;}
  function scoreHand(s,p) {
    const gain=s.hands.flatMap((h,i)=>i===p?[]:h).reduce((sum,c)=>sum+(c.face<10?c.face:c.face<13?20:50),0);
    s.points[p]+=gain;s.lastWinner=p;s.note='Jogador '+(p+1)+' fechou a mão e somou '+gain+' pontos.';
    s.done=s.points[p]>=500;s.phase='roundEnd';s.turn=p;s.vulnerable=null;
  }
  function move(s,p,a) {
    if(a.type==='catch'||a.type==='call') {
      if(s.vulnerable===null || (a.type==='call')!==(p===s.vulnerable)) return false;
      if(a.type==='catch') {take(s,s.vulnerable,2);s.note='Última carta sem aviso! O jogador compra duas.';}
      else {s.event=1;s.note='REGI! Última carta anunciada.';}
      s.vulnerable=null;return true;
    }
    if(p!==s.turn) return false;
    if(s.phase==='roundEnd') {if(a.type!=='next') return false;deal(s);return true;}
    const validColor=Number.isInteger(a.color)&&a.color>=0&&a.color<4;
    if(s.phase==='opening') {
      if(a.type!=='color'||!validColor) return false;
      s.color=a.color;s.phase='play';return true;
    }
    if(s.phase==='challenge') {
      if(!['accept','challenge'].includes(a.type)) return false;
      const {offender,illegal,hand}=s.pending; const success=a.type==='challenge'&&illegal;
      s.evidence=a.type==='challenge'?{seat:p,hand}:null;
      take(s,success?offender:p,success?4:a.type==='challenge'?6:4);
      s.note=success?'Desafio aceito: quem baixou +4 compra quatro.':a.type==='challenge'?'O +4 era válido. Compra de seis e vez pulada.':'Compra de quatro e vez pulada.';
      s.pending=null;s.phase='play';s.vulnerable=null;if(!success)s.turn=next(s);
      if(!s.hands[offender].length)scoreHand(s,offender);return true;
    }
    if(a.type==='pass' && s.drawn!==null) {
      s.drawn=null;s.vulnerable=null;s.turn=next(s);s.note='Vez passada.';return true;
    }
    if(a.type==='draw' && s.drawn===null) {
      s.vulnerable=null;s.evidence=null;s.event=null;const h=s.hands[p],n=h.length;take(s,p,1);
      const c=h.at(-1);
      if(h.length>n && legal(c,s.pile.at(-1),s.color)) {s.drawn=c.id;s.note='Pode baixar a carta comprada ou passar.';}
      else {s.turn=next(s);s.note=h.length>n?'Comprou uma carta e passou.':'Monte vazio. Vez passada.';}
      return true;
    }
    if(a.type!=='play')return false;
    const h=s.hands[p],i=h.findIndex(c=>c.id===a.card),c=h[i];
    if(!c||!legal(c,s.pile.at(-1),s.color)||(s.drawn!==null&&c.id!==s.drawn)||(c.color===-1&&!validColor))return false;
    const oldColor=s.color;h.splice(i,1);s.drawn=null;s.vulnerable=null;s.evidence=null;
    s.event=guardian(c);s.color=c.color<0?a.color:c.color;s.pile.push(c);s.note=faces[c.face]+' · '+colors[s.color]+'.';
    if(h.length===1) {
      if(a.cry===true){s.event=1;s.note+=' REGI!';}else s.vulnerable=p;
    }
    if(c.face===11)s.dir*=-1;
    const target=next(s,p);
    s.turn=target;
    if(c.face===10||(c.face===11&&s.count===2))s.turn=next(s,target);
    if(c.face===12){take(s,target,2);s.turn=next(s,target);}
    if(c.face===14){
      s.pending={offender:p,illegal:h.some(k=>k.color===oldColor),hand:h.slice()};s.phase='challenge';
      s.note+=' O próximo jogador pode desafiar.';return true;
    }
    if(!h.length)scoreHand(s,p);return true;
  }
  function view(s,p) {
    return {phase:s.phase,round:s.round,top:s.pile.at(-1),color:s.color,dir:s.dir,hand:s.hands[p],sizes:s.hands.map(h=>h.length),
      event:s.event,drawn:p===s.turn?s.drawn:null,vulnerable:s.vulnerable,lastWinner:s.lastWinner,
      evidence:s.evidence?.seat===p?s.evidence.hand:null};
  }
  function bot(s) {
    const p=s.turn,h=s.hands[p],counts=colors.map((_,i)=>h.filter(c=>c.color===i).length);
    const color=counts.indexOf(Math.max(...counts));
    if(s.phase==='roundEnd')return {type:'next'};
    if(s.phase==='opening')return {type:'color',color};
    if(s.phase==='challenge')return {type:Math.random()<.25?'challenge':'accept'};
    const usable=h.filter(c=>legal(c,s.pile.at(-1),s.color)&&(s.drawn===null||s.drawn===c.id));
    const c=usable.find(c=>c.color>=0)||usable[0];
    return c?{type:'play',card:c.id,color,cry:true}:{type:s.drawn===null?'draw':'pass'};
  }
  return {colors,faces,guardians,guardian,deck,legal,setup,move,view,bot};
})();
if(typeof module!=='undefined')module.exports=RegiCartas;
