'use strict';

// A arte usa coordenadas do mundo. Todos os desenhos preservam a transformação do jogo.
const CircuitoArte = (() => {
  const turn = Math.PI * 2;
  const ink = '#172345';
  const palettes = [
    { sky:['#217ddd','#64d9ea','#ffe8a8'],sun:'#fff1af',cloud:'#f6ffdf',shadow:'#96e2ec',far:'#76bacc',bright:'#b1dfcb',mid:'#517faa',face:'#759eac',water:'#60d9df',foam:'#c7fff0',trees:'#277d75',leaf:'#2fac76',leafLight:'#89e177',grass:'#33b466',edge:'#b4ed76',dirt:'#9a5037',stone:'#bf7044',shade:'#66374b' },
    { sky:['#635fa9','#f59b95','#ffdda0'],sun:'#ffefaf',cloud:'#ffdfbb',shadow:'#eea7ab',far:'#c096af',bright:'#e6b0a6',mid:'#8e779d',face:'#b38a9e',water:'#b7b2e8',foam:'#f5dcff',trees:'#507080',leaf:'#558e7c',leafLight:'#b7ce82',grass:'#65a26e',edge:'#e1d77e',dirt:'#955649',stone:'#bc7351',shade:'#62405a' },
    { sky:['#232756','#574492','#b38bb8'],sun:'#d9d7ff',cloud:'#d3b8e7',shadow:'#a088c8',far:'#8278ae',bright:'#b9a4cd',mid:'#515985',face:'#656e9a',water:'#71b9dc',foam:'#c5eafe',trees:'#284d68',leaf:'#347878',leafLight:'#81c5ae',grass:'#399080',edge:'#a8d89f',dirt:'#69536a',stone:'#917080',shade:'#443a58' }
  ];
  function colors(theme) {
    if (typeof theme === 'number') return palettes[((Math.floor(theme)%3)+3)%3];
    if (/noite|lua|night/i.test(theme || '')) return palettes[2];
    if (/sol|ocaso|dusk/i.test(theme || '')) return palettes[1];
    return palettes[0];
  }
  function poly(ctx,color,points,outline,width=1) {
    ctx.beginPath();ctx.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2) ctx.lineTo(points[i],points[i+1]);
    ctx.closePath();ctx.fillStyle=color;ctx.fill();
    if(outline) {ctx.strokeStyle=outline;ctx.lineWidth=width;ctx.stroke();}
  }
  function line(ctx,color,width,points) {
    ctx.beginPath();ctx.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2) ctx.lineTo(points[i],points[i+1]);
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
  }
  function oval(ctx,color,x,y,rx,ry=rx) {
    ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,turn);ctx.fillStyle=color;ctx.fill();
  }
  function ring(ctx,color,width,x,y,rx,ry,start=0,end=turn) {
    ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,start,end);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
  }
  function grad(ctx,x,y,xx,yy,colors) {
    const g=ctx.createLinearGradient(x,y,xx,yy);
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g;
  }
  function layer(view,camera,spacing,ratio,draw) {
    const from=Math.floor(camera*ratio/spacing)-1,until=Math.ceil((camera*ratio+view)/spacing)+1;
    for(let index=from;index<=until;index++) draw(index*spacing-camera*ratio,index);
  }
  function star(ctx,x,y,r,color) {
    poly(ctx,color,[x,y-r,x+r*.25,y-r*.22,x+r,y,x+r*.25,y+r*.22,x,y+r,x-r*.25,y+r*.22,x-r,y,x-r*.25,y-r*.22]);
  }
  function cloud(ctx,x,y,s,p) {
    ctx.save();ctx.translate(x,y);ctx.scale(s,s);
    poly(ctx,p.shadow,[-28,4,-26,1,-16,1,-9,-3,8,-2,18,1,31,2,32,4,23,6,-18,6]);
    poly(ctx,p.cloud,[-31,2,-29,0,-22,0,-19,-4,-13,-5,-9,-10,-2,-12,6,-11,12,-6,17,-6,23,-2,32,-1,35,2]);
    ctx.restore();
  }
  // As torres ao fundo seguem escalas e velocidades diferentes das palmeiras.
  function ridge(ctx,x,y,s,p,far) {
    ctx.save();ctx.translate(x,y);ctx.scale(s,s);
    const base=far?p.far:p.mid,face=far?p.bright:p.face;
    poly(ctx,base,[-70,81,-70,55,-51,49,-43,29,-35,26,-34,18,-18,17,-13,8,-6,9,0,-6,7,-8,13,-2,17,-2,22,19,30,22,32,33,43,36,48,46,65,51,81,78]);
    poly(ctx,face,[-42,30,-34,25,-33,19,-18,18,-13,9,-6,10,1,-5,7,-7,3,1,-1,6,-4,17,-12,20,-15,33,-22,35,-27,47,-28,34,-34,35,-36,42,-45,45]);
    if(!far) {
      poly(ctx,p.trees,[-43,28,-36,23,-33,15,-19,14,-14,6,-6,7,-1,-7,6,-10,12,-8,17,-4,15,0,6,0,0,5,-4,14,-12,14,-15,20,-31,21,-33,26]);
      poly(ctx,p.leafLight,[-33,16,-20,15,-15,7,-6,8,-1,-6,6,-9,13,-6,5,-5,-1,0,-3,10,-12,11,-16,17]);
      ctx.fillStyle=p.water;ctx.fillRect(-27,21,4,38);ctx.fillStyle=p.foam;ctx.fillRect(-26,21,1,38);
      poly(ctx,p.face,[15,8,19,19,27,23,29,31,24,28,21,30,18,21]);
    }
    ctx.restore();
  }
  function palm(ctx,x,y,s,p,t) {
    ctx.save();ctx.translate(x,y);ctx.scale(s,s);
    poly(ctx,'#42585c',[-5,0,-3,-16,2,-35,3,-46,7,-48,8,-42,6,-31,0,-13,0,0]);
    for(let i=0;i<4;i++) line(ctx,'#a68a62',2,[-3+i*1.6,-9-i*9,1+i*1.6,-10-i*9]);
    ctx.translate(5,-47);ctx.rotate(Math.sin(t*1.3+x*.009)*.025);
    const fronds=[[-29,0,-20,-13,-5,-11,3,-2,-9,-7,-17,-6,-16,-4,-23,-5],[-26,16,-23,3,-13,-4,2,-2,0,1,-12,1,-10,3,-17,4,-17,7,-21,8],[-14,23,-14,9,-5,-3,2,-3,0,4,-6,8,-6,13,-10,14],[-12,-14,-7,-18,2,-16,8,-7,9,-1,2,-4,-2,-12],[-1,-3,10,-14,23,-18,29,-15,18,-12,19,-10,12,-9,9,-5,5,-2],[1,-3,15,-8,27,-5,33,4,25,0,23,2,16,-2,16,0,9,-1,3,2],[4,-2,17,1,25,9,24,20,20,13,17,12,15,7,13,8,10,4,5,3]];
    fronds.forEach((f,i)=>poly(ctx,i%2?p.leaf:p.trees,f));
    line(ctx,p.leafLight,1.4,[-27,-1,-19,-10,-9,-10,1,-3,13,-6,23,-4]);
    oval(ctx,'#d59d62',2,1,2.2);oval(ctx,'#9c6956',6,3,2.5);ctx.restore();
  }
  function coast(ctx,view,scroll,p,time){
    layer(view,scroll,145,.33,(x,i)=>ridge(ctx,x+37,92+Math.sin(i*3)*14,1.12+Math.sin(i*2)*.15,p,false));
    layer(view,scroll+time*16,203,.09,(x,i)=>{
      const y=51+Math.sin(i*9)*11;
      for(let j=0;j<3;j++){
        const wing=1.7+Math.sin(time*6+j);
        line(ctx,'#2c739b',1,[x+j*8,y+j*3-wing,x+3+j*8,y+j*3,x+6+j*8,y+j*3-wing]);
      }
    });
  }
  function cape(ctx,x,y,p){
    poly(ctx,p.mid,[x-15,147,x-12,y+19,x-7,y+16,x-7,y+4,x-4,y,x+9,y,x+12,y+4,x+12,y+25,x+17,y+27,x+20,147]);
    poly(ctx,p.face,[x-12,137,x-11,y+20,x-6,y+16,x-6,y+3,x-1,y+3,x+1,y+25,x-5,y+34,x-5,137]);
    ctx.fillStyle='#f2ac8d';ctx.fillRect(x-5,y,14,2);
    ctx.fillStyle='#805e87';ctx.fillRect(x+3,y+14,3,22);ctx.fillRect(x+6,y+37,2,10);
  }
  function viaduct(ctx,view,scroll,p,time){
    layer(view,scroll,70,.28,(x,i)=>{
      const y=73+Math.cos(i*4.3)*21;
      cape(ctx,x,y,p);cape(ctx,x+20,y+14,p);
    });
    const rail='#643e67',girder='#916080',gold='#e9a173';
    layer(view,scroll,84,.43,x=>{
      ctx.fillStyle=rail;ctx.fillRect(x,98,85,4);ctx.fillRect(x-5,99,10,49);
      ctx.fillStyle=girder;ctx.fillRect(x-4,102,3,44);
      for(let j=0;j<4;j++){
        const a=x+j*21;
        line(ctx,girder,2,[a,98,a+10,107,a+21,98]);
      }
      line(ctx,rail,4,[x,132,x+14,111,x+31,105,x+53,105,x+70,111,x+84,132]);
      line(ctx,gold,1,[x,126,x+14,108,x+31,103,x+53,103,x+70,108,x+84,126]);
      line(ctx,gold,1,[x,97,x+84,97]);
      line(ctx,rail,1,[x,97,x,90,x+7,90]);
    });
    layer(view,scroll+time*54,402,.43,x=>{
      for(let j=0;j<3;j++){
        const a=x+j*28;
        poly(ctx,'#743754',[a-3,95,a+2,90,a+23,90,a+24,96,a-4,96]);
        ctx.fillStyle='#fdaf6d';ctx.fillRect(a+2,90,20,1);
        ctx.fillStyle='#ffd997';for(let k=1;k<=19;k+=4)ctx.fillRect(a+k,92,2,2);
      }
    });
  }
  function skyline(ctx,view,scroll,time){
    layer(view,scroll,25,.19,(x,i)=>{
      const height=40+Math.abs((i+11)*37%58),y=138-height;
      ctx.fillStyle='#45477e';ctx.fillRect(x,y,21,height);ctx.fillRect(x+5,y-8,13,8);
      ctx.fillRect(x+12,y-18,1,10);ctx.fillStyle='#ff9bba';ctx.fillRect(x+12,y-18,1,1);
      ctx.fillStyle='#7068ac';ctx.fillRect(x+1,y,3,height);
      for(let j=2;j<height;j+=5){
        ctx.fillStyle=(j+i)%3?'#8987ce':'#6dd9de';ctx.fillRect(x+7,y+j,7,1);
      }
    });
    layer(view,scroll,52,.31,(x,i)=>{
      const y=88+Math.sin(i*3.6)*21;
      const neon=i%2?'#80e7e3':'#eb95ce';
      ctx.fillStyle='#242b54';ctx.fillRect(x,y,31,151-y);ctx.fillRect(x+6,y-6,18,6);
      ctx.fillStyle='#343c6a';ctx.fillRect(x+2,y+2,16,145-y);ctx.fillRect(x+30,y+14,9,58);
      ctx.fillStyle=neon;ctx.fillRect(x+6,y-6,18,1);ctx.fillRect(x+22,y,2,29);
      ctx.fillStyle='#1d2347';ctx.fillRect(x+3,y+6,13,54);
      for(let a=0;a<4;a++)for(let b=0;b<9;b++){
        if((i+a*b)%3===0)continue;
        ctx.fillStyle=(a+b)%4?'#8292cf':neon;ctx.fillRect(x+4+a*3,y+7+b*6,2,3);
      }
      if(i%3===0){
        ctx.fillStyle='#3d2e69';ctx.fillRect(x+16,y-1,13,16);
        ring(ctx,neon,1.4,x+23,y+7,4,4,time*2,time*2+4.8);
        star(ctx,x+23,y+7,2,neon);
      }
    });
    layer(view,scroll+time*201,168,.4,(x,i)=>{
      const y=46+Math.sin(i*6.8)*8;
      line(ctx,'#74dde6',1.4,[x,y,x+14,y]);
      poly(ctx,ink,[x-2,y,x+2,y-2,x+6,y-2,x+8,y+1,x-2,y+1]);
      ctx.fillStyle='#ffeb97';ctx.fillRect(x-1,y,2,1);
    });
  }
  function sky(ctx,view,scroll,p,time){
    const night=p===palettes[2];
    const sun=view*.74,sy=night?39:46,r=night?25:18;
    ctx.fillStyle=grad(ctx,0,0,0,157,p.sky);ctx.fillRect(0,0,view,170);
    if(night){
      layer(view,scroll,21,.018,(x,i)=>{
        const y=4+Math.abs(i*37%46),radius=1.5+Math.sin(i+time*3)*.7;
        if(i%3===0)star(ctx,x+6,y,radius,p.sun);
        else {ctx.fillStyle=p.cloud;ctx.fillRect(x+3,y,1,1);}
      });
    }
    const glow=ctx.createRadialGradient(sun,sy,12,sun,sy,58);glow.addColorStop(0,p.sun+'ae');glow.addColorStop(1,p.sun+'00');
    ctx.fillStyle=glow;ctx.fillRect(sun-60,sy-60,120,120);oval(ctx,p.sun,sun,sy,r);
    if(night){
      oval(ctx,'#554689',sun+3,sy-3,r-1);
      ring(ctx,'#ffe9a5',1.5,sun,sy,r,r);star(ctx,sun-21,sy+14,5,'#fffedd');
    }
    layer(view,scroll+time*3,89,.08,(x,i)=>cloud(ctx,x,23+Math.abs(i*11%26),.54+Math.abs(i%3)*.16,p));
  }
  function fundo(ctx,w,h,camera=0,tema=0,time=0) {
    const p=colors(tema),scale=h/170,view=w/scale,scroll=camera/scale;
    ctx.save();ctx.scale(scale,scale);
    sky(ctx,view,scroll,p,time);
    layer(view,scroll,88,.16,(x,i)=>ridge(ctx,x,77+Math.sin(i*5)*14,.92+Math.sin(i*3)*.18,p,true));
    if(p===palettes[0])coast(ctx,view,scroll,p,time);
    else if(p===palettes[1])viaduct(ctx,view,scroll,p,time);
    else skyline(ctx,view,scroll,time);
    ctx.fillStyle=grad(ctx,0,135,0,172,[p.water,p.mid]);ctx.fillRect(0,135,view,38);
    for(let i=0;i<5;i++)layer(view,scroll+time*(6+i),61+i*11,.18,(x,j)=>{
      ctx.fillStyle=i%2?p.foam:p.bright;ctx.fillRect(x+Math.sin(j*7+i)*12,137+i*6+(j%2),12+i*2,1);
    });
    if(p===palettes[0]){
      layer(view,scroll,169,.52,(x,i)=>{
        const yy=149+Math.sin(i*3)*5;
        poly(ctx,p.trees,[x-40,yy+5,x-30,yy-2,x-17,yy-5,x+22,yy-4,x+42,yy+1,x+51,yy+5]);
        palm(ctx,x-8,yy-3,.86+Math.abs(i%2)*.28,p,time);palm(ctx,x+17,yy-3,.55,p,time+.5);
      });
    }
    ctx.restore();
  }
  function terreno(ctx,x,y,w,h,tema=0) {
    if(w<=0||h<=0)return;
    const p=colors(tema);ctx.save();ctx.translate(x,y);ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();
    ctx.fillStyle=p.dirt;ctx.fillRect(0,0,w,h);
    const size=12;
    const trans=ctx.getTransform?.(), logicalWidth=ctx.canvas?.width||800;
    const xmin=trans&&trans.a>0?Math.max(0,Math.floor(-trans.e/trans.a/size)*size):0;
    const xmax=trans&&trans.a>0?Math.min(w,(logicalWidth-trans.e)/trans.a+size):w;
    if(p===palettes[2]){
      ctx.fillStyle='#21294d';ctx.fillRect(0,0,w,h);
      for(let xx=xmin;xx<xmax;xx+=24){
        poly(ctx,'#45416a',[xx,12,xx+22,12,xx+22,h,xx,h]);
        line(ctx,'#302c54',4,[xx+2,12,xx+19,32,xx+2,52,xx+19,72]);
        ctx.fillStyle='#73dcdd';ctx.fillRect(xx+2,15,2,5);ctx.fillRect(xx+6,15,2,5);
      }
      ctx.fillStyle='#64517f';ctx.fillRect(0,3,w,8);
      ctx.fillStyle='#ff8eaa';ctx.fillRect(0,6,w,2);
      ctx.fillStyle='#8ef9f0';ctx.fillRect(0,0,w,3);
      ctx.restore();return;
    }
    for(let yy=6,row=0;yy<h;yy+=size,row++) {
      if(p===palettes[1]){
        for(let xx=xmin-(row%2)*12;xx<xmax;xx+=24){
          ctx.fillStyle=p.shade;ctx.fillRect(xx,yy,24,12);
          ctx.fillStyle=p.dirt;ctx.fillRect(xx+1,yy,23,10);
          ctx.fillStyle=p.stone;ctx.fillRect(xx+1,yy,23,2);
          ctx.fillRect(xx+4,yy+5,2,2);ctx.fillRect(xx+18,yy+5,2,2);
        }
        continue;
      }
      for(let xx=xmin;xx<xmax;xx+=size) {
        if((Math.floor(xx/size)+row)%2===0) {
          ctx.fillStyle=p.stone;ctx.fillRect(xx,yy,size,size);
          ctx.fillStyle=p.dirt;ctx.fillRect(xx+2,yy+3,3,1);ctx.fillRect(xx+7,yy+8,2,2);
        } else {
          ctx.fillStyle=p.shade;ctx.fillRect(xx,yy+size-1,size,1);
        }
      }
    }
    ctx.fillStyle=p.shade;ctx.fillRect(0,4,w,4);
    for(let xx=xmin;xx<xmax;xx+=12)
      poly(ctx,p.grass,[xx,2,xx+12,2,xx+12,6,xx+9,6,xx+7,10,xx+4,9,xx+4,7,xx,6]);
    ctx.fillStyle=p.edge;ctx.fillRect(0,0,w,3);ctx.fillStyle=p.grass;ctx.fillRect(0,3,w,2);
    ctx.restore();
  }
  const shoe='#ee3740',glove='#fff6de';
  // Cada sequência de pixels contíguos vira um único retângulo ao carregar a arte.
  function sprite(lines, palette) {
    const strips=[];
    lines.forEach((line,y)=>{
      for(const run of line.matchAll(/(.)\1*/g)){
        const color=palette[run[1]];
        if(color)strips.push([color,run.index,y,run[0].length]);
      }
    });
    return (ctx,x,y)=>{
      const left=Math.round(x),top=Math.round(y);
      for(const [color,col,row,width] of strips){
        ctx.fillStyle=color;ctx.fillRect(left+col,top+row,width,1);
      }
    };
  }
  const wolf={
    '#':'#131d39',d:'#273963',b:'#536b98',m:'#879fc9',s:'#bfd8e8',
    l:'#e5f6ff',w:'#fffdf2',p:'#ea8784',g:'#ffbd49',a:'#41e8eb',
    z:'#0687ac',r:shoe,h:'#ff8157',R:'#972039'
  };
  const head=sprite([
    '..##...............##',
    '..#b#.............#s#',
    '..#ls##..........#sl#',
    '..#lmmw#..###...#lml#',
    '..#lsbmw##ssm###lmsl#',
    '..#lsdpmslwlllllmbsl#',
    '...#mdppswwlllllsbsm#',
    '...#mdpmslllllsslsm##',
    '...#bmmlllsmmmlssll#',
    '...#mssllsmlssslmssm#',
    '..#msllssmsllllls#db##',
    '.#mssssmbbssslld###b#',
    '##mmssmbslsll##wwaz##',
    '.##mmbmsslls#wwwwaz##',
    '..#mbbbmsssmmwwwwz#sw#####',
    '.#bbbmsswwlslmssllwwwww###',
    '#d#bmsswwwwwwwwwwwwwwww##',
    '..#dbbmsllwwwwwwllswwww#',
    '.#dbbdmbmsswwwwww#####',
    '.###dd#bbmsslwwwwwll#',
    '....##.##dbmssllls##',
    '.........###dbmm##',
    '............####'
  ],wolf);
  const tail=sprite([
    '##',
    '#w##',
    '#wwl###',
    '#wwwlll####',
    '#llwsmsllls###',
    '.#lsmbmsssssss##',
    '.#smbbbmmmmssmmm##',
    '..#sbdbbbmmmmmmmbb#',
    '...#md#bbbbbmbbbbdd#',
    '....##.#ddddbbddd##',
    '........#########'
  ],wolf);
  const torso=sprite([
    '...########',
    '..#Rrhrrrhr#',
    '.#RrrrhhrRR#',
    '.#bRRRRRRg##',
    '#dbmsbwllsg#',
    '#dbmbswwlls#',
    '#dbbbmlllss#',
    '.#dmbbmslsm#',
    '.#dbbbbmssb#',
    '..#ddbbbd##',
    '..#d###ddd#',
    '...##..###'
  ],wolf);
  const shoeArt=sprite([
    '..#####',
    '.#wslls#',
    '.#smmmmb#',
    '.#rrgwrr##',
    '#Rrrgwrrhh##',
    '#RRrgwrrrrrr#',
    '#dRRRRRRRRRd#',
    '#wwllllllww#',
    '.##########'
  ],wolf);
  const paw=sprite([
    '..####',
    '.#lllw#',
    '#slsllw#',
    '#mmlsls#',
    '.#mbbmm#',
    '..#####'
  ],wolf);
  function limb(ctx,color,width,points) {
    line(ctx,ink,width+2.3,points);line(ctx,color,width,points);
  }
  function sneaker(ctx,x,y,angle) {
    ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.rotate(angle);
    shoeArt(ctx,-5,-8);ctx.restore();
  }
  function heroi(ctx,x,y,dir=1,pose='parado',time=0) {
    ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(dir<0?-1:1,1);
    ctx.lineJoin='round';ctx.lineCap='round';
    const run=pose==='correr',jump=pose==='pular';
    if(pose==='rolar') {
      ctx.translate(0,-14);
      for(let i=0;i<3;i++){
        const a=time*17+i*turn/3;
        ring(ctx,i===0?shoe:wolf.a,1.6,0,0,16,15,a,a+1.4);
      }
      ctx.rotate(time*16);
      oval(ctx,ink,0,0,14,14);oval(ctx,wolf.b,0,0,12.5,12.5);
      ctx.save();ctx.scale(.75,.75);head(ctx,-13,-16);ctx.restore();
      ring(ctx,wolf.r,3,-1,0,9,9,.6,2.8);
      ring(ctx,wolf.l,3,0,0,11.5,11.5,2.7,5.7);
      shoeArt(ctx,-2,2);ctx.restore();return;
    }
    const cycle=time*21,stride=Math.sin(cycle),lift=Math.cos(cycle);
    const bounce=run?-Math.abs(stride)*2:jump?-1:Math.sin(time*3)*.75;
    const lean=run?4:jump?2:0;
    ctx.save();ctx.translate(-3,-12+bounce);
    ctx.rotate(run?-.37+.1*Math.sin(cycle):jump ? .35 : -.1+.2*Math.sin(time*3));
    tail(ctx,-21,-8);ctx.restore();
    for(const side of [-1,1]){
      let footX=side*4,footY=0,angle=0;
      if(run){
        footX=side*stride*10-2;
        footY=-Math.max(0,side*lift)*8;
        angle=side*stride*-.68;
      }else if(jump){
        footX=side*8;footY=side===1?-4:-6;angle=side*-.55;
      }
      limb(ctx,side===1?wolf.m:wolf.b,4,[-1,-13+bounce,footX*.52+(run||jump?3:0),footY*.4-8,footX,footY-6]);
      sneaker(ctx,footX,footY,angle);
    }
    ctx.translate(lean,Math.round(bounce));
    const wave=Math.sin(time*12)*2,tip=run?-30:-23;
    poly(ctx,wolf.R,[-4,-22,-14,-21,tip,-25+wave,tip+4,-21+wave,tip,-19+wave,-13,-17,-4,-18],ink,1.3);
    poly(ctx,shoe,[-4,-21,-14,-19,tip+4,-23+wave,tip+6,-20+wave,-14,-18,-4,-18]);
    line(ctx,wolf.h,1,[-6,-21,-14,-20,tip+3,-23+wave]);
    const reach=run?8*stride:jump?7:-1;
    limb(ctx,wolf.b,3,[1,-18,5,-14,7+reach,-14-Math.abs(reach)*.7]);
    paw(ctx,4+reach,-17-Math.abs(reach)*.7);
    torso(ctx,-7-lean*.55,-21);
    head(ctx,-11,-41);
    if(!jump&&!run&&time%4.2<.11){
      ctx.fillStyle=wolf.s;ctx.fillRect(3,-29,6,3);
      line(ctx,ink,1.3,[3,-27,8,-28]);
    }
    const handX=run?-7-reach:jump?-13:-7,handY=jump?-22:run?-15+stride*2:-12;
    limb(ctx,wolf.m,3.1,[-6,-17,-9,-15,handX,handY]);
    paw(ctx,handX-4,handY-3);
    ctx.restore();
  }
  const pilot=sprite([
    '.......############',
    '.....###dddddddddd###',
    '...###ddbbbddddddddd##',
    '..##dbbdddd####dddddd##',
    '.##ddd###########ddddd##',
    '.#ddd################dd#',
    '.#d#####LLLss#########d#',
    '.#####LLLLLLLsssss#######',
    '..###LsLLLLLLLLLssmm####',
    '..##sLLLLLLLLLLLsssm###',
    '...#sLsLLLLLLLLLsssm###',
    '...##dd#sLLLs####ssm##',
    '...#s####LL###ddsssm##',
    '...#lw#wLsLLww#wwssm#ss#',
    '...#s###LsLLs###sssm#sm#',
    '..#sLLLssLLLsssssssm#sm#',
    '..#sLLsmLLLsssLLsssmms#',
    '..#sLLsmmmsssLLLsssmm#',
    '...#s#########LLssmm#',
    '...##dd####ddd##ssmm#',
    '...#mssLLLLLsss##smm#',
    '....#mmssmmssssssmm#',
    '.....#mmssssssmmm##',
    '......##mmmmmmm##',
    '......#d##mmm##d##',
    '....###dd#ss#ddd###',
    '...#ddd#dd##dd##dd##',
    '..#dbdd##dhhd##dddd##',
    '.#dbdd###dhhd###dddd##',
    '#dbdddd###hh###dddddd##'
  ],{'#':'#15192d',d:'#2a3046',b:'#465473',L:'#ffc187',s:'#df8559',m:'#9e5147',w:'#fffbdf',h:shoe});
  // A cabine e a face têm o mesmo centro da área de contato; as plumas são decorativas.
  function rocha(ctx,x,y,t=0,hurt=false){
    ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.lineCap='round';ctx.lineJoin='round';
    const brass=hurt?'#fff2cd':'#ffb249',steel=hurt?'#ffd7d1':'#8aa8c4';
    for(const sign of [-1,1]){
      ctx.save();ctx.scale(sign,1);
      const glow=3+Math.sin(t*27+sign)*2;
      poly(ctx,'#02c8eb',[14,21,21,24,19,30+glow,16,28+glow,13,34+glow,11,25]);
      poly(ctx,'#e7ffff',[14,21,18,21,15,30+glow,12,24]);
      poly(ctx,'#415476',[8,16,22,16,20,25,10,25],ink,2);
      line(ctx,brass,2,[11,24,19,24]);
      limb(ctx,brass,3,[22,7,34,7,34,-12,29,-12]);
      for(let i=0;i<3;i++){
        const f=(t*1.6+i/3)%1;
        ctx.globalAlpha=(1-f)*.7;oval(ctx,'#e6ffff',30+Math.cos(t*4+i)*2,-17-f*17,2+f*4);
      }
      ctx.globalAlpha=1;
      poly(ctx,'#594144',[22,2,22,-12,26,-16,31,-16,35,-12,35,1],ink,1.4);
      line(ctx,'#c88f49',1.6,[25,-11,25,-1]);
      poly(ctx,brass,[20,-4,36,-4,36,1,20,1],ink,1.4);
      ctx.restore();
    }
    pilot(ctx,-13,-34);
    poly(ctx,'#262e49',[-30,-5,30,-5,27,12,20,21,9,26,-9,26,-20,21,-27,12],ink,2);
    poly(ctx,steel,[-26,1,26,1,23,10,16,17,10,19,-10,19,-16,17,-23,10]);
    poly(ctx,'#3b4966',[-25,5,-17,12,18,12,24,5,21,13,14,19,-12,19,-20,14]);
    poly(ctx,brass,[-31,-6,31,-6,33,-3,31,1,-31,1,-33,-3],ink,1.6);
    line(ctx,'#fff1af',1.4,[-29,-4,29,-4]);
    for(const sign of [-1,1]){
      const dx=sign*17;
      for(let i=0;i<3;i++)line(ctx,ink,1.6,[dx-3,4+i*3,dx+3,4+i*3]);
    }
    oval(ctx,ink,0,9,10);oval(ctx,brass,0,9,8.5);oval(ctx,'#fff4d6',0,9,6.8);
    const pressure=Math.sin(t*6)*.7;
    line(ctx,'#9e304a',1.5,[0,10,Math.sin(pressure)*4,10-Math.cos(pressure)*5]);
    oval(ctx,ink,0,10,1.6);
    if(hurt)star(ctx,16,-22,5+Math.sin(t*21)*2,glove);
    ctx.restore();
  }
  function objeto(ctx,tipo,x,y,time=0) {
    ctx.save();ctx.translate(x,y);ctx.lineJoin='round';ctx.lineCap='round';
    switch(tipo) {
      case 'anel': {
        const rx=3.8+Math.abs(Math.cos(time*3.4))*3.1;
        ring(ctx,'#8d533f',2.8,.7,.9,rx,8);ring(ctx,'#ffd147',2.6,0,0,rx,8);
        ring(ctx,'#fff5a5',1.2,-.4,-.3,rx,7.7,3.25,4.98);ring(ctx,'#e79736',1,0,.35,rx,7.6,.1,1.6);
        if(Math.sin(time*3.4)>.78)star(ctx,rx*.7,-6,2.2,'#fffbd1');break;
      }
      case 'mola':
        poly(ctx,'#3e556d',[-9,5,8,5,10,7,10,9,-10,9,-10,7],ink,1);
        line(ctx,'#a4c8c8',3,[-5,4,5,1,-5,-1,5,-4]);line(ctx,'#f9f2c2',1,[-5,3,4,1,-4,-1]);
        poly(ctx,shoe,[-10,-8,8,-8,10,-6,10,-3,-10,-3,-11,-5],ink,1.1);
        line(ctx,'#ffa27c',1,[-9,-7,7,-7]);poly(ctx,glove,[-3,-5,0,-7,3,-5]);break;
      case 'inimigo': {
        const sway=Math.sin(time*8)*1.5;
        for(const sign of [-1,1]) {
          line(ctx,ink,3,[sign*7,3,sign*(11+sway),5,sign*13,9]);line(ctx,'#a6abae',1.4,[sign*7,3,sign*(11+sway),5,sign*13,9]);
          line(ctx,ink,3,[sign*8,0,sign*13,-2,sign*15,-5]);
          poly(ctx,'#f68167',[sign*13,-4,sign*11,-8,sign*12,-11,sign*15,-8,sign*18,-11,sign*18,-7,sign*16,-4],ink,1.1);
        }
        poly(ctx,'#bd4e58',[-10,3,-9,-2,-6,-6,-2,-8,4,-8,9,-4,11,2,8,6,-6,6],ink,1.5);
        poly(ctx,'#ff9974',[-8,-3,-5,-6,1,-7,6,-5,8,-3,1,-4,-3,-2]);
        poly(ctx,ink,[-6,-1,7,-1,6,2,-5,2]);ctx.fillStyle='#b5ffec';ctx.fillRect(-4,-.4,2.6,1.4);ctx.fillRect(3,-.4,2.6,1.4);
        line(ctx,'#ffd47b',1,[0,4,3,4]);break;
      }
      case 'portal':
        oval(ctx,'#28445c',0,14,14,3);
        ring(ctx,ink,6,0,0,11,16);ring(ctx,'#f0aa4d',4.3,0,0,11,16);
        ring(ctx,'#fff0a7',1.6,-.5,-.5,11,16,3.2,5.5);ring(ctx,'#61e1ca',1.7,0,0,8.3,12.7, time*2,time*2+4.2);
        star(ctx,0,-1,3.2+Math.sin(time*3),glove);break;
      case 'marco':
        poly(ctx,'#527085',[-5,9,4,9,6,12,-6,12],ink,1);
        line(ctx,ink,3,[-1,9,-1,-14]);line(ctx,'#d6eacb',1.2,[-.7,8,-.7,-14]);
        poly(ctx,'#ffad4b',[0,-13,10,-12,14,-10+Math.sin(time*4),9,-9,3,-8,0,-8],ink,.7);
        oval(ctx,'#ffde75',-1,-14,2);break;
    }
    ctx.restore();
  }
  return {fundo,heroi,objeto,terreno,rocha};
})();
