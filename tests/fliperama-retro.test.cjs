'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync, readdirSync} = require('node:fs');
const {resolve} = require('node:path');
const {gunzipSync} = require('node:zlib');
const {createHash} = require('node:crypto');
const {build, select, allowed, groups} = require('../public/retro/acervo.js');
const games = require('../public/retro/jogos.json');
const catalogs = require('../public/retro/catalogos.json');
const index = require('../public/retro/indice.json');
const {read} = require('../scripts/acervo-retro.cjs');
const rows = read();
const collection = build(games,rows,catalogs);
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

test('cada página do índice pertence à fonte, aparece uma só vez e entra nas contagens', () => {
  assert.equal(new Set(catalogs.map(site=>new URL(site.url).hostname)).size,catalogs.length);
  assert.ok(catalogs.length>=9);
  assert.equal(bytes('mundos.webp').toString('ascii',8,12),'WEBP');
  for(const s of catalogs){
    assert.ok(s.name && s.coverage);
    for(const url of [s.url,...[...s.sections,...s.policies].map(([,href])=>href)]){
      assert.equal(new URL(url).protocol,'https:');
      assert.doesNotMatch(url,/\.(?:gb[ac]?|sfc|nes|zip|rom)(?:$|[?#])/i);
    }
  }
  const counts=catalogs.map(()=>0), urls=new Set();
  const files=readdirSync(resolve(root,'indices')).map(f=>'indices/'+f).sort();
  assert.deepEqual(files,[...index.parts].sort());
  assert.equal(index.titles,Object.keys(rows).length);
  assert.equal(collection.length,index.titles+games.length);
  assert.equal(new Set(collection.map(g=>g.id)).size,collection.length);
  for(const [id,[title,links]] of Object.entries(rows)){
    assert.match(id,/^[a-z0-9-]+$/);
    assert.ok(title.trim() && links.length,id);
    for(const link of links){
      assert.equal(link.length,4);
      assert.ok(link.slice(1).every(v=>typeof v==='string'));
      assert.ok(allowed(link,catalogs),link[1]);
      assert.ok(!urls.has(link[1]),link[1]);
      urls.add(link[1]);counts[link[0]]++;
    }
  }
  assert.deepEqual(counts,index.counts);
  assert.equal(urls.size,index.links);
});

test('o seletor agrupa os sites de Sonic Advance e conserva regiões e continuações', () => {
  const results=select(collection,{query:'Sonic Advance'});
  const first=results[0];
  assert.equal(first.id,'ext-sonicadvance');
  assert.equal(results.filter(g=>g.title==='Sonic Advance').length,1);
  for(const n of [2,3])assert.ok(results.some(g=>g.id==='ext-sonicadvance'+n));
  const providers=groups(first.links);
  assert.equal(providers.size,7);
  assert.equal(providers.get(0)[0][1],'https://gba.js.org/player#sonic_advance');
  assert.equal(providers.get(5)[0][1],'https://playsonicgames.com/sonic-advance.html');
  const versions=providers.get(6);
  assert.ok(versions.some(v=>v[3]==='EUA'));
  assert.ok(versions.some(v=>v[3]==='Europa'));
  assert.ok(versions.some(v=>v[3]==='Japão'));
  assert.deepEqual([...groups(first.links,'0','GBA').keys()],[0]);
  assert.equal(groups(first.links,'0','NES').size,0);
});

test('a busca prioriza nomes exatos e preserva edições alternativas', () => {
  for(const query of ['pokemon fire red','Pokémon FireRed','POKÉMON-FIRERED']){
    const found=select(collection,{query});
    assert.equal(found[0].title,'Pokémon FireRed');
    assert.ok(found.some(g=>g.id==='ext-pokemonfireredomega'));
    assert.ok(found[0].links.every(e=>!e[1].includes('omega')));
    assert.deepEqual(select(collection,{query,view:'jogos'}),[]);
  }
  const opts={query:'Super Mario World',platform:'NES'};
  assert.equal(select(collection,{...opts,source:'6'})[0].id,'ext-supermarioworld');
  assert.ok(!select(collection,{...opts,source:'1'}).some(g=>g.id==='ext-supermarioworld'));
  assert.ok(select(collection,{source:'0'}).every(g=>g.links.some(e=>e[0]===0)));
});

test('rejeita destinos estranhos à página de jogo ou à fonte cadastrada', () => {
  for(const bad of [
    null,[],['0','https://gba.js.org/player#sonic'],[0,'javascript:alert(1)'],
    [0,'https://gba.js.org.fake.example/player#sonic'],[0,'https://gba.js.org/'],
    [0,'https://name@gba.js.org/player#sonic'],[0,'http://gba.js.org/player#sonic'],
    [0,'https://gba.js.org/player?redirect=x#sonic'],[1,'https://culga.com/br/g/a.zip/'],
    [1,'https://culga.com/br/g/a%2Egba/'],[2,'https://gbapokemon.com/play/test.gb/'],
    [3,'https://classicgamezone.com/games/a%2fb'],[3,'https://classicgamezone.com/games/../games/x'],
    [5,'https://playsonicgames.com/x.gba'],[8,'https://example.itch.io.example.org/game'],
    [8,'https://example.itch.io/game/download'],[99,'https://gba.js.org/player#sonic']
  ])assert.equal(allowed(bad,catalogs),false,JSON.stringify(bad));
  assert.ok(allowed([8,'https://example.itch.io/game'],catalogs));
});

test('favoritos e recentes aceitam jogos locais e externos na ordem salva', () => {
  const likes = [games[4].id,'ext-sonicadvance',games[2].id], recent = ['ext-pokemonfirered',games[1].id];
  for(const [view,ids] of [['favoritos',likes],['recentes',recent]]){
    assert.deepEqual(select(collection,{view,likes,recent}).map(g=>g.id),ids);
  }
  assert.deepEqual(select(collection,{view:'jogos'}).map(g=>g.id).sort(),games.map(g=>g.id).sort());
  const hits=select(collection,{query:'Tangram',genre:'Plataforma',platform:'GBC'});
  assert.ok(hits.length&&hits.every(g=>g.creator==='Tangram Games'&&g.platform==='GBC'));
  assert.deepEqual(select(collection,{view:'favoritos',likes:['ausente',...likes],query:'sonic'}).map(g=>g.id),['ext-sonicadvance']);
});

test('a manutenção pode retirar uma versão ou um título sem afetar os demais', t => {
  const {mkdtempSync,mkdirSync,copyFileSync,writeFileSync,rmSync}=require('node:fs');
  const {execFileSync}=require('node:child_process');
  const tmp=mkdtempSync(resolve(require('node:os').tmpdir(),'registra-indice-'));
  t.after(()=>rmSync(tmp,{recursive:true,force:true}));
  const script=resolve(tmp,'scripts/acervo-retro.cjs');
  mkdirSync(resolve(tmp,'scripts'));
  mkdirSync(resolve(tmp,'public/retro'),{recursive:true});
  for(const file of ['acervo.js','catalogos.json'])copyFileSync(resolve(root,file),resolve(tmp,'public/retro',file));
  copyFileSync(resolve(root,'../../scripts/acervo-retro.cjs'),script);
  const run=(...args)=>execFileSync(process.execPath,[script,...args],{encoding:'utf8',stdio:'pipe'});
  const sample=resolve(tmp,'amostra.json');
  const data={sonicadvance:rows.sonicadvance,sonicadvance2:rows.sonicadvance2};
  writeFileSync(sample,JSON.stringify(data));
  run('gerar',sample);
  const first=data.sonicadvance[1][0][1];
  run('retirar',first);
  assert.deepEqual(JSON.parse(run('exportar')).sonicadvance[1],data.sonicadvance[1].slice(1));
  run('retirar','ext-sonicadvance');
  assert.deepEqual(JSON.parse(run('exportar')),{sonicadvance2:data.sonicadvance2});
  assert.throws(()=>run('retirar','ausente'),/ausente/);
  writeFileSync(sample,JSON.stringify({a:rows.sonicadvance,b:rows.sonicadvance}));
  assert.throws(()=>run('gerar',sample));
  assert.deepEqual(JSON.parse(run('exportar')),{sonicadvance2:data.sonicadvance2});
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
