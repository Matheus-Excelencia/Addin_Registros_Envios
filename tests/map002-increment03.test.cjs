'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {explore}=require('../scripts/explorer-data.cjs');
const source=fs.readFileSync('local-demo/builder.js','utf8');
// Minimal DOM harness executes actual event handlers; not a real browser or accessibility audit.
function harness(){
 class Node{
  constructor(tag='div'){this.tagName=tag;this.children=[];this.value='';this.hidden=false;this.disabled=false;this.textContent='';this.dataset={};this.options=this.children}
  append(...nodes){this.children.push(...nodes);if(this.tagName==='select'&&this.children.length===nodes.length)this.value=this.children[0].value}
  prepend(...nodes){this.children.unshift(...nodes)}
  replaceChildren(...nodes){this.children.length=0;this.children.push(...nodes);if(this.tagName==='select')this.value=nodes[0]?.value||''}
  setAttribute(){} focus(){} querySelector(tag){return this.children.find(n=>n.tagName===tag)}
 }
 const ids=new Map();for(const id of ['sheet','table','header'])ids.set(id,new Node('select'));
 const sample=new Node('table');sample.append(new Node('thead'),new Node('tbody'));ids.set('destination-samples',sample);
 const get=id=>{if(!ids.has(id))ids.set(id,new Node());return ids.get(id)};
 let allow=true,prompts=0;const listeners={};
 const ctx={document:{getElementById:get,createElement:t=>new Node(t),documentElement:new Node()},localStorage:{getItem:()=>null,setItem(){}},window:{confirm:()=>{prompts++;return allow},addEventListener:(k,v)=>listeners[k]=v},URLSearchParams,fetch:async url=>({ok:true,json:()=>explore(new URL(url,'http://127.0.0.1').searchParams)})};
 vm.runInNewContext(source,ctx);
 const settle=async()=>{for(let i=0;i<5;i++)await new Promise(r=>setImmediate(r))};
 return {get,settle,setAllow:v=>allow=v,prompts:()=>prompts,listeners};
}
test('destination preview shows offset headers and preserves zero false and leading zeros',async()=>{const h=harness();await h.settle();const rows=h.get('destination-columns').children;assert.equal(rows[0].children[0].textContent,'B');assert.equal(rows[0].children[1].textContent,'ID Registro');const samples=h.get('destination-samples').querySelector('tbody').children;assert.equal(samples[0].children[0].textContent,'0001');assert.equal(samples[1].children[2].textContent,'0');assert.equal(samples[1].children[5].textContent,'Não');assert.equal(h.get('choose').disabled,false)});
test('changing header refreshes actual sample, not previous header data',async()=>{const h=harness();await h.settle();h.get('header').value='2';h.get('header').onchange();await h.settle();assert.equal(h.get('destination-columns').children[0].children[1].textContent,'Relatório fictício');assert.equal(h.get('destination-samples').querySelector('tbody').children[0].children[0].textContent,'ID Registro')});
test('cancel sheet change preserves draft and restores selectors; accepting clears it',async()=>{const h=harness();await h.settle();h.get('choose').onclick();h.get('add').onclick();assert.equal(h.get('fields').children.length,1);h.setAllow(false);h.get('sheet').value='sms';h.get('sheet').onchange();assert.equal(h.get('sheet').value,'email');assert.equal(h.get('fields').children.length,1);assert.equal(h.prompts(),1);h.setAllow(true);h.get('sheet').value='sms';h.get('sheet').onchange();await h.settle();assert.equal(h.get('fields').children.length,0);assert.equal(h.get('editing').hidden,true);h.get('table').value='turnos';h.get('table').onchange();await h.settle();assert.equal(h.get('destination-columns').children[0].children[0].textContent,'E');assert.equal(h.get('destination-columns').children[0].children[1].textContent,'Turno')});
test('cancel header change and repeated confirmation retain questions; unload warns only with draft',async()=>{const h=harness();await h.settle();h.get('choose').onclick();h.get('add').onclick();h.get('choose').onclick();assert.equal(h.get('fields').children.length,1);assert.equal(h.prompts(),0);h.setAllow(false);h.get('header').value='2';h.get('header').onchange();assert.equal(h.get('header').value,'3');assert.equal(h.get('fields').children.length,1);let warned=false;h.listeners.beforeunload({preventDefault(){warned=true}});assert.equal(warned,true)});
test('cancel table change preserves draft and sample',async()=>{const h=harness();await h.settle();h.get('sheet').value='sms';h.get('sheet').onchange();await h.settle();h.get('table').value='envios';h.get('table').onchange();await h.settle();h.get('choose').onclick();h.get('add').onclick();h.setAllow(false);h.get('table').value='turnos';h.get('table').onchange();assert.equal(h.get('table').value,'envios');assert.equal(h.get('fields').children.length,1);assert.equal(h.get('destination-columns').children[0].children[0].textContent,'A')});
test('preview uses bounded actual data and table geometry',async()=>{const r=await explore(new URLSearchParams({sheet:'sms',table:'turnos',header:'0'}));assert.equal(r.ok,true);assert.equal(r.value.selected.columns[0].columnIndex,4);assert.equal(r.value.preview[0][0],'Manhã');assert.ok(r.value.preview.length<=5);assert.ok(r.value.preview.every(row=>row.length<=12))});
