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
test('Cada novo sinal alterna a cor e cada quarteto embaralhado usa todos os canais',()=>{
  let prior=0;
  for(let n=1;n<=24;n++){
    const seq=Desafios.sequencia(n,prior);
    assert.equal(seq.length,n); assert.notEqual(seq[0],prior);
    for(let i=1;i<n;i++) assert.notEqual(seq[i],seq[i-1]);
    for(let i=0;i+4<=n;i+=4) assert.equal(new Set(seq.slice(i,i+4)).size,4);
    prior=seq[0];
  }
});
