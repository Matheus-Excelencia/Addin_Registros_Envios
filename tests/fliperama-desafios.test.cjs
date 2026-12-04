'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const context = vm.createContext({ crypto:require('node:crypto').webcrypto });
for (const file of ['desafios','pista']) vm.runInContext(fs.readFileSync(path.join(__dirname,'../public/jogos',file+'.js'),'utf8'),context);
const { Pista, Desafios } = vm.runInContext('({Pista,Desafios})',context);
const hit = (faixa,postura,salto=0) => Pista.colide({faixa,x:43,type:{height:19,width:15}},43,salto,postura);

test('Alturas e posturas distintas na pista, incluindo passagem que exige rolar',()=>{
  assert.equal(hit('alto','normal'),false); assert.equal(hit('alto','normal',17),true);
  assert.equal(hit('medio','normal'),true); assert.equal(hit('medio','abaixado'),false);
  assert.equal(hit('baixo','abaixado'),true); assert.equal(hit('baixo','rolando'),false);
  assert.equal(hit('baixo','normal',32),true); assert.equal(hit('chao','rolando'),true);
  assert.equal(hit('chao','normal',25),false);
});
test('Pares aumentam de dois em dois até doze, sem última fase',()=>{
  assert.deepEqual([0,1,2,3,4,5,100].map(Desafios.pares),[4,6,8,10,12,12,12]);
});
test('Cada rodada preserva o prefixo, apresenta as novas teclas e troca o início entre partidas',()=>{
  for(let opening=0;opening<4;opening++) {
    let sequence=Desafios.proximoPulso([],opening);
    assert.notEqual(sequence[0],opening);
    for(let round=2;round<=24;round++) {
      const next=Desafios.proximoPulso(sequence,opening),channels=Desafios.canais(round);
      assert.deepEqual(next.slice(0,-1),sequence);assert.equal(next.length,round);
      assert.equal(channels,round<5?4:round<9?5:6);
      assert.ok(next.at(-1)>=0 && next.at(-1)<channels);
      if(round===5||round===9) assert.equal(next.at(-1),channels-1);
      sequence=next;
    }
  }
});
