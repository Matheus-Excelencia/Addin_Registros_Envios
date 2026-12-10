'use strict';
const TelasArcade=(()=>{
  const $=id=>document.getElementById(id);
  function quiz({v,node,btn,arena,dispatch,active,player,team}){
    $('level').textContent=(v.round+1)+' / '+v.total;
    const panel=node('div','quiz-panel studio'),header=node('div','studio-head');
    header.append(node('span','on-air',v.question.theme),node('span','question-prize','VALE '+(1+Math.floor(v.round/2))+' PT'));
    const progress=node('div','round-dots');for(let i=0;i<v.total;i++)progress.append(node('i',i<=v.round?'past':''));
    panel.append(header,progress,node('h2','',v.question.title));
    const grid=node('div','quiz-choices');
    v.question.choices.forEach((c,i)=>{const b=btn('',()=>dispatch({type:'answer',index:i}),'answer-key');b.disabled=!active;
      b.append(node('b','',String.fromCharCode(65+i)),node('span','',c));grid.append(b);});
    panel.append(grid);
    if(v.solo?v.skip:v.passes<2){const b=btn(v.solo?'Pular pergunta':v.passes?'Repassar':'Passar',()=>dispatch({type:'pass'}),'secondary');b.disabled=!active;panel.append(b);}
    if(!v.solo)panel.append(node('span','studio-turn',team(v.turn)+' · '+player(v.turn)));
    arena.append(panel);
  }
  const signs=['●','◆','▲','■'];
  const cardSymbol=c=>c.face<10?String(c.face):['⊘','⇄','+2','✦','+4'][c.face-10];
  function regiCard(c,node){
    const el=node('span','regi-card tint-'+c.color),g=RegiCartas.guardian(c),symbol=cardSymbol(c);
    el.append(node('span','card-corner',symbol),node('b','card-center',symbol),pixelSprite(12+g),node('small','',(c.color<0?'✦':signs[c.color])+' '+RegiCartas.guardians[g]));
    return el;
  }
  function duelo(ui){
    const {v,node,btn,arena,dispatch,active,player,p}=ui;$('level').textContent='Mão '+v.round+' · 500 pts';
    const mat=node('div','duel-mat classic'),players=node('div','seat-line');
    v.sizes.forEach((size,i)=>players.append(node('span',i===v.turn?'seat active':'seat',player(i)+' · '+size+' ▣ · '+v.points[i]+' pts')));
    const table=node('div','discard'),stack=node('span','card-stack','REGI'),legend=node('div','table-caption');
    table.append(stack,regiCard(v.top,node));legend.append(node('small','','COR ATIVA'),node('strong','',RegiCartas.colors[v.color]||'A escolher'),node('span','',v.dir===1?'Sentido horário ↻':'Sentido anti-horário ↺'));table.append(legend);
    if(v.event!==null){const fx=node('div','guardian-fx');fx.append(pixelSprite(12+v.event),node('b','',v.note.includes('REGI!')?'REGI! · '+RegiCartas.guardians[v.event]:RegiCartas.guardians[v.event]));table.append(fx);}
    mat.append(players,table);
    const actions=node('div','hand-actions');
    function action(text,data,enabled=active){const b=btn(text,()=>dispatch(data,p),'secondary');b.disabled=!enabled;actions.append(b);}
    if(v.vulnerable!==null){
      if(v.vulnerable===p)action('Gritar Regi!',{type:'call'},true);
      else action('Denunciar falta de Regi!',{type:'catch'},true);
    }
    if(v.phase==='challenge'){action('Aceitar +4',{type:'accept'});action('Desafiar +4',{type:'challenge'});}
    if(v.phase==='roundEnd')action('Próxima mão',{type:'next'});
    if(v.phase==='play'){
      const label=node('label','cry-label'),ck=node('input');ck.type='checkbox';ck.checked=ui.armed;ck.disabled=!active;
      ck.onchange=()=>ui.armed=ck.checked;label.append(ck,document.createTextNode(' Gritar Regi!'));actions.append(label);
      action(v.drawn===null?'Comprar uma carta':'Passar a vez',{type:v.drawn===null?'draw':'pass'});
    }
    mat.append(actions);
    if((ui.chosen!==null||v.phase==='opening')&&active){
      const colors=node('div','suit-picker');colors.append(node('b','','Escolha a cor'));
      RegiCartas.colors.forEach((c,i)=>colors.append(btn(signs[i]+' '+c,()=>dispatch(v.phase==='opening'?{type:'color',color:i}:{type:'play',card:ui.chosen,color:i,cry:ui.armed}))));
      if(v.phase!=='opening')colors.append(btn('Cancelar',()=>{ui.chosen=null;ui.draw();}));mat.append(colors);
    }
    if(v.evidence)mat.append(node('p','evidence','Mão revelada no desafio: '+v.evidence.map(c=>(RegiCartas.colors[c.color]||'Coringa')+' '+cardSymbol(c)).join(' · ')));
    const hand=node('div','card-hand');v.hand.forEach(c=>{
      const b=btn('',()=>{if(c.color<0){ui.chosen=c.id;ui.draw();}else dispatch({type:'play',card:c.id,cry:ui.armed});},'hand-key');
      b.setAttribute('aria-label',(RegiCartas.colors[c.color]||'Coringa')+' '+RegiCartas.faces[c.face]);
      b.disabled=!active||v.phase!=='play'||!RegiCartas.legal(c,v.top,v.color)||(v.drawn!==null&&v.drawn!==c.id);b.append(regiCard(c,node));hand.append(b);
    });mat.append(hand);arena.append(mat);
  }
  function frenchCard(node,c){
    const face=node('span','french-card '+(!c?'back':c.suit===0||c.suit===2?'red':'black'));
    if(!c){face.textContent='✥';return face;}
    face.append(node('small','',TrucoPaulista.ranks[c.rank]),node('b','',TrucoPaulista.suits[c.suit]),node('small','',TrucoPaulista.ranks[c.rank]));return face;
  }
  function truco({v,node,btn,arena,dispatch,active,player,p}){
    $('level').textContent='Mão '+v.round+' · '+v.value+' tento(s)';const mat=node('div','truco-mat');
    const hdr=node('div','felt-head');hdr.append(node('strong','','Turquesa  '+v.points[0]+'   ×   '+v.points[1]+'  Coral'),node('small','','Vazas '+(v.tricks.map(x=>x===null?'＝':x?'●':'◆').join(' ')||'—')));mat.append(hdr);
    const table=node('div','felt-table'),vira=node('div','table-card');vira.append(frenchCard(node,v.vira),node('b','','Vira'));table.append(vira);
    for(const play of (v.table.length?v.table:v.lastTable)){const cell=node('div','table-card');cell.append(frenchCard(node,play.card),node('b','',player(play.p)));table.append(cell);}mat.append(table);
    const actions=node('div','hand-actions');function add(name,type){const b=btn(name,()=>dispatch({type}));b.disabled=!active;actions.append(b);}
    if(v.phase==='bid'||v.phase==='eleven'){actions.append(node('b','',v.phase==='bid'?'Pedido de '+v.offer:'Mão de onze'));add('Aceitar','accept');add('Correr','fold');if(v.phase==='bid'&&v.offer<12)add('Aumentar para '+TrucoPaulista.bids[TrucoPaulista.bids.indexOf(v.offer)+1],'raise');}
    if(v.phase==='roundEnd')add('Distribuir próxima mão','next');
    if(v.phase==='play'&&v.canRaise)add(v.value===1?'Pedir truco!':'Pedir '+TrucoPaulista.bids[TrucoPaulista.bids.indexOf(v.value)+1],'raise');
    const hidden=node('input');hidden.type='checkbox';
    if(v.phase==='play'&&v.tricks.length){const lbl=node('label','cry-label');lbl.append(hidden,document.createTextNode(' Jogar coberta'));actions.append(lbl);}
    mat.append(actions);if(v.partner){const part=node('div','card-hand');part.append(node('b','','Mão do parceiro'));v.partner.forEach(c=>part.append(frenchCard(node,c)));mat.append(part);}
    const hand=node('div','card-hand');v.hand.forEach((c,i)=>{const b=btn('',()=>dispatch({type:'play',index:i,covered:hidden.checked}),'hand-key');
      b.disabled=!active||v.phase!=='play';b.setAttribute('aria-label',c?TrucoPaulista.ranks[c.rank]+' '+TrucoPaulista.suits[c.suit]:'Carta fechada '+(i+1));b.append(frenchCard(node,c));hand.append(b);});mat.append(hand);arena.append(mat);
  }
  function overworld(ctx,v,t){
    const route=PokemonExpedicao.routes[v.zone],tile=32;
    const pal=[['#aacc85','#7aa36a','#386956','#f0d8a1'],['#95969e','#748285','#46445f','#b6af9a'],['#ccbd9b','#a59998','#736379','#dfc79f']][v.zone];
    ctx.imageSmoothingEnabled=false;
    route.forEach((line,j)=>[...line].forEach((c,i)=>{const x=i*tile,y=j*tile;
      ctx.fillStyle=c==='#'?pal[2]:c==='g'?pal[1]:pal[0];ctx.fillRect(x,y,tile,tile);
      if(c==='#'){ctx.fillStyle=pal[1];ctx.fillRect(x+3,y+2,23,15);ctx.fillStyle=pal[2];ctx.fillRect(x+4,y+7,3,4);ctx.fillRect(x+18,y+4,4,3);}
      else if(c==='g'){ctx.fillStyle=pal[2];for(let k=0;k<5;k++)ctx.fillRect(x+3+(k*7)%27,y+6+(k*13)%24,2,Math.round(3+Math.sin(t*2+k)));}
      else{ctx.fillStyle=pal[3];ctx.fillRect(x+9,y+6,3,2);ctx.fillRect(x+23,y+21,2,2);}
      if(c==='H'){ctx.fillStyle='#485269';ctx.fillRect(x+2,y+9,28,23);ctx.fillStyle='#df766b';ctx.fillRect(x,y+4,32,8);ctx.fillStyle='#fff1c9';ctx.fillRect(x+14,y+15,4,12);ctx.fillRect(x+10,y+19,12,4);}
      if(c==='X'){ctx.fillStyle='#534862';ctx.fillRect(x+3,y+3,26,29);ctx.fillStyle='#f6d173';ctx.fillRect(x+8,y+6,16,23);ctx.fillStyle='#675e74';ctx.fillRect(x+12,y+12,8,17);}
    }));
    const x=v.x*tile+8,y=v.y*tile+3;ctx.fillStyle='#283246';ctx.fillRect(x+1,y+8,15,18);ctx.fillStyle='#d54c59';ctx.fillRect(x+1,y,16,9);ctx.fillRect(x-2,y+6,20,4);
    ctx.fillStyle='#ffdcaa';ctx.fillRect(x+3,y+10,12,6);ctx.fillStyle='#4378a2';ctx.fillRect(x+4,y+16,9,8);
    ctx.fillStyle='#282b40';ctx.fillRect(x+1,y+23,5,4);ctx.fillRect(x+10,y+23,5,4);
  }
  function expedicao({v,node,btn,arena,dispatch,active,animate,player}){
    $('level').textContent=v.solo?PokemonExpedicao.names[v.zone]:v.count/2+'×'+v.count/2;
    const panel=node('div','expedition'),actions=node('div','dex-actions'),canvas=node('canvas','dex-scene');const ctx=canvas.getContext('2d');
    function add(label,a,enabled=active){const b=btn(label,()=>dispatch(a));b.disabled=!enabled;actions.append(b);}
    const name=m=>PokemonExpedicao.species[m.id][0],cv=(w,h)=>{canvas.width=w;canvas.height=h;panel.append(canvas);};
    if(v.phase==='pick'){
      panel.append(node('h2','','Escolha seu Pokémon'));const list=v.solo?PokemonExpedicao.starters:Object.keys(PokemonExpedicao.species);
      const grid=node('div','dex-picks'),portraits=[];for(const id of list){const b=btn('',()=>dispatch({type:'pick',id}),'dex-pick'),art=node('canvas');art.width=100;art.height=85;
        b.append(art,node('strong','',PokemonExpedicao.species[id][0]),node('small','',PokemonExpedicao.species[id][1]));b.disabled=!active;grid.append(b);portraits.push([art.getContext('2d'),id]);}
      panel.append(grid);animate(t=>portraits.forEach(([c,id])=>{c.clearRect(0,0,100,85);DexArte.pokemon(c,id,50,77,76,t);}));
    }else if(v.phase==='map'){
      cv(480,224);animate(t=>overworld(ctx,v,t));
      for(const [dir,label] of [['left','◀'],['up','▲'],['down','▼'],['right','▶']])add(label,{type:'walk',dir});
      panel.append(node('p','dex-hint',PokemonExpedicao.names[v.zone]+' · ◆ '+v.badges+' insígnias · '+v.balls+' Poké Bolas'));
    }else{
      cv(576,220);const me=v.current,foe=v.foe;
      animate(t=>{DexArte.ambiente(ctx,576,220,v.zone,t);if(foe)DexArte.pokemon(ctx,foe.id,423,150,118,t,true);if(me)DexArte.pokemon(ctx,me.id,150,216,148,t);});
      const stats=node('div','battle-stats');
      for(const m of [me,foe].filter(Boolean)){const box=node('div','mon-stat');box.append(node('b','',name(m)+' · Nv. '+m.level),node('small','',m.hp+'/'+m.max+' PS'));
        const hp=node('progress');hp.value=m.hp;hp.max=m.max;box.append(hp);stats.append(box);}panel.append(stats);
      if(me){add('Investida',{type:'hit',skill:'normal'});add(PokemonExpedicao.species[me.id][2]+' · '+me.pp+' PP',{type:'hit',skill:'special'},active&&me.pp>0);}
      if(v.solo){add('Poké Bola ×'+v.balls,{type:'capture'},!v.boss&&v.balls>0&&v.party.length<6);add('Poção ×'+v.potions,{type:'potion'},v.potions>0&&me.hp<me.max);add('Fugir',{type:'escape'},!v.boss);}
    }
    if(v.solo&&v.party.length>1) v.party.forEach((m,i)=>{if(i!==v.active)add('Trocar por '+name(m),{type:'switch',index:i},m.hp>0);});
    panel.append(actions);arena.append(panel);
  }
  return {quiz,duelo,truco,expedicao};
})();
