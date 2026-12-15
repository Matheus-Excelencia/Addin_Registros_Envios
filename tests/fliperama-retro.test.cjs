'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync, readdirSync} = require('node:fs');
const {resolve} = require('node:path');
const {gunzipSync} = require('node:zlib');
const {createHash} = require('node:crypto');
const {build, select, allowed, groups, embed} = require('../public/retro/acervo.js');
const games = require('../public/retro/jogos.json');
const catalogs = require('../public/retro/catalogos.json');
const index = require('../public/retro/indice.json');
const {read} = require('../scripts/acervo-retro.cjs');
const rows = read();
const ids = require('../public/retro/players.json');
const collection = build(games,rows,catalogs,ids);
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

test('catálogo único mantém o filtro acessível e as fontes no rodapé',()=>{
  const page=text('../retro.html');
  assert.doesNotMatch(page,/data-view="(?:todos|jogos|integrados|sites)"/);
  assert.match(page,/<label class="in-page">\s*<input [^>]*type="checkbox" role="switch"[^>]*>\s*Jogar sem sair da página/);
  assert.match(page,/<footer[^>]*>[\s\S]*?<a href="#catalogos">Fontes e créditos<\/a>[\s\S]*?<\/footer>/);
  assert.match(page,/<section id="catalogos"[^>]*>[\s\S]*?href="retro\/CREDITOS.txt"[\s\S]*?id="source-list"/);
});

test('jogar sem sair da página reúne jogos locais e integrados sem duplicar títulos',()=>{
  const filtered=select(collection,{inPage:true});
  assert.deepEqual(filtered,collection.filter(g=>!g.links.length||g.integrated.length));
  assert.equal(filtered.length,new Set(filtered.map(g=>g.id)).size);
  assert.ok(filtered.length>games.length&&filtered.length<collection.length);
  for(const inPage of [false,true]){
    const local=select(collection,{source:'local',inPage});
    assert.deepEqual(local.map(g=>g.id).sort(),games.map(g=>g.id).sort());
    const matches=select(collection,{inPage,source:'local',genre:'Plataforma',query:'Tangram',platform:'GBC'});
    assert.ok(matches.length&&matches.every(g=>g.creator==='Tangram Games'&&g.genre==='Plataforma'&&g.platform==='GBC'));
  }
});

