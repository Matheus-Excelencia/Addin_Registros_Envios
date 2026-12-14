'use strict';
const Acervo = (() => {
  const clean = value => value.normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g,'');
  const matches = (title,query) => clean(title).includes(clean(query));
  const byGame = (games,{view,query,platform,genre,likes,recent}) => {
    const selection = view === 'recentes' ? recent : view === 'favoritos' ? likes : null;
    const result = games.filter(g =>
      (!selection || selection.includes(g.id)) &&
      (!platform || platform === g.platform) && (!genre || genre === g.genre) &&
      [g.title,g.creator,g.genre,g.platform,g.platform==='GB'?'Game Boy':'Game Boy Color'].some(v=>matches(v,query)));
    return selection ? result.sort((a,b)=>selection.indexOf(a.id)-selection.indexOf(b.id)) : result;
  };
  function bySite(sites,{query,platform}) {
    return sites.filter(s=>!platform || s.platforms.includes(platform)).flatMap(s=>{
      const titles = !query || matches(s.name,query) ? s.titles : s.titles.filter(t=>matches(t,query));
      return titles.length ? [{...s,titles}] : [];
    });
  }
  function read(key,games) {
    try {
      const ids=JSON.parse(localStorage.getItem('registra.retro.'+key));
      if (Array.isArray(ids)) return [...new Set(ids.filter(id=>games.some(g=>g.id===id)))];
    } catch {}
    return [];
  }
  function write(key,list) {
    try {localStorage.setItem('registra.retro.'+key,JSON.stringify(list));return true;} catch {return false;}
  }
  return {byGame,bySite,read,write};
})();
if(typeof module!=='undefined')module.exports=Acervo;
