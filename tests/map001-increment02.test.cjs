const {test}=require('node:test');
const assert=require('node:assert/strict');
const {classifyNumberFormat}=require('../foundation-dist/core/src/number-format.js');
const {inspectSheet,inspectTable,inspectWindow}=require('../foundation-dist/core/src/inventory.js');
const {FictionalWorkbook}=require('../foundation-dist/demo-adapter/src/inventory.js');
const make=(rows,formats,tables=[])=>new FictionalWorkbook('demo-02',[{id:'s',name:'Fictícia',startRow:0,startColumn:0,rows,formats,tables}]);
test('currency formats: quoted BRL, explicit currency, locale symbol and negative section',()=>{
 for(const f of ['"R$" #,##0.00','[$R$-416] #,##0.00','€0.00','$0.00;[Red]-$0.00','R$ #,##0.00']) assert.equal(classifyNumberFormat(f),'currency',f);
});
test('percent format is not an escaped or quoted percent literal',()=>{
 assert.equal(classifyNumberFormat('0.00%'),'percent');
 assert.equal(classifyNumberFormat('0.00"%"'),'number');
 assert.equal(classifyNumberFormat('0.00\\%'),'number');
});
test('date time datetime and elapsed formats remain distinct',()=>{
 for(const [f,k] of [['dd/mm/yyyy','date'],['mmm-yy','date'],['hh:mm:ss','time'],['h:mm AM/PM','time'],['dd/mm/yyyy hh:mm','datetime'],['[h]:mm:ss','duration'],['mm','unknown']]) assert.equal(classifyNumberFormat(f),k,f);
});
test('unsupported, conditional, inconsistent formats do not guess',()=>{
 for(const f of ['[>=1]0.0%;0.00','0%;0.00','"unclosed','[oops]0','0.00"days";0%','x'.repeat(257)]) assert.equal(classifyNumberFormat(f),'unknown',f);
 assert.equal(classifyNumberFormat('[$-409]dd/mm/yyyy'),'date');
 assert.equal(classifyNumberFormat('0.00E+00'),'number');
});
test('format-aware types use numeric cells and preserve raw values including zero',async()=>{
 const row=[123.5,.25,46000,.5,46000.5,1.5,'001','01/12/2026',false];
 const fmt=['"R$" 0.00','0%','dd/mm/yyyy','hh:mm','dd/mm/yyyy hh:mm','[h]:mm','0','dd/mm/yyyy',null];
 const w=make([['Valor','Taxa','Dia','Hora','Instante','Duração','ID','Texto','Ativo'],row,row,row],[[],fmt,fmt,fmt]);
 const r=await inspectSheet(w,'s'); assert.equal(r.ok,true);
 const h=r.value.candidates.find(x=>x.rowIndex===0);
 assert.deepEqual(h.columns.map(c=>c.type),['currency','percent','date','time','datetime','duration','text','text','boolean']);
 assert.equal(h.columns[0].confidence,'high');
 assert.deepEqual(h.columns[0].alternatives,['decimal']);
 assert.deepEqual((await w.readPage({worksheetId:'s',offset:1,limit:1,columns:[0,1,2,6,8]})).value.rows,[[123.5,.25,46000,'001',false]]);
});
test('mixed formats and unsupported format lower confidence without coercion',async()=>{
 const w=make([['A','B'],[1,1],[2,2],[3,3]],[[],['0%','[>=1]0'],['0.00','0'],['0%','0']]);
 const h=(await inspectSheet(w,'s')).value.candidates[0];
 assert.equal(h.columns[0].type,'mixed'); assert.equal(h.columns[0].confidence,'low');
 assert.equal(h.columns[1].type,'integer'); assert.equal(h.columns[1].confidence,'low');
});
test('header after eight rows and explicit later window',async()=>{
 const rows=Array.from({length:47},()=>[null,null]); rows[12]=['ID','Valor']; rows[13]=['001',5]; rows[39]=['Outro','Ativo']; rows[40]=['002',true];
 const w=make(rows,[]);const r=await inspectSheet(w,'s');
 assert.equal(r.value.candidates[0].rowIndex,12);
 const later=await inspectWindow(w,{worksheetId:'s',startRow:39,startColumn:0,rowCount:2,columnCount:2});
 assert.equal(later.value[0].rowIndex,39); assert.equal(later.value[0].columns[1].type,'boolean');
});
test('two tables in one sheet inspected independently with explicit table header',async()=>{
 const w=make([['ID','Valor',null,'Nome','Taxa'],['001',10,null,'A',.1],['002',20,null,'B',.2]],[[],[null,'0.00',null,null,'0%'],[null,'0.00',null,null,'0%']],[{id:'a',name:'A',startRow:0,startColumn:0,rowCount:3,columnCount:2},{id:'b',name:'B',startRow:0,startColumn:3,rowCount:3,columnCount:2}]);
 const a=await inspectTable(w,'s','a'),b=await inspectTable(w,'s','b');
 assert.deepEqual(a.value.candidate.columns.map(c=>c.columnIndex),[0,1]);
 assert.deepEqual(b.value.candidate.columns.map(c=>c.type),['text','percent']);
 assert.deepEqual(b.value.candidate.columns.map(c=>c.columnIndex),[3,4]);
 assert.equal(b.value.requiresConfirmation,true); assert.equal((await inspectTable(w,'s','x')).ok,false);
});
test('table without usable labels explicitly reports missing headers',async()=>{
 const w=make([[null,0],[1,2]],[],[{id:'a',name:'A',startRow:0,startColumn:0,rowCount:2,columnCount:2}]);
 const r=await inspectTable(w,'s','a');assert.deepEqual(r.value.candidate.issues,['missing']);assert.equal(r.value.candidate.confidence,'low');
});
test('invalid table metadata, duplicate names and ranges outside used area rejected',()=>{
 const t={id:'a',name:'A',startRow:0,startColumn:0,rowCount:2,columnCount:1};
 for(const tables of [[{...t,rowCount:3}],[t,{...t,id:'b',name:' a '}],[t,{...t,name:'B'}],[{...t,startColumn:-1}]]) assert.throws(()=>make([['ID'],['001']],[],tables));
});
test('invalid format matrix fails closed and does not leak exceptions',async()=>{
 const w=make([['ID'],['001']],[]);
 w.previewFormats=async()=>({ok:true,value:[['0']]});assert.deepEqual(await inspectSheet(w,'s'),{ok:false,code:'invalid-input'});
 w.previewFormats=async()=>{throw Error('private host details')};assert.deepEqual(await inspectSheet(w,'s'),{ok:false,code:'unavailable'});
});
test('optional format port stays backward compatible and no write API',async()=>{
 const w=make([['Valor'],[0],[1],[2]],[]);w.previewFormats=undefined;
 const r=await inspectSheet(w,'s');assert.equal(r.value.candidates[0].columns[0].type,'integer');assert.equal(w.write,undefined);
});
test('fixture format matrices copied, read windows bounded',async()=>{
 const formats=[[],['0%']];const w=make([['Taxa'],[.5]],formats);formats[1][0]='0';
 assert.equal((await inspectSheet(w,'s')).value.candidates[0].columns[0].type,'percent');
 assert.equal((await inspectWindow(w,{worksheetId:'s',startRow:0,startColumn:0,rowCount:33,columnCount:1})).ok,false);
});
