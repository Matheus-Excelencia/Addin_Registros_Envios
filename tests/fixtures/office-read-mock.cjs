/** Strict load/sync simulator: property reads before sync throw. No write API. */
function mockOffice(sheets,options={}){
 const trace=[];let pending=[],runs=0,syncs=0;
 const queue=f=>pending.push(f);
 const proxy=(data,allowed)=>{
  const loaded=new Set();
  const obj={load(fields){trace.push(['load',fields]);for(const f of fields.split(',')){if(!allowed.includes(f))throw Error('unsupported load '+f);queue(()=>loaded.add(f))}return obj}};
  for(const key of Object.keys(data)) Object.defineProperty(obj,key,{get(){if(!loaded.has(key))throw Error('not loaded '+key);return data[key]}});
  return obj;
 };
 const collection=(items,fields)=>{
  const obj=proxy({items},['items',...fields]);const load=obj.load;
  obj.load=(s)=>{for(const f of s.split(','))if(!fields.includes(f))throw Error('bad collection load');for(const item of items)item.load(s.split(',').map(f=>f.slice(6)).join(','));return load('items')};
  obj.getCount=()=>{trace.push(['count']);let ready=false;queue(()=>ready=true);return {get value(){if(!ready)throw Error('not synced');return items.length}}};return obj;
 };
 const range=(s,r,c,n,m,isNullObject=false)=>{
  const values=()=>Array.from({length:n},(_,i)=>Array.from({length:m},(_,j)=>s.rows[r+i-s.startRow]?.[c+j-s.startColumn]??''));
  const formats=()=>Array.from({length:n},(_,i)=>Array.from({length:m},(_,j)=>s.formats?.[r+i-s.startRow]?.[c+j-s.startColumn]??'General'));
  const x=proxy({rowIndex:r,columnIndex:c,rowCount:n,columnCount:m,isNullObject,values:undefined,numberFormat:undefined},['rowIndex','columnIndex','rowCount','columnCount','values','numberFormat','isNullObject']);
  // Office automatically exposes isNullObject after sync, including metadata loads.
  const obj={load(f){x.load(f);x.load('isNullObject');return obj}};
  for(const k of ['rowIndex','columnIndex','rowCount','columnCount','isNullObject'])Object.defineProperty(obj,k,{get(){return x[k]}});
  Object.defineProperty(obj,'values',{get(){void x.values;return options.badValues??values()}});
  Object.defineProperty(obj,'numberFormat',{get(){void x.numberFormat;return options.badFormats??formats()}});
  return obj;
 };
 const items=sheets.map(s=>{
  const x=proxy({id:s.id,name:s.name},['id','name']);
  x.tables=collection((s.tables??[]).map(t=>{const y=proxy({id:t.id,name:t.name,showHeaders:t.showHeaders??true,showTotals:t.showTotals??false},['id','name','showHeaders','showTotals']);y.getRange=()=>{trace.push(['tableRange',t.id]);return range(s,t.startRow,t.startColumn,t.rowCount,t.columnCount)};return y}),['items/id','items/name','items/showHeaders','items/showTotals']);
  x.getUsedRangeOrNullObject=(flag)=>{trace.push(['used',s.id,flag]);const width=s.rows.reduce((m,r)=>Math.max(m,r.length),0);return range(s,s.startRow,s.startColumn,s.rows.length,width,!s.rows.length||!width)};
  x.getRangeByIndexes=(r,c,n,m)=>{trace.push(['range',s.id,r,c,n,m]);return range(s,r,c,n,m)};
  return x;
 });
 return {trace,get runs(){return runs},probe:{isSetSupported(n,v){trace.push(['probe',n,v]);return options.supported!==false}},runner:{bindingKey(){return options.bindingKey?.()??'mock-instance'},async run(cb){runs++;if(options.error)throw options.error;pending=[];return cb({workbook:{worksheets:collection(items,['items/id','items/name'])},async sync(){trace.push(['sync']);const batch=pending;pending=[];for(const f of batch)f();options.onSync?.(++syncs)}})}}};
}
module.exports={mockOffice};
