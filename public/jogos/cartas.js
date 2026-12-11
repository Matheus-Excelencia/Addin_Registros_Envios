'use strict';
const Cartas=(()=>{
  const symbols=['⊘','⇄','+2','✦','+4'];
  const colors=['#ee343d','#ffc52c','#4dc465','#158be7'];
  const symbol=c=>c.face<10?String(c.face):symbols[c.face-10];

  function regi(node,c){
    const el=node('span','playing-card regi-face tone-'+c.color),mark=symbol(c);
    el.append(node('small','corner',mark),node('b','face-value',mark),pixelSprite(12+RegiCartas.guardian(c)));
    el.title=RegiCartas.guardians[RegiCartas.guardian(c)];
    return el;
  }
  function back(node,isTruco){
    return node('span','playing-card card-back',isTruco?'✥':'REGI');
  }
  function french(node,c){
    if(!c)return back(node,true);
    const suit=TrucoPaulista.suits[c.suit],rank=TrucoPaulista.ranks[c.rank];
    const face=node('span','playing-card french-face '+(c.suit%2?'black':'red'));
    face.append(node('small','corner',rank+suit),node('b','face-value',suit),node('small','corner flip',rank+suit));
    return face;
  }
  function table(ui,isTruco){
    const {v,p,node,arena,player}=ui;
    document.getElementById('level').textContent='Mão '+v.round;
    const mat=node('div','play-table '+(isTruco?'pub':'party'));
    const board=node('div','table-board');
    const header=node('div','table-score'),other=node('div','opponents');
    const middle=node('div','table-middle'),hand=node('div','my-hand'),actions=node('div','table-actions');
    const relative=i=>(i-p+v.count)%v.count;
    function badge(i,position){
      const participant=node('div','gamer '+position+(v.turn===i?' to-play':''));
      const avatar=node('span','portrait');
      avatar.style.backgroundPosition=(i%4*100/3)+'% '+Math.floor(i/4)*50+'%';
      const name=node('b','player-name',player(i));
      const count=v.sizes[i];
      const info=isTruco?(i%2===p%2?'Nós':'Eles'):count+' cartas · '+v.points[i]+' pts';
      participant.append(avatar,name,node('small','player-meta',info));
      if(i!==p&&count){
        const fan=node('div','other-hand');
        fan.setAttribute('aria-label',count+' cartas na mão');
        for(let k=0;k<Math.min(count,7);k++)fan.append(back(node,isTruco));
        participant.append(fan);
      }
      return participant;
    }
    if(v.count>4)other.classList.add('many');
    for(let offset=1;offset<v.count;offset++){
      const i=(p+offset)%v.count;
      const position=v.count===4?['','west','north','east'][offset]:'north';
      const person=badge(i,position);
      if(position==='north')other.append(person);else board.append(person);
    }
    const self=badge(p,'south');
    const announcement=node('div','table-note',v.note||'Vez de '+player(v.turn));
    const lower=node('div','hand-dock');
    lower.append(self,hand);
    board.append(header,other,middle,announcement,lower);
    mat.append(board,actions);
    arena.append(mat);
    if(v.count>4){
      const current=other.querySelector('.to-play');
      if(current){
        other.scrollLeft=current.offsetLeft-(other.clientWidth-current.offsetWidth)/2;
        other.scrollTop=Math.max(0,current.offsetTop+current.offsetHeight-other.clientHeight+4);
      }
    }
    function action(label,onClick,kind='',enabled=ui.active){
      const b=ui.btn(label,onClick,'table-action '+kind);b.disabled=!enabled;actions.append(b);return b;
    }
    function card(face,label,onPlay,enabled){
      const b=ui.btn('',onPlay,'hand-card');
      b.setAttribute('aria-label',label);b.disabled=!enabled;
      b.append(face);
      const index=hand.childElementCount;
      b.style.setProperty('--tilt',Math.max(-6,Math.min(6,(index-(v.hand.length-1)/2)*3))+'deg');
      let at=null;
      b.onpointerdown=e=>{
        if(!e.isPrimary||b.disabled)return;
        at=e.clientY;b.setPointerCapture(e.pointerId);
      };
      b.onpointercancel=()=>at=null;
      b.onpointerup=e=>{
        if(at!==null&&at-e.clientY>28&&b.isConnected){b.onclick=null;onPlay();}
        at=null;
      };
      hand.append(b);
    }
    if(v.hand.length>8)hand.classList.add('packed');
    return {mat,middle,header,action,card,relative,announcement};
  }

  function duelo(ui){
    const {v,node,dispatch,active,btn,p}=ui;
    const {mat,middle,header,card,action}=table(ui,false);
    const play=data=>dispatch(data,p);
    header.append(node('strong','','Mão '+v.round),node('small','','Meta · 500 pts'));
    const deck=btn('',()=>play({type:'draw'}),'deck-pile');
    deck.setAttribute('aria-label','Comprar uma carta');
    deck.disabled=!active||v.phase!=='play'||v.drawn!==null;
    deck.append(back(node,false),node('small','','Comprar'));
    const discard=node('div','discarded');
    discard.append(regi(node,v.top));
    const color=node('span','current-color',RegiCartas.colors[v.color]||'Coringa');
    color.style.setProperty('--hue',colors[v.color]||'#fff');
    color.prepend(node('b','',v.dir===1?'↻':'↺'));
    color.title=v.dir===1?'Sentido horário':'Sentido anti-horário';
    middle.append(deck,discard,color);
    if(v.event!==null){
      const fx=node('div','regi-effect'+(v.note.includes('REGI!')?' shout':''));
      fx.append(pixelSprite(12+v.event),node('strong','',v.note.includes('REGI!')?'REGI!':RegiCartas.guardians[v.event]));
      middle.append(fx);
    }
    if(v.vulnerable!==null){
      const me=p===v.vulnerable;
      action(me?'Gritar Regi!':'Denunciar falta de Regi!',()=>play({type:me?'call':'catch'}),'gold',true);
    }
    if(v.phase==='challenge'){
      action('Aceitar +4',()=>play({type:'accept'}),'blue');
      action('Desafiar +4',()=>play({type:'challenge'}),'gold');
    }
    if(v.phase==='roundEnd')action('Próxima mão',()=>play({type:'next'}),'green');
    if(v.phase==='play'){
      if(v.drawn!==null)action('Passar a vez',()=>play({type:'pass'}),'blue');
      if(v.hand.length===2){
        const shout=action('Gritar Regi!',()=>{
          ui.armed=!ui.armed;
          shout.setAttribute('aria-pressed',String(ui.armed));
          shout.textContent=ui.armed?'Regi! ✓':'Gritar Regi!';
        },'gold');
        shout.setAttribute('aria-pressed',String(ui.armed));
      }
    }
    if((ui.chosen!==null||v.phase==='opening')&&active){
      const overlay=node('div','table-modal'),picker=node('div','color-picker');
      picker.append(node('b','','Escolha a cor'));
      RegiCartas.colors.forEach((name,i)=>{
        const b=btn(name,()=>play(v.phase==='opening'?{type:'color',color:i}:{type:'play',card:ui.chosen,color:i,cry:ui.armed}),'pick-color');
        b.style.setProperty('--hue',colors[i]);picker.append(b);
      });
      if(v.phase!=='opening')picker.append(btn('Cancelar',()=>{ui.chosen=null;ui.draw();},'cancel-color'));
      overlay.append(picker);mat.append(overlay);picker.querySelector('button').focus({preventScroll:true});
    }
    if(v.evidence)mat.append(node('p','table-evidence','Mão revelada no desafio · '+v.evidence.map(c=>(RegiCartas.colors[c.color]||'Coringa')+' '+symbol(c)).join(' · ')));
    for(const c of v.hand){
      const legal=active&&v.phase==='play'&&RegiCartas.legal(c,v.top,v.color)&&(v.drawn===null||v.drawn===c.id);
      card(regi(node,c),(RegiCartas.colors[c.color]||'Coringa')+' '+RegiCartas.faces[c.face],()=>{
        if(c.color<0){ui.chosen=c.id;ui.draw();}
        else play({type:'play',card:c.id,cry:ui.armed});
      },legal);
    }
  }
  function truco(ui){
    const {v,node,active,p,dispatch,player}=ui;
    const {mat,middle,header,action,card,relative,announcement}=table(ui,true);
    const mine=p%2;
    const headline=node('div','match-score');
    headline.append(node('span','','Nós '+v.points[mine]),node('span','','Eles '+v.points[1-mine]));
    const tricks=node('div','trick-marks');
    for(let i=0;i<3;i++){
      const team=v.tricks[i];
      const dot=node('i',team===undefined?'':team===null?'tied':team===mine?'ours':'theirs');
      dot.title=team===undefined?'Por jogar':team===null?'Empate':team===mine?'Nossa vaza':'Vaza deles';
      tricks.append(dot);
    }
    header.append(headline,tricks,node('small','',v.value+(v.value===1?' tento':' tentos')));
    const vira=node('div','up-card');
    vira.append(back(node,true),french(node,v.vira),node('b','','Manilha · '+TrucoPaulista.ranks[(v.vira.rank+1)%10]));
    middle.append(vira);
    const current=v.table.length?v.table:v.lastTable;
    for(const entry of current){
      const pos=v.count===2?(entry.p===p?0:2):relative(entry.p);
      const played=node('div','trick-card place-'+pos);
      played.title=player(entry.p);played.append(french(node,entry.card));middle.append(played);
    }
    const take=type=>()=>dispatch({type});
    if(v.phase==='bid'||v.phase==='eleven'){
      announcement.textContent=v.phase==='bid'?player((v.turn+v.count-1)%v.count)+' pediu '+(v.offer===3?'truco':v.offer)+'! Vale '+v.offer+'.':'Mão de onze · jogar por três?';
      action('Correr',take('fold'),'blue');action('Aceitar',take('accept'),'green');
      if(v.phase==='bid'&&v.offer<12){
        const next=TrucoPaulista.bids[TrucoPaulista.bids.indexOf(v.offer)+1];
        action('Pedir '+next,take('raise'),'purple');
      }
    }
    if(v.phase==='roundEnd')action('Próxima mão',take('next'),'green');
    let covered=false;
    if(v.phase==='play'&&v.tricks.length){
      const hide=action('Jogar coberta',()=>{covered=!covered;hide.setAttribute('aria-pressed',String(covered));},'blue');
      hide.setAttribute('aria-pressed','false');
    }
    if(v.phase==='play'&&v.canRaise){
      const bid=TrucoPaulista.bids[TrucoPaulista.bids.indexOf(v.value)+1];
      action(bid===3?'Truco!':'Pedir '+bid,take('raise'),'gold');
    }
    if(v.partner){
      const partner=node('div','partner-cards');partner.append(node('b','','Mão do parceiro'));
      v.partner.forEach(c=>partner.append(french(node,c)));mat.append(partner);
    }
    v.hand.forEach((c,index)=>{
      const label=c?TrucoPaulista.ranks[c.rank]+' '+TrucoPaulista.suits[c.suit]:'Carta fechada '+(index+1);
      card(french(node,c),label,()=>dispatch({type:'play',index,covered}),active&&v.phase==='play');
    });
  }
  return {duelo,truco};
})();
