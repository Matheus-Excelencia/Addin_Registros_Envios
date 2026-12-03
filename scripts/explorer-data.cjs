'use strict';
// Local-only bridge to the compiled domain. No data from the HTTP request except validated selections.
const {FictionalWorkbook}=require('../foundation-dist/demo-adapter/src/inventory.js');
const {inventoryWorkbook,inspectSheet,inspectTable,DISCOVERY_LIMITS}=require('../foundation-dist/core/src/inventory.js');
const {failureMessage}=require('../foundation-dist/core/src/errors.js');
const fixtures=[
 {id:'email',name:'Email',startRow:2,startColumn:1,rows:[['Relatório fictício'],['ID Registro','Empresa','Quantidade','Valor','Data','Ativo'],['0001','Exemplo A',2,150.5,46357,true],['0002','Exemplo B',0,0,46358,false],['0003','Exemplo C',4,230,46359,true]],formats:[[],[],[null,null,'0','"R$" 0.00','dd/mm/yyyy'],[null,null,'0','"R$" 0.00','dd/mm/yyyy'],[null,null,'0','"R$" 0.00','dd/mm/yyyy']]},
 {id:'sms',name:'SMS',startRow:0,startColumn:0,rows:[['ID Registro','Quantidade','Taxa',null,'Turno','Horário','Duração'],['S001',5,.25,null,'Manhã',.5,1.5],['S002',3,.5,null,'Tarde',.75,2],['S003',0,0,null,'Noite',.9,1]],formats:[[],[null,'0','0%',null,null,'hh:mm','[h]:mm'],[null,'0','0%',null,null,'hh:mm','[h]:mm'],[null,'0','0%',null,null,'hh:mm','[h]:mm']],tables:[{id:'envios',name:'Envios',startRow:0,startColumn:0,rowCount:4,columnCount:3},{id:'turnos',name:'Turnos',startRow:0,startColumn:4,rowCount:4,columnCount:3}]},
 {id:'ambiguous',name:'Cabeçalhos ambíguos',startRow:0,startColumn:0,rows:[['Nome',' nome ',null,'Misto'],['Exemplo A','A',null,1],['Exemplo B','B',null,'texto'],['Exemplo C','C',null,true]]},
 {id:'wide',name:'Intervalo extenso',startRow:0,startColumn:0,rows:[['ID','Quantidade'],...Array.from({length:40},(_,i)=>['F'+(i+1),i])]},
 {id:'empty',name:'Planilha vazia',startRow:0,startColumn:0,rows:[]}
];
const workbook=()=>new FictionalWorkbook('explorer-demo',fixtures);
const fail=code=>({ok:false,code,message:failureMessage(code)});
const result=r=>r.ok?r:fail(r.code);
async function explore(params){
 if(params.get('scenario')==='failure')return fail('unavailable');
 const port=workbook(),sheet=params.get('sheet'),table=params.get('table');
 if(!sheet)return table?fail('invalid-input'):result(await inventoryWorkbook(port));
 const r=table?await inspectTable(port,sheet,table):await inspectSheet(port,sheet);
 if(!r.ok)return fail(r.code);
 const meta=await port.describeSheet(sheet);if(!meta.ok)return fail(meta.code);
 const candidates=table?(r.value.candidate?[r.value.candidate]:[]):r.value.candidates;
 const region=table?r.value.table:meta.value.used;
 const requested=params.get('header');
 if(requested!==null&&(!/^\d{1,7}$/.test(requested)||!candidates.some(c=>c.rowIndex===Number(requested))))return fail('invalid-input');
 const candidate=requested===null?(candidates[0]??null):candidates.find(c=>c.rowIndex===Number(requested));
 let preview=[];
 if(candidate&&region){
  const n=Math.min(5,region.startRow+region.rowCount-candidate.rowIndex-1);
  if(n>0){const p=await port.preview({worksheetId:sheet,startRow:candidate.rowIndex+1,startColumn:region.startColumn,rowCount:n,columnCount:Math.min(12,region.columnCount,DISCOVERY_LIMITS.columns)});if(!p.ok)return fail(p.code);preview=p.value;}
 }
 return {ok:true,value:{metadata:meta.value,region,candidates,selected:candidate,preview,truncated:r.value.truncated,requiresConfirmation:true}};
}
module.exports={explore,workbook};