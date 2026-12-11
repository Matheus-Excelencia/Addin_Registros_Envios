'use strict';
const Atlas=(()=>{
  const {species,routes,names,starters}=PokemonExpedicao;
  const vectors={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]};
  const stepTime=145;
  let previous=null,path=[],lastMove=0;

  function stop(){
    previous=null;
    path=[];
    lastMove=0;
  }

  function step(dir,dispatch){
    path=[];
    if(performance.now()-lastMove<stepTime-12)return;
    lastMove=performance.now();
    dispatch({type:'walk',dir});
  }

  function routeTo(v,x,y){
    const grid=routes[v.zone],queue=[{x:v.x,y:v.y,path:[]}],seen=new Set();
    for(const cell of queue){
      if(cell.x===x&&cell.y===y)return cell.path;
      const key=cell.x+','+cell.y;
      if(seen.has(key))continue;
      seen.add(key);
      for(const [dir,[dx,dy]] of Object.entries(vectors)){
        const nx=cell.x+dx,ny=cell.y+dy;
        if(grid[ny]?.[nx]&&grid[ny][nx]!=='#')queue.push({x:nx,y:ny,path:[...cell.path,dir]});
      }
    }
    return [];
  }

  function explore(ui,panel){
    const {node,v,animate,dispatch}=ui;
    const canvas=node('canvas','atlas-map');
    canvas.width=480;canvas.height=224;
    canvas.setAttribute('aria-label',names[v.zone]+'. Toque em uma trilha ou use as setas para caminhar.');
    const ctx=canvas.getContext('2d'),now=performance.now();
    const from=previous?.zone===v.zone&&previous.phase==='map'?previous:v;
    if(from===v)path=[];
    const goal=v.wins?v.zone===2?'Encontre Dragonite no portal':'Siga até o portal dourado':'Vença ou capture um Pokémon na grama';
    const quest=node('div','atlas-quest');
    quest.append(node('strong','',names[v.zone]),node('span','',v.badges+' / 3 insígnias'));
    panel.append(quest,canvas,node('div','atlas-mission',v.note||goal));
    let touch=null;
    canvas.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return;
      path=[];
      touch={x:e.clientX,y:e.clientY};
      canvas.setPointerCapture(e.pointerId);
    };
    canvas.onpointercancel=()=>touch=null;
    canvas.onpointerup=e=>{
      if(!e.isPrimary||!touch)return;
      const dx=e.clientX-touch.x,dy=e.clientY-touch.y;
      touch=null;
      if(Math.hypot(dx,dy)>16){
        step(Math.abs(dx)>Math.abs(dy)?dx<0?'left':'right':dy<0?'up':'down',dispatch);
        return;
      }
      const rect=canvas.getBoundingClientRect();
      const x=Math.floor((e.clientX-rect.left)*15/rect.width);
      const y=Math.floor((e.clientY-rect.top)*7/rect.height);
      path=routeTo(v,x,y);
      if(!path.length&&(v.x!==x||v.y!==y))panel.querySelector('.atlas-mission').textContent='Toque em um trecho livre da trilha.';
    };
    animate(t=>{
      const k=Math.min(1,(performance.now()-now)/stepTime);
      const x=from.x+(v.x-from.x)*k,y=from.y+(v.y-from.y)*k;
      DexArte.mapa(ctx,{...v,renderX:x,renderY:y},t,routes);
      if(path.length&&k===1&&!document.hidden){
        lastMove=performance.now();
        const dir=path.shift();
        // A próxima renderização substitui o mapa depois do quadro atual.
        queueMicrotask(()=>{if(canvas.isConnected)dispatch({type:'walk',dir});});
      }
    });
  }

  function selectPartner(ui,panel){
    const {v,node,btn,dispatch,player,active,animate}=ui;
    const list=v.solo?starters:Object.keys(species);
    const grid=node('div','dex-picks'),portraits=[];
    panel.append(node('h2','',v.solo?'Quem vai com você?':player(v.turn)+' escolhe o parceiro'));
    for(const id of list){
      const card=btn('',()=>dispatch({type:'pick',id}),'dex-pick');
      const art=node('canvas');art.width=144;art.height=114;
      const [name,type,skill]=species[id];
      card.append(art,node('strong','',name),node('span','',type),node('small','',skill));
      card.disabled=!active;
      grid.append(card);portraits.push([art.getContext('2d'),id]);
    }
    panel.append(grid);
    animate(t=>portraits.forEach(([c,id])=>{
      c.clearRect(0,0,144,114);DexArte.pokemon(c,id,72,106,102,t);
    }));
  }

  function duel(ui,panel,actions) {
    const {v,node,btn,dispatch,active,player,animate}=ui;
    const scene=node('div','battle-scene'),canvas=node('canvas');
    canvas.width=576;canvas.height=220;scene.append(canvas);
    const ctx=canvas.getContext('2d'),me=v.current,foe=v.foe;
    for(const [m,owner] of [[me,v.turn],[foe,v.opponent]]){
      if(!m)continue;
      const box=node('div','life '+(m===me?'ally':'rival')),hp=node('progress');
      hp.max=m.max;hp.value=m.hp;
      hp.setAttribute('aria-label','Pontos de saúde de '+species[m.id][0]);
      box.append(node('b','',species[m.id][0]+' · Nv. '+m.level),hp,
        node('small','',(v.solo?'':player(owner)+' · ')+m.hp+'/'+m.max+' PS'));
      scene.append(box);
    }
    const start=performance.now();
    const attacking=previous?.phase==='battle'&&v.note.includes(' usou ');
    animate(t=>{
      const elapsed=performance.now()-start;
      const pulse=delay=>Math.sin(Math.PI*Math.max(0,Math.min(1,(elapsed-delay)/250)));
      const attack=attacking?pulse(0):0,retort=attacking&&v.solo?pulse(350):0;
      DexArte.ambiente(ctx,576,220,v.zone,t);
      if(foe)DexArte.pokemon(ctx,foe.id,423-24*retort+7*pulse(160),150,118,t,true);
      if(me)DexArte.pokemon(ctx,me.id,150+25*attack-6*retort,216,148,t);
      if(attack>0){
        ctx.fillStyle='#fff2af';ctx.beginPath();
        ctx.arc(218+170*Math.min(1,elapsed/250),152-46*attack,8*attack,0,2*Math.PI);
        ctx.fill();
      }
    });
    panel.append(scene,node('p','atlas-mission',v.note));
    function action(label,data,enabled=true){
      const b=btn(label,()=>dispatch(data),'dex-command');
      b.disabled=!active||!enabled;actions.append(b);
    }
    if(me){
      action('Investida',{type:'hit',skill:'normal'});
      action(species[me.id][2]+' · '+me.pp+' PP',{type:'hit',skill:'special'},me.pp>0);
    }
    if(v.solo){
      action('Poké Bola ×'+v.balls,{type:'capture'},!v.boss&&v.balls>0&&v.party.length<6);
      action('Poção ×'+v.potions,{type:'potion'},v.potions>0&&me.hp<me.max);
      action('Fugir',{type:'escape'},!v.boss);
    }
  }

  function show(ui){
    const {v,node,btn,arena,dispatch}=ui;
    document.getElementById('level').textContent=v.solo?names[v.zone]:v.count/2+'×'+v.count/2;
    const panel=node('div','expedition'),actions=node('div','dex-actions');
    if(v.phase!=='map')path=[];
    if(v.phase==='pick')selectPartner(ui,panel);
    else if(v.phase==='map')explore(ui,panel);
    else duel(ui,panel,actions);
    if(actions.childElementCount)panel.append(actions);
    if(v.solo&&v.party.length){
      const party=node('div','atlas-party');
      v.party.forEach((m,i)=>{
        const b=btn('',()=>{path=[];dispatch({type:'switch',index:i});},'party-member');
        const icon=node('canvas');icon.width=42;icon.height=42;
        DexArte.pokemon(icon.getContext('2d'),m.id,21,39,37,0);
        b.append(icon,node('span','',species[m.id][0]+' · '+m.hp+' PS'));
        b.disabled=i===v.active||!m.hp;
        b.setAttribute('aria-pressed',String(i===v.active));party.append(b);
      });
      if(v.phase==='map')party.append(node('span','bag',v.balls+' Poké Bolas · '+v.potions+' poções'));
      panel.append(party);
    }
    arena.append(panel);
    previous=v;
  }
  return {show,stop,step};
})();
