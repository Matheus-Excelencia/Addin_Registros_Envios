'use strict';
// Cada sessão usa somente um player externo. Ao sair, destrua a janela inclusive em navegação pelo histórico.
function createRemote(onStart){
  const at=id=>document.getElementById(id);
  const dialog=at('remote'), stage=at('remote-stage'), screen=at('remote-screen');
  const busy=at('remote-busy'), tip=at('remote-tip');
  const back=at('remote-back'), change=at('remote-switch');
  let timer,frame;
  const expanded=()=>document.fullscreenElement===stage||dialog.classList.contains('expanded');
  function shrink(){
    dialog.classList.remove('expanded');
    if(document.fullscreenElement===stage)document.exitFullscreen().catch(()=>{});
  }
  function stop(){
    clearTimeout(timer);
    shrink();
    frame=null;
    screen.replaceChildren();
    if(dialog.open)dialog.close();
  }
  function load(game,entry,site,ids){
    if(!game.integrated.includes(entry))return;
    const src=Acervo.embed(entry,ids);
    if(!src||dialog.open)return;
    const label=[site.name,Acervo.format(entry[2]),entry[3]].filter(Boolean).join(' · ');
    change.textContent=game.integrated.length>1?'Trocar servidor':'Outros sites';
    change.onclick=()=>{
      stop();
      if(game.integrated.length===1)at('mode-out').click();
    };
    at('remote-title').textContent=game.title;
    at('remote-host').textContent=label;
    at('remote-link').href=at('remote-fallback').href=entry[1];
    tip.textContent='Se o jogo não abrir, tente outro servidor ou abra o site.';
    busy.hidden=false;
    const player=document.createElement('iframe');
    player.title=game.title+' em '+site.name;
    player.referrerPolicy='no-referrer';
    player.setAttribute('sandbox','allow-scripts allow-same-origin');
    player.setAttribute('allow',"fullscreen; gamepad; autoplay; camera 'none'; microphone 'none'; geolocation 'none'; payment 'none'");
    player.allowFullscreen=true;
    // O evento load do iframe não confirma que o jogo iniciou.
    function fallback(){
      if(frame!==player)return;
      busy.hidden=true;
      tip.textContent='Problema ao conectar? Escolha outro servidor ou abra o site.';
    }
    player.addEventListener('error',fallback);
    player.addEventListener('load',()=>{
      if(frame!==player)return;
      clearTimeout(timer);
      busy.hidden=true;
      tip.textContent=entry[0]===4?'Toque em “Start Game” para iniciar. O progresso depende do servidor.':
        'Toque no jogo para ativar os controles do servidor.';
    },{once:true});
    player.src=src;
    frame=player;
    dialog.showModal();
    screen.replaceChildren(player);
    timer=setTimeout(fallback,12000);
    onStart(game.id);
  }
  at('remote-full').onclick=async()=>{
    const current=frame;
    if(!current)return;
    try{await stage.requestFullscreen();}
    catch{if(frame===current)dialog.classList.add('expanded');}
    if(frame===current)current.focus({preventScroll:true});
  };
  at('remote-exit').onclick=shrink;
  back.onclick=stop;
  at('remote-close').onclick=()=>{stop();at('chooser').close();};
  dialog.oncancel=e=>{
    e.preventDefault();
    if(expanded())shrink();else stop();
  };
  dialog.addEventListener('close',()=>{if(!dialog.open&&frame)stop();});
  window.addEventListener('pagehide',stop);
  return {load,stop};
}
