'use strict';

(() => {
  const names = ['Foguete', 'Planeta com anéis', 'Estrela', 'Lua', 'Cometa', 'Disco voador'];
  const board = document.getElementById('board');
  const start = document.getElementById('start');
  const status = document.getElementById('status');
  const score = document.getElementById('score');
  const record = Fliperama.record('memoria', value => value + (value === 1 ? ' jogada' : ' jogadas'), true);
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
    let label = 'Carta ' + (index+1);
    if (face) {
      const canvas = document.createElement('canvas');
      canvas.width = 16; canvas.height = 14;
      canvas.className = 'tile-art';
      canvas.setAttribute('aria-hidden','true');
      ArcadeArt.token(canvas.getContext('2d'),deck[index],2,2,1);
      button.replaceChildren(canvas);
      label += ', ' + names[deck[index]] + (matched ? ', par encontrado' : '');
    } else {
      button.textContent = '✦';
      label += ', virada para baixo';
    }
    button.setAttribute('aria-label', label);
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
      if (pairs === names.length) {
        playing = false;
        status.textContent = 'Você encontrou todos os pares em ' + moves + ' jogadas!';
        record(moves);
        start.textContent = 'Jogar de novo';
      } else {
        status.textContent = 'Par de ' + names[deck[index]].toLowerCase() + '! ' + pairs + ' de 6 pares.';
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
    deck = names.flatMap((_,i) => [i,i]);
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
      board.append(button);
      show(index,false);
      button.addEventListener('click', () => turn(index));
    });
    if (active) {
      start.textContent = 'Recomeçar';
      status.textContent = 'Escolha a primeira carta.';
      board.firstElementChild.focus({preventScroll:true});
    }
  }
  start.addEventListener('click', () => reset(true));
  reset(false);
})();
