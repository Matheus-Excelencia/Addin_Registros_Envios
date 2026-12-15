'use strict';
const Acervo = (() => {
  const clean = s => s.normalize('NFD').toLowerCase().replace(/\p{M}/gu,'').replace(/[^\p{L}\p{N}]/gu,'');
  const routes = [
    /^\/player#[\w-]+$/, /^\/br\/g\/[^/]+\/$/, /^\/play\/[^/]+\/$/,
    /^\/games\/[^/]+$/, /^\/games\/[^/]+$/, /^\/[^/]+\.html$/,
    /^\/[a-z0-9]+-games\/[^/]+\.html$/, /^\/[a-z0-9]+-games\/[^/]+\/$/, /^\/[\w-]+$/
  ];
  // Aceite só páginas de jogos das fontes cadastradas, sem downloads ou redirecionamentos.
  function allowed(link,sites) {
    if(!Array.isArray(link)||typeof link[1]!=='string')return false;
    const [source,url]=link;
    if(!Number.isInteger(source)||!routes[source]||!sites[source])return false;
    try {
      const a=new URL(url);
      if(a.href!==url || a.protocol!=='https:' || a.username || a.password || a.port || a.search || /[\\\s]|%2f|%5c|%2e|%25|%00/i.test(url))return false;
      if(source===8 ? !/^[a-z0-9-]+\.itch\.io$/.test(a.hostname) : a.origin!==new URL(sites[source].url).origin)return false;
      return routes[source].test(a.pathname+a.hash)&&!/[.](?:zip|rom|gb|gbc|gba|exe|nes|nds|rar|bin|sfc|smc|iso|7z|md|n64|gen|gz|apk)\/?$/i.test(a.pathname);
    }catch{return false;}
  }
  // Somente as rotas de player publicadas pelos provedores. Nenhuma URL vem da barra de endereço.
  function embed(entry,ids={}){
    if(!Array.isArray(entry)||typeof entry[1]!=='string')return null;
    const [site,page]=entry;
    if(/[\s\\]/.test(page))return null;
    if(site===4){
      const m=/^https:\/\/retrogamesnexus\.com\/games\/([a-zA-Z0-9-]+(?:\.\d+)?)$/.exec(page);
      return m?'https://retrogamesnexus.com/embed/games/'+m[1]:null;
    }
    if(site===6&&ids&&Object.hasOwn(ids,page)){
      const m=/^https:\/\/www\.retrogames\.cc\/[a-z0-9]+-games\/([a-z0-9-]+\.html)$/.exec(page);
      const id=ids[page];
      if(m&&Number.isSafeInteger(id)&&id>0)return 'https://www.retrogames.cc/embed/'+id+'-'+m[1];
    }
    return null;
  }
  const format = code=>({GB:'Game Boy',GBC:'Game Boy Color',DS:'Nintendo DS',PS1:'PlayStation',N64:'Nintendo 64'}[code]||code);
  const featured = ['sonicadvance','pokemonemerald','supermarioworld','mariokartsupercircuit','tobutobugirldeluxe','europa-rescue','maxpirateeb','sushi-nights','pokemonfirered','sonicthehedgehog','donkeykongcountry','thelegendofzeldatheminishcap','sonicadvance2','pokemonleafgreen','supermariobros3','sonicrushadventure'];
  function build(local,rows,sites,ids={}) {
    const games=local.map(g=>({...g,search:clean(g.title),author:clean(g.creator),links:[],integrated:[]}));
    for(const [id,[title,entries]] of Object.entries(rows)){
      const links=entries.filter(e=>allowed(e,sites));
      if(!links.length)continue;
      const integrated=links.filter(e=>embed(e,ids));
      games.push({integrated,id:'ext-'+id,title,links,search:clean(title),author:''});
    }
    const rank=g=>{const n=featured.indexOf(g.id.replace(/^ext-/,''));return n>=0?n:g.links.length?100:50;};
    return games.sort((a,b)=>rank(a)-rank(b));
  }
  function select(games,{view='todos',query='',platform='',source='',genre='',inPage=false,likes=[],recent=[]}={}){
    const q=clean(query),order=view==='recentes'?recent:view==='favoritos'?likes:null;
    let candidates=games;
    if(order){
      const positions=new Map(order.map((id,i)=>[id,i]));
      candidates=games.filter(g=>positions.has(g.id)).sort((a,b)=>positions.get(a.id)-positions.get(b.id));
    }
    const match=e=>(!source||String(e[0])===source)&&(!platform||platform===e[2]);
    const result=candidates.filter(g=>{
      if(q&&!g.search.includes(q)&&!g.author.includes(q))return false;
      if(!g.links.length)return view!=='integrados'&&(!source||source==='local')&&(!platform||platform===g.platform)&&(!genre||genre===g.genre);
      if(view==='jogos'||source==='local'||genre)return false;
      if(inPage||view==='integrados')return g.integrated.some(match);
      return !source&&!platform||g.links.some(match);
    });
    if(q&&!order){
      const rank=g=>g.search===q?0:g.search.startsWith(q)?1:2;
      result.sort((a,b)=>rank(a)-rank(b));
    }
    return result;
  }
  function groups(links,source='',platform=''){
    const result=new Map();
    for(const entry of links){
      if(platform&&platform!==entry[2]||source&&source!==String(entry[0]))continue;
      if(!result.has(entry[0]))result.set(entry[0],[]);
      result.get(entry[0]).push(entry);
    }
    return result;
  }
  function read(key) {
    try {
      const ids=JSON.parse(localStorage.getItem('registra.retro.'+key));
      if(Array.isArray(ids))return [...new Set(ids.filter(id=>typeof id==='string'))];
    }catch{}
    return [];
  }
  function write(key,list) {
    try{localStorage.setItem('registra.retro.'+key,JSON.stringify(list));return true;}catch{return false;}
  }
  return {build,select,groups,allowed,embed,format,read,write,clean};
})();
if(typeof module!=='undefined')module.exports=Acervo;
