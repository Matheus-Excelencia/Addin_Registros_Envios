'use strict';

function sharedRanking(initialBoard, format) {
  const box = document.getElementById('ranking');
  const list = box.querySelector('ol');
  const message = box.querySelector('.rank-message');
  const form = box.querySelector('form');
  const nick = form.elements.nickname;
  const refresh = box.querySelector('.refresh');
  const submit = form.querySelector('button');
  const feedback = form.querySelector('output');
  let board = initialBoard;
  let ticket;
  let points, proof;
  let version = 0;
  let reading = 0;
  try { nick.value = localStorage.getItem('registra.jogos.apelido') || ''; } catch {}
  async function api(payload) {
    const response = await fetch(payload ? '/api/ranking' : '/api/ranking?board=' + board, payload ? {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...payload, board })
    } : { cache: 'no-store' });
    if (!response.ok) throw new Error(String(response.status));
    return response.json();
  }
  function draw(rows) {
    list.replaceChildren();
    for (const [i, row] of rows.entries()) {
      const item = document.createElement('li');
      const place = document.createElement('span');
      const name = document.createElement('span');
      const value = document.createElement('strong');
      place.className = 'place';
      place.textContent = String(i + 1).padStart(2, '0');
      name.textContent = row.name;
      value.textContent = format(row.score);
      item.append(place, name, value); list.append(item);
    }
    message.textContent = rows.length ? '' : 'O primeiro lugar está livre. Quem começa?';
  }
  async function load() {
    const request = ++reading;
    try {
      const result = await api();
      if (request === reading) draw(result.rows);
    } catch {
      if (request === reading) message.textContent = 'Não foi possível carregar o ranking. Use Atualizar para tentar novamente.';
    }
  }
  function reset(next = board) {
    version++; points = null; proof = null; ticket = null;
    form.hidden = true; submit.disabled = false; feedback.textContent = '';
    if (board !== next) {
      board = next; list.replaceChildren(); message.textContent = 'Carregando…'; load();
    }
  }
  function start(next = board) {
    reset(next);
    ticket = api({ action: 'start' }).then(result => result.token).catch(() => null);
  }
  function finish(score, resultProof = null) {
    if (!ticket || !score) return;
    proof = resultProof; points = score; form.hidden = false;
    feedback.textContent = 'Sua partida: ' + format(score) + '.';
  }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!points || submit.disabled) return;
    const name = nick.value.trim();
    if (!/^[\p{L}\p{N}][\p{L}\p{M}\p{N} ._-]{0,19}$/u.test(name)) {
      feedback.textContent = 'Use até 20 caracteres. Comece com uma letra ou número.'; nick.focus(); return;
    }
    const current = version;
    submit.disabled = true; feedback.textContent = 'Enviando…';
    try {
      const token = await ticket;
      if (current !== version) return;
      if (!token) { feedback.textContent = 'Partida iniciada sem conexão com o ranking. Jogue outra para competir.'; return; }
      const result = await api({ action: 'finish', score: points, token, name, proof });
      if (current !== version) return;
      reading++; draw(result.rows);
      feedback.textContent = result.position ? 'Você ficou em ' + result.position + 'º lugar!' : 'Partida concluída fora do Top 10.';
      try { localStorage.setItem('registra.jogos.apelido', name); } catch {}
    } catch {
      if (current !== version) return;
      submit.disabled = false; feedback.textContent = 'Envio não confirmado. Tente novamente.';
    }
  });
  refresh.addEventListener('click', load);
  load();
  return { start, finish, reset };
}
