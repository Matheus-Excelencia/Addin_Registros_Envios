'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync, readdirSync} = require('node:fs');
const {resolve} = require('node:path');
const {gunzipSync} = require('node:zlib');
const {createHash} = require('node:crypto');
const {byGame, bySite} = require('../public/retro/acervo.js');
const games = require('../public/retro/jogos.json');
const catalogs = require('../public/retro/catalogos.json');
const {machine, cartridge} = require('../public/retro/console.js');
const binjgb = require('../public/retro/motor/binjgb.js');
const root = resolve(__dirname, '../public/retro');
const bytes = name => readFileSync(resolve(root, name));
const text = name => bytes(name).toString('utf8');
const digest = data => createHash('sha256').update(data).digest('hex');
const rom = id => gunzipSync(bytes('jogos/'+id+'.cart'));
const wasm = 'data:application/wasm;base64,'+bytes('motor/binjgb.wasm').toString('base64');
const run = async id => machine(await binjgb({locateFile:()=>wasm,print:()=>{}}),rom(id));
const advance = (consoleGB, steps, buttons=[]) => {
  consoleGB.input(new Set(buttons));
  for(let frame=0; frame<steps; frame++) consoleGB.step(16.75);
};

test('o menu e a coleção apontam para a sala com créditos, apoio e remoção', () => {
  for(const name of ['../index.html','../jogos.html'])assert.match(text(name),/href="retro\.html"/);
  const page = text('../retro.html');
  assert.match(page,/Solicitar remoção/);
  assert.match(page,/Apoie sempre quem cria os jogos/);
  assert.match(page,/retro\/CREDITOS\.txt/);
  assert.doesNotMatch(page,/<iframe|<script[^>]+src="https?:|type="file"/i);
  assert.ok(text('motor/LICENSE.txt').includes('Ben Smith'));
  assert.ok(text('OFL.txt').includes('OPEN FONT LICENSE'));
});

test('o conjunto de cartuchos corresponde aos arquivos com hash, créditos e capa', () => {
  const credits = text('CREDITOS.txt');
  const files = readdirSync(resolve(root,'jogos')).filter(f=>f.endsWith('.cart'));
  assert.deepEqual(files.sort(),games.map(g=>g.id+'.cart').sort());
  assert.ok(games.length>=16);
  for(const g of games){
    assert.match(g.id,/^[a-z0-9-]+$/);
    assert.match(g.platform,/^GB(C)?$/);
    assert.equal(digest(rom(g.id)),g.sha256,g.title);
    assert.equal(bytes('jogos/'+g.id+'.webp').toString('ascii',8,12),'WEBP');
    assert.equal(new URL(g.support).protocol,'https:');
    for(const value of [g.title+' • '+g.creator,g.license,g.support,'/entries/'+g.id]){
      assert.ok(value && credits.includes(value),value);
    }
  }
});

test('a busca diferencia as referências externas dos jogos do console', () => {
  assert.equal(new Set(catalogs.map(site=>new URL(site.url).hostname)).size,catalogs.length);
  assert.ok(catalogs.length>=9);
  for(const s of catalogs){
    assert.ok(s.titles.length&&s.platforms.length);
    for(const url of [s.url,...s.sections.map(([,href])=>href)]){
      assert.equal(new URL(url).protocol,'https:');
      assert.doesNotMatch(url,/\.(?:gb[ac]?|sfc|nes|zip|rom)(?:$|[?#])/i);
    }
    assert.ok(s.titles.every(t=>typeof t==='string' && !/https?:/i.test(t)));
  }
  for(const query of ['pokemon','Pokémon','SONIC','mario']){
    assert.ok(bySite(catalogs,{query}).length,query);
    assert.deepEqual(byGame(games,{query}),[]);
  }
  const handheld = bySite(catalogs,{query:'',platform:'GBA'});
  assert.ok(handheld.length&&handheld.every(s=>s.platforms.includes('GBA')));
});

test('favoritos e recentes respeitam a ordem, o gênero, o autor e o console', () => {
  const likes = [games[4].id,games[2].id], recent = [games[7].id,games[1].id];
  for(const [view,ids] of [['favoritos',likes],['recentes',recent]]){
    assert.deepEqual(byGame(games,{view,likes,recent,query:''}).map(g=>g.id),ids);
  }
  const hits=byGame(games,{query:'Tangram',genre:'Plataforma',platform:'GBC'});
  assert.ok(hits.length&&hits.every(g=>g.creator==='Tangram Games'&&g.platform==='GBC'));
});

test('a carga recusa cartuchos que divergem do hash do catálogo',async t=>{
  const game=games[0];
  t.mock.method(globalThis,'fetch',async url=>{
    assert.equal(url,'retro/jogos/'+game.id+'.cart');
    return new Response(bytes('jogos/'+game.id+'.cart'));
  });
  assert.equal(digest(await cartridge(game)),game.sha256);
  await assert.rejects(cartridge({...game,sha256:'0'.repeat(64)}),/verificação/);
});

test('cada jogo renderiza e restaura o estado em uma nova instância de WebAssembly', async () => {
  for(const {id} of games){
    const first=await run(id);
    let frames=0;
    for(let step=0;step<100;step++)if(first.step(16.75))frames++;
    assert.ok(frames>0,id);
    assert.equal(first.picture().length,160*144*4,id);
    const save=first.state();
    assert.ok(save.length>0,id);
    first.dispose();
    const second=await run(id);
    assert.equal(second.state(save.slice(1)),false,id);
    assert.equal(second.state(save),true,id);
    advance(second,10);
    second.dispose();
  }
});

test('Start abre o tabuleiro, A muda o placar e salvamentos repetidos preservam o estado', async () => {
  const c=await run('flooder');
  const header=()=>digest(c.picture().subarray(0,160*16*4));
  advance(c,100);
  const opening=header();
  advance(c,5,['start']);
  advance(c,70);
  const scoreboard=header();
  assert.notEqual(opening,scoreboard);
  const saved=c.state();
  advance(c,5,['down']);
  advance(c,18);
  advance(c,5,['A']);
  advance(c,60);
  assert.notEqual(header(),scoreboard);
  for(let n=0;n<150;n++)assert.equal(c.state().length,saved.length);
  assert.equal(c.state(saved),true);
  advance(c,8);
  assert.equal(header(),scoreboard);
  c.dispose();
});
