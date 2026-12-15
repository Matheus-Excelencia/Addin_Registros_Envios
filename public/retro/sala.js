'use strict';
(()=>{
  const $=id=>document.getElementById(id);
  const count=n=>n.toLocaleString('pt-BR');
  const quantity=(n,s)=>count(n)+' '+s+(n===1?'':'s');
  const state={view:'todos',inPage:false,query:'',genre:'',platform:'',source:'',likes:Acervo.read('favoritos'),recent:Acervo.read('recentes')};
  const pageSize=24;
  let playerIds={};
  let games=[],sites=[],local=[],index,results=[],page=1,chosen,partial=false;
  const node=(tag,cls,value)=>{
    const el=document.createElement(tag);
    if(cls)el.className=cls;
    if(value!==undefined)el.textContent=value;
    return el;
  };
  function icon(id){
    const image=document.createElementNS('http://www.w3.org/2000/svg','svg');
    const ref=document.createElementNS(image.namespaceURI,'use');
    image.setAttribute('aria-hidden','true');ref.setAttribute('href','#'+id);image.append(ref);
    return image;
  }
  function external(title,url){
    const a=node('a','',title);
    a.href=url;a.target='_blank';a.rel='noopener noreferrer nofollow';a.append(icon('link'));return a;
  }
  function remember(id){
    state.recent=[id,...state.recent.filter(s=>s!==id)].slice(0,24);
    Acervo.write('recentes',state.recent);
    if(state.view==='recentes')render();
  }
  const play=createPlayer(remember),remote=createRemote(remember);
  // Ilustrações temáticas próprias. A página do provedor é aberta apenas por um clique.
  const scenes=[
    [/kart|carting/,14],[/sonicadvance[23]|sonicrush/,3],[/sonic/,0],
    [/pokemon(firered|red|ruby)|samurai|karate|ninja|fighter|kombat|dragonball/,5],
    [/pokemon(blue|sapphire)|ocean|fish|pirate|aqua|shark|marine/,13],
    [/pokemon|monster/,1],[/mario|princess/,2],[/zelda|fantasy|kingdom|castle/,11],
    [/metroid|star|galaxy|planet|space|asteroid|astro|alien|invader/,8],
    [/speed|racing|driv|cars?|rally|drift|moto|racer|turbo|bike/,4],
    [/donkeykong|jungle|dino|island|monkey|forest|adventure/,6],
    [/night|ghost|zombie|horror|dark|vampire|dracula/,7],[/soccer|goal|football|fifa|worldcup/,9],
    [/cards?|mahjong|poker|solitaire|chess|yugioh/,15],[/puzzle|tetris|jewel|bubble|blocks?|match/,10]
  ];
  function art(g){
    const cover=node('span','art');
    if(g.links.length){
      const tile=scenes.find(([rx])=>rx.test(g.search))?.[1]??12;
      cover.classList.add('scene');
      cover.style.backgroundPosition=(tile%4*100/3)+'% '+(Math.floor(tile/4)*100/3)+'%';
    }else{
      const image=node('img');image.alt='';image.loading='lazy';image.src='retro/jogos/'+g.id+'.webp';cover.append(image);
    }
    return cover;
  }
  function support(g){
    if(/pokemon/.test(g.search))return ['Pokémon','https://www.pokemon.com/br'];
    if(/sonic/.test(g.search))return ['SEGA · Sonic','https://sonic.sega.jp/SonicChannel/'];
    if(/mario|zelda|donkeykong|metroid|kirby/.test(g.search))return ['Nintendo','https://www.nintendo.com/pt-br/'];
  }
  function systems(links){
    const codes=[...new Set(links.map(e=>e[2]).filter(Boolean))];
    const list=codes.filter(c=>c!=='Web');
    return list.length?list:codes;
  }
  function describe(links){
    const codes=systems(links);
    return codes.length>2?quantity(codes.length,'console'):codes.map(Acervo.format).join(' · ')||'Externo';
  }
  function heartState(toggle,g){
    const liked=state.likes.includes(g.id);
    const label=(liked?'Remover dos favoritos · ':'Favoritar · ')+g.title;
    toggle.setAttribute('aria-pressed',String(liked));toggle.title=label;toggle.setAttribute('aria-label',label);
  }
  function card(g){
    const outside=g.links.length>0;
    const article=node('article','cart');
    const open=node('button','open');
    open.setAttribute('aria-label',(outside?'Onde jogar ':'Jogar ')+g.title);
    open.onclick=()=>outside?choose(g):play(g);
    const cover=art(g),copy=node('span','copy'),line=node('span','line');
    const title=node('strong','name',g.title);title.title=g.title;
    const badge=node('span','badge '+(outside?'online':'local'));
    const sub=node('span','sub');
    const integrated=Acervo.groups(g.integrated,'',state.platform).size;
    if(outside){
      const providers=Acervo.groups(state.inPage?g.integrated:g.links,'',state.platform);
      const visible=[...providers.values()].flat();
      badge.textContent=state.platform?Acervo.format(state.platform):describe(visible);
      if(integrated&&badge.textContent==='Externo')badge.textContent='Online';
      sub.textContent=integrated?'Integrado · '+quantity(integrated,'site'):quantity(providers.size,'site')+' para jogar';
      if(integrated)article.classList.add('has-player');
    }else{
      badge.textContent=Acervo.format(g.platform);
      sub.textContent=state.source==='local'?g.genre+' · '+g.creator:'Jogar aqui · '+g.genre;
    }
    cover.append(badge);
    const go=node('span','go');go.append(icon(outside&&!integrated?'link':'play'));
    line.append(title,sub);copy.append(line,go);open.append(cover,copy);
    const toggle=node('button','like');toggle.append(icon('heart'));heartState(toggle,g);
    toggle.onclick=()=>{
      state.likes=state.likes.includes(g.id)?state.likes.filter(s=>s!==g.id):[g.id,...state.likes];
      Acervo.write('favoritos',state.likes);$('hearts').textContent=state.likes.length;
      if(state.view==='favoritos')render();else heartState(toggle,g);
    };
    article.append(open,toggle);return article;
  }
  function catalog(s){
    const i=sites.indexOf(s);
    const article=node('article','catalog'),head=node('div','cathead'),key=node('span','emblem');
    key.append(icon('chip'));
    const title=node('div');
    title.append(node('h3','',s.name),node('span','catplatform',quantity(index.counts[i],'link')+' no índice'));
    head.append(key,title);
    article.append(head,node('p','',s.coverage));
    const browse=node('button','browse','Ver jogos');browse.onclick=()=>select('todos',String(i));
    const links=node('div','catlinks');
    links.append(external('Visitar site',s.url));
    for(const [label,url] of [...s.sections,...s.policies])links.append(external(label,url));
    article.append(browse,links);return article;
  }
  function renderSources(){
    const query=Acervo.clean($('source-search').value);
    const matches=sites.filter(s=>Acervo.clean(s.name).includes(query));
    $('source-list').replaceChildren(...matches.map(catalog));
    $('source-feedback').hidden=!!matches.length;
    $('source-feedback').textContent=sites.length?'Nenhum site encontrado.':'As fontes externas não carregaram. Atualize a página para tentar de novo.';
  }
  function gameUrl(g){
    const url=new URL(location.pathname,location.origin);
    if(g)url.searchParams.set('jogo',g.id.replace(/^ext-/,''));
    return url.href;
  }
  function provider(g,id,options,inside,selected){
    const site=sites[id],row=node('div','provider');
    const a=inside?node('button'):external('',options[0][1]);
    if(inside){
      row.classList.add('playable');
      const start=node('span','play-now','Jogar');
      start.prepend(icon('play'));
      a.append(start);
    }
    const mark=node('span','server-mark', ['GB','CU','GP','CZ','RN','PS','RG','EX','IT'][id]);
    const name=node('span','server-name'),host=node('small');
    name.append(node('strong','',site.name),host);
    a.prepend(mark,name);a.className='server server-'+id;
    const update=entry=>{
      if(inside){
        a.onclick=()=>remote.load(g,entry,site,playerIds);
        a.setAttribute('aria-label','Jogar '+g.title+' via '+site.name+' no Registra');
      }else{
        a.href=entry[1];
        a.onclick=()=>remember(g.id);
        a.setAttribute('aria-label','Abrir '+g.title+' em '+site.name+' (nova aba)');
      }
      host.textContent=new URL(entry[1]).hostname.replace(/^www\./,'')+(options.length===1&&entry[3]?' · '+entry[3]:'');
    };
    const initial=Math.max(0,options.findIndex(entry=>entry[1]===selected.get(id)));
    update(options[initial]);
    row.append(a);
    if(options.length>1){
      const versions=node('select');
      versions.setAttribute('aria-label','Versão em '+site.name);
      const n=new Map();
      for(const [i,e] of options.entries()){
        const label=(id===8?new URL(e[1]).hostname.split('.')[0]:[e[2],e[3]].filter(Boolean).join(' · '))||'Opção';
        const ordinal=(n.get(label)||0)+1;n.set(label,ordinal);
        versions.add(new Option(label+(ordinal>1?' ('+ordinal+')':''),i));
      }
      versions.selectedIndex=initial;
      versions.onchange=()=>{
        const entry=options[versions.selectedIndex];
        selected.set(id,entry[1]);
        update(entry);
      };
      row.append(versions);
    }
    return row;
  }
  function choose(g,deep=false){
    chosen=g;
    const platform=deep?'':state.platform;
    const groups=Acervo.groups(g.links,'',platform);
    const players=Acervo.groups(g.integrated,'',platform);
    const links=[...groups.values()].flat();
    $('choice-art').replaceChildren(art(g));
    $('choice-title').textContent=g.title;
    $('choice-system').textContent=describe(links);
    $('site-total').textContent=quantity(groups.size,'site');
    $('modes').hidden=!players.size;
    $('in-count').textContent=players.size;
    $('out-count').textContent=groups.size;
    const selected=new Map();
    function switchMode(inside){
      $('mode-in').setAttribute('aria-pressed',String(inside));
      $('mode-out').setAttribute('aria-pressed',String(!inside));
      $('choice-hint').textContent=inside?'Escolha o servidor para jogar nesta janela.':'Escolha um site para abrir o jogo em outra aba.';
      $('third-notice').hidden=!inside;
      const entries=[...(inside?players:groups)];
      const preferred=state.source||(inside?'4':'');
      if(preferred)entries.sort(([a],[b])=>Number(String(b)===preferred)-Number(String(a)===preferred));
      $('destinations').replaceChildren(...entries.map(([id,options])=>provider(g,id,options,inside,selected)));
    }
    $('mode-in').onclick=()=>switchMode(true);
    $('mode-out').onclick=()=>switchMode(false);
    switchMode(!!players.size&&(deep||!state.source||players.has(Number(state.source))));
    const official=support(g);
    $('creator-link').hidden=!official;
    if(official){$('creator-link').textContent=official[0]+' oficial ↗';$('creator-link').href=official[1];}
    $('share').textContent='Copiar link';
    $('chooser').showModal();$('chooser').scrollTop=0;
    if(!deep)history.pushState({choice:g.id},'',gameUrl(g));
  }
  $('chooser').addEventListener('close',()=>{
    remote.stop();
    if(!new URL(location.href).searchParams.has('jogo'))return;
    if(history.state?.choice)history.back();else history.replaceState(null,'',gameUrl());
  });
  function fromUrl(){
    const id=new URL(location.href).searchParams.get('jogo');
    if(!id){remote.stop();if($('chooser').open)$('chooser').close();return;}
    const g=games.find(x=>x.id==='ext-'+id);
    if(g&&!$('chooser').open)choose(g,true);
    else if(!g&&!partial)warn('Este título saiu do índice ou o link mudou.');
  }
  window.addEventListener('popstate',fromUrl);
  $('share').onclick=async()=>{
    try{await navigator.clipboard.writeText(gameUrl(chosen));$('share').textContent='Link copiado';}
    catch{$('share').textContent='Copie o endereço da aba';}
  };
  function report(g){
    const url=gameUrl(g);
    const body='Página — '+url+'\nJogo ou catálogo — '+(g?.title||'')+'\nSite ou versão — \nMotivo do pedido — \nLink público de autoria ou representação, se aplicável — \n\nNão inclua documentos nem dados pessoais.';
    $('rights-title').textContent=g?'Informar problema ou pedir remoção':'Solicitar remoção';
    $('issue').href='https://github.com/Matheus-Excelencia/Addin_Registros_Envios/issues/new?'+new URLSearchParams({title:'Fliperama Retrô • '+(g?.title||'Pedido de remoção'),body});
    $('rights').showModal();
  }
  $('report').onclick=$('policy-report').onclick=()=>report();
  $('flag').onclick=()=>report(chosen);
  $('rules').onclick=$('more-info').onclick=()=>$('policy').showModal();
  $('see-sources').onclick=()=>{
    $('policy').close();
    if($('chooser').open){
      history.replaceState(null,'',gameUrl());
      $('chooser').close();
    }
  };
  function warn(text){
    $('warning').hidden=false;$('warning').textContent=text;
  }
  function showPage(n){
    const last=Math.max(1,Math.ceil(results.length/pageSize));
    page=Math.min(last,Math.max(1,Math.trunc(n)||1));
    $('list').replaceChildren(...results.slice((page-1)*pageSize,page*pageSize).map(card));
    $('page').value=page;$('page').max=last;$('total').textContent=count(last);
    $('pages').hidden=last===1;$('next').disabled=page===last;$('previous').disabled=page===1;
  }
  function render(reset=true){
    results=Acervo.select(games,state);
    if($('sort').value==='az')results.sort((a,b)=>a.title.localeCompare(b.title,'pt-BR'));
    if($('sort').value==='sites'){
      for(const g of results)g.sources=Acervo.groups(state.inPage?g.integrated:g.links,'',state.platform).size;
      results.sort((a,b)=>b.sources-a.sources);
    }
    $('hearts').textContent=state.likes.length;
    $('count').textContent=quantity(results.length,'título');
    $('reset').hidden=state.view==='todos'&&!state.query&&!state.source&&!state.platform&&!state.inPage&&!$('sort').value;
    $('feedback').hidden=!!results.length;
    if(!results.length){
      const message=state.view==='favoritos'&&!state.likes.length?'Use o coração nas capas para guardar seus jogos.':
        state.view==='recentes'&&!state.recent.length?'Seus últimos jogos aparecem aqui.':'Nenhum resultado com esses filtros.';
      $('feedback').textContent=message;
      const clear=node('button','','Ver todos os jogos');clear.onclick=()=>select('todos');
      $('feedback').append(clear);
    }
    $('random').disabled=!results.length;
    showPage(reset?1:page);
  }
  const platforms=[],playerSources=new Set(),playerSystems=new Set();
  function updateFilters(){
    const source=$('source'),system=$('system');
    source.options.length=1;
    if(local.length)source.add(new Option('Registra','local'));
    for(const [i,s] of sites.entries()){
      if(!state.inPage||playerSources.has(i))source.add(new Option(s.name,String(i)));
    }
    source.value=state.source;
    if(source.selectedIndex<0)source.selectedIndex=0;
    state.source=source.value;
    const localOnly=state.source==='local';
    const codes=localOnly?new Set(local.map(g=>g.platform)):state.inPage?playerSystems:null;
    system.options.length=1;
    for(const code of platforms){
      if(!codes||codes.has(code))system.add(new Option(Acervo.format(code),code));
    }
    system.value=state.platform;
    if(system.selectedIndex<0)system.selectedIndex=0;
    state.platform=system.value;
    $('genre').hidden=!localOnly;
    $('sort').hidden=localOnly||state.view!=='todos';
    if(!localOnly)state.genre=$('genre').value='';
    if($('sort').hidden)$('sort').value='';
  }
  function select(view,source='',scroll=true,inPage=false){
    Object.assign(state,{view,inPage,query:'',platform:'',genre:'',source});
    $('genre').value='';$('sort').value='';$('search').value='';
    $('in-page').checked=inPage;
    $('collection-title').textContent={todos:'Jogos',favoritos:'Favoritos',recentes:'Recentes'}[view];
    $('reset').textContent=view==='todos'?'Limpar filtros':'Ver todos';
    updateFilters();
    for(const b of document.querySelectorAll('[data-view]'))b.setAttribute('aria-pressed',String(b.dataset.view===view));
    render();
    if(scroll){
      if(location.hash==='#catalogos')location.hash='acervo';
      else if(location.hash&&!location.search)history.replaceState(null,'',location.pathname);
      $('acervo').scrollIntoView();
    }
  }
  function turn(n){showPage(n);$('acervo').scrollIntoView();}
  function setup(){
    for(const g of local)playerSystems.add(g.platform);
    for(const g of games)for(const [id,,platform] of g.integrated){
      playerSources.add(id);playerSystems.add(platform);
    }
    for(const genre of [...new Set(local.map(g=>g.genre))].sort())$('genre').add(new Option(genre,genre));
    const codes=new Set(local.map(g=>g.platform));
    for(const g of games)for(const link of g.links)if(link[2])codes.add(link[2]);
    for(const code of ['GBA','GB','GBC','DS','Mega Drive','SNES','NES','Arcade','Web',...[...codes].sort()]){
      if(codes.delete(code))platforms.push(code);
    }
    for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>select(b.dataset.view,'',true,state.inPage);
    $('search').oninput=e=>{state.query=e.target.value.trim();render();};
    $('source-search').oninput=renderSources;
    renderSources();
    $('in-page').disabled=false;
    $('in-page').onchange=e=>{
      state.inPage=e.target.checked;
      if(location.hash==='#integrados')history.replaceState(null,'',location.pathname);
      updateFilters();
      render();
    };
    $('source').onchange=e=>{state.source=e.target.value;updateFilters();render();};
    $('system').onchange=e=>{state.platform=e.target.value;render();};
    $('genre').onchange=e=>{state.genre=e.target.value;render();};
    $('sort').onchange=()=>render();
    $('previous').onclick=()=>turn(page-1);$('next').onclick=()=>turn(page+1);
    $('page').onchange=()=>turn(Number($('page').value));
    $('page').onkeydown=e=>{if(e.key==='Enter')e.target.blur();};
    $('reset').onclick=()=>select('todos');
    $('random').onclick=()=>{
      const pool=results;
      let i=Math.floor(Math.random()*pool.length);
      if(pool[i].id===state.recent[0])i=(i+1)%pool.length;
      const g=pool[i];
      if(g.links.length)choose(g);else play(g);
    };
    select('todos','',false,location.hash==='#integrados');
    if(location.hash==='#catalogos')$('catalogos').scrollIntoView();
    fromUrl();
  }
  async function fetchData(path){
    const response=await fetch('retro/'+path,{signal:AbortSignal.timeout?.(16000)});
    if(!response.ok)throw Error(path);
    return response;
  }
  const json=async path=>(await fetchData(path)).json();
  async function loadOutside(){
    [sites,index]=await Promise.all([json('catalogos.json'),json('indice.json')]);
    const blocks=await Promise.allSettled(index.parts.map(async path=>{
      const response=await fetchData(path);
      const bytes=response.body.pipeThrough(new DecompressionStream('gzip'));
      return new Response(bytes).json();
    }));
    const rows={};
    for(const part of blocks){
      if(part.status==='fulfilled')Object.assign(rows,part.value);else partial=true;
    }
    return rows;
  }
  async function boot(){
    const [here,outside,players]=await Promise.allSettled([json('jogos.json'),loadOutside(),json('players.json')]);
    if(players.status==='fulfilled')playerIds=players.value;
    else warn('Alguns servidores integrados não carregaram. Você ainda pode abrir os sites em outra aba.');
    if(here.status==='fulfilled')local=here.value;
    if(outside.status==='rejected'){partial=true;sites=[];}
    games=Acervo.build(local,outside.value||{},sites,playerIds);
    if(!games.length)throw Error('Acervo indisponível');
    if(!partial&&here.status==='fulfilled'){
      const ids=new Set(games.map(g=>g.id));
      state.likes=state.likes.filter(id=>ids.has(id));state.recent=state.recent.filter(id=>ids.has(id));
    }else warn('Parte da coleção não carregou. Atualize a página para tentar de novo.');
    setup();
  }
  boot().catch(()=>{
    $('feedback').hidden=false;
    $('feedback').textContent='Não foi possível carregar o acervo.';
    const retry=node('button','','Tentar de novo');retry.onclick=()=>location.reload();$('feedback').append(retry);
  });
})();
