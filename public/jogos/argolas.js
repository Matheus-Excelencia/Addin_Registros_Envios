'use strict';
(()=>{
  const $=id=>document.getElementById(id),cv=$('circuit'),ctx=cv.getContext('2d'),start=$('start'),status=$('status');
  const board='circuito-zonas',ranking=sharedRanking(board,n=>n+' pts'),record=Fliperama.record(board,n=>n+' pts'),held=new Set(),pointers=new Map();
  const worlds=['Costa Esmeralda','Escarpas do Poente','Viaduto Lunar'];
  let lap,score,coins,lives,x,y,vx,vy,dir,onGround,rolling,charge,invul,clock,cam,track,items,checkpoint,goal;
  let loop=null,orbit=null;
  let phase='ready',last=0,acc=0,elapsed=0,jump=0,frame;
  const active=k=>held.has(k)||[...pointers.values()].includes(k);
  function stage(){
    track=[];items=[];let left=0;
    for(let i=0;i<11+Math.min(lap,9);i++){
      const w=190+(i*57+lap*13)%120,base=195+Math.round(14*Math.sin(i*.7));
      const amplitude=i%3===0?0:17,segment={x:left,w,base,amplitude};track.push(segment);
      const ground=t=>base-amplitude*Math.sin(Math.PI*t);
      for(let j=1;j<=5;j++){const t=j/6;items.push({kind:'anel',x:left+w*t,y:ground(t)-28-(i%3===1?21*Math.sin(Math.PI*t):0)});}
      if(i%4===1)items.push({kind:'mola',x:left+w-32,y:ground((w-32)/w)-6});
      if(i%4===2)items.push({kind:'inimigo',x:left+w*.62,home:left+w*.62,y:ground(.62)-9});
      if(i===5)items.push({kind:'marco',x:left+40,y:ground(40/w)-17});
      left+=w+(i%3===0?0:34+Math.min(lap*3,26));
    }
    const runway=track[4],cx=runway.x+runway.w*.5,r=56;
    loop={x:cx,y:floor(cx)-r,r};orbit=null;
    for(let i=1;i<=7;i++){const a=i*Math.PI/4;items.push({kind:'anel',x:cx+Math.sin(a)*(r-11),y:loop.y+Math.cos(a)*(r-11),loop:true});}
    goal=left-85;checkpoint=30;x=30;y=floor(x);vx=vy=0;cam=0;dir=1;onGround=true;rolling=false;charge=invul=0;clock=95;
    status.textContent=worlds[(lap-1)%3]+' · Ato '+lap+'. Alcance o portal.';
  }
  function floor(xx){const p=track.find(k=>xx>=k.x&&xx<=k.x+k.w);return p?p.base-p.amplitude*Math.sin(Math.PI*(xx-p.x)/p.w):Infinity;}
  function hud(){$('score').textContent=score+' · ◎ '+coins;$('level').textContent=lap+' · '+Math.max(0,Math.ceil(clock))+' s · ♥ '+lives;}
  function end(msg){phase='over';ranking.finish(score);record(score);start.textContent='Jogar de novo';status.textContent=msg;held.clear();pointers.clear();hud();}
  function reset(){orbit=null;lives--;if(lives<=0){end('Fim da corrida. '+score+' pontos.');return;}x=checkpoint;y=floor(x);vx=vy=0;coins=0;invul=1.6;onGround=true;charge=0;clock=Math.max(clock,25);status.textContent='Retomando do marco.';}
  function step(dt){
    clock-=dt;invul=Math.max(0,invul-dt);elapsed+=dt;
    if(clock<=0||y>cv.height+40){reset();return;}
    if(orbit){
      orbit.a+=orbit.speed*dt/loop.r;const a=orbit.a*orbit.dir;
      x=loop.x+Math.sin(a)*loop.r;y=loop.y+Math.cos(a)*loop.r;rolling=true;
      for(const o of items)if(o.loop&&!o.gone&&Math.hypot(o.x-x,o.y-y)<22){o.gone=true;coins++;score+=10;}
      if(orbit.a>=Math.PI*2){x=loop.x+orbit.dir*12;y=floor(x);vx=orbit.dir*orbit.speed;vy=0;orbit=null;onGround=true;}
      cam+=(Math.max(0,x-cv.width*.38)-cam)*(1-Math.exp(-7*dt));hud();return;
    }
    const prevX=x;
    const direction=Number(active('right'))-Number(active('left')),spin=active('spin'),oldY=y;
    if(direction)dir=direction;
    if(spin&&onGround&&Math.abs(vx)<70){charge=Math.min(1,charge+dt*1.8);vx*=.85;}
    else if(charge&&!spin){vx=dir*(320+200*charge);charge=0;}
    else if(direction){vx+=direction*(onGround?660:390)*dt;}else if(!spin)vx=Math.sign(vx)*Math.max(0,Math.abs(vx)-(onGround?290:45)*dt);
    rolling=spin||charge>0;
    if(onGround&&Number.isFinite(floor(x+2))&&Number.isFinite(floor(x-2)))vx+=(floor(x+2)-floor(x-2))*(rolling?150:68)*dt;
    vx=Math.max(-515,Math.min(515,vx));
    if(jump>0&&onGround){vy=-330;onGround=false;jump=0;}jump=Math.max(0,jump-dt);
    x=Math.max(13,Math.min(goal+20,x+vx*dt));vy+=840*dt;y+=vy*dt;const ground=floor(x);
    if(Number.isFinite(ground)&&vy>=0&&oldY<=ground+8&&y>=ground-1){y=ground;vy=0;onGround=true;}else onGround=false;
    if(onGround&&Math.abs(vx)>245&&(prevX-loop.x)*(x-loop.x)<=0&&prevX!==x){
      orbit={a:0,dir:Math.sign(vx),speed:Math.max(320,Math.abs(vx))};status.textContent='Loop completo em alta velocidade!';
    }
    for(const o of items){
      if(o.gone)continue;
      if(o.kind==='inimigo'){o.x=o.home+Math.sin(elapsed*2)*24;o.y=floor(o.x)-10;}
      if(Math.abs(x-o.x)>17||Math.abs(y-16-o.y)>24)continue;
      if(o.kind==='anel'){o.gone=true;score+=10;coins++;}
      if(o.kind==='mola'&&vy>=0){vy=-465;onGround=false;}
      if(o.kind==='marco'&&checkpoint<o.x){checkpoint=o.x;status.textContent='Marco de retorno ativado.';}
      if(o.kind==='inimigo'&&invul===0){
        if(rolling||(!onGround&&vy>0&&oldY<=o.y+3)){o.gone=true;score+=30;vy=-220;onGround=false;}
        else if(coins){coins=0;vx=-dir*165;vy=-170;invul=2;status.textContent='Você perdeu as argolas!';}
        else{reset();return;}
      }
    }
    if(x>=goal){score+=100+Math.ceil(clock);lap++;stage();}
    cam+=(Math.max(0,x-cv.width*.38)-cam)*(1-Math.exp(-7*dt));hud();
  }
  function paint(){
    const w=cv.width,h=cv.height,theme=(lap-1)%3;ctx.imageSmoothingEnabled=false;
    CircuitoArte.fundo(ctx,w,h,cam,theme,elapsed);ctx.save();ctx.translate(-Math.round(cam),0);
    for(const p of track){
      if(p.x+p.w<cam||p.x>cam+w)continue;
      if(!p.amplitude){CircuitoArte.terreno(ctx,p.x,p.base,p.w,h-p.base,theme);continue;}
      ctx.save();ctx.beginPath();ctx.moveTo(p.x,h);for(let t=0;t<=p.w;t+=2)ctx.lineTo(p.x+t,floor(p.x+t));ctx.lineTo(p.x+p.w,p.base);ctx.lineTo(p.x+p.w,h);ctx.closePath();ctx.clip();
      CircuitoArte.terreno(ctx,p.x,p.base-p.amplitude,p.w,h-p.base+p.amplitude,theme);
      ctx.strokeStyle=['#91e569','#ffc06b','#a193da'][theme];ctx.lineWidth=6;ctx.beginPath();for(let t=0;t<=p.w;t+=2){const yy=p.base-p.amplitude*Math.sin(Math.PI*t/p.w);if(!t)ctx.moveTo(p.x,yy);else ctx.lineTo(p.x+t,yy);}ctx.stroke();ctx.restore();
    }
    if(loop.x+loop.r>cam && loop.x-loop.r<cam+w){
      ctx.beginPath();ctx.arc(loop.x,loop.y,loop.r+4,0,Math.PI*2);
      ctx.strokeStyle=['#9c6742','#9c5748','#665075'][theme];ctx.lineWidth=12;ctx.stroke();
      ctx.beginPath();ctx.arc(loop.x,loop.y,loop.r-2,0,Math.PI*2);ctx.strokeStyle=['#a6e45f','#ffca72','#b1acf5'][theme];ctx.lineWidth=4;ctx.stroke();
    }
    for(const o of items)if(!o.gone&&o.x>cam-55&&o.x<cam+w+40)CircuitoArte.objeto(ctx,o.kind,o.x,o.y,elapsed);
    CircuitoArte.objeto(ctx,'portal',goal,floor(goal)-24,elapsed);
    if(!invul||Math.floor(invul*12)%2===0)CircuitoArte.heroi(ctx,x,y,dir,rolling?'rolar':!onGround?'pular':Math.abs(vx)>15?'correr':'parado',elapsed);
    ctx.restore();
  }
  function tick(now){if(phase!=='play')return;acc+=Math.min(.12,(now-last)/1000);last=now;
    while(acc>=1/120&&phase==='play'){step(1/120);acc-=1/120;}paint();if(phase==='play')frame=requestAnimationFrame(tick);}
  function run(){if(phase==='play'){end('Corrida encerrada.');return;}
    if(phase!=='paused'){lives=3;lap=1;score=coins=0;stage();ranking.start();}
    phase='play';start.textContent='Encerrar';last=performance.now();acc=0;frame=requestAnimationFrame(tick);}
  function pause(){held.clear();pointers.clear();if(phase==='play'){phase='paused';cancelAnimationFrame(frame);start.textContent='Continuar';status.textContent='Corrida pausada.';}}
  const bindings={ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right',ArrowUp:'jump',w:'jump',' ':'jump',ArrowDown:'spin',s:'spin'};
  document.addEventListener('keydown',e=>{const k=bindings[e.key];if(!k||e.ctrlKey||e.metaKey||phase!=='play'||e.target.closest('input,select,textarea'))return;
    e.preventDefault();held.add(k);if(k==='jump'&&!e.repeat)jump=.15;});
  document.addEventListener('keyup',e=>held.delete(bindings[e.key]));
  document.querySelectorAll('[data-drive]').forEach(b=>{
    b.addEventListener('pointerdown',e=>{if(phase!=='play')return;e.preventDefault();b.setPointerCapture(e.pointerId);pointers.set(e.pointerId,b.dataset.drive);if(b.dataset.drive==='jump')jump=.15;});
    for(const ev of ['lostpointercapture','pointerup','pointercancel'])b.addEventListener(ev,e=>pointers.delete(e.pointerId));
  });
  start.addEventListener('click',run);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});window.addEventListener('blur',pause);
  lap=1;lives=3;score=coins=0;stage();hud();paint();
})();
