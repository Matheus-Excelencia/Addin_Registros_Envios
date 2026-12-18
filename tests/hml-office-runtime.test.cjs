'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {createBoundInventory}=require('../foundation-dist/excel-adapter/src/office-runtime.js');
const {mockOffice}=require('./fixtures/office-read-mock.cjs');
const {inventoryWorkbook,inspectSheet,inspectTable}=require('../foundation-dist/core/src/inventory.js');
const fixture=()=>mockOffice([{id:'s',name:'Teste',startRow:2,startColumn:1,rows:[['ID','Valor'],['001',5],['002',9]],tables:[{id:'t',name:'Tabela',startRow:2,startColumn:1,rowCount:3,columnCount:2}]}]);
const a='a'.repeat(64),b='b'.repeat(64);
test('real host bridge uses existing reader and core with opaque workbook scope',async()=>{const h=fixture();const r=await createBoundInventory(h.runner.run,async()=>a,h.probe);const i=await inventoryWorkbook(r);assert.equal(i.value.scope.id,a);assert.equal(i.value.sheets[0].name,'Teste');const s=await inspectSheet(r,'s');assert.equal(s.ok,true);assert.equal(s.value.metadata.tables.length,1);const t=await inspectTable(r,'s','t');assert.equal(t.ok,true);assert.equal(t.value.candidate.columns[0].header,'ID');assert.equal(r.write,undefined)});
test('different document references yield distinct scope without copying names',async()=>{const h=fixture(),x=await createBoundInventory(h.runner.run,async()=>a,h.probe),y=await createBoundInventory(h.runner.run,async()=>b,h.probe);assert.notEqual((await x.identify()).value.id,(await y.identify()).value.id)});
test('change before first run fails closed, no read',async()=>{const h=fixture();let key=a;const r=await createBoundInventory(h.runner.run,async()=>key,h.probe);key=b;assert.deepEqual(await r.listSheets(),{ok:false,code:'schema-changed'});assert.equal(h.runs,0)});
test('change during run discards result',async()=>{const h=fixture();let n=0;const r=await createBoundInventory(h.runner.run,async()=>++n<4?a:b,h.probe);assert.deepEqual(await r.listSheets(),{ok:false,code:'schema-changed'})});
test('unavailable or raw URL identity refuses host read',async()=>{const h=fixture();for(const key of ['','https://private.example/file','x'.repeat(64)])await assert.rejects(()=>createBoundInventory(h.runner.run,async()=>key,h.probe));assert.equal(h.runs,0)});
test('browser engine is generated from compiled foundation and exposes only read facade',()=>{const file=fs.readFileSync('homologacao/hml/engine.js','utf8');assert.equal(file,require('../scripts/bundle-hml.cjs').bundle());const ctx=vm.createContext({});new vm.Script(file).runInContext(ctx);assert.equal(typeof ctx.RegistraInventory.createBoundInventory,'function');assert.equal(ctx.RegistraInventory.write,undefined);assert.deepEqual(Object.keys(ctx.RegistraInventory).sort(),['createBoundInventory','failureMessage','inspectSheet','inspectTable','inspectWindow','inventoryWorkbook'])});
test('HML UI explicit user consent, real run, safe DOM and no persistence or writers',()=>{const app=fs.readFileSync('homologacao/hml/app.js','utf8'),html=fs.readFileSync('homologacao/hml/taskpane.html','utf8');new vm.Script(app);assert.match(app,/Excel\.run\(cb\)/);assert.match(app,/getFilePropertiesAsync/);assert.match(app,/SHA-256/);assert.match(app,/consent.*checked/);assert.match(html,/id="consent"/);assert.doesNotMatch(app,/fetch\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|innerHTML|getAccessToken|\.values\s*=|\.saveAsync\(|\.set\(|\.add\(/)});

test('HML browser mapping facade reuses bound inventory without write capability',async()=>{const ctx=vm.createContext({});new vm.Script(fs.readFileSync('homologacao/hml/engine.js','utf8')).runInContext(ctx);const m=ctx.RegistraMapping;assert.equal(Object.isFrozen(m),true);assert.equal(Object.isFrozen(m.FIELD_TYPES),true);assert.deepEqual(Object.keys(m).sort(),['FIELD_TYPES','confirmDraft','createDraft','createFieldIdSequence','editDraft','mappingMessage','selectDestination','validateDraft']);assert.equal(m.write,undefined);const h=fixture();const reader=await ctx.RegistraInventory.createBoundInventory(h.runner.run,async()=>a,h.probe);const dest=await m.selectDestination(reader,{scope:{kind:'office',id:a},worksheetId:'s',tableId:'t',headerRow:2});assert.equal(dest.ok,true);const draft=m.editDraft(m.createDraft(dest.value),[{id:m.createFieldIdSequence()(),label:'Código',type:'text',required:true,columnIndex:1,reviewedType:true}]);assert.equal(m.validateDraft(draft).length,0);const confirmed=await m.confirmDraft(reader,draft);assert.equal(confirmed.ok,true);assert.equal(confirmed.value.state,'confirmed');assert.equal(reader.write,undefined)});

test('HML editor requires explicit selection, validates edits, confirms in memory and clears on revocation',async()=>{
 const ctx=vm.createContext({});new vm.Script(fs.readFileSync('homologacao/hml/engine.js','utf8')).runInContext(ctx);
 // Minimal DOM fixture exercising real event handlers, not an Excel simulation delivered to users.
 class Element {
  constructor(tag='div'){this.tag=tag;this.children=[];this.events={};this.value='';this.checked=false;this.hidden=false;this.disabled=false;this.textContent=''}
  append(...children){this.children.push(...children)}
  replaceChildren(...children){this.children=children;if(this.tag==='select')this.value=children[0]?.value??''}
  get options(){return this.children}
  querySelectorAll(selector){const tags=selector.split(',');return this.children.flatMap(c=>[...(tags.includes(c.tag)?[c]:[]),...c.querySelectorAll(selector)])}
  addEventListener(name,cb){this.events[name]=cb}
  async emit(name){return this.events[name]?.()}
 }
 const ids=[...fs.readFileSync('homologacao/hml/taskpane.html','utf8').matchAll(/<(\w+)[^>]*\bid="([^"]+)"/g)];
 const elements=Object.fromEntries(ids.map(([,tag,id])=>[id,new Element(tag)]));const $=id=>elements[id];
 function Option(label,value){const el=new Element('option');el.textContent=label;el.value=value;return el}
 const h=fixture(),reader=await ctx.RegistraInventory.createBoundInventory(h.runner.run,async()=>a,h.probe);
 const scope={kind:'office',id:a};let changed=false, drift=false;
 ctx.RegistraInventory={...ctx.RegistraInventory,createBoundInventory:async()=>reader};
 const original=ctx.RegistraMapping;
 const review=ctx.RegistraSchema;ctx.RegistraSchema={...review,revalidateSchema:async(...args)=>drift?{status:'incompatible',issues:[{code:'header-changed',columnIndex:1}]}:review.revalidateSchema(...args)};
 ctx.RegistraMapping={...original,confirmDraft:async(...args)=>changed?{ok:false,code:'schema-changed'}:original.confirmDraft(...args)};
 Object.assign(ctx,{document:{getElementById:$,createElement:tag=>new Element(tag)},Option,Excel:{run:h.runner.run},Office:{onReady:async()=>({host:'Excel'}),HostType:{Excel:'Excel'},context:{requirements:h.probe}}});
 new vm.Script(fs.readFileSync('homologacao/hml/app.js','utf8')).runInContext(ctx);await new Promise(resolve=>setImmediate(resolve));
 $('consent').checked=true;await $('consent').emit('change');await $('identify').emit('click');
 $('sheet').value='s';await $('sheet').emit('change');await $('inspect').emit('click');
 assert.equal($('mapping').hidden,true);const candidate=$('candidates').querySelectorAll('button')[0];assert.equal(candidate.disabled,false);await candidate.emit('click');
 assert.equal($('mapping').hidden,false);assert.equal($('sheet').disabled,true);assert.equal($('mapping-confirm').disabled,true);
 await $('mapping-add').emit('click');const card=$('mapping-fields').children[0];
 const field=id=>card.children.find(el=>el.id==='field-1-'+id);
 field('label').value='Código';await field('label').emit('input');
 field('column').value='1';await field('column').emit('change');
 field('review').checked=true;await field('review').emit('change');assert.equal($('mapping-confirm').disabled,false);
 field('type').value='integer';await field('type').emit('change');assert.equal(field('review').checked,false);assert.equal($('mapping-confirm').disabled,true);
 field('type').value='text';await field('type').emit('change');field('review').checked=true;await field('review').emit('change');
 await $('mapping-confirm').emit('click');assert.match($('mapping-state').textContent,/confirmado/);assert.equal(field('label').disabled,true);assert.equal($('mapping-add').disabled,true);
 assert.equal($('review').hidden,false);assert.equal($('review-confirm').disabled,true);
 assert.equal($('review-preview').children[1].disabled,true);
 $('review-ack').checked=true;await $('review-ack').emit('change');assert.equal($('review-confirm').disabled,false);
 await $('review-confirm').emit('click');assert.match($('review-state').textContent,/compatível nas duas consultas/);assert.equal($('review-confirm').disabled,true);
 await $('review-edit').emit('click');assert.equal($('review').hidden,true);assert.equal($('mapping-fields').children[0].children[1].disabled,false);
 await $('mapping-confirm').emit('click');assert.equal($('review').hidden,false);
 $('consent').checked=false;await $('consent').emit('change');assert.equal($('mapping').hidden,true);assert.equal($('mapping-fields').children.length,0);assert.equal($('review').hidden,true);assert.equal($('review-preview').children.length,0);assert.equal($('scope').textContent,'Não identificada');
 $('consent').checked=true;await $('consent').emit('change');await $('identify').emit('click');$('sheet').value='s';await $('sheet').emit('change');await $('inspect').emit('click');await $('candidates').querySelectorAll('button')[0].emit('click');await $('mapping-add').emit('click');
 const second=$('mapping-fields').children[0];const find=id=>second.children.find(el=>el.id==='field-1-'+id);
 find('label').value='Código';await find('label').emit('input');find('column').value='1';await find('column').emit('change');find('review').checked=true;await find('review').emit('change');
 await $('mapping-confirm').emit('click');assert.equal($('review').hidden,false);drift=true;$('review-ack').checked=true;await $('review-ack').emit('change');await $('review-confirm').emit('click');assert.equal($('mapping').hidden,true);assert.equal($('review').hidden,true);assert.equal($('error').hidden,false);assert.match($('error').textContent,/Cabeçalho alterado/);assert.equal($('scope').textContent,'Não identificada');
 drift=false;changed=true;await $('identify').emit('click');$('sheet').value='s';await $('sheet').emit('change');await $('inspect').emit('click');await $('candidates').querySelectorAll('button')[0].emit('click');await $('mapping-add').emit('click');
 const third=$('mapping-fields').children[0],lookup=id=>third.children.find(el=>el.id==='field-1-'+id);lookup('label').value='Código';await lookup('label').emit('input');lookup('column').value='1';await lookup('column').emit('change');lookup('review').checked=true;await lookup('review').emit('change');await $('mapping-confirm').emit('click');assert.equal($('mapping').hidden,true);assert.equal($('error').hidden,false);assert.equal($('scope').textContent,'Não identificada');
});
