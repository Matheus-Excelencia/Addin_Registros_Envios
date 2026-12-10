'use strict';

// All artwork is drawn on a small integer grid, then enlarged with nearest-neighbour sampling.
const DexArte = (() => {
  const frames = new Map();
  const backdrops = new Map();
  const paths = new Map();
  const outline = '#26253d';
  const white = '#fff7cf';

  function surface(width, height) {
    const el = typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(width, height) : document.createElement('canvas');
    el.width = width; el.height = height;
    return el;
  }

  function brush(ctx) {
    function points(path) {
      if (!paths.has(path)) paths.set(path, path.trim().split(/\s+/).map(p => p.split(',').map(Number)));
      return paths.get(path);
    }
    function line(x0,y0,x1,y1,color,width=1) {
      ctx.fillStyle=color;
      x0=Math.round(x0); y0=Math.round(y0); x1=Math.round(x1); y1=Math.round(y1);
      const dx=Math.abs(x1-x0), sx=x0<x1?1:-1, dy=-Math.abs(y1-y0), sy=y0<y1?1:-1;
      let error=dx+dy;
      while(true) {
        ctx.fillRect(x0,y0,width,width);
        if (x0===x1 && y0===y1) break;
        const twice=2*error;
        if(twice>=dy) {error+=dy;x0+=sx;}
        if(twice<=dx) {error+=dx;y0+=sy;}
      }
    }
    function polygon(path,fill,edge=outline) {
      const vertices=points(path);
      // Scan conversion keeps tiny ears, teeth and eye highlights crisp on every browser.
      const top=Math.min(...vertices.map(p=>p[1])), bottom=Math.max(...vertices.map(p=>p[1]));
      ctx.fillStyle=fill;
      for(let y=top;y<=bottom;y++) {
        const intersections=[];
        for(let i=0,j=vertices.length-1;i<vertices.length;j=i++) {
          const [ax,ay]=vertices[j],[bx,by]=vertices[i];
          if((ay<=y && by>y)||(by<=y && ay>y)) intersections.push(ax+(y-ay)*(bx-ax)/(by-ay));
        }
        intersections.sort((a,b)=>a-b);
        for(let k=0;k+1<intersections.length;k+=2) {
          const left=Math.ceil(intersections[k]);
          ctx.fillRect(left,y,Math.floor(intersections[k+1])-left+1,1);
        }
      }
      if(edge) for(let i=0;i<vertices.length;i++) {
        const [x,y]=vertices[i],[xx,yy]=vertices[(i+1)%vertices.length];
        line(x,y,xx,yy,edge);
      }
    }
    function oval(cx,cy,rx,ry,color,edge=null) {
      cx=Math.round(cx);cy=Math.round(cy);ctx.fillStyle=edge||color;
      for(let y=-ry;y<=ry;y++) {
        const x=Math.round(rx*Math.sqrt(Math.max(0,1-y*y/(ry*ry))));
        ctx.fillRect(cx-x,cy+y,x*2+1,1);
      }
      if(edge && rx>1 && ry>1) oval(cx,cy,rx-1,ry-1,color);
    }
    function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h);}
    return {p:polygon,l:line,o:oval,r:rect};
  }

  function eye(b,x,y,iris,blink=false,wide=5) {
    if(blink) {b.l(x-1,y+2,x+wide,y+1,outline);return;}
    b.o(x+2,y,wide,6,white,outline);
    b.o(x+3,y+1,Math.max(2,wide-2),4,iris);
    b.r(x+3,y,2,4,outline);b.r(x+2,y-3,2,2,'#ffffff');
  }

  function bulbasaur(b,f) {
    const {p,o,r,l}=b;
    // The bulb sits behind the shoulders, its dark seams following the direction of growth.
    p('5,36 8,27 15,20 22,17 23,11 30,15 36,10 39,20 46,23 48,34 42,43 14,46', '#51986a');
    p('8,32 13,24 20,21 25,14 23,24 16,30 15,39 10,39','#7abc72',null);
    p('20,37 23,26 31,18 35,13 34,22 30,27 27,40','#a2d17b',null);
    l(36,19,39,30,'#407460');l(39,30,36,39,'#407460');
    p('12,42 24,38 42,42 55,50 52,63 47,70 37,69 33,63 26,65 20,71 11,70 10,66 12,59 8,54','#63b799');
    p('10,53 18,58 27,58 34,55 40,61 37,67 29,62 21,62 18,69 12,68 14,60','#46948b',null);
    p('35,41 34,30 39,23 44,32 56,31 65,25 66,37 73,45 73,54 67,60 55,62 41,58 32,51','#72c6ad');
    p('37,34 39,27 42,33','#c0df9d',null);
    p('60,33 64,29 64,36','#446f78',null);
    p('35,47 40,51 43,56 54,58 69,55 65,60 53,62 40,57','#54a49a',null);
    p('43,37 48,34 52,35 48,39','#39867c',null);
    p('52,40 57,36 60,37 57,41','#438779',null);
    p('17,47 21,44 26,46 24,50 19,52','#43877f',null);
    p('26,52 29,51 31,54 27,56','#43877f',null);
    eye(b,47,47,'#bd5067',f===7);eye(b,66,45,'#bd5067',f===7,3);
    p('55,54 57,54 56,56','#3c6871',null);r(67,51,2,1,'#3c6871');
    l(55,58,59,59,'#3a626b');l(59,59,65,57,'#3a626b');
    p('43,59 51,59 53,67 50,71 41,71 38,68','#6db7a2');
    for(const x of [13,17,41,45,49]) p(x+',70 '+(x+1)+',68 '+(x+2)+',70',white,null);
  }

  function charmander(b,f) {
    const {p,o,r,l}=b, glow=f<4?'#ff9446':'#ffae43';
    p('39,60 32,66 23,66 17,61 13,53 13,43 9,39 8,51 10,62 16,69 25,72 39,69','#ec985c');
    p('9,43 5,39 4,33 7,26 9,29 12,18 15,26 17,25 20,32 20,38 15,44', '#ee655c');
    p(f%2?'7,37 9,30 11,33 13,23 16,31 18,33 17,39 12,42':'7,36 10,28 12,32 15,24 16,33 18,35 15,41 11,41',glow,null);
    p('10,37 13,31 13,35 16,34 15,39 12,41','#fff08e',null);
    p('38,39 49,38 52,45 55,54 55,63 52,69 45,69 39,65 35,68 30,68 28,63 31,53','#e68d55');
    p('44,44 49,44 54,52 54,60 51,65 45,66 40,63 41,54','#ffe3a4',null);
    p('32,60 38,57 42,61 40,68 42,71 37,72 29,71 31,66','#da8053');
    p('48,60 54,60 55,66 61,69 61,72 49,72 47,69','#e99b5f');
    p('28,44 35,43 40,47 37,51 32,52 26,49 25,46','#f2a262');
    p('49,45 54,44 59,48 62,47 63,45 64,50 60,53 56,53 52,51','#e99b5f');
    p('34,37 32,33 32,24 36,17 43,14 50,14 56,17 59,24 60,29 66,32 65,36 61,40 52,43 41,43','#f0a160');
    p('34,28 35,21 41,17 48,16 51,18 43,19 38,23','#ffc080',null);
    p('34,34 40,36 44,39 55,39 62,36 60,40 51,42 41,41','#dd8051',null);
    eye(b,51,26,'#377e86',f===7);r(62,32,2,1,outline);
    l(52,36,59,37,'#85495a');l(59,37,64,35,'#85495a');r(57,37,2,2,white);
    for(const x of [31,36,52,57]) p(x+',71 '+(x+1)+',69 '+(x+2)+',71',white,null);
    if(f===2||f===5) {r(8,20,2,3,'#ffb65c');r(15,15,1,2,'#ffdf80');}
  }

  function squirtle(b,f) {
    const {p,o,r,l}=b;
    p('19,56 13,51 8,51 4,48 4,42 8,38 14,38 19,41 18,46 14,48 22,50 26,55','#81c4d1');
    o(12,43,4,4,'#62a6be');l(10,43,12,42,'#a9dece');l(12,42,15,44,'#a9dece');
    p('20,62 18,52 19,40 25,33 33,31 40,34 46,41 44,57 35,67 25,68','#eed6a0');
    p('21,59 20,47 23,39 29,34 35,33 40,36 42,43 38,57 32,64 25,65','#985b44');
    p('21,49 24,39 30,36 33,40 30,49','#be8058',null);
    p('24,52 31,51 34,57 29,62 24,62','#b47750',null);
    l(22,49,30,50,'#744d46');l(30,50,35,39,'#744d46');l(30,50,36,57,'#744d46');
    p('45,39 50,45 52,55 50,63 43,68 35,66 31,62 32,52 36,43','#f4d79c');
    l(32,55,50,53,'#b18d6e');l(34,61,49,60,'#bc9974');l(41,47,40,64,'#cda57a');
    p('30,60 35,61 37,66 34,70 25,71 22,69 27,66','#6caac0');
    p('44,62 50,61 52,66 58,68 60,70 56,72 45,71 42,68','#83c8d4');
    p('30,43 36,45 39,49 36,53 31,55 28,53 25,50 26,46','#7bbdce');
    p('47,44 52,43 56,46 61,46 63,48 62,51 57,53 52,52','#83c8d4');
    p('34,38 31,31 32,23 36,17 44,13 51,14 58,18 62,25 62,31 68,34 67,38 62,42 52,45 43,44','#89ced7');
    p('33,29 35,22 40,18 47,16 51,17 44,19 39,23','#bde7dc',null);
    p('33,34 38,37 45,41 55,42 65,38 61,42 51,44 42,43','#65aabe',null);
    eye(b,51,28,'#ad615f',f===7);r(64,34,2,1,'#487084');
    l(53,38,59,39,'#506276');l(59,39,66,36,'#506276');
  }

  function pikachu(b,f) {
    const {p,o,r,l}=b;
    p('28,57 18,58 19,49 12,52 4,36 18,29 25,40 19,42 24,49 21,51 30,52','#eaba4c');
    p('20,52 24,51 21,54 27,54 28,58 18,60','#a77348',null);
    p('32,37 38,35 51,38 56,48 57,57 54,65 48,67 37,68 28,64 26,57 29,48','#f5cc50');
    p('27,55 32,53 35,54 31,58 27,59','#a27649',null);
    p('27,61 32,59 35,60 32,63 29,64','#a27649',null);
    p('31,63 39,64 40,68 37,71 24,72 23,70','#e9b74b');
    p('47,63 54,62 56,66 63,69 61,71 49,71 45,68','#f6cd53');
    // Asymmetric ears, one swept back and the other upright.
    p('34,36 29,30 23,23 17,12 15,6 22,9 31,16 38,24 41,33','#f8d559');
    p('15,6 22,9 28,14 24,19 20,16 17,12','#343348',null);
    p('48,31 52,22 57,13 66,5 66,13 63,23 58,32 55,35','#f7d257');
    p('59,12 66,5 66,13 64,19 60,18 56,17','#343348',null);
    p('31,40 32,34 37,29 48,28 56,30 61,36 64,43 61,48 53,53 42,54 33,50 29,46','#ffdb63');
    p('31,41 35,46 42,50 51,51 59,48 54,52 43,53 34,50 30,46','#eabe50',null);
    if(f===7) {l(40,39,46,38,outline);l(55,37,59,36,outline);}
    else {o(43,39,3,4,outline);r(43,36,2,2,white);o(57,37,2,3,outline);r(57,35,1,2,white);}
    o(36,45,4,3,'#e16d52');o(61,42,2,3,'#df6953');r(52,42,3,1,outline);
    l(51,46,54,47,'#87594e');l(54,47,57,45,'#87594e');
    p('36,54 39,52 44,54 47,58 45,60 40,59 36,57','#f1c452');
    p('52,52 55,50 60,53 62,55 59,57 54,56','#ffdb63');
    if(f===1||f===5) {l(11,30,14,25,'#ffe788');r(15,23,2,2,'#fff3af');}
  }

  function eevee(b,f) {
    const {p,o,r,l}=b;
    p('28,57 20,58 15,55 9,52 6,46 5,39 3,35 8,37 6,28 14,34 17,33 19,25 23,30 26,37 27,44 32,50','#aa7153');
    p('6,30 12,36 16,36 19,28 22,33 24,39 20,38 18,43 15,40 12,43 9,39 6,38','#f6d69d',null);
    p('25,53 36,48 49,48 53,56 50,63 43,64 36,65 28,63 24,59','#b2815c');
    p('29,60 35,61 34,67 31,70 25,70 25,68','#95654e');
    p('46,61 50,60 51,67 56,68 55,71 47,71 44,68','#ac7854');
    p('34,49 36,45 42,44 54,43 58,45 62,46 59,50 62,52 56,54 55,58 51,56 47,61 44,57 41,59 40,55 33,56 36,52 31,51','#efcf99');
    p('36,50 41,51 43,47 45,51 51,48 50,53 48,57 44,54 41,56 40,53 35,54','#d5af84',null);
    p('39,34 33,31 27,23 23,12 21,6 29,9 35,14 40,21 43,30','#bd895e');
    p('25,11 31,15 36,21 39,29 34,26 29,20','#694f49',null);
    p('50,30 53,22 60,13 71,6 68,17 64,25 57,33','#c08a5f');
    p('55,27 60,19 68,11 65,19 58,28','#6e5149',null);
    p('34,37 37,31 40,28 38,24 44,26 47,23 49,27 54,25 55,29 61,31 64,37 63,42 58,46 48,49 40,47 33,42 30,42','#c99566');
    p('38,32 42,28 43,31 47,28 46,32 43,33','#edbc80',null);
    eye(b,45,38,'#6e493e',f===7,4);eye(b,59,36,'#6e493e',f===7,3);
    p('51,41 55,41 53,43',outline,null); l(50,45,53,46,'#7a5245'); l(53,46,57,44,'#7a5245');
  }

  function gastly(b,f) {
    const {p,o,r,l}=b, wob=f<4?0:2;
    o(39,39,25,25,'#584374');o(23,29+wob,13,10,'#685086');
    p(f%2?'12,39 9,35 10,30 4,31 9,25 16,24 14,18 22,20 27,17 33,19 39,14 42,19 52,15 50,22 64,20 62,27 71,28 67,36 72,40 65,46 71,50 64,53 64,60 56,58 53,65 45,61 40,66 35,62 27,65 26,59 17,61 17,54 8,53 12,47 6,45':'10,39 7,36 12,32 6,29 14,26 15,20 22,22 27,16 30,19 35,12 40,18 48,14 52,20 60,16 60,22 68,22 65,29 72,33 66,38 72,44 64,47 69,54 61,53 62,61 54,57 49,64 44,61 38,65 33,61 24,63 25,57 16,59 17,52 8,52 13,46 6,45','#81599d',null);
    o(38,41,23,23,'#a276b5');o(41,42,21,21,'#302a45',outline);
    p('22,40 24,32 29,26 35,23 43,22 48,24 35,26 30,30 26,38','#574263',null);
    p('24,43 27,49 33,55 39,58 51,58 46,62 38,63 31,59 25,53','#26243d',null);
    p('26,33 39,40 38,46 33,45 29,42','#e9e0da',outline);
    p('46,40 59,31 57,42 52,46 46,46','#f7eedb',outline);
    r(35,40,2,4,'#4b354a');r(50,39,2,4,'#4b354a');
    p('32,49 39,51 47,51 55,47 53,53 47,57 40,58 34,55','#a95065');
    p('34,50 38,51 36,55',white,null);p('49,51 53,49 51,54',white,null);
    o(8,19+wob,3,2,'#ae83bc');r(62,13-wob,3,3,'#9369a8');r(10,56+wob,3,2,'#8f67a0');
    l(14,30,18,27,'#be8dc2');l(56,54,61,51,'#ad7eb5');
  }

  function onix(b,f) {
    const {p,o,l,r}=b;
    const rock=(x,y,w,h,col)=>{
      p([[x-w,y-1],[x-w+3,y-h+2],[x+1,y-h],[x+w-2,y-h+2],[x+w,y+2],[x+w-3,y+h],[x-2,y+h+1],[x-w+1,y+h-2]].map(pt=>pt.join(',')).join(' '),col);
      p([[x-w+2,y-1],[x-w+4,y-h+3],[x+1,y-h+2],[x+w-4,y-h+3],[x,y-1]].map(pt=>pt.join(',')).join(' '),'#b2c0ba',null);
      l(x,y,x+w-3,y+h-1,'#667688');
    };
    rock(12,49,5,4,'#819096'); rock(11,58,6,5,'#84939a');
    rock(17,64,7,6,'#8e9ba0'); rock(28,66,9,6,'#86969c');
    rock(40,62,9,7,'#8c9a9d'); rock(46,51,10,8,'#8c9a9d'); rock(47,39,11,8,'#89969c');
    p('40,21 38,13 34,3 39,4 49,16 51,22','#9ca9a9');p('38,7 46,16 48,20 45,19','#ced1bf',null);
    p('33,21 39,16 48,16 56,19 61,25 62,30 69,31 72,36 66,43 57,45 45,42 37,36 32,30','#99a5aa');
    p('34,23 39,18 46,18 52,20 46,22 39,24 36,28','#c6cbc0',null);
    p('36,29 43,29 48,32 49,37 59,41 64,41 57,44 46,40 39,35','#788693',null);
    p('46,25 56,24 58,28 53,32 49,31','#eee8cd');r(54,26,2,4,outline);
    p('43,26 46,23 55,22 58,23 57,25 49,28','#687783');l(45,24,53,22,'#bcc1b5');
    p('63,32 68,33 70,35 65,36 59,36','#bfc3b3',null);r(66,34,2,1,outline);
    l(50,38,59,40,'#49536b');l(59,40,68,37,'#49536b');
    if(f===1||f===6){r(8,67,2,2,'#a59a93');r(6,62,1,1,'#c4b9a1');}
  }

  function dragonite(b,f) {
    const {p,o,l,r}=b;
    // Small teal-membraned wings are intentionally paired with a broad, heavy tail.
    p('33,42 27,30 22,23 22,36 18,38 17,47 22,43 29,48','#dd9457');
    p('24,29 26,34 30,43 25,40 21,42 23,37','#498d85',null);
    p('37,39 35,28 35,18 41,26 47,32 46,41','#eeb36c');
    p('37,23 40,27 44,33 43,39 39,35','#569c93',null);
    p('36,58 32,65 23,66 13,63 6,57 5,50 9,54 17,57 26,57 31,55','#df9d5e');
    p('7,56 14,61 23,63 31,62 28,66 20,66 13,63','#f6dc9b',null);
    p('35,32 45,32 50,40 54,46 57,56 55,63 50,68 36,69 29,65 27,58 29,46','#e4a361');
    p('42,39 46,40 52,48 55,57 53,64 48,67 38,66 35,63 35,56 38,45','#f5dfaa',null);
    for(const y of [48,54,60]) l(39,y+1,50+(y>50?2:0),y,'#cfb288');
    p('32,59 38,61 39,66 36,69 38,71 36,72 26,71 25,69 29,66','#d69259');
    p('47,62 52,60 56,63 57,68 65,69 65,72 51,72 48,69','#e7a966');
    p('31,40 35,39 41,42 42,46 36,50 31,49 29,46','#eab06b');
    p('48,40 52,39 57,43 60,43 63,40 65,42 64,47 60,49 54,48','#eeb371');
    p('35,31 34,25 37,18 42,14 47,14 52,16 55,23 58,26 66,28 68,32 64,36 54,38 47,36 41,37','#edb16b');
    p('35,24 39,18 44,16 47,17 42,20 39,25','#f8ca85',null);
    p('45,15 43,9 45,5 47,4 49,6 46,7 46,11 48,15','#e2b97f');
    p('50,17 52,12 57,8 61,8 61,10 57,11 54,15 53,19','#eac58c');
    p('38,17 39,11 43,16','#f1cc91');
    eye(b,50,24,'#567c76',f===7,3);r(64,29,2,1,'#815c53');l(54,33,61,34,'#8c5c52');
    for(const x of [27,32,54,59,63])p(x+',71 '+(x+1)+',69 '+(x+2)+',71',white,null);
  }

  const artists={bulbasaur,charmander,squirtle,pikachu,eevee,gastly,onix,dragonite};
  function pokemon(ctx,id,x,y,size,time=0,flip=false) {
    id=String(id).toLowerCase();
    if(!Object.hasOwn(artists,id)||!Number.isFinite(size)||size<=0)return;
    const clock=Number.isFinite(time)?time:0;
    const frame=((Math.floor(clock*6)%8)+8)%8,key=id+frame;
    let img=frames.get(key);
    if(!img){img=surface(80,80);artists[id](brush(img.getContext('2d')),frame);frames.set(key,img);}
    const lift=id==='gastly'?Math.round(Math.sin(clock*3)*size*.025):0;
    const breath=(frame===2||frame===3)?1.025:1;
    ctx.save();ctx.imageSmoothingEnabled=false;
    ctx.translate(Math.round(x),Math.round(y+lift));
    ctx.scale(flip?-1:1,1);
    ctx.drawImage(img,-size/2,-size*.91*breath,size,size*breath);
    ctx.restore();
  }
  function ambiente(ctx,w,h,zone=0,time=0) {
    const palettes=[['#94dada','#e4f6c7','#709d87','#4c866e','#83b972'],['#302d52','#827598','#605b82','#47496a','#7c89a2'],['#a1a4d3','#ffd6b3','#a18da4','#807f99','#acc6a6']];
    const key=[w,h,zone].join(':');
    if(!backdrops.has(key)){
      const bg=surface(w,h),c=bg.getContext('2d'),[sky,light,far,near,grass]=palettes[zone]||palettes[0];
      const grad=c.createLinearGradient(0,0,0,h);grad.addColorStop(0,sky);grad.addColorStop(1,light);c.fillStyle=grad;c.fillRect(0,0,w,h);
      c.fillStyle=light;c.beginPath();c.arc(w*.72,h*.22,h*.115,0,7);c.fill();
      for(let layer=0;layer<2;layer++){
        c.fillStyle=layer?near:far;c.beginPath();c.moveTo(0,h);
        for(let x=0;x<=w+8;x+=6)c.lineTo(x,h*(.49+layer*.17)+h*.11*Math.sin(x/w*14+layer)+h*.055*Math.cos(x/w*26));
        c.lineTo(w,h);c.fill();
      }
      for(let i=0;i<20;i++){
        const x=(i*139)%w,y=h*.77,size=h*(.08+.08*((i*13)%9)/9);c.fillStyle=near;
        c.fillRect(x-2,y-size,4,size);c.beginPath();c.moveTo(x-size*.48,y-size*.1);c.lineTo(x,y-size*1.7);c.lineTo(x+size*.48,y-size*.1);c.fill();
      }
      c.fillStyle=grass;c.fillRect(0,h*.77,w,h*.23);c.fillStyle=near;
      for(let i=0;i<80;i++)c.fillRect((i*71)%w,h*.79+(i*17)%(h*.2),4+i%5,2);
      backdrops.set(key,bg);
    }
    ctx.drawImage(backdrops.get(key),0,0);
    ctx.fillStyle='#fff3a8';for(let i=0;i<8;i++)ctx.fillRect((i*83+time*5)%w,h*.25+(Math.sin(time+i)+1)*h*.18,2,2);
  }
  return {pokemon,ambiente};
})();
if(typeof module!=='undefined')module.exports=DexArte;
