'use strict';

(() => {
  const names = ['Foguete', 'Planeta com anéis', 'Estrela', 'Lua', 'Cometa', 'Disco voador', 'Cristal', 'Alienígena'];
  const board = document.getElementById('board');
  const start = document.getElementById('start');
  const status = document.getElementById('status');
  const score = document.getElementById('score');
  const format = value => value + ' jogadas';
  const difficulty = document.getElementById('difficulty');
  let target = Number(difficulty.value);
  const ranking = sharedRanking('memoria-' + target, format);
  function personalBest() {
    return Fliperama.record(target === 6 ? 'memoria' : 'memoria-' + target, format, true);
  }
  let record = personalBest();
  let deck = [];
  let first = null;
  let pending;
  let moves = 0;
  let pairs = 0;
  let playing = false;

  function show(index, face, matched = false) {
    const button = board.children[index];
    button.classList.toggle('open', face);
    button.classList.toggle('matched', matched);
    button.setAttribute('aria-disabled', String(!playing || face));
    const side = face ? names[deck[index]] + (matched ? ', par encontrado' : '') : 'virada para baixo';
    button.setAttribute('aria-label', 'Carta ' + (index+1) + ', ' + side);
  }
  function turn(index) {
    if (!playing || pending !== undefined || board.children[index].classList.contains('open')) return;
    show(index,true);
    if (first === null) {
      first = index;
      status.textContent = names[deck[index]] + '. Escolha outra carta.';
      return;
    }
    const previous = first;
    first = null;
    moves++;
    score.textContent = String(moves);
    if (deck[previous] === deck[index]) {
      show(previous,true,true);
      show(index,true,true);
      pairs++;
      if (pairs === target) {
        playing = false;
        status.textContent = 'Você encontrou todos os pares em ' + moves + ' jogadas!';
        record(moves); ranking.finish(moves);
        start.textContent = 'Jogar de novo';
      } else {
        status.textContent = 'Par de ' + names[deck[index]].toLowerCase() + '! ' + pairs + ' de ' + target + ' pares.';
      }
    } else {
      status.textContent = names[deck[previous]] + ' e ' + names[deck[index]] + '. Tente outro par.';
      pending = setTimeout(() => {
        show(previous,false); show(index,false);
        pending = undefined;
      }, 950);
    }
  }
  function reset(active) {
    clearTimeout(pending);
    pending = undefined;
    playing = active;
    first = null;
    moves = pairs = 0;
    score.textContent = '0';
    deck = names.slice(0,target).flatMap((_,i) => [i,i]);
    for (let i=deck.length-1;i>0;i--) {
      const j = Math.floor(Math.random()*(i+1));
      [deck[i],deck[j]] = [deck[j],deck[i]];
    }
    board.replaceChildren();
    deck.forEach((_,index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'memory-tile';
      button.disabled = !active;
      const sides = document.createElement('span');
      sides.className = 'card-sides';
      sides.setAttribute('aria-hidden','true');
      const back = document.createElement('span');
      back.className = 'card-back'; back.textContent = '✦';
      const face = document.createElement('span'); face.className = 'card-face';
      const art = document.createElement('canvas');
      art.width = 16; art.height = 14; art.className = 'tile-art';
      ArcadeArt.token(art.getContext('2d'),deck[index],2,2,1);
      face.append(art); sides.append(back, face); button.append(sides); board.append(button);
      show(index,false);
      button.addEventListener('click', () => turn(index));
    });
    if (active) {
      ranking.start('memoria-' + target);
      start.textContent = 'Recomeçar';
      status.textContent = 'Escolha a primeira carta.';
      board.firstElementChild.focus({preventScroll:true});
    }
  }
  difficulty.addEventListener('change', () => {
    target = Number(difficulty.value);
    ranking.reset('memoria-' + target);
    record = personalBest();
    reset(false);
    start.textContent = 'Começar';
    status.textContent = 'Encontre ' + target + ' pares.';
  });
  start.addEventListener('click', () => reset(true));
  reset(false);
})();
