const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.join(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
test('foundation is not referenced by production pages',()=>{
 for(const name of fs.readdirSync(path.join(root,'public')).filter(n=>n.endsWith('.html'))) assert.doesNotMatch(read('public/'+name),/packages\/|foundation-dist/);
});
test('typed core has no platform dependencies',()=>{
 assert.doesNotMatch(read('packages/core/src/workbook.ts'),/\b(?:window|document|localStorage|sessionStorage|fetch|Office)\s*[.(]/);
});
test('legacy sanitization still preserves zero and neutralizes formula text',()=>{
 const c=vm.createContext({});
 vm.runInContext(read('public/registro-security.js'),c);
 assert.equal(vm.runInContext('RegistroSecurity.cell(0)',c),0);
 assert.equal(vm.runInContext('RegistroSecurity.cell("  =1+1")',c),"'  =1+1");
});
