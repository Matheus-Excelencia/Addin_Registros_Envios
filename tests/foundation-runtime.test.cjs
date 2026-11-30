const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..','foundation-dist');
// The legacy glob may run without a compiled foundation; permanent CI runs build first.
const built=fs.existsSync(path.join(root,'security/src/cell.js'));
if(!built) throw Error('Build da fundação ausente: execute npm run build:foundation.');
const {safeCell}=require(path.join(root,'security/src/cell.js'));
const {detectCapabilities}=require(path.join(root,'excel-adapter/src/capabilities.js'));
const {failureMessage,failure,mayRetryRead,mayRetryWrite}=require(path.join(root,'core/src/errors.js'));
const {preferenceKey}=require(path.join(root,'security/src/preferences.js'));
test('typed cells preserve null, boolean, zero and negatives',()=>{for(const x of [null,true,false,0,-42,2.5,'','texto']) assert.equal(safeCell(x),x)});
test('formula prefixes after whitespace and invisible controls are neutralized',()=>{for(const x of ['=1+1','+1','-1','@SUM(A1)','\t=1','\u200b=1',"'abc"]) assert.equal(safeCell(x),"'"+x)});
test('invalid types and nonfinite numbers are rejected',()=>{for(const x of [Infinity,-Infinity,NaN,{},[],undefined]) assert.throws(()=>safeCell(x))});
test('Office capability requires exact positive response and minimum versions',()=>{const seen=[];assert.deepEqual(detectCapabilities({isSetSupported(n,v){seen.push([n,v]);return n==='ExcelApi'}}),{excel:true,identity:false});assert.deepEqual(seen,[['ExcelApi','1.4'],['IdentityAPI','1.3']])});
test('missing or failing host capability probe fails closed',()=>{for(const p of [null,undefined,{isSetSupported(){throw Error('host')}}]) assert.deepEqual(detectCapabilities(p),{excel:false,identity:false})});
test('failure messages never expose raw exceptions and uncertain writes are not retried',()=>{assert.match(failureMessage('unknown-outcome'),/ID/);assert.deepEqual(failure('conflict'),{ok:false,code:'conflict'});assert.equal(mayRetryRead('unavailable'),true);for(const x of ['unavailable','unknown-outcome','conflict','permission-denied','invalid-input','schema-changed']) assert.equal(mayRetryWrite(x),false)});
test('preference keys isolate account, workbook and demo; reject missing or raw identifiers',()=>{const a='a'.repeat(64),b='b'.repeat(64),c='c'.repeat(64);const key=preferenceKey({kind:'office',accountId:a,workbookId:b});assert.notEqual(key,preferenceKey({kind:'office',accountId:c,workbookId:b}));assert.notEqual(key,preferenceKey({kind:'office',accountId:a,workbookId:c}));assert.notEqual(key,preferenceKey({kind:'demo',sessionId:a}));assert.equal(preferenceKey({kind:'office',accountId:'https://example.com',workbookId:b}),null);assert.equal(preferenceKey({kind:'demo',sessionId:''}),null)});
