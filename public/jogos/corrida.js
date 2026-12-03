'use strict';

(() => {
  const track = document.getElementById('track');
  const ctx = document.getElementById('scene').getContext('2d');
  const start = document.getElementById('start');
  const pause = document.getElementById('pause');
  const status = document.getElementById('status');
  const score = document.getElementById('score');
  const format = metres => metres + ' m';
  const record = Fliperama.record('corrida', format);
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
    ArcadeArt.dinosaur(ctx, playerX, ground - Math.round(height), stride);
  }
  function finish() {
    phase = 'over';
    const metres = Math.floor(distance/8);
    record(metres);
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
    if (height > 0 || velocity > 0) {
      velocity -= 365*dt;
      height = Math.max(0, height + velocity*dt);
    }
    nextGap -= travelled;
    if (nextGap <= 0) {
      const type = obstacleTypes[Math.floor(Math.random() * obstacleTypes.length)];
      obstacles.push({ x: 364, type });
      nextGap = speed*(1.43 + Math.random()*.72);
    }
    for (const obstacle of obstacles) obstacle.x -= travelled;
    obstacles = obstacles.filter(obstacle => obstacle.x + obstacle.type.width > 0);
    score.textContent = format(Math.floor(distance/8));
    const hit = obstacles.some(obstacle =>
      obstacle.x + obstacle.type.width - 2 > playerX + 6 && obstacle.x + 2 < playerX + 18 &&
      height + 2 < obstacle.type.height
    );
    if (hit) finish();
  }
  function tick(now) {
    if (previous !== undefined) advance(Math.min((now - previous)/1000, .04));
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
    if (phase === 'running' && height === 0 && velocity <= 0) velocity = 155;
  }
  start.addEventListener('click', () => {
    distance = height = velocity = nextGap = 0;
    obstacles = [];
    score.textContent = format(0);
    run();
  });
  pause.addEventListener('click', () => phase === 'paused' ? run() : freeze());
  track.addEventListener('click', jump);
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
