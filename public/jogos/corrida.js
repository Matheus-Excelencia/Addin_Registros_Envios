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

  function draw() {
    ArcadeArt.landscape(ctx, distance);
    if (phase === 'ready') ArcadeArt.obstacles.spreadsheet.draw(ctx, 280, ground);
    for (const obstacle of obstacles) obstacle.type.draw(ctx, obstacle.x, ground);
    const stride = height === 0 && Math.floor(distance/9)%2 === 1;
    const shadow = Math.max(4, 17-height*.3);
    ctx.save();
    ctx.fillStyle = '#513e513d'; ctx.beginPath();
    ctx.ellipse(playerX+12,ground+1,shadow/2,1.5,0,0,Math.PI*2); ctx.fill();
    ctx.translate(playerX, ground-height);
    const lean = Math.max(-.06, Math.min(.07, -velocity/2200));
    ctx.rotate(height > 0 ? lean : 0);
    ArcadeArt.dinosaur(ctx, 0, 0, stride);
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
    if (bufferedJump > 0 && height === 0) { velocity = 155; bufferedJump = 0; }
    bufferedJump = Math.max(0, bufferedJump-dt);
    if (height > 0 || velocity > 0) {
      height = Math.max(0, height + velocity*dt - 182.5*dt*dt);
      velocity = height > 0 ? velocity - 365*dt : 0;
    }
    nextGap -= travelled;
    if (nextGap <= 0) {
      const type = obstacleTypes[Math.floor(Math.random() * obstacleTypes.length)];
      obstacles.push({ x: 364, type });
      nextGap = speed*(1.43 + Math.random()*.72);
    }
    for (const obstacle of obstacles) obstacle.x -= travelled;
    obstacles = obstacles.filter(obstacle => obstacle.x + obstacle.type.width > 0);
    const formatted = format(Math.floor(distance/8));
    if (score.textContent !== formatted) score.textContent = formatted;
    const hit = obstacles.some(obstacle =>
      obstacle.x + obstacle.type.width - 2 > playerX + 6 && obstacle.x + 2 < playerX + 18 &&
      height + 2 < obstacle.type.height
    );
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
    obstacles = [];
    score.textContent = format(0);
    run();
  });
  pause.addEventListener('click', () => phase === 'paused' ? run() : freeze());
  track.addEventListener('pointerdown', event => { if (event.isPrimary && event.button === 0) jump(); });
  track.addEventListener('click', event => { if (event.detail === 0) jump(); });
  track.addEventListener('keydown', event => {
    if (event.code === 'Space' || event.key === 'ArrowUp' || event.key === 'Enter') {
      event.preventDefault();
      if (!event.repeat) jump();
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) freeze();
  });
  window.addEventListener('pagehide', freeze);
  draw();
})();
