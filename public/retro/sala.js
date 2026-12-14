'use strict';
(()=>{
  const $=id=>document.getElementById(id);
  const names={GB:'Game Boy',GBC:'Game Boy Color',GBA:'GBA',DS:'Nintendo DS'};
  let games=[],sites=[];
  const state={view:'jogos',query:'',genre:'',platform:'',likes:[],recent:[]};
  const node=(tag,cls,value)=>{
    const el=document.createElement(tag);if(cls)el.className=cls;
    if(value!==undefined)el.textContent=value;
    return el;
  };
  function icon(id){
    const image=document.createElementNS('http://www.w3.org/2000/svg','svg');
    const ref=document.createElementNS(image.namespaceURI,'use');
    image.setAttribute('aria-hidden','true');ref.setAttribute('href','#'+id);image.append(ref);return image;
  }
  function external(title,url){
    const a=node('a','',title);
    a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.append(icon('link'));return a;
  }
  const play=createPlayer(id=>{
    state.recent=[id,...state.recent.filter(s=>s!==id)].slice(0,24);
    Acervo.write('recentes',state.recent);
    if(state.view==='recentes')render();
  });
  function heartState(toggle,g){
    const liked=state.likes.includes(g.id);
    const label=(liked?'Remover dos favoritos · ':'Favoritar · ')+g.title;
    toggle.setAttribute('aria-pressed',String(liked));toggle.title=label;
    toggle.setAttribute('aria-label',label);
  }
  function card(g){
    const article=node('article','cart');
    const open=node('button','open');
    open.setAttribute('aria-label','Jogar '+g.title);open.onclick=()=>play(g);
    const image=node('img');image.alt='';image.loading='lazy';
    image.src='retro/jogos/'+g.id+'.webp';
    const cover=node('span','art');cover.append(image);
    const system=node('span','badge '+g.platform,names[g.platform]);
    cover.append(system);
    const copy=node('span','copy'),line=node('span','line');
    const title=node('strong','name',g.title);
    const sub=node('span','sub',g.genre+' · '+g.creator);
    const go=node('span','go');go.append(icon('play'));
    line.append(title,sub);copy.append(line,go);
    open.append(cover,copy);
    const toggle=node('button','like');toggle.append(icon('heart'));heartState(toggle,g);
    toggle.onclick=()=>{
      state.likes=state.likes.includes(g.id)?state.likes.filter(s=>s!==g.id):[g.id,...state.likes];
      Acervo.write('favoritos',state.likes);
      $('hearts').textContent=state.likes.length;
      if(state.view==='favoritos')render();else heartState(toggle,g);
    };
    article.append(open,toggle);
    return article;
  }
  function catalog(s){
    const article=node('article','catalog'),head=node('div','cathead'),key=node('span','emblem');
    key.append(icon('chip'));
    const title=node('div');
    title.append(node('h2','',s.name),node('span','catplatform',s.platforms.join(' · ')));
    head.append(key,title);article.append(head,node('p','',s.info));
    const details=node('details'),summary=node('summary','',s.titles.length+(s.titles.length===1?' título listado':' títulos listados'));
    const list=node('ul');
    for(const t of s.titles)list.append(node('li','',t));
    details.append(summary,list);article.append(details);
    const links=node('div','catlinks');
    links.append(external('Abrir catálogo',s.url));
    for(const [label,url] of s.sections)links.append(external(label,url));
    article.append(links);return article;
  }
  function filters(){
    const isSites=state.view==='sites';
    $('genres').hidden=isSites;
    $('systems').replaceChildren();
    const options=['',...(isSites?['GB','GBC','GBA','DS','Mega Drive','Web','Arcade','SNES']:['GB','GBC'])];
    for(const opt of options){
      const b=node('button','',opt?(names[opt]||opt):'Todos');
      b.setAttribute('aria-pressed',String(state.platform===opt));
      b.onclick=()=>{
        state.platform=opt;
        for(const other of $('systems').children)other.setAttribute('aria-pressed',String(other===b));
        render();
      };
      $('systems').append(b);
    }
  }
  function render(){
    const isSites=state.view==='sites',hit=Acervo.bySite(sites,{...state,platform:isSites?state.platform:''});
    const results=isSites?hit:Acervo.byGame(games,state);
    $('list').classList.toggle('catalogs',isSites);
    $('list').replaceChildren(...results.map(isSites?catalog:card));
    $('external').hidden=!isSites;$('hearts').textContent=state.likes.length;
    const label=isSites?'catálogo':'jogo';
    $('count').textContent=results.length+' '+label+(results.length===1?'':'s');
    $('feedback').hidden=!!results.length;
    const specific=state.query||state.genre||state.platform;
    const empty=state.view==='favoritos'?'Use o coração nas capas para guardar seus jogos.':'Os jogos que você abrir vão aparecer aqui.';
    $('feedback').textContent=specific?'Nenhum resultado com esses filtros.':empty;
    if(!results.length&&specific){
      const clear=node('button','', 'Limpar filtros');clear.onclick=()=>select(state.view);
      $('feedback').append(clear);
    }
    $('more').hidden=isSites||!state.query||!hit.length;
    $('more').textContent='Ver resultados em '+hit.length+' catálogo'+(hit.length===1?' externo':'s externos')+' →';
    $('random').disabled=!games.length;
  }
  function select(view,query=''){
    Object.assign(state,{view,query,platform:'',genre:''});
    $('genre').value='';$('search').value=query;
    $('search').placeholder=view==='sites'?'Buscar título ou catálogo':'Buscar jogo ou criador';
    $('context').hidden=!['favoritos','recentes'].includes(view);
    $('context').querySelector('h2').textContent=view==='favoritos'?'Meus favoritos':'Jogados recentemente';
    for(const b of document.querySelectorAll('[data-view]'))b.setAttribute('aria-pressed',String(b.dataset.view===view));
    filters();render();
  }
  $('report').onclick=()=>{
    const source=location.origin+location.pathname;
    const body='Página do Fliperama — '+source+'\n\nJogo ou catálogo\n\nMotivo do pedido\n\nLink público de autoria ou representação\n\nNão inclua documentos nem dados pessoais.';
    $('issue').href='https://github.com/Matheus-Excelencia/Addin_Registros_Envios/issues/new?'+new URLSearchParams({title:'Fliperama Retrô • Pedido de remoção',body});
    $('rights').showModal();
  };
  async function boot(){
    const load=async name=>{
      const response=await fetch('retro/'+name+'.json');
      if(!response.ok)throw Error(name);return response.json();
    };
    [games,sites]=await Promise.all([load('jogos'),load('catalogos')]);
    state.likes=Acervo.read('favoritos',games);state.recent=Acervo.read('recentes',games);
    for(const n of [...new Set(games.map(g=>g.genre))].sort())$('genre').add(new Option(n,n));
    for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>select(b.dataset.view);
    $('search').oninput=e=>{state.query=e.target.value.trim();render();};
    $('genre').onchange=e=>{state.genre=e.target.value;render();};
    $('more').onclick=()=>{select('sites',state.query);$('acervo').scrollIntoView();};
    $('reset').onclick=()=>select('jogos');
    $('random').onclick=()=>{
      const selection=state.view==='sites'?games:Acervo.byGame(games,state);
      const choices=selection.length?selection:games;
      const pool=choices.length>1?choices.filter(g=>g.id!==state.recent[0]):choices;
      play(pool[Math.floor(Math.random()*pool.length)]);
    };
    select(location.hash==='#catalogos'?'sites':'jogos');
  }
  boot().catch(()=>{
    $('feedback').hidden=false;
    $('feedback').textContent='Não foi possível carregar o acervo.';
    const retry=node('button','','Tentar de novo');retry.onclick=()=>location.reload();$('feedback').append(retry);
  });
})();
