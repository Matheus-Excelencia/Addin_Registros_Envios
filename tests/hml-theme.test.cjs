'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('homologacao/hml/theme.js','utf8');
function mount({saved=null,dark=false,denied=false}={}){
 const root={dataset:{}},writes=[],button={hidden:true,setAttribute(k,v){this[k]=v},addEventListener(k,fn){this[k]=fn}};
 const storage={getItem(k){assert.equal(k,'registra.hml.theme');if(denied)throw Error('denied');return saved},setItem(k,v){if(denied)throw Error('denied');writes.push([k,v])}};
 vm.runInNewContext(source,{document:{documentElement:root,getElementById(id){assert.equal(id,'theme-toggle');return button}},window:{matchMedia(){return {matches:dark}}},localStorage:storage});
 return {root,button,writes};
}
test('HML theme uses system fallback, toggles and stores only visual preference',()=>{
 const {root,button,writes}=mount({dark:true});assert.equal(root.dataset.theme,'dark');assert.equal(button.hidden,false);button.click();assert.equal(root.dataset.theme,'light');assert.deepEqual(writes,[['registra.hml.theme','light']]);assert.equal(button['aria-label'],'Ativar tema escuro');
});
test('HML theme restores valid preference and tolerates unavailable storage',()=>{
 assert.equal(mount({saved:'light',dark:true}).root.dataset.theme,'light');
 assert.equal(mount({saved:'invalid',dark:true}).root.dataset.theme,'dark');
 const {root,button,writes}=mount({denied:true});button.click();assert.equal(root.dataset.theme,'dark');assert.deepEqual(writes,[]);
});
test('HML theme has no Office, workbook or network access',()=>{
 assert.doesNotMatch(source,/\b(?:Office|Excel|fetch|XMLHttpRequest|sendBeacon|sessionStorage|innerHTML|getAccessToken)\s*[.(]/);
 const html=fs.readFileSync('homologacao/hml/taskpane.html','utf8');assert.match(html,/src="\.\/theme\.js"/);
});
