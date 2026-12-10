'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
const Mesa=require('../public/jogos/mesa-regras');
const fakeEnv={env:{BLOB_READ_WRITE_TOKEN:'chave local fictícia'}};
function fixture() {
  const files=new Map();
  class BlobPreconditionFailedError extends Error {}
  class BlobNotFoundError extends Error {}
  const blobs={BlobPreconditionFailedError,BlobNotFoundError,
    async head(p){if(!files.has(p)) throw new BlobNotFoundError();return {etag:files.get(p).etag};},
    async get(p){const f=files.get(p);return f&&{stream:f.content,blob:{etag:'W/"cdn-etag"'}};},
    async put(p,content,options){
      assert.equal(options.ttlDays,1);
      if(files.has(p)&&!options.allowOverwrite) throw Error('Already exists');
      if(options.ifMatch&&files.get(p)?.etag!==options.ifMatch) throw new BlobPreconditionFailedError();
      files.set(p,{content,etag:crypto.randomUUID()});
    }};
  const context={module:{},require:id=>id==='node:crypto'?crypto:id==='@vercel/blob'?blobs:id.endsWith('mesa-legado.cjs')?require('../lib/mesa-legado.cjs'):id.endsWith('.cjs')?results:Mesa,process:fakeEnv,Response,Buffer,console};
  const resultContext={...context,module:{}};
  vm.runInNewContext(fs.readFileSync(require.resolve('../lib/arcade-result.cjs'),'utf8'),resultContext);
  const results=resultContext.module.exports;
  vm.runInNewContext(fs.readFileSync(require.resolve('../api/salas'),'utf8'),context);
  async function req(body) {
    const res={code:200,status(i){this.code=i;return this;},json(obj){this.data=JSON.parse(JSON.stringify(obj));},setHeader(){},end(){}};
    await context.module.exports({method:'POST',headers:{'content-type':'application/json',host:'teste.local'},body},res);return res;
  }
  return {req,results,files};
}
test('Sala recebe dois participantes, protege cartas, recupera a sessão e serializa jogadas',async()=>{
  const {req}=fixture(),game='duelo';
  const {data:host}=await req({game,action:'create'}), base={game,code:host.code};
  const a={...base,token:host.token}, b={...base,token:crypto.randomBytes(24).toString('hex')};
  assert.ok(host.waiting);assert.equal((await req({...b,action:'read'})).code,403);
  const {data:guest}=await req({...b,action:'join'});
  assert.equal(guest.seat,1);assert.equal(guest.state.hand.length,7);
  assert.ok(!guest.state.hand.some(c=>host.state.hand.some(k=>k.id===c.id)));
  assert.equal((await req({...b,action:'join'})).data.revision,1);
  assert.equal((await req({...base,action:'join',token:crypto.randomBytes(24).toString('hex')})).code,409);
  const move={action:'move',move:{type:'draw'},revision:1};
  assert.equal((await req({...b,...move})).code,422);
  const out=await Promise.all([req({...a,...move}),req({...a,...move})]);
  assert.deepEqual(out.map(r=>r.code).sort(),[200,409]);
  const read=(await req({...b,action:'read'})).data;
  assert.equal(read.revision,2);assert.deepEqual(read.state.sizes,[8,7]);assert.equal(read.proof,null);
  assert.equal((await req({...a,action:'leave'})).data.closed,true);
  assert.equal((await req({...b,action:'read'})).data.closed,true);
  assert.equal((await req({...b,...move,revision:3})).code,410);
});
test('Partida online concluída entrega comprovante por jogador, modo e pontuação',async()=>{
  const {req,results,files}=fixture(), game='quiz';
  const h=(await req({game,action:'create'})).data, common={game,code:h.code};
  const tokens=[h.token,crypto.randomBytes(24).toString('hex')];
  let data=(await req({...common,token:tokens[1],action:'join'})).data;
  for(let i=0;i<10;i++) {
    const q=JSON.parse([...files.values()][0].content).state.rounds[i];
    data=(await req({...common,action:'move',token:tokens[data.state.turn],revision:data.revision,move:{type:'answer',index:q.answer}})).data;
  }
  assert.ok(data.state.done);assert.ok(results.verifyResult('quiz-online',15,data.proof));
  assert.equal(results.verifyResult('quiz-online',14,data.proof),null);assert.equal(results.verifyResult('duelo-online',15,data.proof),null);
  const hEnd=(await req({...common,token:tokens[0],action:'read'})).data;assert.notEqual(hEnd.proof,data.proof);
  assert.equal((await req({...common,token:tokens[0],action:'read'})).data.proof,hEnd.proof);
});

test('Sala 6×6 admite doze jogadores, recusa o 13º e autentica o resultado por formação e tema',async()=>{
  const {req,results,files}=fixture(),base={version:2,game:'quiz'};
  const h=(await req({...base,action:'create',count:12,theme:'games',name:'Capitã'})).data,common={...base,code:h.code};
  const tokens=[h.token];let d=h;
  for(let i=1;i<12;i++){
    tokens.push(crypto.randomBytes(24).toString('hex'));d=(await req({...common,action:'join',token:tokens[i],name:'J'+i})).data;
    assert.equal(d.seat,i);assert.equal(d.occupancy,i+1);assert.equal(d.waiting,i!==11);
  }
  assert.equal((await req({...common,action:'join',token:crypto.randomBytes(24).toString('hex')})).code,409);
  for(let i=0;i<12;i++){
    const answer=JSON.parse([...files.values()][0].content).state.rounds[i].answer;
    assert.equal(d.state.turn,i);
    d=(await req({...common,action:'move',revision:d.revision,token:tokens[i],move:{type:'answer',index:answer}})).data;
  }
  assert.ok(d.state.done);assert.ok(results.verifyResult('arc2-quiz-online-12-games',21,d.proof));
  assert.equal(results.verifyResult('arc2-quiz-online-2-games',21,d.proof),null);
});
