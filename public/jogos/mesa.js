'use strict';
(() => {
  const $=id=>document.getElementById(id);
  const game=document.body.dataset.game, mode=$('mode'), arena=$('arena'), start=$('start'), status=$('status');
  const title={quiz:'Quiz do Registra',duelo:'Duelo dos Regis',templo:'Templo dos Envios'}[game];
  const board=()=>game+'-'+mode.value, fmt=n=>n+' pts';
  const ranking=sharedRanking(board(),fmt);
  let record=Fliperama.record(board(),fmt);
  let state=null, v=null, seat=0, room=null, revision=-1, waiting=false, handoff=false;
  let proof=null,closed=false;
  let busy=false, polling=false, epoch=0, scored=false, armed=false, picking=null, aiTimer,pollTimer, priorPos=null, priorStage=-1;
  const storeKey='registra.sala.'+game;
  const writeSession=value=>{try {if(value) sessionStorage.setItem(storeKey,JSON.stringify(value)); else sessionStorage.removeItem(storeKey);} catch {}};
  const node=(tag,cls,content)=>{
    const el=document.createElement(tag); if(cls) el.className=cls;
    if(content!==undefined) el.textContent=content; return el;
  };
  function button(label,action,cls='arc-key') {
    const el=node('button',cls,label);el.type='button';el.addEventListener('click',action);return el;
  }
  const player=i=>mode.value==='solo' && game==='duelo' && i===1?'Computador':'Jogador '+(i+1);
  function seatForView() {return mode.value==='local' && state ? state.turn : seat;}
  function onlineInfo(text) { $('room-info').textContent=text; $('room-info').hidden=!text;}
  function roomLabel() {return room?'Sala '+room.code+' · '+player(seat):'';}
  function draft() {
    const panel=node('div','arc-intro');
    const art=node('img','arc-poster');art.alt='';art.src='capa-'+(game==='quiz'?'triagem':game)+'.png';
    panel.append(art);
    const label=node('div','poster-label');
    label.append(node('span','poster-type',{quiz:'Estúdio de perguntas',duelo:'Mesa elemental',templo:'Arquivo subterrâneo'}[game]),
      node('strong','',waiting?'Esperando a dupla':title));
    if(waiting) label.append(node('span','','Compartilhe o código '+room.code+' com o segundo jogador.'));
    panel.append(label);arena.replaceChildren(panel);
  }
  function lobby() {
    $('room').hidden=mode.value!=='online'||!!room;
    start.hidden=mode.value==='online'&&!room;
    start.textContent=room?'Sair da sala':'Começar';
    mode.disabled=!!room;
    $('score').textContent='0';$('level').textContent='—';
    draft();status.textContent=waiting?'O jogo começa quando o outro aparelho entrar.':
      mode.value==='online'?'Crie uma sala ou entre com o código de seis caracteres.':'Pronto para jogar.';
  }
  function localView() {v=Mesa.view(state,seatForView());draw();}
  function dispatch(action,actor) {
    if(!v||v.done||waiting||handoff||busy) return;
    if(mode.value==='online') { transmit(action);return; }
    const who=actor??state.turn;
    if(!Mesa.move(state,who,action)) {status.textContent='Movimento bloqueado. Confira o cristal, a trava e os limites da trilha.';return;}
    armed=false;picking=null;
    handoff=mode.value==='local'&&game==='duelo'&&!state.done&&state.turn!==who;
    localView();
  }
  function begin() {
    clearTimeout(aiTimer);scored=false;armed=false;picking=null;handoff=game==='duelo'&&mode.value==='local';
    priorPos=null;seat=0;state=Mesa.create(game,mode.value==='solo');ranking.start(board());
    mode.disabled=true;localView();arena.focus({preventScroll:true});
  }
  function finish() {
    const points=mode.value==='local'?Math.max(...v.points):v.points[seat];
    if(!scored) {scored=true;record(points);ranking.finish(points,proof);}
    const result=game==='templo'?'Templo concluído pela dupla!':game==='quiz'&&mode.value==='solo'?'Fim do quiz!':
      v.points[0]===v.points[1]?'Empate!':player(v.points[0]>v.points[1]?0:1)+' venceu!';
    const summary=node('div','end-panel');
    summary.append(pixelSprite(game==='duelo'?15:game==='quiz'?11:19),node('h2','',result),
      node('p','',game==='templo'||(game==='quiz'&&mode.value==='solo')?fmt(points):player(0)+' · '+fmt(v.points[0])+'   /   '+player(1)+' · '+fmt(v.points[1])));
    arena.replaceChildren(summary);$('score').textContent=fmt(points);status.textContent=v.note||result;
    mode.disabled=!!room;start.textContent=room?'Sair da sala':'Jogar de novo';
  }
  function drawQuiz(active) {
    const panel=node('div','quiz-panel'), replies=node('div','quiz-choices');
    panel.append(node('div','on-air','PERGUNTA '+String(v.round+1).padStart(2,'0')+' / '+v.total+'   ·   VALE '+(1+Math.floor(v.round/2))+' PT'),
      node('h2','',v.question.title));
    v.question.choices.forEach((c,i)=>{
      const key=button('',()=>dispatch({type:'answer',index:i}),'answer-key');
      key.append(node('b','',String.fromCharCode(65+i)),node('span','',c));key.disabled=!active;replies.append(key);
    });
    panel.append(replies);
    if(v.solo?v.skip:v.passes<2) {
      const pass=button(v.solo?'Pular pergunta (1 uso)':v.passes?'Repassar pergunta':'Passar pergunta',()=>dispatch({type:'pass'}),'secondary');
      pass.disabled=!active;panel.append(pass);
    }
    arena.append(panel); $('level').textContent=(v.round+1)+' / '+v.total;
  }
  function cardArt(card) {
    const face=node('span','game-card suit-'+card.suit);
    const val=card.face===7?'✦':String(card.face);
    face.append(node('b','card-value',val),pixelSprite(12+card.suit),node('small','',Mesa.suits[card.suit]));return face;
  }
  function drawDuel(active) {
    $('level').textContent='Vez '+(v.turns+1);
    if(handoff) {
      const veil=node('div','end-panel');
      if(v.event?.cry) { const fx=node('div','guardian-fx');fx.append(pixelSprite(13),node('b','','REGICE!'));veil.append(fx); }
      veil.append(pixelSprite(15),node('h2','','Passe o aparelho'),node('p','',player(v.turn)+', revele sua mão quando estiver pronto.'),
        button('Mostrar minha mão',()=>{handoff=false;draw();},'primary'));arena.append(veil);return;
    }
    const who=seatForView(), mat=node('div','duel-mat'), showcase=node('div','discard');
    showcase.append(cardArt(v.top));
    const legend=node('div','table-caption');
    legend.append(node('small','','ELEMENTO NA MESA'),node('strong','',Mesa.suits[v.suit]),
      node('span','','Rival · '+v.sizes[1-who]+' carta(s)'+(v.shields[1-who]?' · escudo':'')));
    showcase.append(legend);
    if(v.event) {
      const fx=node('div','guardian-fx effect-'+v.event.guardian);
      fx.append(pixelSprite(12+v.event.guardian),node('b','',v.event.cry?'REGICE!':Mesa.guardians[v.event.guardian]));showcase.append(fx);
    }
    mat.append(showcase);
    const actions=node('div','hand-actions'),label=node('label','cry-label');
    const check=node('input');check.type='checkbox';check.checked=armed;check.disabled=!active;
    check.addEventListener('change',()=>{armed=check.checked;});label.append(check,document.createTextNode(' Regice!'));
    const buy=button('Comprar e passar',()=>dispatch({type:'draw'}),'secondary'); buy.disabled=!active;
    actions.append(node('b','','Sua mão · '+v.hand.length+(v.shields[who]?' · com escudo':'')),label,buy);
    mat.append(actions);
    if(picking!==null && active) {
      const chooser=node('div','suit-picker');chooser.append(node('b','','Regigigas · escolha um elemento'));
      Mesa.suits.forEach((s,i)=>chooser.append(button(s,()=>dispatch({type:'play',card:picking,suit:i,cry:armed}))));
      chooser.append(button('Cancelar',()=>{picking=null;draw();}));mat.append(chooser);
    }
    const hand=node('div','card-hand');
    v.hand.forEach(c=>{
      const power=c.face===7;
      const key=button('',()=>{
        if(power && c.suit===3) {picking=c.id;draw();}
        else dispatch({type:'play',card:c.id,cry:armed});
      },'hand-key');key.append(cardArt(c));
      key.title=Mesa.guardians[c.suit]+' · '+(power?Mesa.powers[c.suit]:c.face);
      key.setAttribute('aria-label',key.title);key.disabled=!active||!Mesa.legal(c,v.top,v.suit);hand.append(key);
    });
    mat.append(hand);arena.append(mat);
    if(mode.value==='solo' && !active) {clearTimeout(aiTimer);aiTimer=setTimeout(()=>dispatch(Mesa.computer(state),1),850);}
  }
  function canControl(actor) {return mode.value!=='online'||seat===actor;}
  function drawTemple() {
    $('level').textContent=(v.stage+1)+' / 3';
    const temple=node('div','temple-stage');temple.append(node('h2','',v.map.name));
    const legend=node('p','temple-legend','◆ Cristal     ▣ Interruptor     ▥ Trava     ▉ Saída');temple.append(legend);
    const symbols={'*':'◆',s:'▣',g:'▥',D:'▉','~':'≈','^':'♨'};
    for(const actor of [0,1]) {
      const name=actor?'Gota':'Faísca',path=v.map.lanes[actor], row=node('div','temple-lane');
      row.style.setProperty('--cols',path.length);
      row.setAttribute('aria-label',name+', posição '+(v.pos[actor]+1)+' de '+path.length);
      for(let x=0;x<path.length;x++) {
        const tile=path[x], cell=node('div','terrain');cell.style.setProperty('--height',v.map.heights[actor][x]);
        const used=tile==='*'&&v.crystals[actor] || tile==='g'&&v.switches[1-actor];
        if(symbols[tile]&&!used) cell.append(node('span','terrain-item item-'+({'*':'gem',s:'switch',g:'gate',D:'door','~':'water','^':'fire'}[tile]),symbols[tile]));
        if(v.pos[actor]===x) {
          const sprite=pixelSprite(18+actor,name);sprite.classList.add('walker');cell.append(sprite);
          if(priorPos && priorStage===v.stage && priorPos[actor]!==x && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
            const offset=(priorPos[actor]-x)*100;
            sprite.animate([{transform:'translateX('+offset+'%)'},{transform:'translateX('+offset/2+'%) translateY(-25%)'},{transform:'none'}],{duration:200});
          }
        }
        row.append(cell);
      }
      temple.append(row);
      const controls=node('div','temple-keys');controls.append(node('b','',name+(v.crystals[actor]?' ◆':'')));
      for(const [step,text] of [[-2,'Saltar ◀'],[-1,'◀'],[1,'▶'],[2,'Saltar ▶']]) {
        const key=button(text,()=>dispatch({type:'move',step},actor));
        key.setAttribute('aria-label',name+' · '+(Math.abs(step)===2?'saltar':'andar')+' para '+(step>0?'a direita':'a esquerda'));
        key.disabled=!canControl(actor)||v.arrived[actor]||busy;controls.append(key);
      }
      temple.append(controls);
    }
    priorPos=[...v.pos];priorStage=v.stage;arena.append(temple);
  }
  function draw() {
    if(closed) {
      arena.replaceChildren(node('div','end-panel','A outra pessoa saiu da sala.'));
      status.textContent='Saia desta sala para começar uma nova partida.';start.hidden=false;start.textContent='Sair da sala';return;
    }
    if(!v||waiting) {lobby();return;}
    if(v.done) {finish();return;}
    $('room').hidden=true;start.hidden=false;start.textContent=room?'Sair da sala':'Abandonar';
    $('score').textContent=game==='templo'||v.solo?String(v.points[0]):v.points.join(' × ');
    const active=mode.value==='local'||v.turn===seat;
    const turn=game==='templo'?(room?(seat?'Você controla Gota.':'Você controla Faísca.'):'Mova Faísca e Gota.'):'Vez de '+player(v.turn)+'.';
    status.textContent=[v.note,turn].filter(Boolean).join(' ');arena.replaceChildren();
    if(game==='quiz') drawQuiz(active&&!busy);
    else if(game==='duelo') drawDuel(active&&!busy);
    else drawTemple();
  }
  function reset() {
    epoch++;clearTimeout(aiTimer);clearTimeout(pollTimer);room=null;state=null;v=null;seat=0;
    revision=-1;closed=false;busy=polling=waiting=scored=handoff=armed=false;picking=priorPos=null;writeSession(null);
    mode.disabled=false;onlineInfo('');record=Fliperama.record(board(),fmt);ranking.reset(board());lobby();
  }
  async function request(body) {
    const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),12000);
    try {
      const response=await fetch('/api/salas',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({...body,game}),signal:controller.signal});
      const data=await response.json();
      if(!response.ok) throw Object.assign(new Error(data.error||'Falha ao acessar a sala.'),{status:response.status});
      return data;
    } finally {clearTimeout(timeout);}
  }
  function apply(data) {
    if(data.revision<revision) return;
    seat=data.seat;waiting=data.waiting;closed=data.closed;proof=data.proof;
    if(revision!==data.revision) {
      revision=data.revision;v=data.state;picking=null;armed=false;draw();
    }
    onlineInfo(roomLabel()+(waiting?' · aguardando o segundo aparelho':''));
  }
  function schedule() {
    clearTimeout(pollTimer);
    if(room&&!closed&&!v?.done&&!document.hidden) pollTimer=setTimeout(read,game==='templo'?2000:3500);
  }
  async function read() {
    if(!room||polling||busy) {schedule();return;}
    const current=epoch;polling=true;
    try {const data=await request({...room,action:'read'});if(epoch===current) apply(data);}
    catch(e) {if(epoch===current) onlineInfo(roomLabel()+' · '+(e.message||'Conexão interrompida.'));}
    finally {if(epoch===current) {polling=false;schedule();}}
  }
  async function enter(action,saved) {
    if(busy) return;
    const current=epoch;busy=true;mode.disabled=true;
    $('create').disabled=$('join').disabled=true;onlineInfo('Conectando…');
    try {
      let info=saved;
      if(action==='join') {
        const code=$('code').value.trim().toUpperCase();
        if(!/^[A-HJ-NP-Z2-9]{6}$/.test(code)) throw Error('Digite os seis caracteres do código.');
        let token=Array.from(crypto.getRandomValues(new Uint8Array(24)),n=>n.toString(16).padStart(2,'0')).join('');
        try {const old=JSON.parse(sessionStorage.getItem(storeKey));if(old?.code===code) token=old.token;} catch {}
        info={code,token};writeSession(info);
      }
      const data=await request({...info,action});if(current!==epoch) return;
      room=action==='create'?{code:data.code,token:data.token}:info;writeSession(room);
      busy=false;ranking.start(board());apply(data);schedule();
    } catch(e) {
      if(current===epoch) {
        if([403,404,409,410].includes(e.status)) writeSession(null);
        onlineInfo(e.message);mode.disabled=false;
      }
    } finally {if(current===epoch) {busy=false;$('create').disabled=$('join').disabled=false;}}
  }
  async function transmit(move) {
    if(busy||!room) return;
    busy=true;const current=epoch;clearTimeout(pollTimer);
    try {const data=await request({...room,revision,move,action:'move'});if(current===epoch) {busy=false;apply(data);}}
    catch(e) {if(current===epoch) {busy=false;await read();status.textContent=e.message;}}
    finally {if(current===epoch) {busy=false;schedule();}}
  }
  mode.addEventListener('change',reset);
  start.addEventListener('click',async()=>{
    if(busy) return;
    if(room && !closed && !v?.done) {
      busy=true;
      try { await request({...room,action:'leave'}); }
      catch(e) { if(![403,404,410].includes(e.status)) {onlineInfo(e.message);busy=false;return;} }
    }
    if(room||(state&&!v?.done)) {reset();return;}begin();
  });
  $('create').addEventListener('click',()=>enter('create'));$('join').addEventListener('click',()=>enter('join'));
  document.addEventListener('visibilitychange',()=>{if(room&&!document.hidden) read();else clearTimeout(pollTimer);});
  document.addEventListener('keydown',e=>{
    if(!v||v.done||game!=='templo'||waiting||e.ctrlKey||e.altKey||e.metaKey||e.target.closest('input,select,textarea')) return;
    const k=e.key.toLowerCase(), left=k==='arrowleft',right=k==='arrowright';
    const step=left||right?(right?1:-1)*(e.shiftKey?2:1):({a:-1,d:1,q:-2,e:2})[k];
    if(!step) return;
    const actor=room?seat:(left||right?1:0);e.preventDefault();if(!e.repeat) dispatch({type:'move',step},actor);
  });
  lobby();
  try {const saved=JSON.parse(sessionStorage.getItem(storeKey));if(saved?.code && saved?.token) {
    mode.value='online';record=Fliperama.record(board(),fmt);ranking.reset(board());lobby();enter('read',saved);
  }} catch {}
})();
