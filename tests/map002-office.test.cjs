'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {mockOffice}=require('./fixtures/office-read-mock.cjs');
const {createBoundInventory}=require('../foundation-dist/excel-adapter/src/office-runtime.js');
const {selectDestination,createDraft,editDraft,validateDraft,confirmDraft}=require('../foundation-dist/core/src/mapping.js');
const id='a'.repeat(64),other='b'.repeat(64);
const selection={scope:{kind:'office',id},worksheetId:'s',tableId:'t',headerRow:2};
const fixture=()=>({id:'s',name:'Registros',startRow:2,startColumn:3,rows:[['ID','Empresa','Valor'],['001','A',5],['002','B',10],['003','C',15]],tables:[{id:'t',name:'Tabela',startRow:2,startColumn:3,rowCount:4,columnCount:3}]});
async function setup(sheet=fixture(),fingerprint=async()=>id){const h=mockOffice([sheet]);return {h,reader:await createBoundInventory(h.runner.run,fingerprint,h.probe),sheet}}
const fields=[{id:'empresa',label:'Cliente',type:'text',required:true,columnIndex:4,reviewedType:false},{id:'valor',label:'Quanto?',type:'integer',required:false,columnIndex:5,reviewedType:true}];
async function draft(reader){const r=await selectDestination(reader,selection);assert.equal(r.ok,true);return editDraft(createDraft(r.value),fields)}
test('MAP002 Office explicit table and offset, confirmation is in memory only',async()=>{const {reader}=await setup();const d=await draft(reader);assert.deepEqual(d.destination.columns.map(c=>c.columnIndex),[3,4,5]);assert.deepEqual(validateDraft(d),[]);const result=await confirmDraft(reader,d);assert.equal(result.ok,true);assert.equal(result.value.state,'confirmed');assert.equal(reader.write,undefined);assert.equal(d.state,'draft')});
test('MAP002 Office rejects malformed identifiers before host access',async()=>{const {reader,h}=await setup();for(const bad of ['', 'demo-a','A'.repeat(64),'https://example.com/file'])assert.deepEqual(await selectDestination(reader,{...selection,scope:{kind:'office',id:bad}}),{ok:false,code:'invalid-input'});assert.equal(h.runs,0)});
test('MAP002 Office refuses different workbook and demo scope',async()=>{const {reader}=await setup();for(const scope of [{kind:'office',id:other},{kind:'demo',id}])assert.deepEqual(await selectDestination(reader,{...selection,scope}),{ok:false,code:'schema-changed'})});
test('MAP002 Office invalidates confirmation after document reference changes',async()=>{let current=id;const {reader}=await setup(fixture(),async()=>current);const d=await draft(reader);current=other;assert.deepEqual(await confirmDraft(reader,d),{ok:false,code:'schema-changed'})});
test('MAP002 Office refuses changed header without automatic remapping',async()=>{const {reader,sheet}=await setup();const d=await draft(reader);sheet.rows[0][1]='Cliente';assert.deepEqual(await confirmDraft(reader,d),{ok:false,code:'schema-changed'})});
test('MAP002 Office blocks duplicate bindings before any additional host read',async()=>{const {reader,h}=await setup();const d=await draft(reader);const bad=editDraft(d,[fields[0],{...fields[1],columnIndex:4}]);const runs=h.runs;assert.ok(validateDraft(bad).some(i=>i.code==='duplicate-column'));assert.deepEqual(await confirmDraft(reader,bad),{ok:false,code:'invalid-input'});assert.equal(h.runs,runs)});
