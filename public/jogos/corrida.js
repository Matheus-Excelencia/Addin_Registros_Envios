'use strict';

(() => {
  const track = document.getElementById('track');
  const ctx = document.getElementById('scene').getContext('2d');
  ctx.canvas.width = 1080; ctx.canvas.height = 420;
  ctx.scale(3,3); ctx.imageSmoothingEnabled = false;
  const start = document.getElementById('start');
  const pause = document.getElementById('pause');
  const status = document.getElementById('status');
  const score = document.getElementById('score');
  const format = metres => metres + ' m';
  const record = Fliperama.record('corrida', format);
  const ranking = sharedRanking('corrida', format);
  const levelName = document.getElementById('level');
  let bufferedJump = 0;
  const playerX = 43;
  const ground = 115;
  const obstacleTypes = Object.values(ArcadeArt.obstacles);
  let phase = 'ready';
  let distance = 0;
  let height = 0;
  let velocity = 0;
  let obstacles = [];
  let nextGap = 0;
  let previous;
  let frame;
  let spawned = 0;
  let duckHeld = false;
  let rollTime = 0;
  let cooldown = 0;
  const cue = document.getElementById('cue');
  const posture = () => height > 0 ? 'normal' : rollTime > 0 ? 'rolando' : duckHeld ? 'abaixado' : 'normal';
  function drawObstacle(item) {
    const clearance = Pista.alturas[item.faixa].base;
    const bottom = ground - clearance;
    if (clearance) {
      const roof = ground - Math.max(37, clearance+item.type.height+4);
      ctx.fillStyle = '#304c5a';
      ctx.fillRect(item.x+2,roof+2,2,bottom-item.type.height-roof);
      ctx.fillRect(item.x+item.type.width-4,roof+2,2,bottom-item.type.height-roof);
      ctx.fillRect(item.x,roof,item.type.width,4);
      ctx.fillStyle = '#ffe2a8';
      ctx.fillRect(item.x+2,roof+1,3,1); ctx.fillRect(item.x+item.type.width-5,roof+1,3,1);
    }
    item.type.draw(ctx,item.x,bottom);
  }

  function draw() {
    ArcadeArt.landscape(ctx, distance);
    if (phase === 'ready') ArcadeArt.obstacles.spreadsheet.draw(ctx, 280, ground);
    for (const obstacle of obstacles) drawObstacle(obstacle);
    const next = obstacles.find(item => item.x+item.type.width >= playerX);
    const hint = next ? Pista.alturas[next.faixa].dica : 'Pista livre';
    if (phase === 'running' && cue.textContent !== hint) cue.textContent = hint;
    const stride = height === 0 && Math.floor(distance/9)%2 === 1;
    const shadow = Math.max(4, 17-height*.3);
    ctx.save();
    ctx.fillStyle = '#513e513d'; ctx.beginPath();
    ctx.ellipse(playerX+12,ground+1,shadow/2,1.5,0,0,Math.PI*2); ctx.fill();
    ctx.translate(playerX, ground-height);
    const lean = Math.max(-.06, Math.min(.07, -velocity/2200));
    ctx.rotate(height > 0 ? lean : 0);
    if (posture() === 'rolando') {
      ctx.fillStyle = '#244b42'; ctx.beginPath(); ctx.ellipse(11,-3.5,8,3.5,0,0,7); ctx.fill();
      ctx.fillStyle = '#8dd0a4'; ctx.fillRect(6,-5,9,2);
      ctx.fillStyle = '#ffb37a'; ctx.fillRect(7+(Math.floor(rollTime*19)%6),-4,3,2);
    } else {
      if (posture() === 'abaixado') ctx.scale(1.08,.55);
      ArcadeArt.dinosaur(ctx, 0, 0, stride);
    }
    ctx.restore();
    const level = ArcadeArt.routeAt(distance);
    const label = (level+1) + ' · ' + ArcadeArt.routes[level % ArcadeArt.routes.length].name;
    if (levelName.textContent !== label) levelName.textContent = label;
  }
  function finish() {
    phase = 'over';
    const metres = Math.floor(distance/8);
    record(metres); ranking.finish(metres);
    status.textContent = 'Fim de corrida! Você percorreu ' + format(metres) + '.';
    start.hidden = false;
    start.textContent = 'Jogar de novo';
    pause.hidden = true;
    track.disabled = true;
    start.focus({preventScroll:true});
  }
  function advance(dt) {
    const speed = Math.min(171, 94 + distance/77);
    const travelled = speed*dt;
    distance += travelled;
    cooldown = Math.max(0,cooldown-dt); rollTime = Math.max(0,rollTime-dt);
    if (bufferedJump > 0 && height === 0 && !duckHeld && rollTime === 0) { velocity = 155; bufferedJump = 0; }
    bufferedJump = Math.max(0, bufferedJump-dt);
    if (height > 0 || velocity > 0) {
      height = Math.max(0, height + velocity*dt - 182.5*dt*dt);
      velocity = height > 0 ? velocity - 365*dt : 0;
    }
    nextGap -= travelled;
    if (nextGap <= 0) {
      const type = obstacleTypes[Math.floor(Math.random() * obstacleTypes.length)];
      obstacles.push({ x: 364, type, faixa: Pista.proximo(distance, spawned++) });
      const recovery = Math.max(1.25,1.75-distance/18000);
      nextGap = speed*(recovery + Math.random()*.60);
    }
    for (const obstacle of obstacles) obstacle.x -= travelled;
    obstacles = obstacles.filter(obstacle => obstacle.x + obstacle.type.width > 0);
    const formatted = format(Math.floor(distance/8));
    if (score.textContent !== formatted) score.textContent = formatted;
    const hit = obstacles.some(item => Pista.colide(item, playerX, height, posture()));
    if (hit) finish();
  }
  function tick(now) {
    let remaining = previous === undefined ? 0 : Math.min((now - previous)/1000, .1);
    while (remaining > 0 && phase === 'running') {
      const dt = Math.min(remaining, 1/120);
      advance(dt); remaining -= dt;
    }
    previous = now;
    draw();
    if (phase === 'running') frame = requestAnimationFrame(tick);
  }
  function run() {
    phase = 'running';
    start.hidden = true;
    pause.hidden = false;
    pause.textContent = 'Pausar';
    track.disabled = false;
    track.focus({preventScroll:true});
    previous = undefined;
    status.textContent = 'Na pista! Pule as planilhas e mensagens.';
    frame = requestAnimationFrame(tick);
  }
  function freeze() {
    if (phase !== 'running') return;
    cancelAnimationFrame(frame);
    phase = 'paused';
    releaseDuck();
    track.disabled = true;
    pause.textContent = 'Continuar';
    status.textContent = 'Corrida pausada.';
  }
  function jump() {
    if (phase === 'running') bufferedJump = .12;
  }
  start.addEventListener('click', () => {
    ranking.start();
    distance = height = velocity = nextGap = bufferedJump = 0;
    spawned = rollTime = cooldown = 0; releaseDuck();
    obstacles = [];
    score.textContent = format(0);
    run();
  });
  pause.addEventListener('click', () => phase === 'paused' ? run() : freeze());
  track.addEventListener('click', event => { if (event.detail === 0) jump(); });
  function releaseDuck() { duckHeld = false; }
  function lower() {
    if (phase !== 'running') return;
    duckHeld = true; bufferedJump = 0;
  }
  function roll() {
    if (phase !== 'running' || height > 0 || cooldown > 0) return;
    bufferedJump = 0; rollTime = .60; cooldown = .85;
  }
  let gesture;
  track.addEventListener('pointerdown',event=>{
    if(!event.isPrimary||event.button!==0)return;
    if(event.pointerType==='mouse'){jump();return;}
    track.setPointerCapture(event.pointerId);
    gesture={id:event.pointerId,x:event.clientX,y:event.clientY,acted:false};
  });
  track.addEventListener('pointermove',event=>{
    if(!gesture||gesture.id!==event.pointerId||gesture.acted)return;
    const dx=event.clientX-gesture.x,dy=event.clientY-gesture.y;
    if(Math.max(Math.abs(dx),Math.abs(dy))<13)return;
    gesture.acted=true;
    if(Math.abs(dx)>Math.abs(dy))roll();
    else if(dy>0)lower();
    else jump();
  });
  function releasePointer(event){
    if(gesture?.id!==event.pointerId)return;
    if(!gesture.acted&&event.type==='pointerup')jump();
    gesture=null;releaseDuck();
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])track.addEventListener(type,releasePointer);
  const consoleEl = track.closest('.console');
  consoleEl.addEventListener('keydown', event => {
    if (phase !== 'running' || event.altKey || event.ctrlKey || event.metaKey) return;
    const key = event.key.toLowerCase();
    const action = { arrowdown:lower, s:lower, r:roll, arrowup:jump, w:jump }[key];
    if (action || (event.target === track && [' ','enter'].includes(key))) {
      event.preventDefault(); if (!event.repeat) (action || jump)();
    }
  });
  window.addEventListener('keyup', event => { if (['ArrowDown','s','S'].includes(event.key)) releaseDuck(); });
  window.addEventListener('blur', () => { releaseDuck(); freeze(); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) freeze();
  });
  window.addEventListener('pagehide', freeze);
  draw();
})();
