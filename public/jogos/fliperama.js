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

  const consoleEl = button.closest('.console');
  const surface = consoleEl.querySelector('#arena, #track, #board, #pads, #circuit');
  const viewport = document.createElement('div');
  viewport.className = 'viewport';
  surface.before(viewport);
  const bar = document.createElement('div');
  bar.className = 'focus-bar';
  const info = document.createElement('div');
  info.className = 'focus-info';
  const exit = document.createElement('button');
  exit.type = 'button';
  exit.textContent = '✕';
  exit.setAttribute('aria-label', 'Sair da tela cheia');
  const start = document.getElementById('start');
  const pause = document.getElementById('pause');
  const action = document.createElement('button');
  action.type = 'button';
  const clock = document.getElementById('clock');
  const level = document.getElementById('level');
  const score = document.getElementById('score');
  const status = document.getElementById('status');
  const cue = document.getElementById('cue');
  const room = document.getElementById('room');
  const play = document.createElement('div');
  play.className = 'focus-play';
  play.append(surface);
  bar.append(info, action, exit);
  viewport.append(bar, play);
  const expanded = () => document.fullscreenElement === viewport || viewport.classList.contains('expanded');
  const currentAction = () => pause && !pause.hidden ? pause : start;
  function refresh() {
    if (room) button.disabled = !room.hidden;
    if (!expanded()) return;
    const target = currentAction();
    const table = surface.querySelector('.play-table');
    const stats = table || surface.querySelector('.expedition') ? [] : [score,level,clock,cue];
    if (table || document.body.dataset.game === 'quiz' || !stats.length || !surface.matches('canvas')) stats.push(status);
    const label = stats.filter(el=>el && !el.hidden).map(el=>el.textContent).filter(Boolean).join(' · ');
    if (info.textContent !== label) info.textContent = label;
    const hide = target.hidden || (surface.id === 'arena' && !surface.querySelector('.arc-intro,.end-panel'));
    if (action.hidden !== hide) action.hidden = hide;
    if (action.disabled !== target.disabled) action.disabled = target.disabled;
    if (action.textContent !== target.textContent) action.textContent = target.textContent;
  }
  function sync() {
    document.body.classList.toggle('stage-expanded', expanded());
    button.setAttribute('aria-pressed', String(expanded()));
    if (!expanded()) {
      button.focus({preventScroll:true});
      return;
    }
    refresh();
    if (surface.id === 'track' && !surface.disabled) surface.focus({preventScroll:true});
    else exit.focus({preventScroll:true});
  }
  const watcher = new MutationObserver(refresh);
  for (const el of [start,pause,score,level,clock,cue,status,room,surface]) {
    if (el) watcher.observe(el,{attributes:true,childList:true,characterData:true,subtree:el!==surface});
  }
  action.onclick = () => currentAction().click();
  async function collapse() {
    if (document.fullscreenElement === viewport) await document.exitFullscreen();
    viewport.classList.remove('expanded');
    sync();
  }
  button.addEventListener('click', async () => {
    if (expanded()) return collapse();
    try {
      await viewport.requestFullscreen();
    } catch {
      viewport.classList.add('expanded');
    }
    sync();
  });
  exit.addEventListener('click',collapse);
  document.addEventListener('fullscreenchange',sync);
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape' && viewport.classList.contains('expanded'))collapse();
  });
  refresh();
})();
