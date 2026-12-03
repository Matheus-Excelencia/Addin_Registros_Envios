'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {workbook,explore}=require('../scripts/explorer-data.cjs');
const {checkMapping}=require('../scripts/mapping-demo.cjs');
const {selectDestination,createDraft,editDraft,validateDraft,confirmDraft}=require('../foundation-dist/core/src/mapping.js');
const selection={scope:{kind:'demo',id:'explorer-demo'},worksheetId:'email',tableId:null,headerRow:3};
const field={id:'p1',label:'Empresa',type:'text',required:true,reviewedType:false,columnIndex:2};
async function draft(){return editDraft(createDraft((await selectDestination(workbook(),selection)).value),[field])}
test('audit malformed runtime draft returns controlled validation issues',async()=>{const d=await draft();for(const x of [null,{...d,destination:null},{...d,fields:null},{...d,fields:[null]},{...d,destination:{...d.destination,columns:[null]}},{...d,destination:{...d.destination,columns:[{...d.destination.columns[0],columnIndex:-1}]}}]){assert.ok(validateDraft(x).length);assert.deepEqual(await confirmDraft(workbook(),x),{ok:false,code:'invalid-input'})}});
test('audit confirmation snapshots before asynchronous adapter read',async()=>{const d=await draft(),p=workbook();const pending=confirmDraft(p,d);d.fields[0].label='changed';d.fields[0].columnIndex=0;const r=await pending;assert.equal(r.ok,true);assert.equal(r.value.fields[0].label,'Empresa');assert.equal(r.value.fields[0].columnIndex,2)});
test('audit bounds field validation before processing excessive input',async()=>{const d=await draft();assert.deepEqual(validateDraft({...d,fields:Array(1000).fill(field)}),[{code:'invalid-field'}])});
test('audit preview evidence matches actual destination and rejects stale header/type',async()=>{const r=await explore(new URLSearchParams({sheet:'email',header:'3'}));const s={...selection,columns:r.value.selected.columns};assert.equal((await checkMapping({selection:s,fields:[field]})).ok,true);for(const key of ['header','type']){const columns=s.columns.map(c=>c.columnIndex===2?{...c,[key]:key==='header'?'Cliente':'integer'}:c);assert.equal((await checkMapping({selection:{...s,columns},fields:[field]})).ok,false)}});
test('audit rejects diagnostic sheets in builder validation',async()=>{assert.equal((await checkMapping({selection:{worksheetId:'wide',tableId:null,headerRow:0},fields:[{...field,columnIndex:0}]})).ok,false)});
