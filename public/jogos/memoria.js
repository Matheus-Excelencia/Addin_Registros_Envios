'use strict';

(() => {
  const symbols = [
    ['✉️','E-mail'],['💬','SMS'],['☎️','URA'],['📊','Resumo'],
    ['🗓️','Agenda'],['📁','Arquivo'],['📋','Planilha'],['📈','Histórico']
  ];
  const $ = id => document.getElementById(id);
  const mode = $('mode'), start = $('start'), board = $('board'), status = $('status');
  const counts = [4,6,8];
  const format = n => n + ' pts';
  const boardKey = () => 'pares-' + mode.value;
  const ranking = sharedRanking(boardKey(),format);
  let record = Fliperama.record(boardKey(),format);
  let stage = 0, score = 0, moves = 0, matches = 0, first = null;
  let phase = 'ready', timer, deck = [];
  const clock = Desafios.relogio($('clock'), () => finish('O tempo para formar um par acabou.'));
  const target = () => counts[stage];
  const allowance = () => target()*2 + 2;
  function cleanup() {
    clearTimeout(timer); clock.parar(); first = null;
  }
  function hud() {
    $('level').textContent = (stage+1) + ' · ' + target() + ' pares';
    $('score').textContent = score;
    $('budget').textContent = mode.value === 'jogadas' ? (allowance()-moves) + ' jogadas restantes' : '';
  }
  function finish(message) {
    cleanup(); phase = 'over'; record(score); ranking.finish(score);
    board.querySelectorAll('button').forEach(b => b.disabled = true);
    status.textContent = message + ' Você fez ' + format(score) + '.';
    start.textContent = 'Jogar de novo'; mode.disabled = false;
  }
  function refreshClock() {
    if (mode.value === 'tempo') clock.iniciar([24,20,16][stage]);
  }
  function reveal(index, open, matched = false) {
    const tile = board.children[index];
    tile.classList.toggle('open', open); tile.classList.toggle('matched',matched);
    tile.setAttribute('aria-disabled',String(open || phase === 'ready'));
    tile.setAttribute('aria-label','Carta ' + (index+1) + ', ' + (open ? symbols[deck[index]][1] : 'virada para baixo') + (matched ? ', par encontrado' : ''));
  }
  function turn(i) {
    if (phase !== 'play' || clock.verificar() || board.children[i].classList.contains('open')) return;
    reveal(i,true);
    if (first === null) { first=i; status.textContent=symbols[deck[i]][1]+'. Escolha outra carta.'; return; }
    const other=first; first=null; moves++;
    if (deck[other] === deck[i]) {
      reveal(other,true,true); reveal(i,true,true); matches++; score+=100;
      if (matches === target()) {
        score += Math.max(0,50-(moves-target())*4); hud(); clock.parar();
        if (stage === counts.length-1) { finish('Você concluiu as três fases!'); return; }
        phase='between'; status.textContent='Fase completa! Preparando o próximo tabuleiro…';
        timer=setTimeout(() => { stage++; setup(true); },1000); return;
      }
      status.textContent='Par encontrado! '+matches+' de '+target()+'.'; refreshClock();
    } else {
      phase='reveal'; status.textContent='Cartas diferentes. Tente outro par.';
      timer=setTimeout(() => { reveal(other,false); reveal(i,false); phase='play'; },760);
    }
    hud();
    if (mode.value === 'jogadas' && moves >= allowance()) finish('Suas jogadas acabaram.');
  }
  function setup(active) {
    cleanup(); matches=moves=0; phase=active?'play':'ready'; hud();
    deck=Desafios.embaralhar(symbols.slice(0,target()).flatMap((_,i)=>[i,i]));
    board.replaceChildren();
    deck.forEach((value,i) => {
      const tile=document.createElement('button'); tile.type='button'; tile.className='memory-tile'; tile.disabled=!active;
      const sides=document.createElement('span'); sides.className='card-sides'; sides.setAttribute('aria-hidden','true');
      const back=document.createElement('span'); back.className='card-back'; back.textContent='✦';
      const face=document.createElement('span'); face.className='card-face tile-icon'; face.textContent=symbols[value][0];
      sides.append(back,face); tile.append(sides); board.append(tile); reveal(i,false);
      tile.addEventListener('click',()=>turn(i));
    });
    if (active) {
      status.textContent='Encontre os '+target()+' pares.'; refreshClock();
      board.firstElementChild.focus({preventScroll:true});
    }
  }
  function reset() {
    ranking.reset(boardKey()); record=Fliperama.record(boardKey(),format);
    score=stage=0; mode.disabled=false; start.textContent='Começar';
    status.textContent='Comece com quatro pares e avance até oito.'; setup(false);
  }
  mode.addEventListener('change',reset);
  start.addEventListener('click',()=>{
    if (['play','between','reveal'].includes(phase)) { finish('Partida encerrada.'); return; }
    ranking.start(boardKey()); stage=score=0; mode.disabled=true; start.textContent='Encerrar'; setup(true);
  });
  reset();
})();
