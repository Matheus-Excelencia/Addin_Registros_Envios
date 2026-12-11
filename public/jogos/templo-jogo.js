'use strict';
function jogoTemplo(arena,{initial,online,seat,local,send,onFinish,onStatus}) {
  const cv=document.createElement('canvas');cv.width=768;cv.height=416;cv.tabIndex=0;cv.setAttribute('aria-label','Templo de plataformas. Faísca usa A, D e W. Gota usa as setas.');
  const taps=[0,0];
  const keys=new Set(),touch=new Map(),controller=new AbortController(),opts={signal:controller.signal};
  const ctx=cv.getContext('2d'),binding={a:[0,1],d:[0,2],w:[0,4],ArrowLeft:[1,1],ArrowRight:[1,2],ArrowUp:[1,4]};
  let state=online?structuredClone(initial):local,authority=initial,pending=[],frame,alive=true,flight=false,last=0,acc=0,clock=0,since=0,lastSent=0;
  let previous=state.actors.map(({x,y})=>({x,y}));
  let remoteX=state.actors[1-seat].x,remoteY=state.actors[1-seat].y;
  const mask=p=>{
    let m=0;
    for(const key of keys){
      const [actor,bit]=binding[key];
      if(online||actor===p)m|=bit;
    }
    for(const point of touch.values())if(point.actor===p)m|=point.mask;
    if(taps[p]){m|=4;taps[p]--;}
    return m;
  };
  arena.replaceChildren(cv);
  cv.onpointerdown=e=>{
    if(e.button!==0)return;
    const rect=cv.getBoundingClientRect();
    const actor=online?seat:Number(e.clientX>=rect.left+rect.width/2);
    cv.setPointerCapture(e.pointerId);
    touch.set(e.pointerId,{actor,x:e.clientX,y:e.clientY,mask:0,moved:false});
  };
  cv.onpointermove=e=>{
    const point=touch.get(e.pointerId);
    if(!point)return;
    const dx=e.clientX-point.x,dy=e.clientY-point.y;
    if(Math.abs(dx)>9||Math.abs(dy)>9)point.moved=true;
    point.mask=dx>9?2:dx< -9?1:0;
    if(dy< -15){taps[point.actor]=5;point.y=e.clientY;}
    if(dy>10)point.y=e.clientY;
  };
  cv.onpointerup=e=>{
    const point=touch.get(e.pointerId);
    if(point&&!point.moved)taps[point.actor]=5;
    touch.delete(e.pointerId);
  };
  cv.onlostpointercapture=cv.onpointercancel=e=>touch.delete(e.pointerId);
  const clearInput=()=>{keys.clear();touch.clear();taps.fill(0);};
  document.addEventListener('keydown',e=>{if(!binding[e.key]||e.ctrlKey||e.metaKey||e.target.closest('input,select'))return;e.preventDefault();keys.add(e.key);},opts);
  document.addEventListener('keyup',e=>keys.delete(e.key),opts);window.addEventListener('blur',clearInput,opts);
  document.addEventListener('visibilitychange',()=>{clearInput();last=0;acc=0;},opts);
  function update(v) {
    if(!alive||!online)return;
    if(v.stage!==authority.stage){pending=[];lastSent=0;remoteX=v.actors[1-seat].x;remoteY=v.actors[1-seat].y;}
    else if(lastSent&&v.seq[seat]>authority.seq[seat]){pending.splice(0,lastSent);lastSent=0;}
    authority=v;state=structuredClone(v);
    for(const key of pending){if(state.stage!==v.stage||state.done)break;TemploFisica.tick(state,seat,key);}
  }
  async function sync(){
    if(flight||!pending.length||!alive)return;
    flight=true;lastSent=Math.min(120,pending.length);
    try{await send({type:'frames',seq:authority.seq[seat]+1,stage:authority.stage,inputs:pending.slice(0,lastSent)});}
    finally{flight=false;}
  }
  function tick(now){
    if(!alive)return;
    const dt=last?Math.min(.085,(now-last)/1000):0;last=now;clock+=dt;acc+=dt;since+=dt;
    while(acc>=1/60){
      acc-=1/60;
      previous=state.actors.map(({x,y})=>({x,y}));
      if(!online){TemploFisica.tick(state,0,mask(0));TemploFisica.tick(state,1,mask(1));}
      else if(state.stage===authority.stage&&!state.done&&!state.exit[seat]&&pending.length<240){
        const m=mask(seat),a=state.actors[seat];
        if(m||!a.ground||Math.abs(a.vx)>.01||a.held||a.queued){pending.push(m);TemploFisica.tick(state,seat,m);}
      }
    }
    if(!online&&state.done){onFinish();return;}
    if(online&&since>.52){since=0;sync();}
    const stage=state.stage,lines=TemploFisica.maps[stage].linhas;
    TemploArte.fundo(ctx,cv.width,cv.height,stage,clock);
    lines.forEach((line,y)=>[...line].forEach((t,x)=>{
      if('.FA'.includes(t)||t==='r'&&state.gems[0]||t==='b'&&state.gems[1])return;
      TemploArte.tile(ctx,t,x*32,y*32,state.open,clock,stage);
    }));
    state.actors.forEach((a,p)=>{
      let {x,y}=a;
      const prev=previous[p];
      if(Math.abs(prev.x-x)<12&&Math.abs(prev.y-y)<16){
        const k=Math.min(1,acc*60);
        x=prev.x+(x-prev.x)*k;
        y=prev.y+(y-prev.y)*k;
      }
      if(online&&p!==seat){remoteX+=(x-remoteX)*Math.min(1,dt*12);remoteY+=(y-remoteY)*Math.min(1,dt*12);x=remoteX;y=remoteY;}
      TemploArte.ator(ctx,x,y,p,a.dir,!a.ground?'pular':Math.abs(a.vx)>.1?'andar':'parado',clock);
    });
    onStatus(state);frame=requestAnimationFrame(tick);
  }
  frame=requestAnimationFrame(tick);
  return {update,stop(){alive=false;controller.abort();cancelAnimationFrame(frame);}};
}
