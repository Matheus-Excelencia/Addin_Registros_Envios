'use strict';

// Arte original em uma resolução lógica fixa para manter os pixels nítidos.
const ArcadeArt = (() => {
  function rect(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  }
  function sprite(ctx, rows, palette, x, y, scale = 1) {
    rows.forEach((row, j) => {
      Array.from(row).forEach((pixel, i) => {
        if (palette[pixel]) rect(ctx, x + i * scale, y + j * scale, scale, scale, palette[pixel]);
      });
    });
  }
  const dino = [
    '             gggggg   ', '            gGGGGGGgg ', '            gGGGWWGGGg',
    '            gGGGWnGGGg', '            gGGGGGGGGg', '           ggGGGggggg ',
    '          grrrrrGGg   ', '        gggrRrrrgg    ', ' g     gGGGGGggGg     ',
    ' ggg ggGGGGGLLggGgg   ', '  gGgGGGGGGLLLg gg    ', '   gGGGGGGLLLgg       ',
    '    ggGGGGGGgg        ', '      ggGGggg         '
  ];
  const palette = {g:'#1d4240',G:'#61a887',L:'#b9ce91',r:'#a74d4a',R:'#f19964',W:'#ffefbe',n:'#162e35'};
  function dinosaur(ctx, x, feet, stride, scale = 1) {
    const y = feet - 17*scale;
    sprite(ctx, dino, palette, x, y, scale);
    const legs = stride ? ['      ggg ggg        ','      gg    gg       ','      gggg  ggg      '] :
      ['       ggg gg        ','        gg gg        ','        gg gggg      '];
    sprite(ctx, legs, palette, x, y+14*scale, scale);
  }
  const officeColors = {
    k: '#203d46', g: '#187964', m: '#9ed6b1', p: '#fff3d3',
    y: '#edb857', o: '#a2633e', b: '#437baa', l: '#a9d8ee'
  };
  function obstacle(rows) {
    const height = rows.length;
    return {
      width: rows[0].length, height,
      draw(ctx, x, ground) {
        ctx.save(); ctx.translate(x, ground - height);
        sprite(ctx, rows, officeColors, 0, 0); ctx.restore();
      }
    };
  }
  const obstacles = {
    email: obstacle([
      'kkkkkkkkkkkkkkkkkk', 'kppppppppppppppppk', 'koppppppppppppppok',
      'kyooppppppppppooyk', 'kyyyooppppppooyyyk', 'kyyyyyooppooyyyyyk',
      'kyyyyyyyooyyyyyyyk', 'kyyyyyooyyooyyyyyk', 'kyyyooyyyyyyooyyyk',
      'kyooyyyyyyyyyyooyk', 'koyyyyyyyyyyyyyyok', 'kkkkkkkkkkkkkkkkkk'
    ]),
    sms: obstacle([
      '  kkkkkkkkkkkkk  ', ' klllllllllllllk ', 'kllbbbbbbbbbbbllk',
      'klbbbbbbbbbbbbblk', 'klbbbbbbbbbbbbblk', 'klbppbbppbbppbblk',
      'klbppbbppbbppbblk', 'klbbbbbbbbbbbbblk', 'kllbbbbbbbbbbblkk',
      ' kllllllllllllkk ', '  kkklllkkkkkkk  ', '    kllk         ',
      '    klk          ', '    kk           '
    ]),
    spreadsheet: obstacle([
      'kkkkkkkkkkk    ', 'kgggggggggmk   ', 'kgggggggggmmk  ',
      'kgmmmmmgggmmmk ', 'kgggggggggkkkkk', 'kgggggggggggggk',
      'kpppppppppppppk', 'kpgggggggggggpk', 'kpgmmmgmmmmmgpk',
      'kpgmmmgmmmmmgpk', 'kpgggggggggggpk', 'kpgpppgpppppgpk',
      'kpgpppgpppppgpk', 'kpgggggggggggpk', 'kpgpppgpppppgpk',
      'kpgpppgpppppgpk', 'kpgggggggggggpk', 'kpppppppppppppk',
      'kkkkkkkkkkkkkkk'
    ])
  };
  function cloud(ctx,x,y) {
    rect(ctx,x+4,y,18,2,'#fff3ca');
    rect(ctx,x,y+2,32,2,'#fff3ca');
    rect(ctx,x-4,y+4,44,2,'#ffe4b1');
  }
  function sun(ctx,x,y,r) {
    for (let dy=-r; dy<=r; dy++) {
      if (dy>r*.4 && dy%5===0) continue;
      const half=Math.floor(Math.sqrt(r*r-dy*dy));
      rect(ctx,x-half,y+dy,2*half+1,1,'#fff0ad');
    }
  }
  const routes = [
    { name: 'Vale Dourado', sky: ['#eea08b','#ffdaa2'], hills: '#d78c83', near: '#ab7068', soil: '#dfaa77', rim: '#98664e' },
    { name: 'Bosque de Menta', sky: ['#79c5bf','#ebedac'], hills: '#86bda5', near: '#498c78', soil: '#a7bb86', rim: '#4f7861' },
    { name: 'Porto Neon', sky: ['#3f416b','#efa195'], hills: '#827396', near: '#454f74', soil: '#8794a4', rim: '#47526c' },
    { name: 'Órbita Lunar', sky: ['#202b50','#7a76a1'], hills: '#686a96', near: '#505778', soil: '#aba7c0', rim: '#656781' }
  ];
  function surface() {
    const canvas = document.createElement('canvas');
    canvas.width = 360; canvas.height = 140;
    return canvas;
  }
  function hill(ctx, points, color) {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.moveTo(0, 115);
    for (const [x,y] of points) ctx.lineTo(x,y);
    ctx.lineTo(360,115); ctx.fill();
  }
  function buildRoute(index) {
    const route = routes[index];
    const layers = Array.from({length:4}, surface);
    const [sky, far, near, floor] = layers.map(layer => layer.getContext('2d'));
    const gradient = sky.createLinearGradient(0,0,0,115);
    gradient.addColorStop(0,route.sky[0]); gradient.addColorStop(1,route.sky[1]);
    sky.fillStyle = gradient; sky.fillRect(0,0,360,140);
    if (index < 2) {
      sun(sky,248,42,23); cloud(sky,44,20); cloud(sky,166,33); cloud(sky,303,15);
    } else {
      for (let i=0; i<48; i++) rect(sky,(i*97)%360,5+(i*37)%72,1+i%2,1,'#e8dfc8');
      sky.fillStyle = index === 2 ? '#ffd29b' : '#e8d7cd';
      sky.beginPath(); sky.arc(255,38,index===2?19:15,0,Math.PI*2); sky.fill();
      if (index === 3) {
        sky.strokeStyle='#c7aaca'; sky.lineWidth=2;
        sky.beginPath(); sky.ellipse(255,38,25,5,-.32,0,Math.PI*2); sky.stroke();
      }
    }
    hill(far,[[0,88],[31,79],[57,82],[84,53],[111,79],[135,88],[182,61],[214,86],[248,71],[280,76],[302,58],[334,81],[360,88]],route.hills);
    if (index === 0) {
      hill(near,[[0,101],[28,94],[43,94],[53,77],[75,77],[88,93],[112,97],[151,85],[163,85],[180,97],[208,103],[249,95],[268,84],[286,84],[292,68],[308,68],[320,91],[360,101]],route.near);
    } else if (index === 1) {
      for (let i=0; i<18; i++) {
        const x=i*20, top=62+(i*17)%30;
        rect(near,x+8,top+21,4,34,'#4e7771');
        for (let j=0;j<3;j++) {
          near.fillStyle=j===0?'#639d82':route.near; near.beginPath();
          near.moveTo(x+10,top+j*8); near.lineTo(x+20,top+17+j*8); near.lineTo(x,top+17+j*8); near.fill();
        }
      }
    } else if (index === 2) {
      for (let i=0;i<15;i++) {
        const x=i*24, y=57+(i*13)%33;
        rect(near,x,y,19,115-y,route.near); rect(near,x+3,y-3,12,3,'#605a7b');
        for (let row=y+5;row<105;row+=8) for(let col=3;col<17;col+=6) {
          rect(near,x+col,row,3,3,(row+col)%3 ? '#e0ac9a' : '#83b9ba');
        }
      }
    } else {
      hill(near,[[0,102],[24,91],[44,86],[62,94],[96,99],[133,80],[154,77],[183,100],[222,92],[248,84],[274,91],[292,101],[325,94],[360,102]],route.near);
      for (const x of [38,197,306]) {
        rect(near,x,82,2,27,'#4b5173'); rect(near,x-6,82,14,3,'#cdafd3');
        rect(near,x-4,85,10,3,'#9a92b6'); rect(near,x-2,88,6,2,'#777799');
      }
    }
    rect(near,0,106,360,9,route.near);
    rect(floor,0,114,360,26,route.soil); rect(floor,0,115,360,2,route.rim);
    floor.globalAlpha = .38;
    for (let i=0;i<55;i++) rect(floor,(i*73)%360,119+(i*17)%20,2+i%4,1,i%3?route.rim:'#fff8d5');
    return layers;
  }
  const landscapes = new Map();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const sceneLength = 800; // 100 metros de placar.
  const routeAt = distance => Math.floor(distance / sceneLength);
  function paintRoute(ctx, distance, level) {
    const index = level % routes.length;
    if (!landscapes.has(index)) landscapes.set(index,buildRoute(index));
    const layers = landscapes.get(index);
    ctx.drawImage(layers[0],0,0);
    const scroll = reduced.matches ? 0 : distance;
    [0.075,0.24,1].forEach((speed,i) => {
      const shift=(scroll*speed)%360;
      ctx.drawImage(layers[i+1],-shift,0); ctx.drawImage(layers[i+1],360-shift,0);
    });
  }
  let dissolve;
  function landscape(ctx, distance) {
    const level = routeAt(distance);
    const blend = Math.min(1,(distance % sceneLength)/85);
    if (level && blend<1 && !reduced.matches) {
      if (!dissolve) dissolve = surface();
      paintRoute(ctx,distance,level-1);
      paintRoute(dissolve.getContext('2d'),distance,level);
      ctx.save(); ctx.globalAlpha=blend*blend*(3-2*blend); ctx.drawImage(dissolve,0,0); ctx.restore();
    } else paintRoute(ctx,distance,level);
  }
  const icons = [
    ['    aa     ','   abba    ','  abbcca   ','  abccca   ','  abbbba   ',' aabbbbaa  ','aabbccbbaa ','aa aaaa aa ','    ff     ','    f      '],
    ['           ','    ooo    ','   oyyyo   ','  oyoyyyo  ','  oyyyyoo r','  oyyooorr ',' rrorrroy  ','rr oyyyo   ','    ooo    '],
    ['    y      ','    yy     ','   yyyy    ','yyyyyyyyy  ',' yyyyyyy   ','  yyyyyn   ','  yyyyy    ',' yy  yyy   ',' y     y   '],
    ['   ccccc   ','  cbbccbc  ',' cbbccccbc ',' cccbbccbc ',' cccbbcccc ','  ccccccc  ','   ccccc   '],
    ['       oo  ','     oooy  ','   oooyy   ','  oooyy    ',' cyyyy     ','cbbbcc     ','cbbccc     ',' cccc      '],
    ['    nn     ','   nccn    ','   nccn    ','  nccccn   ',' nccccccn  ','nncnnnncnn ','yyyyyyyyyy ','  y    y   '],
    ['    rr    ','   rccr   ','  rcbccr  ',' rcbbcccr ','rccccccccr',' ryccccyr ','  ryyyy r ','   ryy r  ','    rr    '],
    [' bb    bb  ',' bcb  bcb  ','  ccccc    ',' cbbccbbc  ','cbbnccnbbc ',' cccccccc  ','  ccppcc   ','   cccc    ']
  ];
  const iconPalette={a:'#31445c',b:'#83b9cb',c:'#a799d2',f:'#e98861',o:'#bb7058',y:'#f6c783',r:'#f4e4a1',n:'#29475c'};
  function token(ctx,index,x,y,scale) { sprite(ctx,icons[index],iconPalette,x,y,scale); }
  function stars(ctx,color) {
    for (let i=0;i<58;i++) {
      const x=(i*79+11)%240,y=(i*i*7+17*i+9)%139;
      rect(ctx,x,y,i%8===0?3:1,1,color);
      if(i%8===0) rect(ctx,x+1,y-1,1,3,color);
    }
  }
  function spaceCover(ctx) {
    rect(ctx,0,0,240,140,'#27334e'); stars(ctx,'#a7a6c7');
    const card=(x,y,bg,edge,icon)=>{
      rect(ctx,x+3,y+4,39,51,'#16223b');
      rect(ctx,x,y,39,50,edge); rect(ctx,x+2,y+2,35,46,bg);
      rect(ctx,x+5,y+5,29,40,edge); rect(ctx,x+6,y+6,27,38,bg);
      token(ctx,icon,x+8,y+14,2);
    };
    card(82,34,'#657b90','#a1bbbe',2);
    card(112,52,'#eadbb3','#ffefcd',1);
  }
  function neonCover(ctx) {
    rect(ctx,0,0,240,140,'#163b43'); stars(ctx,'#529799');
    for(let i=0;i<5;i++) rect(ctx,0,99+i*9,240,1,'#275259');
    const colors=['#80c5af','#edab88','#ad9bc7','#e6ce8a'];
    const symbols=['●','▲','■','◆'];
    for(let i=0;i<4;i++) {
      const x=76+i%2*45,y=32+Math.floor(i/2)*37;
      rect(ctx,x+3,y+5,41,31,'#0c2933');
      rect(ctx,x,y,41,31,'#d3e6c8'); rect(ctx,x+2,y+2,37,27,colors[i]);
      ctx.fillStyle='#34515a'; ctx.font='bold 16px sans-serif'; ctx.textAlign='center';
      ctx.fillText(symbols[i],x+20,y+21);
    }
  }
  function cover(canvas,kind) {
    const ctx=canvas.getContext('2d');
    if(kind==='memoria') return spaceCover(ctx);
    if(kind==='sequencia') return neonCover(ctx);
    landscape(ctx,0);
    rect(ctx,97,114,45,2,'#bd8a60');
    dinosaur(ctx,91,115,true,2);
    obstacles.spreadsheet.draw(ctx,173,115);
    obstacles.email.draw(ctx,241,115);
    obstacles.sms.draw(ctx,302,115);
  }
  return { cover, landscape, routes, routeAt, dinosaur, obstacles, token };
})();
