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
        sprite(ctx, rows, officeColors, x, ground - height);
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
  function ridge(ctx, points, color, base, offset, period) {
    // Colunas estreitas produzem a escada característica da paisagem pixelada.
    ctx.fillStyle=color;
    for (let tile=-1; tile<=2; tile++) {
      const left=tile*period-Math.floor(offset)%period;
      if (left+period<0 || left>360) continue;
      for (let i=1;i<points.length;i++) {
        const [x0,y0]=points[i-1], [x1,y1]=points[i];
        for (let x=x0;x<x1;x+=2) {
          const y=Math.round(y0+(y1-y0)*(x-x0)/(x1-x0));
          ctx.fillRect(left+x,y,2,base-y);
        }
      }
    }
  }
  const distant=[[0,89],[25,81],[45,83],[58,69],[68,68],[82,52],[89,53],[102,73],[116,77],[132,88],[155,76],[171,65],[188,69],[203,87],[220,81],[240,74],[254,75],[276,58],[291,57],[308,79],[325,79],[341,88],[360,89]];
  const mesas=[[0,104],[18,95],[34,94],[40,84],[51,84],[59,72],[81,72],[85,81],[93,82],[104,96],[127,97],[147,88],[157,88],[165,79],[176,79],[183,93],[194,96],[215,104],[245,99],[258,86],[281,86],[288,71],[307,71],[316,92],[333,94],[340,101],[360,104]];
  function landscape(ctx, distance) {
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scroll = still ? 0 : distance;
    rect(ctx,0,0,360,140,'#e8a082');
    rect(ctx,0,28,360,26,'#edac84');
    rect(ctx,0,54,360,31,'#f4ba89');
    rect(ctx,0,85,360,55,'#f7cd97');
    sun(ctx,248,47,26);
    cloud(ctx,47,20); cloud(ctx,181,32); cloud(ctx,311,17);
    ridge(ctx,distant,'#d48f82',112,scroll*.08,360);
    ridge(ctx,mesas,'#b47770',112,scroll*.17,360);
    ridge(ctx,[[0,103],[30,99],[52,102],[85,96],[121,100],[152,94],[187,99],[222,96],[254,102],[287,99],[321,104],[360,103]],'#c58b72',114,scroll*.24,360);
    rect(ctx,0,110,360,5,'#ebbc83');
    rect(ctx,0,115,360,2,'#95684d');
    rect(ctx,0,117,360,23,'#dca271');
    for (let i=0;i<54;i++) {
      const x=((i*71 - Math.floor(scroll))%367+367)%367-4;
      const y=120+(i*17)%19;
      rect(ctx,x,y,2+i%5,1,i%3 ? '#bc8564':'#f1bd83');
    }
  }
  const icons = [
    ['    aa     ','   abba    ','  abbcca   ','  abccca   ','  abbbba   ',' aabbbbaa  ','aabbccbbaa ','aa aaaa aa ','    ff     ','    f      '],
    ['           ','    ooo    ','   oyyyo   ','  oyoyyyo  ','  oyyyyoo r','  oyyooorr ',' rrorrroy  ','rr oyyyo   ','    ooo    '],
    ['    y      ','    yy     ','   yyyy    ','yyyyyyyyy  ',' yyyyyyy   ','  yyyyyn   ','  yyyyy    ',' yy  yyy   ',' y     y   '],
    ['   ccccc   ','  cbbccbc  ',' cbbccccbc ',' cccbbccbc ',' cccbbcccc ','  ccccccc  ','   ccccc   '],
    ['       oo  ','     oooy  ','   oooyy   ','  oooyy    ',' cyyyy     ','cbbbcc     ','cbbccc     ',' cccc      '],
    ['    nn     ','   nccn    ','   nccn    ','  nccccn   ',' nccccccn  ','nncnnnncnn ','yyyyyyyyyy ','  y    y   ']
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
  return { cover, landscape, dinosaur, obstacles, token };
})();
