'use strict';
(() => {
  const menu = document.querySelector('.arcade-menu');
  const selectors = document.querySelectorAll('.arcade-groups button, .shelf-filter button');
  for (const button of selectors) {
    button.addEventListener('click', () => {
      for (const tab of selectors) {
        tab.setAttribute('aria-pressed', String(tab === button));
        const panel = document.getElementById(tab.getAttribute('aria-controls'));
        if (panel) panel.hidden = tab !== button;
      }
      const filter = button.dataset.filter;
      for (const game of document.querySelectorAll('.collection [data-group]')) {
        game.hidden = !!filter && game.dataset.group !== filter;
      }
    });
  }
  if (!menu) return;
  document.addEventListener('pointerdown', event => {
    if (!menu.contains(event.target)) menu.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });
  menu.addEventListener('click', event => {
    if (event.target.closest('a')) menu.open = false;
  });
})();
