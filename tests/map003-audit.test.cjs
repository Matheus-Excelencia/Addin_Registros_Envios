'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {FictionalWorkbook}=require('../foundation-dist/demo-adapter/src/inventory.js');
const {captureSchema,revalidateSchema}=require('../foundation-dist/core/src/schema.js');
const {diagnoseQuestions,reviewBindings}=require('../foundation-dist/core/src/schema-review.js');
const {schemaDemo}=require('../scripts/schema-demo.cjs');
const rows=[['Empresa','Valor'],['A',1],['B',2],['C',3]];
const make=()=>new FictionalWorkbook('w',[{id:'s',name:'Email',startRow:0,startColumn:0,rows}]);
const fields=[{id:'a',label:'Empresa',type:'text',required:true,reviewedType:true,columnIndex:0},{id:'b',label:'Valor',type:'integer',required:true,reviewedType:true,columnIndex:1}];
async function baseline(){const r=await captureSchema(make(),{scope:{kind:'demo',id:'w'},worksheetId:'s',tableId:null,headerRow:0},fields);assert.equal(r.ok,true);return r.value}
test('audit detects shared metadata mutation during observation',async()=>{const a=await baseline(),w=make(),m=(await w.describeSheet('s')).value;w.describeSheet=async()=>({ok:true,value:m});const preview=w.preview.bind(w);w.preview=async q=>{const r=await preview(q);m.name='Changed';return r};assert.equal((await revalidateSchema(w,a)).issues[0].code,'unstable-observation')});
test('audit sanitizes invalid adapter failure code',async()=>{const a=await baseline(),w=make();w.identify=async()=>({ok:false,code:'private detail'});assert.deepEqual(await revalidateSchema(w,a),{status:'blocked',issues:[{code:'read-failed',cause:'unavailable'}]})});
test('audit rejects a baseline that fails copying after validation',async()=>{const a=await baseline();let n=0;const columns=a.columns;Object.defineProperty(a,'columns',{get(){if(++n>3)throw Error('private');return columns}});const w=make();w.identify=async()=>{assert.fail('must not read')};assert.equal((await revalidateSchema(w,a)).issues[0].code,'invalid-baseline')});
test('audit diagnostic output does not alias evidence',async()=>{const a=await baseline(),b=structuredClone(a),r=diagnoseQuestions(a,b);assert.equal(r.ok,true);r.value[0].original.header='Changed';r.value[0].current.formats.push('unknown');assert.equal(a.columns[0].header,'Empresa');assert.deepEqual(b.columns[0].formats,[])});
test('audit requires explicit acknowledgement even for identical types',async()=>{const a=await baseline();const choices=fields.map(f=>({fieldId:f.id,columnIndex:f.columnIndex,reviewedType:false}));assert.deepEqual(await reviewBindings(make(),a,a,fields,choices),{ok:false,code:'invalid-input'})});
test('audit bridge rejects missing acknowledgement even for compatible choice',async()=>{const r=await schemaDemo({action:'review',scenario:'insert',choices:[{fieldId:'empresa',columnIndex:0,reviewedType:false},{fieldId:'valor',columnIndex:2,reviewedType:true},{fieldId:'data',columnIndex:3,reviewedType:true}]});assert.notEqual(r.status,'reviewed')});
test('audit UI clears stale evidence and focuses retry after failure',()=>{const s=fs.readFileSync('local-demo/review.js','utf8');assert.match(s,/data=null;\$\('results'\).hidden=true;\$\('repair'\).hidden=true;status.textContent=''/);assert.match(s,/\$\('inspect'\).focus\(\)/);assert.match(s,/x\?\.status==='blocked'/)});
