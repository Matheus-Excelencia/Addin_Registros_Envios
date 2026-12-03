'use strict';
const {workbook}=require('./explorer-data.cjs');
const {selectDestination,createDraft,editDraft,validateDraft,confirmDraft,mappingMessage}=require('../foundation-dist/core/src/mapping.js');
const {failureMessage}=require('../foundation-dist/core/src/errors.js');
async function checkMapping(body){
 if(!body||typeof body!=='object'||!Array.isArray(body.fields)||body.fields.length>64||!body.selection||typeof body.selection!=='object')return {ok:false,message:'Confira a configuração.'};
 const s=body.selection;
 if(typeof s.worksheetId!=='string'||(s.tableId!==null&&typeof s.tableId!=='string')||!Number.isSafeInteger(s.headerRow))return {ok:false,message:'Selecione um destino válido.'};
 const port=workbook();
 const dest=await selectDestination(port,{scope:{kind:'demo',id:'explorer-demo'},worksheetId:s.worksheetId,tableId:s.tableId,headerRow:s.headerRow});
 if(!dest.ok)return {ok:false,message:failureMessage(dest.code)};
 if(body.fields.some(f=>!f||typeof f!=='object'||typeof f.id!=='string'||typeof f.label!=='string'||typeof f.type!=='string'||typeof f.required!=='boolean'||typeof f.reviewedType!=='boolean'||!Number.isSafeInteger(f.columnIndex)))return {ok:false,message:'Confira os campos.'};
 const fields=body.fields.map(({id,label,type,required,reviewedType,columnIndex})=>({id,label,type,required,reviewedType,columnIndex}));
 const draft=editDraft(createDraft(dest.value),fields);
 const issues=validateDraft(draft);
 if(issues.length)return {ok:false,message:'Revise as perguntas.',issues:issues.map(i=>({...i,message:mappingMessage(i.code)}))};
 const result=await confirmDraft(port,draft);
 return result.ok?{ok:true,value:result.value}:{ok:false,message:failureMessage(result.code)};
}
module.exports={checkMapping};
