'use strict';
const TemploFisica=(()=>{
  const maps=(typeof module==='undefined'?TemploArte:require('./templo-arte.js')).mapas;
  const TILE=32;
  function spawn(s,seat) {
    const lines=maps[s.stage].linhas,mark=seat?'A':'F',row=lines.findIndex(line=>line.includes(mark));
    return {x:(lines[row].indexOf(mark)+.5)*TILE,y:(row+1)*TILE,vx:0,vy:0,ground:true,dir:1,held:false,grace:0,queued:0};
  }
  function room(s){s.actors=[spawn(s,0),spawn(s,1)];s.gems=[false,false];s.exit=[false,false];s.open=false;}
  function setup(s){s.stage=0;s.falls=0;s.frames=[0,0];s.seq=[0,0];room(s);}
  function at(s,col,row){return maps[s.stage].linhas[row]?.[col]||'#';}
  function solid(s,x,y) {const t=at(s,Math.floor(x/TILE),Math.floor(y/TILE));return t==='#'||t==='G'&&!s.open;}
  function tick(s,p,mask) {
    if(s.done||s.exit[p])return;
    const a=s.actors[p],dir=Number(!!(mask&2))-Number(!!(mask&1)),jump=!!(mask&4);
    if(dir)a.dir=dir;
    // Seis quadros de tolerância na borda e sete para o comando antes de pousar.
    a.grace=a.ground?6:Math.max(0,(a.grace||0)-1);
    a.queued=jump&&!a.held?7:Math.max(0,(a.queued||0)-1);
    const acceleration=a.ground?(dir?0.78:1.04):.51;
    a.vx+=Math.max(-acceleration,Math.min(acceleration,dir*3.8-a.vx));
    if(a.queued&&a.grace){
      a.vy=-10.85;a.ground=false;a.queued=0;a.grace=0;
    }
    a.held=jump;
    const nx=a.x+a.vx,edge=nx+(a.vx>0?8:-8);
    if(a.vx&&[a.y-1,a.y-13,a.y-25].some(y=>solid(s,edge,y)))a.vx=0;else a.x=nx;
    const gravity=a.vy>=0?0.59:jump?0.46:0.51;
    a.vy=Math.min(10,a.vy+gravity);
    const ny=a.y+a.vy,foot=a.vy>=0,ey=foot?ny:ny-26;
    if(solid(s,a.x-7,ey)||solid(s,a.x+7,ey)){
      a.y=foot?Math.floor(ey/TILE)*TILE:(Math.floor(ey/TILE)+1)*TILE+26;
      a.vy=0;a.ground=foot;
    }else{a.y=ny;a.ground=false;}
    const cx=Math.floor(a.x/TILE),cy=Math.floor((a.y-1)/TILE),t=at(s,cx,cy);s.frames[p]++;
    if((a.y>=cy*TILE+20)&&(t==='!'||t===(p?'^':'~'))){
      s.actors[p]=spawn(s,p);s.falls++;s.note='De volta à entrada. Cuidado com o lago!';return;
    }
    if(t==='s'&&!s.open){s.open=true;s.note='A alavanca abriu a passagem!';}
    if(t===(p?'b':'r')&&!s.gems[p]){s.gems[p]=true;s.note='Cristal recuperado!';}
    if(t===(p?'a':'f')&&s.gems[p]&&s.open)s.exit[p]=true;
    if(s.exit.every(Boolean)){
      const pts=Math.max(60,250-s.falls*8-Math.floor(Math.max(...s.frames)/240));s.points=[s.points[0]+pts,s.points[1]+pts];
      if(s.stage===maps.length-1){s.done=true;s.note='As duas portas estão abertas. Templo concluído!';}
      else {s.stage++;s.frames=[0,0];s.falls=0;room(s);s.note=maps[s.stage].nome;}
    }
  }
  function move(s,p,a){
    if(a.type!=='frames'||a.stage!==s.stage||a.seq!==s.seq[p]+1||!Array.isArray(a.inputs)||a.inputs.length<1||a.inputs.length>120||
      !a.inputs.every(i=>Number.isInteger(i)&&i>=0&&i<8))return false;
    s.seq[p]=a.seq;
    for(const mask of a.inputs){if(a.stage!==s.stage||s.done)break;tick(s,p,mask);}return true;
  }
  function view(s){return {stage:s.stage,actors:s.actors,gems:s.gems,exit:s.exit,open:s.open,seq:s.seq,frames:s.frames,falls:s.falls};}
  return {maps,setup,move,tick,view};
})();
if(typeof module!=='undefined')module.exports=TemploFisica;
