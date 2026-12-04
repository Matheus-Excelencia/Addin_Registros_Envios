'use strict';
(() => {
  const $=id=>document.getElementById(id), canvas=$('circuit'),ctx=canvas.getContext('2d');
  const sprite=new Image();sprite.src='pixels.png';
  const ranking=sharedRanking('argolas',n=>n+' pts'), record=Fliperama.record('argolas',n=>n+' pts');
  const start=$('start'),status=$('status'),buttons=Array.from(document.querySelectorAll('[data-drive]'));
  const keys=new Set(), pointers=new Map();
  const colors=[['#84bdc4','#addcc1','#5b8e8c','#8bc875'],['#dbac8f','#ffddaa','#a87f84','#beb27a'],['#7c83ad','#d1c1c5','#676e91','#83b4ac']];
  let lap=1,score=0,remaining=60,x,y,vx,vy,grounded,airGrace,spawn,jumpBuffer=0;
  let platforms=[],rings=[],portal,camera=0,phase='ready',frame,last=0,accumulator=0;
  function course() {
    platforms=[];rings=[];let left=0;
    const count=Math.min(6+lap,15);
    for(let i=0;i<count;i++) {
      const width= i===0 ? 134 : 85+((i*31+lap*23)%43), top=105+Math.round(8*Math.sin(i*1.5+lap));
      platforms.push({left,right:left+width,top});
      if(i>0 && i<count-1) rings.push({x:left+width*.55,y:top-28-(i%2)*6,taken:false});
      left+=width+Math.min(32,12+lap*2+i%5);
    }
    portal=platforms.at(-1).right-28;
    spawn={x:30,y:platforms[0].top};x=spawn.x;y=spawn.y;vx=vy=0;grounded=true;airGrace=.1;camera=0;
    remaining=Math.max(30,65-5*lap);jumpBuffer=0;hud();
  }
  function hud() {$('score').textContent=score;$('level').textContent=lap+' · '+Math.max(0,Math.ceil(remaining))+' s';}
  function finish(message) {
    phase='over';cancelAnimationFrame(frame);keys.clear();pointers.clear();record(score);ranking.finish(score);
    start.textContent='Jogar de novo';status.textContent=message+' Você fez '+score+' pontos.';hud();paint();
  }
  function step(dt) {
    remaining-=dt;if(remaining<=0) {finish('Tempo esgotado.');return;}
    const active=k=>keys.has(k)||[...pointers.values()].includes(k);
    const dir=Number(active('right'))-Number(active('left')),prevY=y,prevX=x;
    vx=dir?Math.max(-155,Math.min(155,vx+dir*470*dt)):Math.sign(vx)*Math.max(0,Math.abs(vx)-410*dt);
    airGrace=grounded?.1:Math.max(0,airGrace-dt);jumpBuffer=Math.max(0,jumpBuffer-dt);
    if(jumpBuffer>0&&airGrace>0) {vy=-212;grounded=false;jumpBuffer=airGrace=0;}
    x=Math.max(6,Math.min(platforms.at(-1).right-5,x+vx*dt));vy+=560*dt;y+=vy*dt;grounded=false;
    for(const p of platforms) {
      if(x+5<=p.left||x-5>=p.right) continue;
      if(vy>=0&&prevY<=p.top+.2&&y>=p.top) {y=p.top;vy=0;grounded=true;break;}
      if(y>p.top+3&&prevY>p.top+.2&&(prevX+5<=p.left||prevX-5>=p.right)) {x=prevX;vx=0;}
    }
    if(y>156) {
      x=spawn.x;y=spawn.y;vx=vy=0;grounded=true;airGrace=.1;remaining-=3;
      status.textContent='De volta ao último marco. A queda custou 3 s.';
    }
    for(const r of rings) if(!r.taken&&Math.abs(x-r.x)<14&&Math.abs(y-9-r.y)<17) {
      r.taken=true;score+=10;const p=platforms.find(p=>r.x>=p.left&&r.x<=p.right);spawn={x:r.x,y:p.top};
      const left=rings.filter(r=>!r.taken).length;status.textContent=left?'Faltam '+left+' argola(s).':'Portal aberto. Corra até a bandeira!';
    }
    if(x>=portal-6&&grounded) {
      if(rings.every(r=>r.taken)) {score+=50+Math.ceil(Math.max(0,remaining));lap++;course();status.textContent='Volta '+lap+'! Novo circuito.';}
      else status.textContent='Faltam argolas. Você pode voltar pela pista.';
    }
    camera+=(Math.max(0,Math.min(platforms.at(-1).right-360,x-110))-camera)*(1-Math.exp(-10*dt));hud();
  }
  function pixel(id,x,y,w) {
    if(sprite.complete&&sprite.naturalWidth) ctx.drawImage(sprite,(id%8)*32,Math.floor(id/8)*32,32,32,Math.round(x),Math.round(y),w,w);
  }
  function paint() {
    const [sky,cloud,hill,grass]=colors[(lap-1)%3];ctx.imageSmoothingEnabled=false;
    ctx.fillStyle=sky;ctx.fillRect(0,0,360,144);ctx.fillStyle=cloud;
    for(let i=-1;i<6;i++) {let cx=i*91-Math.floor(camera*.13)%91;ctx.fillRect(cx,22+i%2*6,32,5);ctx.fillRect(cx+8,17+i%2*6,16,6);}
    ctx.fillStyle=hill;for(let i=-1;i<8;i++) {
      const h=16+(i%3+3)%3*7,cx=i*65-Math.floor(camera*.35)%65;
      ctx.beginPath();ctx.moveTo(cx-10,119);ctx.lineTo(cx+32,76-h);ctx.lineTo(cx+79,119);ctx.fill();
    }
    ctx.save();ctx.translate(-Math.round(camera),0);
    for(const p of platforms) {
      ctx.fillStyle='#304959';ctx.fillRect(p.left,p.top,p.right-p.left,144-p.top);ctx.fillStyle='#456463';
      for(let xx=p.left+3;xx<p.right-8;xx+=13) {ctx.fillRect(xx,p.top+8,7,4);ctx.fillRect(xx+2,p.top+18,5,3);}
      ctx.fillStyle=grass;ctx.fillRect(p.left,p.top,p.right-p.left,4);
    }
    rings.forEach(r=>{if(!r.taken) pixel(21,r.x-9,r.y-10,19);});
    const py=platforms.at(-1).top;ctx.fillStyle='#263c45';ctx.fillRect(portal,py-39,3,39);
    ctx.fillStyle=rings.every(r=>r.taken)?'#ffe68d':'#d8c6d6';ctx.fillRect(portal+3,py-39,17,10);
    pixel(20,x-12,y-23,26);ctx.restore();
  }
  function tick(now) {
    if(phase!=='play') return;
    accumulator+=Math.min((now-last)/1000,.15);last=now;
    while(accumulator>=1/120&&phase==='play') {step(1/120);accumulator-=1/120;}
    paint();if(phase==='play') frame=requestAnimationFrame(tick);
  }
  function run() {
    if(phase==='play') {finish('Partida encerrada.');return;}
    if(phase!=='paused') {lap=1;score=0;course();ranking.start();}
    phase='play';start.textContent='Encerrar';status.textContent='Pegue as argolas e alcance o portal.';last=performance.now();accumulator=0;frame=requestAnimationFrame(tick);
  }
  function pause() {keys.clear();pointers.clear();if(phase==='play') {phase='paused';cancelAnimationFrame(frame);start.textContent='Continuar';status.textContent='Circuito pausado.';}}
  const bindings={ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right',ArrowUp:'jump',w:'jump',' ':'jump'};
  document.addEventListener('keydown',e=>{
    const k=bindings[e.key];
    if(!k||phase!=='play'||e.altKey||e.metaKey||e.ctrlKey||e.target.closest('input,select,textarea')) return;
    e.preventDefault();if(k==='jump'&&!e.repeat) jumpBuffer=.14;keys.add(k);
  });
  document.addEventListener('keyup',e=>keys.delete(bindings[e.key]));
  for(const b of buttons) {
    b.addEventListener('pointerdown',e=>{if(phase!=='play') return;e.preventDefault();b.setPointerCapture(e.pointerId);pointers.set(e.pointerId,b.dataset.drive);if(b.dataset.drive==='jump') jumpBuffer=.14;});
    b.addEventListener('lostpointercapture',e=>pointers.delete(e.pointerId));
    b.addEventListener('pointerup',e=>pointers.delete(e.pointerId));b.addEventListener('pointercancel',e=>pointers.delete(e.pointerId));
    b.addEventListener('click',e=>{if(e.detail===0&&phase==='play') {if(b.dataset.drive==='jump') jumpBuffer=.14;else vx=b.dataset.drive==='left'?-145:145;}});
  }
  start.addEventListener('click',run);document.addEventListener('visibilitychange',()=>{if(document.hidden) pause();});
  window.addEventListener('blur',pause);window.addEventListener('pagehide',pause);sprite.onload=paint;course();paint();
})();
