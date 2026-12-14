'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const Mesa=require('../public/jogos/mesa-regras'),R=require('../public/jogos/regi-regras'),T=require('../public/jogos/truco-regras'),F=require('../public/jogos/templo-fisica');
test('Baralho clássico completo e seis guardiões',()=>{
  const cards=R.deck();assert.equal(cards.length,108);assert.equal(new Set(cards.map(c=>c.id)).size,108);
  assert.equal(new Set(cards.map(R.guardian)).size,6);assert.equal(cards.filter(c=>c.face===14).length,4);
  for(let i=0;i<4;i++)assert.equal(cards.filter(c=>c.color===i).length,25);
  for(const n of [2,4,10]){
    const s=Mesa.create('duelo',false,{count:n});
    assert.equal(s.hands.length,n);
    assert.notEqual(s.pile[0].face,14);
    // A abertura com +2 já inclui a compra de quem joga depois do distribuidor.
    const penalizado=s.pile[0].face===12?(s.dealer+1)%n:-1;
    s.hands.forEach((hand,i)=>assert.equal(hand.length,i===penalizado?9:7));
    assert.equal(s.deck.length+s.pile.length+s.hands.flat().length,108);
  }
  assert.throws(()=>Mesa.create('duelo',false,{count:12}));
});
function game(face,hand){
  const s=Mesa.create('duelo');s.phase='play';s.turn=0;s.color=0;s.hands[0]=[{id:200,color:face>=13?-1:0,face},...hand];
  s.hands[1]=[{id:205,color:2,face:3}];s.pile=[{id:300,color:0,face:8}];return s;
}
test('Compras, desafio correto/indevido, denúncia e 500 pontos',()=>{
  for(const [color,expect] of [[0,4],[1,6]]){
    const s=game(14,[{id:201,color,face:1}]);assert.ok(Mesa.move(s,0,{type:'play',card:200,color:2}));
    assert.equal(Mesa.view(s,1).evidence,null);assert.ok(Mesa.move(s,1,{type:'challenge'}));
    assert.equal(s.hands[color===0?0:1].length,1+expect);assert.equal(s.turn,color===0?1:0);
    assert.equal(Mesa.view(s,1).evidence.length,1);assert.equal(Mesa.view(s,0).evidence,null);
  }
  const s=game(12,[{id:201,color:0,face:1}]);assert.ok(Mesa.move(s,0,{type:'play',card:200}));assert.equal(s.turn,0);assert.equal(s.hands[1].length,3);
  assert.ok(Mesa.move(s,1,{type:'catch'}));assert.equal(s.hands[0].length,3);assert.equal(Mesa.move(s,1,{type:'catch'}),false);
  const final=game(14,[]);final.points[0]=499;Mesa.move(final,0,{type:'play',card:200,color:3});assert.ok(!final.done);Mesa.move(final,1,{type:'accept'});assert.ok(final.done);
});
test('Truco respeita vira, naipes, aposta, mão de onze e cartas fechadas',()=>{
  const s=Mesa.create('truco',false,{count:4});assert.equal(T.power({rank:0,suit:3},{rank:9}),13);
  assert.equal(s.hands.flat().length,12);const p=s.turn;assert.ok(Mesa.move(s,p,{type:'raise'}));assert.equal(s.offer,3);
  assert.ok(Mesa.move(s,s.turn,{type:'raise'}));assert.equal(s.value,3);assert.equal(s.offer,6);
  assert.ok(Mesa.move(s,s.turn,{type:'fold'}));assert.equal(Math.max(...s.points),3);
  s.points=[11,4,11,4];Mesa.move(s,s.turn,{type:'next'});assert.equal(s.phase,'eleven');
  assert.equal(Mesa.view(s,s.turn).partner.length,3);assert.equal(Mesa.view(s,(s.turn+1)%4).partner,null);
  Mesa.move(s,s.turn,{type:'accept'});assert.equal(s.value,3);assert.equal(Mesa.move(s,s.turn,{type:'raise'}),false);
  s.phase='roundEnd';s.points=[11,11,11,11];Mesa.move(s,s.turn,{type:'next'});assert.ok(Mesa.view(s,0).hand.every(c=>c===null));
});
test('Expedição inclui mapa solo, escolha de treinador por turno e combate 6×6 até a vitória',()=>{
  const s=Mesa.create('expedicao',true);assert.ok(Mesa.move(s,0,{type:'pick',id:'squirtle'}));assert.equal(s.phase,'map');
  assert.ok(Mesa.move(s,0,{type:'walk',dir:'right'}));assert.equal(s.x,2);
  const a=Mesa.create('expedicao',false,{count:12});
  for(let i=0;i<12;i++)assert.ok(Mesa.move(a,i,{type:'pick',id:i%2?'onix':'squirtle'}));
  let turns=0;while(!a.done&&turns++<200)assert.ok(Mesa.move(a,a.turn,{type:'hit',skill:'normal'}));
  assert.ok(a.done);assert.equal(a.points.filter(v=>v===100).length,6);
});
test('Templo avança com gravidade e salto e descarta lotes repetidos',()=>{
  const s=Mesa.create('templo');const before=s.actors[0].y;
  const a={type:'frames',stage:0,seq:1,inputs:[4,...Array(14).fill(2)]};assert.ok(Mesa.move(s,0,a));
  assert.ok(s.actors[0].y<before-60);assert.equal(Mesa.move(s,0,a),false);
  for(let i=0;i<100;i++)F.tick(s,0,0);assert.ok(s.actors[0].ground);
});

test('Templo aceita salto na borda uma única vez e respeita a duração do comando',()=>{
  const s=Mesa.create('templo',true);
  const a=s.actors[0];
  a.y-=5;
  a.ground=false;
  a.grace=5;
  F.tick(s,0,4);
  assert.ok(a.vy<0);
  assert.equal(a.grace,0);
  const initial=a.vy;
  F.tick(s,0,0);
  F.tick(s,0,4);
  assert.ok(a.vy>initial);
  function height(held){
    const level=Mesa.create('templo',true);
    const start=level.actors[0].y;
    for(let i=0;i<18;i++)F.tick(level,0,i===0||held?4:0);
    return start-level.actors[0].y;
  }
  assert.ok(height(true)>height(false));
});

test('Templo guarda salto antes do pouso e descarta comandos antigos',()=>{
  for(const distance of [4,90]){
    const s=Mesa.create('templo',true),a=s.actors[0];
    a.y-=distance;
    a.vy=5;
    a.ground=false;
    F.tick(s,0,4);
    for(let i=0;i<12;i++)F.tick(s,0,0);
    if(distance===4)assert.ok(a.vy<0);
    else assert.equal(a.ground,true);
    assert.equal(a.queued,0);
  }
});

test('Truco mostra quantas cartas restam sem expor as mãos dos adversários',()=>{
  const s=Mesa.create('truco',false,{count:4});
  const p=s.turn,other=(p+1)%4;
  assert.ok(Mesa.move(s,p,{type:'play',index:0}));
  const v=Mesa.view(s,other);
  assert.equal(v.sizes[p],2);
  assert.equal(v.sizes[other],3);
  assert.deepEqual(v.hand,s.hands[other]);
  assert.equal(v.partner,null);
  assert.equal('hands' in v,false);
  assert.ok(s.hands[p].every(card=>!JSON.stringify(v).includes(JSON.stringify(card))));
});
