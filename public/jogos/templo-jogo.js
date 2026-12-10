'use strict';
function jogoTemplo(arena,{initial,online,seat,local,send,onFinish,onStatus}) {
  const cv=document.createElement('canvas');cv.width=768;cv.height=416;cv.tabIndex=0;cv.setAttribute('aria-label','Templo de plataformas. Faísca usa A, D e W. Gota usa as setas.');
  const controls=document.createElement('div');controls.className='temple-touch';
  const keys=new Set(),touch=new Map(),controller=new AbortController(),opts={signal:controller.signal};
  const ctx=cv.getContext('2d'),binding={a:[0,1],d:[0,2],w:[0,4],ArrowLeft:[1,1],ArrowRight:[1,2],ArrowUp:[1,4]};
  let state=online?structuredClone(initial):local,authority=initial,pending=[],frame,alive=true,flight=false,last=0,acc=0,clock=0,since=0,lastSent=0;
  let remoteX=state.actors[1-seat].x,remoteY=state.actors[1-seat].y;
  const mask=p=>{let m=0;for(const key of keys){const [actor,bit]=binding[key];if(online||actor===p)m|=bit;}
    for(const [actor,bit] of touch.values())if(actor===p)m|=bit;return m;};
  for(const p of online?[seat]:[0,1]){
    const group=document.createElement('div');const name=document.createElement('b');name.textContent=p?'Gota':'Faísca';group.append(name);
    for(const [bit,title] of [[1,'◀'],[2,'▶'],[4,'Pular']]){
      const b=document.createElement('button');b.textContent=title;b.className='arc-key';b.setAttribute('aria-label',name.textContent+' '+title);
      b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);touch.set(e.pointerId,[p,bit]);};
      b.onlostpointercapture=b.onpointerup=b.onpointercancel=e=>touch.delete(e.pointerId);group.append(b);
    }
    controls.append(group);
  }
  arena.replaceChildren(cv,controls);
  document.addEventListener('keydown',e=>{if(!binding[e.key]||e.ctrlKey||e.metaKey||e.target.closest('input,select'))return;e.preventDefault();keys.add(e.key);},opts);
  document.addEventListener('keyup',e=>keys.delete(e.key),opts);window.addEventListener('blur',()=>{keys.clear();touch.clear();},opts);
  document.addEventListener('visibilitychange',()=>{keys.clear();touch.clear();last=0;acc=0;},opts);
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
      if(!online){TemploFisica.tick(state,0,mask(0));TemploFisica.tick(state,1,mask(1));}
      else if(state.stage===authority.stage&&!state.done&&!state.exit[seat]&&pending.length<240){
        const m=mask(seat),a=state.actors[seat];
        if(m||!a.ground||Math.abs(a.vx)>.01||a.held){pending.push(m);TemploFisica.tick(state,seat,m);}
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
      if(online&&p!==seat){remoteX+=(x-remoteX)*Math.min(1,dt*12);remoteY+=(y-remoteY)*Math.min(1,dt*12);x=remoteX;y=remoteY;}
      TemploArte.ator(ctx,x,y,p,a.dir,!a.ground?'pular':Math.abs(a.vx)>.1?'andar':'parado',clock);
    });
    onStatus(state);frame=requestAnimationFrame(tick);
  }
  frame=requestAnimationFrame(tick);
  return {update,stop(){alive=false;controller.abort();cancelAnimationFrame(frame);}};
}
