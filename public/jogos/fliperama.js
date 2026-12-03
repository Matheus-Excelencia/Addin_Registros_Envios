'use strict';

const Fliperama = (() => {
  const root = document.documentElement;
  const toggle = document.getElementById('theme');
  function get(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }
  function save(key, value) {
    try { localStorage.setItem(key, value); } catch { /* A partida funciona sem armazenamento. */ }
  }
  function theme(value) {
    root.dataset.theme = value;
    toggle.firstElementChild.textContent = value === 'dark' ? '☀' : '☾';
    toggle.setAttribute('aria-label', value === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro');
    toggle.title = toggle.getAttribute('aria-label');
  }
  const scheme = matchMedia('(prefers-color-scheme: dark)');
  const selected = () => get('registros.theme') || (scheme.matches ? 'dark' : 'light');
  theme(selected());
  toggle.addEventListener('click', () => {
    theme(root.dataset.theme === 'dark' ? 'light' : 'dark');
    save('registros.theme', root.dataset.theme);
  });
  window.addEventListener('storage', event => {
    if (!event.key || event.key === 'registros.theme') theme(selected());
  });
  scheme.addEventListener('change', () => theme(selected()));

  function record(game, format, lowerWins = false) {
    const key = 'registra.jogos.' + game;
    const el = document.getElementById('record');
    const read = () => {
      const value = Number(get(key));
      return Number.isSafeInteger(value) && value > 0 ? value : null;
    };
    let best = read();
    function render() { el.textContent = best === null ? '—' : format(best); }
    render();
    return value => {
      for (const candidate of [read(), value]) {
        if (candidate > 0 && (best === null || (lowerWins ? candidate < best : candidate > best))) {
          best = candidate;
        }
      }
      if (best !== null) save(key, String(best));
      render();
    };
  }
  for (const canvas of document.querySelectorAll('[data-art]')) {
    ArcadeArt.cover(canvas, canvas.dataset.art);
  }
  return { record };
})();

(() => {
  const button = document.querySelector('.full-toggle');
  if (!button) return;
  const stage = button.closest('.console');
  function sync() {
    const on = document.fullscreenElement === stage || stage.classList.contains('expanded');
    button.textContent = on ? '↙ Sair da tela cheia' : '⛶ Tela cheia';
    button.setAttribute('aria-pressed', String(on));
    document.body.classList.toggle('stage-expanded', on);
  }
  function collapse() {
    stage.classList.remove('expanded'); sync();
  }
  button.addEventListener('click', async () => {
    if (document.fullscreenElement === stage) { await document.exitFullscreen(); return; }
    if (stage.classList.contains('expanded')) { collapse(); return; }
    try {
      if (!stage.requestFullscreen) throw new Error();
      await stage.requestFullscreen();
    } catch { stage.classList.add('expanded'); }
    sync();
  });
  document.addEventListener('fullscreenchange', sync);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && stage.classList.contains('expanded')) collapse();
  });
  document.querySelector('.rank-link')?.addEventListener('click', async event => {
    if (!document.fullscreenElement && !stage.classList.contains('expanded')) return;
    event.preventDefault();
    if (document.fullscreenElement === stage) await document.exitFullscreen();
    collapse();
    document.getElementById('ranking').scrollIntoView();
  });
})();
