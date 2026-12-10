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
  function fundo(ctx,w,h,camera=0,tema=0,time=0) {
    const p=colors(tema),scale=h/170,view=w/scale,scroll=camera/scale;
    ctx.save();ctx.scale(scale,scale);ctx.fillStyle=grad(ctx,0,0,0,157,p.sky);ctx.fillRect(0,0,view,170);
    const sun=view*.74,sy=46;
    const glow=ctx.createRadialGradient(sun,sy,12,sun,sy,58);glow.addColorStop(0,p.sun+'ae');glow.addColorStop(1,p.sun+'00');
    ctx.fillStyle=glow;ctx.fillRect(sun-60,sy-60,120,120);oval(ctx,p.sun,sun,sy,18);
    if(p===palettes[2]) layer(view,scroll,36,.018,(x,i)=>star(ctx,x+6,8+Math.abs(i*17%42),i%3===0?2:1,p.cloud));
    layer(view,scroll+time*3,89,.08,(x,i)=>cloud(ctx,x,23+Math.abs(i*11%26),.54+Math.abs(i%3)*.16,p));
    layer(view,scroll,88,.16,(x,i)=>ridge(ctx,x,77+Math.sin(i*5)*14,.92+Math.sin(i*3)*.18,p,true));
    layer(view,scroll,145,.33,(x,i)=>ridge(ctx,x+37,92+Math.sin(i*3)*14,1.12+Math.sin(i*2)*.15,p,false));
    ctx.fillStyle=grad(ctx,0,135,0,172,[p.water,p.mid]);ctx.fillRect(0,135,view,38);
    for(let i=0;i<5;i++) layer(view,scroll+time*(6+i),61+i*11,.18,(x,j)=>{
      ctx.fillStyle=i%2?p.foam:p.bright;ctx.fillRect(x+Math.sin(j*7+i)*12,137+i*6+(j%2),12+i*2,1);
    });
    layer(view,scroll,230,.52,(x,i)=>{
      const yy=151+Math.sin(i*3)*5;
      poly(ctx,p.trees,[x-40,yy+5,x-30,yy-2,x-17,yy-5,x+22,yy-4,x+42,yy+1,x+51,yy+5]);
      palm(ctx,x-8,yy-3,.57+Math.abs(i%2)*.16,p,time);palm(ctx,x+17,yy-3,.4,p,time+.5);
    });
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
    for(let yy=6,row=0;yy<h;yy+=size,row++) {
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
  const fur='#217bcb',lit='#49c6e6',deep='#304b95',skin='#ffc98c',shoe='#eb6357',glove='#f7f6da',scarf='#ffbd48';
  function sneaker(ctx,x,y,angle) {
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);
    poly(ctx,shoe,[-4,-3,1,-4,3,-2,8,-1,9,1,8,2,-4,2,-5,1],ink,1.25);
    poly(ctx,'#ffb784',[-3,-3,1,-3,3,-1,1,0,-1,0]);line(ctx,glove,1.4,[-4,1,0,1,5,1,8,0.6]);ctx.restore();
  }
  function limb(ctx,color,w,points) {
    line(ctx,ink,w+1.7,points);line(ctx,color,w,points);
  }
  function heroi(ctx,x,y,dir=1,pose='parado',time=0) {
    ctx.save();ctx.translate(x,y);ctx.scale(dir<0?-1:1,1);ctx.lineJoin='round';ctx.lineCap='round';
    const stride=Math.sin(time*18),run=pose==='correr',jump=pose==='pular';
    if(pose==='rolar') {
      ctx.translate(0,-12);ctx.rotate(time*19);
      const shell=[];
      for(let i=0;i<12;i++) {
        const a=i*turn/12,r=i%2===0?13.2:10.3;shell.push(Math.cos(a)*r,Math.sin(a)*r);
      }
      poly(ctx,fur,shell,ink,1.6);ring(ctx,lit,2,0,0,9.5,9.5,3.4,5.6);ring(ctx,scarf,2,0,0,6.8,6.8,-.4,1.7);
      poly(ctx,deep,[-9,-1,-4,5,0,6,-3,9,-8,7,-11,3]);poly(ctx,shoe,[3,0,8,-2,11,0,9,4,4,5]);ctx.restore();return;
    }
    const bob=run?-Math.abs(stride)*1.4:jump?-1:Math.sin(time*3)*.45;
    ctx.translate(0,bob);
    const legs=run?[[stride*8,-3,-stride*.38],[-stride*8,-2,stride*.38]]:jump?[[-7,-6,.26],[6,-8,-.28]]:[[-4,-2,-.03],[4,-2,-.025]];
    legs.forEach(([lx,ly,angle],i)=>{
      limb(ctx,i?fur:deep,3.3,[i?0:-2,-12,lx*.68,-7,lx,ly-1]);sneaker(ctx,lx,ly,angle);
    });
    const tx=run?1:0;
    ctx.translate(tx,0);
    const swing=run?stride*5:0;
    limb(ctx,skin,2.8,[-3,-20,-7,-18-swing*.3,-10-swing*.7,-19+swing*.2]);
    oval(ctx,ink,-10-swing*.7,-19+swing*.2,3.5,3.2);oval(ctx,glove,-10-swing*.7,-19+swing*.2,2.9,2.5);
    poly(ctx,fur,[-5,-24,1,-24,5,-20,5,-16,3,-12,-4,-11,-7,-14,-7,-18,-11,-17],ink,1.35);
    poly(ctx,skin,[0,-21,3,-20,4,-17,2,-14,-1,-14,-2,-17]);
    poly(ctx,scarf,[-5,-23,-8,-20,-16-run*2,-23+Math.sin(time*10),-12,-21,-16,-19,-8,-18,-3,-21],ink,.95);
    const headY=jump?-1:0;ctx.save();ctx.translate(0,headY);
    poly(ctx,deep,[-8,-34,-12,-36,-13,-38,-3,-37,0,-38,6,-35,11,-30,8,-26,3,-22,-2,-21,-7,-22,-12,-19,-11,-23,-17,-22,-13,-27,-20,-27,-13,-31,-18,-32],ink,1.45);
    poly(ctx,fur,[-14,-35,-4,-36,4,-36,9,-32,11,-30,8,-27,3,-24,-5,-24,-10,-23,-7,-27,-14,-26,-9,-31,-16,-31,-9,-33]);
    poly(ctx,lit,[-12,-35,-4,-36,2,-35,-4,-33,-9,-33]);poly(ctx,lit,[-14,-30,-7,-31,-3,-30,-10,-28]);
    poly(ctx,fur,[-4,-35,-4,-40,1,-37,2,-34],ink,1);poly(ctx,skin,[-3,-37.8,-.4,-36,-2.3,-35.3]);
    poly(ctx,fur,[4,-35,7,-39,8,-33],ink,1);poly(ctx,skin,[5.7,-35.5,6.8,-37,7,-35]);
    poly(ctx,glove,[.3,-32.3,4,-32.8,6,-31.4,8,-32.3,9,-29.5,8,-26.2,3,-26,-.3,-28],ink,.75);
    oval(ctx,ink,5,-29.3,1.15,2.1);oval(ctx,ink,8.3,-29.1,.65,1.5);
    poly(ctx,skin,[-.5,-27.8,2.5,-28.1,5,-27.6,9,-28.2,11.6,-28.2,11.5,-26.6,7,-23.5,2,-23,-1.5,-24.8],ink,.8);
    oval(ctx,ink,10.6,-28,1.9,1.3);line(ctx,'#ad6e58',.65,[4,-24.7,6,-24.9,7,-25.3]);ctx.restore();
    line(ctx,scarf,2.4,[-4,-22.3,-1,-21.7,2,-22.4]);
    const handX=run?4+swing:jump?8:5,handY=jump?-21:run?-15-swing*.2:-14;
    limb(ctx,skin,2.9,[1,-20,3,-16,handX,handY]);
    oval(ctx,ink,handX,handY,3.7,3.3);oval(ctx,glove,handX,handY-.3,3,2.5);line(ctx,'#aac8c3',.7,[handX+.6,handY-.8,handX+1.5,handY-.1]);ctx.restore();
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
  return {fundo,heroi,objeto,terreno};
})();