test('o filtro cruza console e site na mesma versão e mantém a ordem das coleções',()=>{
  const sample=[
    {id:'a',links:[[4,'','GB'],[6,'','GBA']],integrated:[[4,'','GB'],[6,'','GBA']]},
    {id:'b',links:[[6,'','GB']],integrated:[]},
    {id:'c',links:[],integrated:[],platform:'GB'}
  ];
  assert.deepEqual(select(sample,{source:'6',platform:'GB'}),[sample[1]]);
  assert.deepEqual(select(sample,{inPage:true,source:'6',platform:'GB'}),[]);
  assert.deepEqual(select(sample,{inPage:true,source:'4',platform:'GB'}),[sample[0]]);
  assert.deepEqual(select(sample,{inPage:true,view:'favoritos',likes:['c','b','a']}),[sample[2],sample[0]]);
  assert.deepEqual(select(sample,{inPage:true,view:'recentes',recent:['b','a','c']}),[sample[0],sample[2]]);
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
  const playerFile=resolve(tmp,'public/retro/players.json');
  const rg=rows.sonicadvance[1].find(link=>link[0]===6)[1];
  writeFileSync(playerFile,JSON.stringify({[rg]:ids[rg]}));
  const data={sonicadvance:rows.sonicadvance,sonicadvance2:rows.sonicadvance2};
  writeFileSync(sample,JSON.stringify(data));
  run('gerar',sample);
  const first=data.sonicadvance[1][0][1];
  run('retirar',first);
  assert.deepEqual(JSON.parse(run('exportar')).sonicadvance[1],data.sonicadvance[1].slice(1));
  assert.equal(JSON.parse(readFileSync(playerFile,'utf8'))[rg],ids[rg]);
  run('retirar','ext-sonicadvance');
  assert.deepEqual(JSON.parse(readFileSync(playerFile,'utf8')),{});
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

test('os integrados aceitam apenas rotas conhecidas e conservam os destinos externos',()=>{
  const all=select(collection,{view:'integrados'});
  const local=select(collection,{view:'jogos'});
  assert.ok(all.length>0);
  assert.ok(local.every(g=>!g.integrated.length));
  const seen=new Set();
  for(const g of all){
    assert.ok(g.links.length&&g.integrated.length);
    for(const link of g.integrated){
      assert.ok(g.links.includes(link));
      const src=new URL(embed(link,ids));
      assert.equal(src.origin,new URL(link[1]).origin);
      assert.ok(src.pathname.startsWith('/embed/'));
      assert.ok(!src.search&&!src.hash);
      if(link[0]===6)seen.add(link[1]);
    }
  }
  assert.deepEqual([...seen].sort(),Object.keys(ids).sort());
  const sonic=all.find(g=>g.id==='ext-sonicadvance');
  assert.equal(groups(sonic.links).size,7);
  assert.equal(groups(sonic.integrated).size,2);
  const europe=sonic.integrated.find(e=>e[0]===6&&e[3]==='Europa');
  assert.equal(embed(europe,ids),'https://www.retrogames.cc/embed/26884-sonic-advance-e-lightforce.html');
  assert.equal(embed(europe,{}),null);
  const opts={view:'integrados',query:'Sonic Advance',platform:'GBA'};
  assert.equal(select(collection,{...opts,source:'6'})[0],sonic);
  assert.deepEqual(select(collection,{...opts,source:'0'}),[]);
  for(const name of ['mariokartsupercircuit','pokemonfirered']){
    const g=all.find(g=>g.id==='ext-'+name);
    assert.ok(g.integrated.some(e=>e[0]===4&&embed(e,ids).startsWith('https://retrogamesnexus.com/embed/games/')));
  }
});

test('a integração recusa domínios estranhos, códigos inválidos, arquivos e URLs de redirecionamento',()=>{
  const prefix='https://retrogamesnexus.com/games/';
  for(const link of [null,[],[4,0],['4',prefix+'teste'],[3,prefix+'teste'],[4,'javascript:alert(1)'],
    [4,'https://retrogamesnexus.com.evil.example/games/demo'],[4,'https://www.retrogames.cc/games/demo'],
    [6,'https://www.retrogames.cc.evil.example/nes-games/test.html'],
    [6,'https://www.retrogames.cc/nes-games/../demo.html'],
    ...['','a/b','..','a.zip','a.gba','a?src=demo','a#demo','a%2ehtml','a\n','a\\b'].map(k=>[4,prefix+k])]){
    assert.equal(embed(link,{[link?.[1]]:123}),null);
  }
  const page=Object.keys(ids)[0];
  for(const code of [null,0,-3,'123',1.2,{},Number.MAX_SAFE_INTEGER+1,'1-foo/../../a']){
    assert.equal(embed([6,page],{[page]:code}),null);
  }
  assert.equal(embed([6,page],Object.create({[page]:42})),null);
  const html=text('../retro.html');
  assert.ok(html.includes('frame-src https://retrogamesnexus.com/embed/games/ https://www.retrogames.cc/embed/;'));
  assert.doesNotMatch(html,/<iframe|<link[^>]+(?:preconnect|prefetch)/i);
});

// Simula o ciclo de vida do diálogo sem executar código de terceiros nem fazer requisições.
function remoteFixture(){
  const listeners=new Map(), nodes=new Map(),started=[];
  function element(){
    const classes=new Set();
    return {
      classList:{add:v=>classes.add(v),remove:v=>classes.delete(v),contains:v=>classes.has(v)},
      children:[],open:false,events:{},attrs:{},
      showModal(){this.open=true;},close(){this.open=false;this.events.close?.();},
      addEventListener(k,fn){this.events[k]=fn;},
      setAttribute(k,value){this.attrs[k]=value;},
      replaceChildren(...children){this.children=children;},
      focus(){this.focused=true;}
    };
  }
  const at=id=>{
    if(!nodes.has(id))nodes.set(id,element());
    return nodes.get(id);
  };
  const context={
    Acervo:{embed,format:v=>v},setTimeout:fn=>{listeners.set('timeout',fn);return 1;},
    clearTimeout:()=>listeners.delete('timeout'),
    document:{getElementById:at,createElement:name=>{assert.equal(name,'iframe');return element();}},
    window:{addEventListener:(k,fn)=>listeners.set(k,fn)}
  };
  const create=require('node:vm').runInNewContext(text('integrado.js')+'\ncreateRemote',context);
  const player=create(id=>started.push(id));
  const start=(game,entry)=>player.load(game,entry,catalogs[entry[0]],ids);
  return {at,start,started,listeners,player};
}
test('o player só inicia por escolha do jogo, restringe permissões e encerra ao voltar',async()=>{
  const {at,start,started,listeners,player}=remoteFixture();
  const game=collection.find(g=>g.id==='ext-sonicadvance');
  const entry=game.integrated.find(e=>e[0]===4);
  const screen=at('remote-screen');
  assert.equal(screen.children.length,0);
  start(game,game.links.find(e=>e[0]===0));
  start(game,[...entry]);
  assert.equal(started.length,0);
  start(game,entry);start(game,entry);
  assert.deepEqual(started,[game.id]);
  const [first]=screen.children;
  assert.equal(first.src,embed(entry,ids));
  assert.equal(first.attrs.sandbox,'allow-scripts allow-same-origin');
  assert.equal(first.referrerPolicy,'no-referrer');
  assert.equal(first.allowFullscreen,true);
  assert.equal(at('remote-link').href,entry[1]);
  assert.equal(at('remote-fallback').href,entry[1]);
  assert.equal(at('remote-busy').hidden,false);
  first.events.load();
  assert.equal(at('remote-busy').hidden,true);
  await at('remote-full').onclick();
  assert.ok(at('remote').classList.contains('expanded'));
  at('remote-exit').onclick();
  assert.ok(!at('remote').classList.contains('expanded'));
  at('remote-switch').onclick();
  assert.equal(screen.children.length,0);
  assert.ok(!at('remote').open);
  assert.ok(!listeners.has('timeout'));
  start(game,entry);
  first.events.load();
  assert.equal(at('remote-busy').hidden,false);
  listeners.get('timeout')();
  assert.match(at('remote-tip').textContent,/outro servidor/);
  listeners.get('pagehide')();
  assert.equal(screen.children.length,0);
  player.stop();
});
test('se um servidor falhar, mantém o acesso à página e permite fechar ou escolher outra opção',()=>{
  const {at,start}=remoteFixture();
  const game=collection.find(g=>g.id==='ext-mariokartsupercircuit');
  const entry=game.integrated[0];
  let external=0;
  at('mode-out').click=()=>external++;
  at('chooser').showModal();
  start(game,entry);
  at('remote-screen').children[0].events.error();
  assert.equal(at('remote-busy').hidden,true);
  assert.equal(at('remote-fallback').href,entry[1]);
  at('remote-switch').onclick();
  assert.equal(external,1);
  assert.equal(at('chooser').open,true);
  start(game,entry);at('remote-close').onclick();
  assert.equal(at('chooser').open,false);
  assert.equal(at('remote-screen').children.length,0);
});
