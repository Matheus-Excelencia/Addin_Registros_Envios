'use strict';
(()=>{
  const $=id=>document.getElementById(id),game=document.body.dataset.game,arena=$('arena'),start=$('start'),status=$('status');
  const titles={duelo:'Duelo dos Regis',quiz:'Quiz do Registra',truco:'Truco Paulista',templo:'Templo dos Envios',expedicao:'Pokémon — Atlas da Aurora'};
  const slugs={quiz:'triagem',truco:'truco',duelo:'duelo',expedicao:'expedicao',templo:'templo'};
  const mode=$('mode'),format=$('format'),theme=$('quiz-theme'),settings=$('match-settings'),roomBox=$('room');
  const namesKey='registra.sala2.'+game;
  let state=null,v=null,room=null,seat=0,names=[],rev=-1,waiting=false,closed=false,proof=null,occupancy=0;
  let epoch=0,busy=false,polling=false,scored=false,handoff=false,armed=false,chosen=null,temple=null,ai,poll,anim;
  const node=(tag,cls='',value)=>{const el=document.createElement(tag);el.className=cls;if(value!==undefined)el.textContent=value;return el;};
  const btn=(title,action,cls='arc-key')=>{const b=node('button',cls,title);b.type='button';b.onclick=action;return b;};
  const config=()=>({count:Mesa.size(game,mode.value==='solo',Number(format.value)||undefined),theme:theme?.value||'geral'});
  const board=()=>{const c=config();return Mesa.board(game,mode.value,c.count,c.theme);};
  const fmt=n=>n+(game==='truco'?' tentos':' pts');
  const player=i=>names[i]||(mode.value==='solo'?(i===0?'Você':'CPU '+i):'Jogador '+(i+1));
  const localSeat=()=>mode.value==='local'&&state&&game!=='templo'?state.turn:seat;
  const team=i=>i%2===0?'Turquesa':'Coral';
  const adventure=game==='expedicao';
  const savedGame='registra.atlas.solo.v1';
  function loadJourney(){
    if(!adventure||mode.value!=='solo')return null;
    try{
      const stored=JSON.parse(localStorage.getItem(savedGame));
      if(stored?.game==='expedicao'&&stored.solo&&stored.version===2&&!stored.done&&
        ['battle','map'].includes(stored.phase)&&PokemonExpedicao.routes[stored.zone]?.[stored.y]?.[stored.x]&&
        stored.parties[0].every(m=>Object.hasOwn(PokemonExpedicao.species,m.id))&&stored.parties[0][stored.active[0]]&&
        (stored.phase==='map'||Object.hasOwn(PokemonExpedicao.species,stored.foe.id)))return stored;
    }catch{}
    return null;
  }
  function saveJourney(){
    if(!adventure||!state?.solo||state.phase==='pick')return;
    try{
      if(state.done)localStorage.removeItem(savedGame);
      else localStorage.setItem(savedGame,JSON.stringify(state));
    }catch{}
  }
  const session=value=>{try{if(value)sessionStorage.setItem(namesKey,JSON.stringify(value));else sessionStorage.removeItem(namesKey);}catch{}};
  function labelFormat(n){if(game==='templo')return 'Duo cooperativo';if(game==='duelo')return n===2?'Duo · 2':n===4?'Squad · 4':n+' na mesa';if(n===1)return 'Aventura solo';return n===2?'Duo · 1×1':n===4?'Duplas · 2×2':n===8?'Squads · 4×4':(n/2)+'×'+(n/2);}
  function formatOptions(keep){
    const solo=mode.value==='solo',fixed=solo&&['expedicao','quiz'].includes(game);
    format.replaceChildren();for(const n of fixed?[1]:Mesa.formats[game])format.add(new Option(fixed?'Individual':labelFormat(n),String(n)));
    if([...format.options].some(o=>o.value===String(keep)))format.value=String(keep);
    else if(game==='truco')format.value='4';
    $('format-label').hidden=fixed||game==='templo';
    document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode.value)));
  }
  if(theme)for(const [id,g] of Object.entries(QuizBanco))theme.add(new Option(g.nome,id));
  formatOptions();
  const ranking=game==='quiz'?sharedRanking(board(),fmt):null;
  let record=ranking?Fliperama.record(board(),fmt):null;
  function updateRank(){
    if(!ranking)return;
    ranking.reset(board());
    record=Fliperama.record(board(),fmt);
  }
  function note(text){$('room-info').textContent=text;$('room-info').hidden=!text;}
  function draft(){
    const panel=node('div','arc-intro'),img=node('img','arc-poster');img.src='capa-'+slugs[game]+(game==='quiz'?'.png':'.webp');img.alt='';
    const copy=node('div','poster-label');copy.append(node('span','poster-type',waiting?'Sala '+room.code:{quiz:'Conhecimentos gerais',duelo:'Baralho clássico • 108 cartas',truco:'Mesa paulista • 12 tentos',templo:'Aventura cooperativa',expedicao:'RPG • Região da Aurora'}[game]),node('strong','',waiting?occupancy+' / '+v.count+' jogadores':titles[game]));
    if(waiting)copy.append(node('span','',names.join(' · ')));
    panel.append(img,copy);arena.replaceChildren(panel);
    settings.hidden=!!room;roomBox.hidden=mode.value!=='online'||!!room;start.hidden=mode.value==='online'&&!room;
    const saved=loadJourney();
    if(adventure)$('new-journey').hidden=!saved;
    start.textContent=room?'Sair da sala':saved?'Continuar aventura':'Começar';$('score').textContent='0';$('level').textContent='—';
    status.textContent=waiting?'Compartilhe o código. A partida começa quando as vagas forem preenchidas.':mode.value==='online'?'Crie uma sala ou entre com o código de outra pessoa.':'Escolha onde jogar e comece a partida.';
  }
  function cleanupMedia(){if(adventure)Atlas.stop();cancelAnimationFrame(anim);clearTimeout(ai);if(temple){temple.stop();temple=null;}}
  function reset(){
    epoch++;cleanupMedia();clearTimeout(poll);state=v=room=null;seat=0;names=[];rev=-1;waiting=closed=busy=polling=scored=handoff=armed=false;chosen=proof=null;
    session(null);note('');formatOptions(format.value);updateRank();draft();
  }
  function animate(fn){cancelAnimationFrame(anim);const render=t=>{fn(t/1000);anim=requestAnimationFrame(render);};anim=requestAnimationFrame(render);}
  function showPoints(){
    if(!v)return;
    const teams=(!v.solo||game==='truco')&&['truco','quiz','expedicao'].includes(game);
    $('score').textContent=teams?v.points[0]+' × '+v.points[1]:fmt(v.points[localSeat()]||0);
  }
  function finish(){
    cleanupMedia();const points=mode.value==='local'?Math.max(...v.points):v.points[seat];
    if(!scored){scored=true;record?.(points);ranking?.finish(points,proof);}
    const panel=node('div','end-panel');let result='Partida concluída';
    if(game==='templo')result='Templo concluído!';
    else if(game==='expedicao'&&v.solo)result='Atlas concluído!';
    else if(game==='duelo')result=player(v.points.indexOf(Math.max(...v.points)))+' venceu!';
    else if(game==='truco'){
      const side=mode.value==='local'?0:seat%2;
      result=(side===0?v.points[0]>v.points[1]:v.points[1]>v.points[0])?'Nossa equipe venceu!':'A outra equipe venceu!';
      if(mode.value==='local')result='Vitória de '+v.points.flatMap((n,i)=>n===12?[player(i)]:[]).join(' e ')+'!';
    }
    else if(v.points.length>1)result=v.points[0]===v.points[1]?'Empate!':'Vitória da equipe '+team(v.points[0]>v.points[1]?0:1)+'!';
    panel.append(node('span','poster-type','Resultado final'),node('h2','',result),node('p','',game==='truco'?v.points[0]+' × '+v.points[1]+' tentos':fmt(points)));arena.replaceChildren(panel);
    status.textContent=v.note||'Partida finalizada.';start.textContent=room?'Sair da sala':'Voltar ao início';showPoints();settings.hidden=true;
  }
  function localView(){saveJourney();v=Mesa.view(state,localSeat());draw();}
  function dispatch(a,actor){
    if(!v||v.done||waiting||closed||busy||handoff)return;
    if(room){return transmit(a);}
    const p=actor??state.turn;
    if(!Mesa.move(state,p,a)){
      status.textContent=a.type==='walk'?'Caminho bloqueado.':'Escolha uma jogada disponível.';return;
    }
    if(adventure&&a.type==='walk')state.dir=a.dir;
    armed=false;chosen=null;handoff=mode.value==='local'&&['duelo','truco'].includes(game)&&!state.done&&state.turn!==p;
    localView();
  }
  function draw(){
    cancelAnimationFrame(anim);clearTimeout(ai);
    if(closed){cleanupMedia();arena.replaceChildren(node('div','end-panel','Um participante encerrou a sala.'));status.textContent='Saia para criar outra.';start.hidden=false;return;}
    if(!v||waiting){draft();return;}
    settings.hidden=true;roomBox.hidden=true;start.hidden=false;start.textContent=room?'Sair da sala':adventure&&state?.solo?'Voltar ao menu':'Abandonar';
    if(adventure)$('new-journey').hidden=true;
    if(v.done){finish();return;}showPoints();
    if(game==='templo'){
      if(temple){temple.update(v);return;}
      temple=jogoTemplo(arena,{initial:v,online:!!room,seat,local:state,send:transmit,onFinish:localView,onStatus:t=>{
        const level='Câmara '+(t.stage+1)+' / 3',score='◆ '+t.gems.filter(Boolean).length+'/2 · '+fmt(t.points[0]);
        if($('level').textContent!==level)$('level').textContent=level;
        if($('score').textContent!==score)$('score').textContent=score;
        const msg=TemploFisica.maps[t.stage].nome+' · '+(t.open?'Passagem aberta':'Encontre a alavanca')+(room?' · Você controla '+(seat?'Gota':'Faísca'):'');
        if(status.textContent!==msg)status.textContent=msg;
      }});return;
    }
    const p=localSeat(),active=mode.value==='local'||v.turn===p;
    status.textContent=[v.note,!v.solo||v.count>1?'Vez de '+player(v.turn)+'.':''].filter(Boolean).join(' ');
    if(handoff){
      const panel=node('div','end-panel');panel.append(node('span','poster-type','Troca de jogador'),node('h2','','Passe o aparelho para '+player(v.turn)),btn('Revelar minha mão',()=>{handoff=false;draw();},'primary'));
      if(game==='duelo'&&v.vulnerable!==null){
        const late=btn(player(v.vulnerable)+' · Gritar Regi!',()=>{Mesa.move(state,v.vulnerable,{type:'call'});localView();},'secondary');
        panel.append(late);
      }
      arena.replaceChildren(panel);return;
    }
    const screen={v,p,active,arena,node,btn,player,team,dispatch,animate,
      get armed(){return armed;},set armed(value){armed=value;},get chosen(){return chosen;},set chosen(value){chosen=value;},draw};
    arena.replaceChildren();TelasArcade[game](screen);
    if(mode.value==='solo'&&v.turn!==0&&['duelo','truco'].includes(game))ai=setTimeout(()=>{
      if(game==='duelo'&&state.vulnerable!==null&&state.vulnerable!==state.turn){dispatch({type:'catch'},state.turn);return;}
      dispatch(Mesa.computer(state),state.turn);
    },900);
  }
  if(adventure)$('new-journey').onclick=()=>{
    if(!state&&!room&&mode.value==='solo'&&confirm('Ao escolher outro Pokémon inicial, você substituirá a aventura salva neste aparelho. Começar uma nova aventura?'))begin(true);
  };
  function begin(fresh=false){
    state=(!fresh&&loadJourney())||Mesa.create(game,mode.value==='solo',config());
    handoff=mode.value==='local'&&['duelo','truco'].includes(game);
    scored=false;ranking?.start(board());localView();
  }
  async function request(data){
    const abort=new AbortController(),timeout=setTimeout(()=>abort.abort(),22000);
    try{const r=await fetch('/api/salas',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,game,version:2}),signal:abort.signal});
      const result=await r.json();if(!r.ok)throw Object.assign(Error(result.error||'Falha na sala.'),{status:r.status});return result;
    }finally{clearTimeout(timeout);}
  }
  function apply(data){
    if(data.revision<rev)return;
    const changed=rev!==data.revision;rev=data.revision;seat=data.seat;waiting=data.waiting;closed=data.closed;proof=data.proof;names=data.names;occupancy=data.occupancy;
    const first=!v;v=data.state;
    if(first){formatOptions(v.count);if(theme)theme.value=v.theme;if(ranking){ranking.start(board());record=Fliperama.record(board(),fmt);}}
    if(changed){chosen=null;armed=false;draw();}
    note('Sala '+room.code+' · '+player(seat)+' · '+occupancy+'/'+v.count);
  }
  function schedule(){clearTimeout(poll);if(room&&!closed&&!v?.done&&!document.hidden)poll=setTimeout(read,game==='templo'?1100:2200);}
  async function read(){
    if(!room||busy||polling){schedule();return;}const current=epoch;polling=true;
    try{const data=await request({...room,action:'read'});if(current===epoch)apply(data);}
    catch(e){if(current===epoch)note('Sala '+room.code+' · '+e.message);}
    finally{if(current===epoch){polling=false;schedule();}}
  }
  async function transmit(move){
    if(busy||!room)return;const current=epoch;busy=true;clearTimeout(poll);
    try{const data=await request({...room,action:'move',revision:rev,move});if(current===epoch){busy=false;apply(data);}}
    catch(e){if(current===epoch){busy=false;await read();if(game!=='templo')status.textContent=e.message;}}
    finally{if(current===epoch){busy=false;schedule();}}
  }
  async function enter(action,saved){
    if(busy)return;const current=epoch;busy=true;note('Conectando…');
    try{
      let info=saved;
      if(action==='join'){const code=$('code').value.trim().toUpperCase();
        if(!/^[A-HJ-NP-Z2-9]{6}$/.test(code))throw Error('Informe os seis caracteres do código.');
        let token=Array.from(crypto.getRandomValues(new Uint8Array(24)),n=>n.toString(16).padStart(2,'0')).join('');
        try{const old=JSON.parse(sessionStorage.getItem(namesKey));if(old?.code===code)token=old.token;}catch{}
        info={code,token};session(info);
      }
      const data=await request({...info,...config(),name:$('room-name').value,action});if(current!==epoch)return;
      room=action==='create'?{code:data.code,token:data.token}:info;session(room);busy=false;apply(data);schedule();
    }catch(e){if(current===epoch){if([403,404,410].includes(e.status))session(null);note(e.message);}}
    finally{if(current===epoch)busy=false;}
  }
  document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{if(!busy&&!room&&!state){mode.value=b.dataset.mode;reset();}});
  format.onchange=()=>{updateRank();draft();};if(theme)theme.onchange=()=>{updateRank();draft();};
  start.onclick=async()=>{if(busy)return;if(room&&!closed&&!v?.done){busy=true;try{await request({...room,action:'leave'});}catch(e){if(![403,404,410].includes(e.status)){busy=false;note(e.message);return;}}}
    if(room||state){reset();return;}begin();};
  $('create').onclick=()=>enter('create');$('join').onclick=()=>enter('join');
  document.addEventListener('visibilitychange',()=>{if(room&&!document.hidden)read();else clearTimeout(poll);});
  document.addEventListener('keydown',e=>{
    if(game!=='expedicao'||!v?.solo||v.phase!=='map'||e.ctrlKey||e.metaKey||e.target.closest('input,select'))return;
    const dir=({ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',a:'left',d:'right',w:'up',s:'down'})[e.key];
    if(dir){e.preventDefault();Atlas.step(dir,dispatch);}
  });
  draft();try{const saved=JSON.parse(sessionStorage.getItem(namesKey));if(saved?.code&&saved?.token){mode.value='online';formatOptions();draft();enter('read',saved);}}catch{}
})();
