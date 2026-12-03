'use strict';

(() => {
  const pads = Array.from(document.querySelectorAll('[data-pad]'));
  const start = document.getElementById('start');
  const status = document.getElementById('status');
  const score = document.getElementById('score');
  const record = Fliperama.record('sequencia', String);
  const ranking = sharedRanking('sequencia', value => value + (value === 1 ? ' rodada' : ' rodadas'));
  const level = document.getElementById('level');
  const tempos = [{ name: 'Calmo', ms: 890 }, { name: 'Groove', ms: 740 }, { name: 'Turbo', ms: 620 }];
  const timers = new Set();
  let phase = 'ready';
  let sequence = [];
  let position = 0;

  function later(action, ms) {
    const timer = setTimeout(() => { timers.delete(timer); action(); }, ms);
    timers.add(timer);
  }
  function clear() {
    timers.forEach(clearTimeout);
    timers.clear();
    pads.forEach(pad => pad.classList.remove('lit'));
  }
  function input(enabled) {
    // Manter o foco durante a reprodução permite concluir as rodadas só pelo teclado.
    for (const pad of pads) {
      pad.disabled = false;
      pad.setAttribute('aria-disabled', String(!enabled));
    }
  }
  function showPattern() {
    clear();
    position = 0;
    phase = 'show';
    input(false);
    status.textContent = 'Observe a sequência da rodada ' + sequence.length + '.';
    const tier = Math.min(2, Math.floor((sequence.length-1)/4));
    const step = tempos[tier].ms;
    level.textContent = (tier+1) + ' · ' + tempos[tier].name;
    document.getElementById('pads').dataset.tempo = tier;
    sequence.forEach((which, index) => {
      const time = 450 + index*step;
      later(() => {
        pads[which].classList.add('lit');
        status.textContent = 'Pulso ' + (index+1) + ' de ' + sequence.length + ' · tecla ' + (which+1);
      }, time);
      later(() => pads[which].classList.remove('lit'), time+step*.62);
    });
    later(() => {
      phase = 'input';
      input(true);
      status.textContent = 'Sua vez! Repita ' + sequence.length + (sequence.length === 1 ? ' pulso.' : ' pulsos.');
    }, 450+sequence.length*step);
  }
  function newRound() {
    sequence.push(Math.floor(Math.random()*pads.length));
    showPattern();
  }
  function choose(which) {
    if (phase !== 'input') return;
    if (which !== sequence[position]) {
      clear();
      phase = 'over';
      ranking.finish(sequence.length-1);
      input(false);
      status.textContent = 'Fim de jogo. A próxima tecla era ' + (sequence[position]+1) + '.';
      start.textContent = 'Jogar de novo';
      start.focus({preventScroll:true});
      return;
    }
    pads[which].classList.add('lit');
    later(() => pads[which].classList.remove('lit'), 180);
    position++;
    if (position === sequence.length) {
      phase = 'between';
      input(false);
      score.textContent = String(sequence.length);
      record(sequence.length);
      status.textContent = 'Rodada completa!';
      later(newRound,850);
    } else {
      status.textContent = position + ' de ' + sequence.length + ' pulsos corretos.';
    }
  }
  function suspend() {
    if (!['show','input','between'].includes(phase)) return;
    if (phase === 'between') sequence.push(Math.floor(Math.random()*pads.length));
    clear();
    phase = 'paused';
    input(false);
    start.textContent = 'Continuar';
    status.textContent = 'Jogo pausado. Continue para rever a sequência.';
  }
  start.addEventListener('click', () => {
    if (phase !== 'paused') {
      ranking.start();
      sequence = [];
      score.textContent = '0';
      newRound();
    } else {
      showPattern();
    }
    start.textContent = 'Recomeçar';
    pads[0].focus({preventScroll:true});
  });
  pads.forEach((pad,index) => pad.addEventListener('click', () => choose(index)));
  document.addEventListener('keydown', event => {
    if (event.target.closest('input, select, textarea, [contenteditable]')) return;
    if (event.altKey || event.ctrlKey || event.metaKey || !/^[1-4]$/.test(event.key) || phase !== 'input') return;
    event.preventDefault();
    if (!event.repeat) choose(Number(event.key)-1);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) suspend();
  });
  window.addEventListener('pagehide', suspend);
})();
