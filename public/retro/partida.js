'use strict';
function createPlayer(onStart) {
  const at=id=>document.getElementById(id);
  const cabinet=at('cabinet'),dialog=at('player'),canvas=at('lcd'),ctx=canvas.getContext('2d',{alpha:false});
  const pixels=ctx.createImageData(160,144),commands=[...dialog.querySelectorAll('[data-btn]')];
  const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',KeyX:'A',KeyZ:'B',KeyA:'A',KeyS:'B',Enter:'start',ShiftLeft:'select',ShiftRight:'select'};
  const keyboard=new Set(),touches=new Map(),taps=new Map();
  const soundKey='registra.retro.som';
  let engine,game,sound,volume,signal,rate=48000,serial=0,anim=0,last=0,nextSave=0;
  let muted=false,paused=false,restarting=false,started=false,audioAt=0,saveId;
  try { muted=localStorage.getItem(soundKey)==='off'; }catch{}
  function label(id,text,symbol){
    const button=at(id);
    button.setAttribute('aria-label',text);button.title=text;
    if(symbol)button.querySelector('use').setAttribute('href','#'+symbol);
  }
  function muteIcon(){label('mute',muted?'Ativar som':'Desativar som',muted?'silent':'sound');}
  function audioStart(){
    try{
      if(!sound){
        sound=new AudioContext({sampleRate:48000});
        rate=sound.sampleRate;volume=sound.createGain();volume.connect(sound.destination);
      }
      volume.gain.value=muted?0:.46;
      if(!muted)sound.resume().catch(()=>{});
    }catch{muted=true;at('mute').disabled=true;}
    muteIcon();
  }
  function pushAudio(samples){
    if(muted||!sound||sound.state!=='running')return;
    const now=sound.currentTime;
    if(audioAt<now||audioAt>now+.25)audioAt=now+.04;
    const buffer=sound.createBuffer(2,RetroConsole.frames,rate);
    for(let channel=0;channel<2;channel++){
      const data=buffer.getChannelData(channel);
      for(let i=0;i<data.length;i++)data[i]=samples[2*i+channel]/255;
    }
    const source=sound.createBufferSource();
    source.buffer=buffer;source.connect(volume);source.start(audioAt);
    audioAt+=buffer.duration;
  }
  function release(){
    keyboard.clear();touches.clear();taps.clear();
    engine?.input(new Set());
    for(const b of commands)b.classList.remove('down');
  }
  function tap(key){
    // Alguns cartuchos consultam o controle uma vez a cada quatro quadros.
    taps.set(key,game.id==='flooder'||key==='start'||key==='select'?75:24);
  }
  function readInput(ms){
    const down=new Set([...keyboard].map(k=>keys[k]));
    for(const set of touches.values())for(const key of set)down.add(key);
    for(const [key,remaining] of taps){
      down.add(key);
      if(remaining>ms)taps.set(key,remaining-ms);else taps.delete(key);
    }
    try{
      const pad=Array.from(navigator.getGamepads?.()||[]).find(g=>g?.connected);
      if(pad){
        for(const [pos,key] of [[0,'A'],[1,'B'],[8,'select'],[9,'start'],[12,'up'],[13,'down'],[14,'left'],[15,'right']]){
          if(pad.buttons[pos]?.pressed)down.add(key);
        }
        if(Math.abs(pad.axes[0])>.45)down.add(pad.axes[0]<0?'left':'right');
        if(Math.abs(pad.axes[1])>.45)down.add(pad.axes[1]<0?'up':'down');
      }
    }catch{}
    for(const b of commands)b.classList.toggle('down',down.has(b.dataset.btn));
    engine.input(down);
  }
  async function save(){
    if(!engine||!started)return;
    const current=serial;
    try{
      await RetroConsole.storage(saveId,engine.state());
      if(current===serial)at('saved').textContent='Salvo neste navegador';
    }catch{if(current===serial)at('saved').textContent='Salvamento indisponível';}
  }
  function overlay(text,resume=false,confirm=false){
    at('message').textContent=text;
    at('overlay').hidden=!text;
    at('continue').hidden=!resume;at('confirm').hidden=!confirm;
    at('continue').textContent=confirm?'Cancelar':'Continuar';
  }
  function tick(time){
    if(paused||!engine)return;
    try{
      const ms=last?time-last:17;
      readInput(ms);
      const changed=engine.step(ms,pushAudio);last=time;
      if(changed){
        pixels.data.set(engine.picture());ctx.putImageData(pixels,0,0);
        if(!started){started=true;overlay('');onStart(game.id);}
      }
      if(time>=nextSave){nextSave=time+15000;save();}
      anim=requestAnimationFrame(tick);
    }catch{
      paused=true;started=false;release();
      at('hold').disabled=true;
      overlay('A partida parou. Tente reiniciar o jogo.');
    }
  }
  function pause(ask=false){
    if(!engine)return;
    paused=true;restarting=ask;cancelAnimationFrame(anim);release();
    sound?.suspend().catch(()=>{});save();
    label('hold','Continuar','play');
    overlay(ask?'Substituir a partida salva?':'Jogo pausado',true,ask);
  }
  function resume(){
    if(!engine)return;
    paused=restarting=false;audioStart();last=audioAt=0;
    label('hold','Pausar','pause');overlay('');
    cancelAnimationFrame(anim);anim=requestAnimationFrame(tick);canvas.focus({preventScroll:true});
  }
  function stop(){
    signal?.abort();cancelAnimationFrame(anim);release();
    engine?.dispose();engine=null;started=false;serial++;
    sound?.suspend().catch(()=>{});last=audioAt=0;
  }
  async function load(fresh=false){
    stop();
    const current=serial;
    signal=new AbortController();
    at('hold').disabled=at('again').disabled=true;paused=restarting=false;label('hold','Pausar','pause');
    overlay('Inserindo cartucho…');ctx.clearRect(0,0,160,144);audioStart();
    saveId='v1/'+game.id+'/'+game.sha256;
    const timer=setTimeout(()=>{if(current===serial)signal.abort();},22000);
    try{
      const [rom,core,saved]=await Promise.all([
        RetroConsole.cartridge(game,signal.signal),Binjgb(),
        fresh?undefined:RetroConsole.storage(saveId).catch(()=>null)
      ]);
      if(current!==serial||!dialog.open)return;
      engine=RetroConsole.machine(core,rom,rate);
      const restored=saved&&engine.state(saved);
      at('saved').textContent=restored?'Partida retomada':saved===null?'Salvamento indisponível':'Salvamento automático';
      at('again').disabled=at('hold').disabled=false;
      nextSave=performance.now()+15000;
      anim=requestAnimationFrame(tick);
      canvas.focus({preventScroll:true});
    }catch{
      if(current!==serial)return;
      at('again').disabled=false;
      overlay('Não foi possível abrir este jogo. Verifique a conexão e reinicie.');
    }finally{clearTimeout(timer);}
  }
  function play(g){
    game=g;
    at('title').textContent=g.title;at('tip').textContent=g.about;
    at('author').href=g.support;at('author').textContent='Apoie '+g.creator+' ↗';
    at('saved').textContent='';
    dialog.showModal();load();
  }
  function exit(){
    if(document.fullscreenElement===cabinet)document.exitFullscreen().catch(()=>{});
    dialog.classList.remove('wide');
    save();stop();dialog.close();
  }
  const wide=()=>document.fullscreenElement===cabinet||dialog.classList.contains('wide');
  function sync(){label('full',wide()?'Sair da tela cheia':'Tela cheia');}
  at('full').onclick=async()=>{
    if(document.fullscreenElement===cabinet)await document.exitFullscreen();
    else if(dialog.classList.contains('wide'))dialog.classList.remove('wide');
    else {
      try{await cabinet.requestFullscreen();}
      catch{dialog.classList.add('wide');}
    }
    sync();
    if(!paused)canvas.focus({preventScroll:true});
  };
  document.addEventListener('fullscreenchange',sync);
  dialog.oncancel=e=>{
    e.preventDefault();
    if(wide())at('full').click();
    else if(restarting)resume();else exit();
  };
  at('leave').onclick=exit;
  at('hold').onclick=()=>paused?resume():pause();
  at('again').onclick=()=>engine?pause(true):load();
  at('continue').onclick=resume;
  at('confirm').onclick=()=>load(true);
  at('mute').onclick=()=>{
    muted=!muted;audioStart();
    if(!paused)canvas.focus({preventScroll:true});
    try{localStorage.setItem(soundKey,muted?'off':'on');}catch{}
  };
  function keyHandler(event){
    if(!dialog.open||event.altKey||event.ctrlKey||event.metaKey)return;
    if(event.code==='Enter'&&event.type==='keydown'&&event.target.tagName==='BUTTON'&&event.target.matches(':focus-visible'))return;
    if(event.code==='KeyP'&&event.type==='keydown'&&!event.repeat){at('hold').click();return;}
    const b=keys[event.code];
    if(!b||paused)return;
    event.preventDefault();
    if(event.type==='keyup') keyboard.delete(event.code);
    else if(!event.repeat){keyboard.add(event.code);tap(b);if(sound?.state==='suspended')audioStart();}
  }
  document.addEventListener('keydown',keyHandler);
  document.addEventListener('keyup',keyHandler);
  const dpad=dialog.querySelector('.dpad');
  function direction(e){
    const r=dpad.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    const result=[];
    if(Math.abs(x)>.1&&Math.abs(x)>=Math.abs(y)*.5)result.push(x<0?'left':'right');
    if(Math.abs(y)>.1&&Math.abs(y)>=Math.abs(x)*.5)result.push(y<0?'up':'down');
    return result;
  }
  for(const el of [dpad,...commands.filter(b=>!dpad.contains(b))]){
    el.onpointerdown=e=>{
      if(e.button!==0||paused||!engine)return;
      e.preventDefault();el.setPointerCapture(e.pointerId);
      const set=el===dpad?direction(e):[el.dataset.btn];
      touches.set(e.pointerId,set);for(const k of set)tap(k);
      if(sound?.state==='suspended')audioStart();
    };
    if(el===dpad)el.onpointermove=e=>{if(touches.has(e.pointerId))touches.set(e.pointerId,direction(e));};
    el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>touches.delete(e.pointerId);
    el.oncontextmenu=e=>e.preventDefault();
  }
  for(const b of commands)b.onclick=e=>{if(e.detail===0&&!paused)tap(b.dataset.btn);};
  window.addEventListener('blur',()=>{if(engine&&!paused)pause();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&engine&&!paused)pause();});
  window.addEventListener('pagehide',save);
  for(const id of ['again','hold','leave','full','mute'])at(id).title=at(id).getAttribute('aria-label');
  return g=>{play(g);sync();};
}
