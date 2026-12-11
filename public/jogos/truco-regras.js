'use strict';
const TrucoPaulista=(()=>{
  const shuffle=typeof module==='undefined'?embaralhaMesa:require('./sorteio-mesa.js');
  const ranks=['4','5','6','7','Q','J','K','A','2','3'], suits=['♦','♠','♥','♣'], bids=[1,3,6,9,12];
  function power(card,vira) {return card.rank===(vira.rank+1)%10?10+card.suit:card.rank;}
  function deal(s) {
    s.round++;s.dealer=(s.dealer+1)%s.count;s.leader=(s.dealer+1)%s.count;s.turn=s.leader;
    const deck=shuffle(Array.from({length:40},(_,id)=>({id,rank:Math.floor(id/4),suit:id%4})));
    s.hands=Array.from({length:s.count},()=>deck.splice(0,3));s.vira=deck.pop();s.table=[];s.lastTable=[];s.tricks=[];
    s.value=1;s.bidder=null;s.offer=0;s.iron=s.points[0]===11&&s.points[1]===11;
    const eleven=s.points.indexOf(11);s.phase=eleven<0||s.iron?'play':'eleven';s.note=s.iron?'Mão de ferro. Escolha as cartas fechadas.':'Mão '+s.round+'.';
    if(s.phase==='eleven')s.turn=s.leader%2===eleven%2?s.leader:(s.leader+1)%s.count;
  }
  function setup(s){s.round=0;s.dealer=Math.floor(Math.random()*s.count);deal(s);}
  function award(s,team,value){
    if(team!==null)s.points=s.points.map((v,i)=>i%2===team?Math.min(v+value,12):v);
    s.done=s.points.some(v=>v===12);s.phase='roundEnd';s.turn=s.leader;s.note=team===null?'Três empates. Ninguém pontuou.':'Equipe '+(team+1)+' ganhou '+value+' tento(s).';
  }
  function trick(s) {
    const best=Math.max(...s.table.map(v=>v.covered?-1:power(v.card,s.vira)));
    const top=s.table.filter(v=>(v.covered?-1:power(v.card,s.vira))===best),team=top[0].p%2;
    const winner=best<0||top.some(v=>v.p%2!==team)?null:team;
    s.tricks.push(winner);s.lastTable=s.table;s.table=[];
    if(winner!==null){s.leader=top[0].p;s.note='Equipe '+(winner+1)+' venceu a vaza.';}else s.note='Vaza empatada.';
    const [a,b,c]=s.tricks;
    if(s.tricks.length>=2 && (a===b||a===null||b===null) && (a!==null||b!==null))award(s,a??b,s.value);
    else if(s.tricks.length===3)award(s,c??a??b,s.value);
    else s.turn=s.leader;
  }
  function move(s,p,a){
    if(p!==s.turn)return false;
    if(s.phase==='roundEnd'){if(a.type!=='next')return false;deal(s);return true;}
    if(s.phase==='eleven'){
      if(a.type==='fold'){award(s,1-p%2,1);return true;}
      if(a.type!=='accept')return false;s.value=3;s.phase='play';s.turn=s.leader;return true;
    }
    if(s.phase==='bid'){
      if(a.type==='fold'){award(s,1-p%2,s.value);return true;}
      if(a.type==='raise' && s.offer<12){
        s.value=s.offer;s.offer=bids[bids.indexOf(s.value)+1];s.bidder=p%2;s.turn=(p+1)%s.count;return true;
      }
      if(a.type!=='accept')return false;
      s.value=s.offer;s.offer=0;s.turn=s.resume;s.phase='play';return true;
    }
    if(a.type==='raise'){
      if(s.points.includes(11)||s.value===12||s.bidder===p%2)return false;
      s.offer=bids[bids.indexOf(s.value)+1];s.bidder=p%2;s.resume=p;s.turn=(p+1)%s.count;s.phase='bid';return true;
    }
    if(a.type!=='play'||!Number.isInteger(a.index)||!s.hands[p][a.index] || (a.covered && !s.tricks.length))return false;
    const [card]=s.hands[p].splice(a.index,1);s.table.push({p,card,covered:!!a.covered});s.turn=(p+1)%s.count;
    if(s.table.length===s.count)trick(s);return true;
  }
  function view(s,p){
    const publicTable=t=>t.map(e=>({p:e.p,covered:e.covered,card:e.covered?null:e.card}));
    return {sizes:s.hands.map(hand=>hand.length),round:s.round,vira:s.vira,iron:s.iron,value:s.value,offer:s.offer,phase:s.phase,tricks:s.tricks,table:publicTable(s.table),
      lastTable:publicTable(s.lastTable),hand:s.iron?s.hands[p].map(()=>null):s.hands[p],partner:s.phase==='eleven'&&s.points[p]===11&&s.count===4?s.hands[(p+2)%4]:null,
      canRaise:!s.points.includes(11)&&s.value<12&&s.bidder!==p%2};
  }
  function bot(s){
    const h=s.hands[s.turn],strength=s.iron?0:Math.max(...h.map(c=>power(c,s.vira)));
    if(s.phase==='roundEnd')return {type:'next'};
    if(s.phase==='eleven')return {type:strength>5?'accept':'fold'};
    if(s.phase==='bid')return {type:strength>10&&s.offer<12?'raise':strength>=5?'accept':'fold'};
    if(!s.iron&&view(s,s.turn).canRaise&&strength>10&&Math.random()<.45)return {type:'raise'};
    const index=s.iron?0:h.findIndex(c=>power(c,s.vira)===strength);return {type:'play',index};
  }
  return {ranks,suits,bids,power,setup,move,view,bot};
})();
if(typeof module!=='undefined')module.exports=TrucoPaulista;
