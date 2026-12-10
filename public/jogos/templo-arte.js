'use strict';

const TemploArte=(()=>{
  const mapas=[
    {nome:'Átrio das Duas Chamas',linhas:[
      '########################',
      '#.........G............#',
      '#.........G............#',
      '#..f...a..G............#',
      '############...........#',
      '#......................#',
      '#...........#####......#',
      '#..................r...#',
      '#................#####.#',
      '#......................#',
      '#..........#####.......#',
      '#.F.A.^^........~~~~~bs#',
      '########################'
    ]},
    {nome:'Aqueduto do Eclipse',linhas:[
      '########################',
      '#................G.....#',
      '####.............G.....#',
      '#.....s..........G.f..a#',
      '#.....######....########',
      '#......................#',
      '#...........#####......#',
      '#.b~~~~................#',
      '########.......#######.#',
      '#......................#',
      '#........#####.........#',
      '#.r^^^^^^..F.A..!!!!...#',
      '########################'
    ]},
    {nome:'Observatório dos Gêmeos',linhas:[
      '########################',
      '#......G...............#',
      '#......G.......s.......#',
      '#.f.a..G.....####......#',
      '#########........~~~~b.#',
      '#................#######',
      '#........#####.........#',
      '#....###...............#',
      '#..............######..#',
      '######.................#',
      '#........#####.........#',
      '#..F.A..!!....^^^^^^r..#',
      '########################'
    ]}
  ];
  const paletas=[
    {ceu:['#171b38','#35536a','#777b77'],nevoa:'#b4d2c4',distante:'#354a5e',torre:'#273c47',arco:'#26393b',rocha:'#48524f',claro:'#798275',sombra:'#242d30',fenda:'#394540',musgo:'#90a65c',metal:'#dcba74'},
    {ceu:['#141d38','#214559','#406c73'],nevoa:'#92dedb',distante:'#274959',torre:'#1e3947',arco:'#243e48',rocha:'#47575f',claro:'#829298',sombra:'#222e38',fenda:'#35434d',musgo:'#75aea3',metal:'#cfac79'},
    {ceu:['#251b40','#514064','#967e77'],nevoa:'#eac9a0',distante:'#49445e',torre:'#343348',arco:'#302e44',rocha:'#585263',claro:'#958a94',sombra:'#302c3e',fenda:'#484254',musgo:'#9e9b77',metal:'#e0bf80'}
  ];
  const cor=(fase)=>paletas[(Number.isInteger(fase)?fase:0)%paletas.length]||paletas[0];
  const fundos=new Map();
  function ret(c,x,y,w,h,tinta){c.fillStyle=tinta;c.fillRect(x,y,w,h);}
  function elipse(c,x,y,rx,ry,tinta){
    c.fillStyle=tinta;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();
  }
  function poligono(c,tinta,pontos){
    c.fillStyle=tinta;c.beginPath();c.moveTo(pontos[0][0],pontos[0][1]);
    for(let i=1;i<pontos.length;i++)c.lineTo(pontos[i][0],pontos[i][1]);
    c.closePath();c.fill();
  }
  function linha(c,x,y,xx,yy,tinta,largura=1){
    c.strokeStyle=tinta;c.lineWidth=largura;c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.stroke();
  }
  function arco(c,x,y,r,tinta,espessura){
    c.strokeStyle=tinta;c.lineWidth=espessura;c.beginPath();c.arc(x,y,r,Math.PI,2*Math.PI);c.stroke();
  }
  function brilho(c,x,y,raio,tinta){
    const grad=c.createRadialGradient(x,y,0,x,y,raio);
    grad.addColorStop(0,tinta);grad.addColorStop(1,'rgba(0,0,0,0)');
    ret(c,x-raio,y-raio,raio*2,raio*2,grad);
  }
  function ruido(i,semente=0){
    const a=Math.sin(i*127.1+semente*311.7)*43758.5453;
    return a-Math.floor(a);
  }
  function montanha(c,y,passo,amplitude,tinta,fase){
    const silhueta=[[0,416],[0,y]];
    for(let x=0,i=0;x<=800;x+=passo,i++){
      const a=ruido(i,fase+amplitude),b=ruido(i,amplitude*.5);
      silhueta.push([x,y-amplitude*a],[x+passo*.46,y-amplitude*(a+.18*b)]);
    }
    silhueta.push([800,416]);poligono(c,tinta,silhueta);
  }
  function coluna(c,x,y,largura,altura,p){
    ret(c,x+2,y,largura-4,altura,p.arco);
    ret(c,x+4,y,2,altura,'#ffffff10');
    ret(c,x+largura-5,y,4,altura,'#10152032');
    for(let i=0,cy=y;cy<y+altura;cy+=17,i++){
      linha(c,x+2,cy,x+largura-3,cy-1,'#0d162746');
      if(i%2===0)linha(c,x+largura*.57,cy,x+largura*.57-1,cy+14,'#0d16273b');
    }
    ret(c,x-3,y-4,largura+6,5,p.torre);
    ret(c,x-1,y,largura+2,3,'#ffffff13');
    ret(c,x-3,y+altura-4,largura+6,6,p.torre);
  }
  function cena(c,fase){
    const p=cor(fase),w=768,h=416;
    const fundo=c.createLinearGradient(0,0,w*.3,h);
    p.ceu.forEach((t,i)=>fundo.addColorStop(i/2,t));
    ret(c,0,0,w,h,fundo);
    for(let i=0;i<65;i++){
      const x=Math.floor(ruido(i,4)*w),y=Math.floor(ruido(i,6)*175);
      ret(c,x,y,1+(i%9===0?1:0),1,i%4===0?'#fff0c777':'#e9f8fb40');
    }
    const luaX=560-fase*93,luaY=82;
    brilho(c,luaX,luaY,98,p.nevoa+'52');
    elipse(c,luaX,luaY,29,29,'#e2e4c9');
    elipse(c,luaX+6,luaY-4,24,24,'#cad4c4');
    elipse(c,luaX+11,luaY-9,8,7,'#bac8c0');
    for(let i=0;i<5;i++)ret(c,luaX-46+i*12,luaY+15+i*3,54-i*6,2,'#d5e7d43b');
    montanha(c,229,39,94,p.distante,fase+2);
    for(let i=0;i<9;i++){
      const x=i*103-13,y=198-ruido(i,2+fase)*59;
      ret(c,x,y,31,137,p.torre);poligono(c,p.torre,[[x-6,y],[x+15,y-19],[x+37,y]]);
      ret(c,x+5,y+10,4,12,'#77909931');ret(c,x+11,y+11,4,12,'#77909931');
      if(i%3===1){ret(c,x+36,y+21,11,120,p.torre);poligono(c,p.torre,[[x+34,y+21],[x+41,y+8],[x+49,y+21]]);}
    }
    montanha(c,284,28,60,p.torre,fase+1);
    const x0=-22;
    for(let j=0;j<8;j++){
      const x=x0+j*112,cy=219+Math.round(Math.sin(j*.9)*11);
      arco(c,x+54,cy,51,p.arco,12);
      arco(c,x+54,cy-1,57,'#a7baaf23',2);
      for(let k=0;k<=11;k++){
        const a=Math.PI+k*Math.PI/11;
        linha(c,x+54+46*Math.cos(a),cy+46*Math.sin(a),x+54+57*Math.cos(a),cy+57*Math.sin(a),'#13222570',1.5);
      }
      coluna(c,x-1,cy+2,13,119,p);
    }
    const sombras=c.createLinearGradient(0,230,0,416);
    sombras.addColorStop(0,'#10313b00');sombras.addColorStop(1,'#111c32c7');ret(c,0,226,w,190,sombras);
    for(let i=0;i<6;i++){
      const x=i*151+11,y=320+ruido(i,9)*53;
      elipse(c,x,y,22,4,'#0c192a66');
      ret(c,x-12,y-28,25,25,p.torre);ret(c,x-14,y-31,28,5,p.distante);
      poligono(c,p.torre,[[x-9,y-33],[x-7,y-41],[x-2,y-43],[x-1,y-50],[x+6,y-46],[x+5,y-42],[x+10,y-37],[x+9,y-32]]);
    }
    // Partes de uma abóbada monumental emolduram a área jogável.
    for(let j=0;j<3;j++){
      let x=(-182+j*355),cy=103+j%2*10;
      arco(c,x+161,cy,158,p.arco,24);
      arco(c,x+161,cy,172,p.torre,7);
      arco(c,x+161,cy,145,'#a3b8a319',2);
      coluna(c,x-10,cy+3,29,239,p);
    }
    for(let i=0;i<9;i++){
      const x=ruido(i,3)*768;
      poligono(c,'#e4f3c408',[[x,-1],[x+17,-1],[x-73,286],[x-126,299]]);
    }
    for(const lado of [0,1]){
      c.save();if(lado){c.translate(w,0);c.scale(-1,1);}
      for(let j=0;j<4;j++){
        const x=12+j*31;
        const pontos=[[x,0],[x+12,0],[x+4,12],[x+2,14],[x,31+j*3],[x-2,21],[x-1,10]];
        poligono(c,p.torre,pontos);
      }
      c.restore();
    }
  }
  function quadro(w,h) {
    if(typeof OffscreenCanvas!=='undefined')return new OffscreenCanvas(w,h);
    if(typeof document!=='undefined'){
      const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;return canvas;
    }
    return null;
  }
  function fundo(ctx,w,h,fase=0,time=0){
    const p=cor(fase);
    let imagem=fundos.get(fase);
    if(!imagem){
      imagem=quadro(768,416);
      if(imagem){cena(imagem.getContext('2d'),fase);fundos.set(fase,imagem);}
    }
    ctx.save();ctx.scale(w/768,h/416);
    if(imagem)ctx.drawImage(imagem,0,0);else cena(ctx,fase);
    for(let i=0;i<20;i++){
      const x=(ruido(i,8)*768+time*(2+i%3))%768;
      const y=39+ruido(i,7)*330+Math.sin(time*.65+i)*4;
      ret(ctx,x,y,1.5,1.5,i%3===0?'#f9dca9a6':p.nevoa+'7a');
    }
    ctx.restore();
  }
  const pedras=new Map();
  function pedra(c,variante,borda,p){
    ret(c,0,0,32,32,p.sombra);
    const segmentos=variante%2?[[-8,7,24],[16,5,25]]:[[0,4,27],[27,6,15]];
    for(const [x,y,w] of segmentos){
      poligono(c,p.rocha,[[x+1,y],[x+w-3,y-1],[x+w,y+1],[x+w-1,27],[x+w-4,30],[x+3,30],[x,27]]);
      linha(c,x+2,y+1,x+w-4,y,p.claro,1.1);
      linha(c,x+1,y+3,x+1,25,'#d8efcf28');
    }
    for(let i=0;i<8;i++){
      const x=Math.floor(ruido(variante*11+i,1)*30)+1,y=6+Math.floor(ruido(i+variante,4)*21);
      ret(c,x,y,Math.min(4,32-x),1,i%3===0?'#d1dfd229':'#111e253b');
    }
    if(variante===3){
      lineaRunica(c,16,17,p.metal+'69');
    }else if(variante%4===0){
      c.strokeStyle=p.fenda;c.lineWidth=1.5;c.beginPath();c.moveTo(4,4);c.lineTo(9,10);c.lineTo(7,15);c.lineTo(13,20);c.stroke();
    }
    if(borda){
      ret(c,0,0,32,4,p.claro);ret(c,0,4,32,2,p.fenda);
      poligono(c,p.musgo,[[0,1],[8,0],[15,1],[22,0],[32,1],[32,3],[17,3],[13,6],[10,4],[0,4]]);
      if(variante%2===0){ret(c,3,5,2,3,p.musgo);ret(c,4,8,1,4,p.musgo);}
    }
  }
  function lineaRunica(c,x,y,color){
    lineaRombo(c,x,y,4,6,color,1);lineaRombo(c,x,y,1.5,2.4,color,1);
  }
  function lineaRombo(c,x,y,rx,ry,color,ancho){
    c.strokeStyle=color;c.lineWidth=ancho;c.beginPath();c.moveTo(x,y-ry);c.lineTo(x+rx,y);c.lineTo(x,y+ry);c.lineTo(x-rx,y);c.closePath();c.stroke();
  }
  const aguas={
    '^':{bg:'#903849',claro:'#ffd474',luz:'#ef7641',brilho:'#fdb65b4a'},
    '~':{bg:'#235989',claro:'#a8f8ed',luz:'#53b8d3',brilho:'#70d9f140'},
    '!':{bg:'#43523c',claro:'#d1f28a',luz:'#91c55b',brilho:'#bae97145'}
  };
  function lago(c,sinal,x,time){
    const p=aguas[sinal],ondas=[];
    for(let i=0;i<=32;i+=4)ondas.push([i,22+Math.sin((i+x)*.14-time*2.5)*1.1]);
    poligono(c,p.bg,[...ondas,[32,32],[0,32]]);
    poligono(c,p.luz,[...ondas,...ondas.slice().reverse().map(([xx,yy])=>[xx,yy+3])]);
    for(let i=0;i<3;i++){
      const px=((x*.2+i*11+time*2.2)%30),y=25+i%3*2;
      ret(c,px,y,Math.min(32-px,3+i),1,p.claro+'b0');
    }
    const t=(time*.55+x*.03)%1;
    if(t<.65)elipse(c,7+((x+5)%19),21-t*14,1.1,1.4,p.claro+'a0');
  }
  function joia(c,quente,time){
    const y=15+Math.sin(time*3.5)*2,ton=quente?'#ff925b':'#51d7ff';
    brilho(c,16,y,12,quente?'#fa8b5c50':'#66cbea55');
    poligono(c,quente?'#75354c':'#245490',[[16,y-9],[22,y-1],[22,y+2],[16,y+10],[9,y+2],[9,y-1]]);
    poligono(c,ton,[[16,y-7],[21,y],[16,y+7],[11,y]]);
    poligono(c,quente?'#ffe0a2':'#c4fffa',[[16,y-7],[16,y+1],[11,y]]);
    poligono(c,quente?'#fc6454':'#498ac8',[[16,y],[21,y],[16,y+7]]);
    ret(c,16,y-6,1,3,'#fff9e0');
  }
  function porta(c,quente,time){
    const t=quente?'#f1a36d':'#75d6eb';
    ret(c,3,11,26,21,'#192632');
    poligono(c,'#24333a',[[2,11],[9,3],[16,0],[23,3],[30,11],[26,14],[5,14]]);
    poligono(c,t,[[4,12],[11,5],[16,3],[21,5],[28,12],[26,13],[20,8],[16,6],[12,8],[6,13]]);
    ret(c,4,12,3,20,t);ret(c,25,12,3,20,t);
    const grad=c.createLinearGradient(0,8,0,32);grad.addColorStop(0,quente?'#543044':'#214958');grad.addColorStop(1,quente?'#b76754':'#4f97a8');
    ret(c,8,13,16,17,grad);
    lineaRombo(c,16,20+Math.sin(time*2)*.6,3.5,5.5,t,1.5);
    ret(c,2,30,28,2,'#ded6ac');
  }
  function tile(ctx,sinal,x,y,aberto=false,time=0,fase=0){
    if(sinal==='.'||sinal==='F'||sinal==='A')return;
    const p=cor(fase);ctx.save();ctx.translate(x,y);
    if(sinal==='#'){
      const tx=Math.floor(x/32),ty=Math.floor(y/32),variante=(Math.abs(tx*13+ty*31))%8;
      const acima=mapas[fase]?.linhas[ty-1]?.[tx],borda=acima!==undefined&&acima!=='#';
      const id=fase+'-'+variante+'-'+Number(borda);
      let imagem=pedras.get(id);
      if(!imagem){
        imagem=quadro(32,32);
        if(imagem){pedra(imagem.getContext('2d'),variante,borda,p);pedras.set(id,imagem);}
      }
      if(imagem)ctx.drawImage(imagem,0,0);else{ctx.beginPath();ctx.rect(0,0,32,32);ctx.clip();pedra(ctx,variante,borda,p);}
    }else if(aguas[sinal])lago(ctx,sinal,x,time);
    else if(sinal==='r'||sinal==='b')joia(ctx,sinal==='r',time);
    else if(sinal==='f'||sinal==='a')porta(ctx,sinal==='f',time);
    else if(sinal==='s'){
      ret(ctx,2,28,28,4,p.sombra);ret(ctx,5,26,22,3,p.claro);
      const xx=aberto?24:8;
      linha(ctx,16,27,xx,15,'#212a32',5);linha(ctx,16,25,xx,15,p.metal,2.5);
      elipse(ctx,xx,14,3.8,3.8,aberto?'#b6ecc4':'#f6bd73');elipse(ctx,15,26,2.5,2.5,'#505759');
    }else if(sinal==='G'){
      if(!aberto){
        for(let i=0;i<3;i++){
          const xx=3+i*11;
          ret(ctx,xx,0,5,32,'#51494f');ret(ctx,xx+1,0,2,32,'#b19377');ret(ctx,xx+2,0,1,30,'#d5b887');
        }
        ret(ctx,0,12,32,5,'#51444a');ret(ctx,0,12,32,1,p.metal);
        lineaRombo(ctx,16,14,3.5,4.2,p.metal,1.5);
      }else{
        ret(ctx,1,1,2,2,'#a6b7a17a');ret(ctx,28,1,2,2,'#a6b7a17a');
      }
    }else if(sinal==='B'){
      ret(ctx,1,2,30,30,'#3b3838');ret(ctx,3,4,26,26,'#927556');ret(ctx,4,5,24,2,'#c4b08a');
      linha(ctx,5,7,26,27,'#66523f',3);linha(ctx,26,7,5,27,'#66523f',3);
    }
    ctx.restore();
  }
  function ator(c,x,y,seat,dir=1,pose='parado',time=0){
    const fogo=seat===0,anda=pose==='andar'||pose==='correr',pula=pose==='pular';
    const ritmo=time*12,braco=anda?Math.sin(ritmo)*3.1:pula?-3:Math.sin(time*3)*.45;
    const pe=anda?Math.cos(ritmo)*3.4:pula?2:0;
    const preto=fogo?'#542d3a':'#17354d',sombra=fogo?'#b44544':'#296285';
    const corBase=fogo?'#f47b48':'#58c6d5',claro=fogo?'#ffe288':'#c4f8f3';
    c.save();c.translate(x,y);c.scale(dir<0?-1:1,1);c.lineCap='round';c.lineJoin='round';
    if(!pula)elipse(c,0,-1,10,2.2,'#14233359');
    c.translate(0,anda?-Math.abs(Math.sin(ritmo))*.7:pula?-1:Math.sin(time*2+seat)*.35);
    // Mãos, pés e olhos preservam a leitura das duas silhuetas mesmo em escala reduzida.
    linha(c,-5,-13,-8,-7+braco,preto,4.5);linha(c,-5,-13,-8,-7+braco,sombra,2.6);
    linha(c,-2,-7,-3-pe,-2,preto,4.5);linha(c,-2,-7,-3-pe,-3,sombra,2.6);
    elipse(c,-3.1-pe,-1.6,3.5,1.5,preto);
    linha(c,2,-7,2+pe,-2,preto,4.5);linha(c,2,-7,2+pe,-3,corBase,2.6);
    elipse(c,3+pe,-1.4,3.9,1.5,preto);
    poligono(c,preto,[[-4,-17],[4,-17],[6,-12],[5,-7],[1,-5],[-5,-7],[-6,-12]]);
    poligono(c,corBase,[[-3,-16],[3,-16],[4,-12],[3,-8],[0,-7],[-4,-8],[-4,-12]]);
    poligono(c,claro,[[0,-13],[2,-12],[1,-9],[-1,-10]]);
    linha(c,4,-14,7,-9-braco,preto,4);linha(c,4,-14,7,-9-braco,corBase,2.4);
    if(fogo){
      const b=Math.sin(time*6)*1.1;
      poligono(c,preto,[[-8,-16],[-11,-22],[-8,-22],[-9,-28],[-5,-25],[-6,-33+b],[-1,-30],[2,-37+b],[5,-31],[5,-26],[9,-29],[8,-23],[10,-21],[8,-16],[4,-14],[-3,-14]]);
      poligono(c,'#e95e3b',[[-7,-17],[-9,-21],[-6,-21],[-7,-25],[-3,-23],[-4,-30],[-1,-27],[2,-34+b],[3,-29],[3,-24],[7,-26],[6,-21],[8,-21],[7,-17],[4,-16],[-3,-16]]);
      poligono(c,'#ffc45c',[[-4,-20],[-3,-25],[-1,-22],[2,-30],[3,-24],[4,-25],[3,-20],[6,-21],[5,-18],[-2,-17]]);
    }else{
      const flutua=Math.sin(time*4)*.7;
      poligono(c,preto,[[-7,-15],[-10,-14],[-12,-16],[-10,-21],[-8,-23],[-7,-28],[-4,-31],[0,-33+flutua],[4,-31],[2,-29],[6,-28],[9,-24],[9,-18],[6,-15],[1,-14]]);
      poligono(c,'#48a9c7',[[-7,-17],[-10,-16],[-8,-21],[-6,-22],[-6,-27],[-3,-30],[0,-31],[2,-31],[0,-28],[5,-27],[7,-24],[7,-19],[4,-17]]);
      poligono(c,'#8de7e3',[[-5,-24],[-4,-28],[0,-30],[-1,-27],[3,-27],[6,-24],[2,-24],[-2,-22]]);
      poligono(c,corBase,[[-6,-21],[-8,-15],[-11,-12],[-11,-15],[-9,-19]]);
    }
    poligono(c,preto,[[-6,-20],[-2,-22],[4,-23],[8,-21],[8,-17],[5,-14],[0,-13],[-5,-15],[-7,-17]]);
    poligono(c,fogo?'#ffbe70':'#80dde1',[[-5,-19],[-1,-21],[4,-22],[7,-20],[7,-17],[4,-15],[0,-14],[-4,-16]]);
    ret(c,-.3,-20,2.2,3.4,preto);ret(c,4.2,-20.3,1.8,3.1,preto);ret(c,-.2,-20,1,1,'#fffce2');
    ret(c,1.7,-16.2,1.8,.8,sombra);
    c.restore();
  }
  return {mapas,fundo,tile,ator};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=TemploArte;
if(typeof window!=='undefined')window.TemploArte=TemploArte;
