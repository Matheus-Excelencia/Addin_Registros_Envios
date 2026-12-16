'use strict';
const {FictionalWorkbook}=require('../foundation-dist/demo-adapter/src/inventory.js');
const {captureSchema,revalidateSchema,schemaMessage,observationMessage}=require('../foundation-dist/core/src/schema.js');
const {diagnoseQuestions,reviewBindings}=require('../foundation-dist/core/src/schema-review.js');
const selection={scope:{kind:'demo',id:'review-demo'},worksheetId:'email',tableId:null,headerRow:0};
const fields=[{id:'empresa',label:'Empresa',type:'text',required:true,reviewedType:false,columnIndex:0},{id:'valor',label:'Valor negociado',type:'currency',required:true,reviewedType:false,columnIndex:1},{id:'data',label:'Data do registro',type:'date',required:true,reviewedType:false,columnIndex:2}];
const scenarios=['normal','growth','insert','rename','reorder','remove','format','duplicate','failure','workbook'];
function fixture(s){
 let rows=[['Empresa','Valor','Data'],['Exemplo A',100,46357],['Exemplo B',200,46358],['Exemplo C',300,46359]],fmt=[null,'"R$" 0.00','dd/mm/yyyy'];
 if(s==='growth')rows.push(['Exemplo D',400,46360]);
 if(s==='insert'){rows=rows.map((r,i)=>[r[0],i?'0001':'Protocolo',r[1],r[2]]);fmt=[null,null,...fmt.slice(1)]}
 if(s==='rename')rows[0][1]='Valor acordado';
 if(s==='reorder'){rows=rows.map(r=>[r[1],r[0],r[2]]);fmt=[fmt[1],fmt[0],fmt[2]]}
 if(s==='remove'){rows=rows.map(r=>[r[0],r[2]]);fmt=[null,fmt[2]]}
 if(s==='format')fmt[1]='0%';
 if(s==='duplicate')rows[0][1]='Empresa';
 const w=new FictionalWorkbook(s==='workbook'?'other':'review-demo',[{id:'email',name:'Email',startRow:0,startColumn:0,rows,formats:rows.map((_,i)=>i?fmt:[])}]);
 if(s==='failure')w.preview=async()=>({ok:false,code:'unavailable'});
 return w;
}
async function schemaDemo(body){
 if(!body||!scenarios.includes(body.scenario)||!['inspect','review'].includes(body.action))return {ok:false,message:'Selecione um cenário válido.'};
 const base=await captureSchema(fixture('normal'),selection,fields);
 if(!base.ok)return {ok:false,message:'Configuração original indisponível.'};
 const port=fixture(body.scenario),check=await revalidateSchema(port,base.value);
 const messages=check.issues.map(i=>check.status==='blocked'?observationMessage(i.code):schemaMessage(i.code));
 if(check.status==='blocked')return {ok:true,status:check.status,messages,original:base.value,fields};
 // Build a display-only snapshot from the observed fixture. Use explicit synthetic probe
 // binding to a surviving column; it is never returned as a repaired user binding.
 const meta=await port.describeSheet('email');
 if(!meta.ok||!meta.value.used)return {ok:false,message:'Destino indisponível.'};
 const probe={...fields[0],id:'probe',columnIndex:meta.value.used.startColumn,reviewedType:true};
 const current=await captureSchema(port,selection,[probe]);
 if(!current.ok)return {ok:false,message:'Não foi possível mostrar a estrutura.'};
 const diagnostics=diagnoseQuestions(base.value,current.value);
 if(!diagnostics.ok)return {ok:false,message:'Não foi possível comparar os vínculos.'};
 const result={ok:true,status:check.status,messages,original:base.value,current:current.value,diagnostics:diagnostics.value,fields};
 if(body.action==='inspect')return result;
 if(check.status!=='incompatible')return {ok:false,message:'Não há revisão pendente.'};
 if(!Array.isArray(body.choices)||body.choices.length!==fields.length||body.choices.some(c=>!c||c.reviewedType!==true))return {ok:false,message:'Escolha todas as colunas.'};
 const revised=await reviewBindings(port,base.value,current.value,fields,body.choices);
 return revised.ok?{...result,status:'reviewed',revised:revised.value,message:'Vínculos revisados e estrutura revalidada. Nada foi gravado.'}:{...result,message:'Revise as escolhas: colunas únicas, tipos e confirmação explícita são necessários.'};
}
module.exports={schemaDemo};
