'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const vm = require('node:vm');
const crypto = require('node:crypto');
const source = readFileSync(require.resolve('../api/ranking.js'), 'utf8');

function fixture() {
  const files = new Map();
  class BlobPreconditionFailedError extends Error {}
  class BlobNotFoundError extends Error {}
  const blobs = {
    BlobNotFoundError,
    async head(path) {if(!files.has(path)) throw new BlobNotFoundError();return {etag:files.get(path).etag};},
    BlobPreconditionFailedError,
    async get(path) {
      const file = files.get(path);
      return file && { blob: { etag: 'W/"cdn-etag"' }, stream: file.content };
    },
    async put(path, content, { ifMatch, allowOverwrite }) {
      const old = files.get(path);
      if (old && !allowOverwrite) throw Error('Blob already exists');
      if (ifMatch && old?.etag !== ifMatch) throw new BlobPreconditionFailedError();
      files.set(path, { content, etag: crypto.randomUUID() });
    }
  };
  const context = { module: {}, require: id => id === 'node:crypto' ? crypto : id.endsWith('.cjs') ? require('../lib/arcade-result.cjs') : blobs,
    Buffer, Date, Response, process: { env: { BLOB_READ_WRITE_TOKEN: 'ficticio' } }, console };
  vm.runInNewContext(source, context);
  async function request(body, board = 'corrida', origin = 'https://preview.test') {
    const res = { code: 200, setHeader() {}, status(n) { this.code = n; return this; },
      json(value) { this.value = JSON.parse(JSON.stringify(value)); }, end() {} };
    await context.module.exports({ method: body ? 'POST' : 'GET', body, query: { board },
      headers: { host: 'preview.test', origin, 'content-type': 'application/json' } }, res);
    return res;
  }
  async function result(board, name, score) {
    const { value } = await request({ board, action: 'start' });
    return { board, action: 'finish', name, score, token: value.token };
  }
  return { request, result };
}

test('Duas partidas simultâneas persistem, empate mantém a ordem e reenvio é idempotente', async () => {
  const { request, result } = fixture();
  const a = await result('corrida', 'Lua', 40), b = await result('corrida','Sol', 40);
  await Promise.all([request(a), request(b)]);
  const list = (await request()).value.rows;
  assert.equal(list.length,2); assert.deepEqual(new Set(list.map(row => row.name)),new Set(['Lua','Sol']));
  assert.deepEqual((await request(a)).value.rows,list);
  assert.deepEqual(Object.keys(list[0]),['name','score']);
});

test('Top 10 por tabuleiro e ordem crescente nas partidas de memória', async () => {
  const { request, result } = fixture();
  for (let i=17;i>=7;i--) await request(await result('memoria-6','Jogador '+i,i));
  const rows = (await request(null,'memoria-6')).value.rows;
  assert.equal(rows.length,10); assert.equal(rows[0].score,7); assert.equal(rows[9].score,16);
  assert.deepEqual((await request(null,'memoria-4')).value.rows,[]);
  assert.equal((await request(await result('memoria-6','Último',34))).value.position,null);
});

test('Comprimento, apelido, pontuações, origem e vínculo da partida são validados', async () => {
  const { request, result } = fixture();
  const a = await result('memoria-8','Dino',8);
  for (const change of [{ score:7 }, { score:8.5 }, { name:'<teste>' }, { name:'a'.repeat(21) },
    { board:'memoria-4' }, { token:a.token+'x' }]) assert.equal((await request({...a,...change})).code,422);
  assert.equal((await request(a,'memoria-8','null')).code,403);
  assert.equal((await request(await result('corrida','Dino',999999))).code,422);
  assert.equal((await request(await result('sequencia','Dino',900))).code,422);
  assert.equal((await request(null,'inexistente')).code,400);
});

test('Modos da expansão mantêm classificações separadas e ordenam pelo maior resultado',async()=>{
  const {request,result}=fixture();
  for(const board of ['pares-livre','pares-tempo','pares-jogadas','sequencia-tempo','triagem-livre','triagem-tempo','conferencia-livre','conferencia-tempo']){
    const score=board.startsWith('pares-')?100:1;
    const first=await request(await result(board,'Lua',score));
    assert.equal(first.code,200);assert.equal(first.value.rows.length,1);
    assert.equal((await request(null,board)).value.rows[0].score,score);
  }
  await request(await result('pares-tempo','Sol',300));
  assert.deepEqual((await request(null,'pares-tempo')).value.rows.map(r=>r.score),[300,100]);
  assert.equal((await request(await result('pares-tempo','Sol',99999))).code,422);
});
test('Novas mesas e circuito têm ranking por modo, e salas exigem resultado assinado',async()=>{
  const {request,result}=fixture();
  for(const game of ['quiz','duelo','templo']){
    for(const mode of ['solo','local']) {
      const board=game+'-'+mode;assert.equal((await request(await result(board,'Lua',12))).code,200);
      assert.equal((await request(null,board)).value.rows[0].score,12);
    }
    assert.equal((await request(await result(game+'-online','Lua',12))).code,422);
  }
  assert.equal((await request(await result('argolas','Lua',10))).code,200);
});
