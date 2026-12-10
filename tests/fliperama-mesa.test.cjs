'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
// As salas da primeira edição continuam atendendo abas abertas.
const Mesa=require('../lib/mesa-legado.cjs');
const play=(s,seat,a)=>assert.equal(Mesa.move(s,seat,a),true);

test('Quiz alterna a iniciativa, permite passar e repassar e protege a resposta',()=>{
  const s=Mesa.create('quiz');
  assert.equal(new Set(s.rounds.map(q=>q.title)).size,10);
  assert.equal('answer' in Mesa.view(s,0).question,false);
  assert.equal(Mesa.move(s,1,{type:'answer',index:0}),false);
  play(s,0,{type:'pass'});play(s,1,{type:'pass'});assert.equal(Mesa.move(s,0,{type:'pass'}),false);
  for(let i=0;i<10;i++) {assert.equal(s.turn,i%2);play(s,s.turn,{type:'answer',index:s.rounds[i].answer});}
  assert.equal(s.done,true);assert.deepEqual(s.points,[15,15]);assert.equal(Mesa.move(s,0,{type:'pass'}),false);
});
test('Solo tem apenas um pulo e pontua depois dele',()=>{
  const s=Mesa.create('quiz',true);play(s,0,{type:'pass'});assert.equal(Mesa.move(s,0,{type:'pass'}),false);
  for(let i=1;i<10;i++) play(s,0,{type:'answer',index:s.rounds[i].answer});
  assert.deepEqual(s.points,[29,0]);
});
function duelWith(suit,cry=true) {
  const s=Mesa.create('duelo');s.suit=suit;
  const power={id:100,suit,face:7};
  s.hands[0]=[power,{id:101,suit:4,face:2},{id:102,suit:0,face:3}];
  play(s,0,{type:'play',card:100,cry,suit:1});return s;
}
test('Poderes distintos para os seis Regis, chamado e proteção da mão rival',()=>{
  let s=duelWith(0);assert.equal(s.hands[1].length,9);
  s=duelWith(1);assert.equal(s.turn,0);
  s=duelWith(2);assert.equal(s.shields[0],true);
  s.suit=0;s.hands[1].push({id:500,face:7,suit:0});play(s,1,{type:'play',card:500});
  assert.equal(s.shields[0],false);assert.equal(s.hands[0].length,2);
  s=duelWith(3);assert.equal(s.suit,1);
  s=duelWith(4);assert.equal(s.hands[0].length,1);assert.deepEqual(s.event,{guardian:1,cry:true});
  s=duelWith(4,false);assert.equal(s.hands[0].length,3);
  s=duelWith(5);assert.equal(s.hands[1].length,10);assert.equal(s.hands[0].length,3);
  const v=Mesa.view(s,0);for(const key of ['deck','hands','pile']) assert.equal(key in v,false);
  assert.deepEqual(v.hand,s.hands[0]);assert.equal(Mesa.move(s,0,{type:'draw'}),false);
});
test('Duelo conserva todas as 84 cartas até o fim e aceita somente a mão do jogador da vez',()=>{
  const s=Mesa.create('duelo');let turns=0;
  assert.equal(Mesa.move(s,0,{type:'play',card:s.hands[1][0].id}),false);
  while(!s.done && turns++<10000) {
    play(s,s.turn,Mesa.computer(s));
    assert.equal(new Set([...s.pile,...s.deck,...s.hands.flat()].map(c=>c.id)).size,84);
  }
  assert.ok(s.done);assert.ok(s.points.some(n=>n>0)||s.hands[0].length===s.hands[1].length);
});
test('Templo exige cooperação, cristal e saída para os dois, com solução nas três câmaras',()=>{
  const s=Mesa.create('templo');
  assert.equal(Mesa.move(s,1,{type:'move',step:2}),false);
  for(let stage=0;stage<3;stage++) {
    const map=Mesa.view(s,0).map;
    function walk(seat,destination) {
      let guard=0;
      while(s.pos[seat]<destination && s.stage===stage && !s.done) {
        assert.ok(++guard<30);
        const next=map.lanes[seat][s.pos[seat]+1];
        play(s,seat,{type:'move',step:(seat===0&&next==='~')||(seat===1&&next==='^')?2:1});
      }
    }
    for(const seat of [0,1]) walk(seat,map.lanes[seat].indexOf('s'));
    for(const seat of [0,1]) walk(seat,map.lanes[seat].length-1);
    assert.ok(s.stage!==stage||s.done);
  }
  assert.ok(s.done);assert.equal(s.points[0],s.points[1]);assert.ok(s.points[0]>0);
});
