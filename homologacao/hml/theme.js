'use strict';
// Presentation only: no workbook, Office, identity or network access.
(()=>{
 const $=id=>document.getElementById(id);
 const themeButton=$('theme-toggle');
 if(themeButton){
  const key='registra.hml.theme';
  const root=document.documentElement;
  const apply=theme=>{root.dataset.theme=theme;themeButton.textContent=theme==='dark'?'☀ Claro':'☾ Escuro';themeButton.setAttribute('aria-label',theme==='dark'?'Ativar tema claro':'Ativar tema escuro')};
  let saved;try{saved=localStorage.getItem(key)}catch{}
  apply(saved==='dark'||saved==='light'?saved:(window.matchMedia?.('(prefers-color-scheme: dark)').matches?'dark':'light'));
  themeButton.hidden=false;
  themeButton.addEventListener('click',()=>{const next=root.dataset.theme==='dark'?'light':'dark';apply(next);try{localStorage.setItem(key,next)}catch{}});
 }
})();
