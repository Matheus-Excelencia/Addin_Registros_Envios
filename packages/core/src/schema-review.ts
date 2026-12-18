import type { Result } from './workbook';
import { failure } from './errors';
import type { InventoryReadPort } from './inventory';
import { selectDestination, createDraft, editDraft, confirmDraft, type DraftField } from './mapping';
import { canonicalSchema, compareSchemas, snapshotDraft, revalidateSchema, type SchemaSnapshot, type SchemaColumn } from './schema';

export interface QuestionDiagnostic {
  readonly fieldId: string;
  readonly original: SchemaColumn;
  readonly current: SchemaColumn | null;
  readonly affected: boolean;
}
export interface ReviewChoice { readonly fieldId:string; readonly columnIndex:number; readonly reviewedType:boolean; }
const sameDestination=(a:SchemaSnapshot,b:SchemaSnapshot)=>a.scope===b.scope&&a.workbookId===b.workbookId&&a.worksheetId===b.worksheetId&&a.tableId===b.tableId;
const evidence=(c:SchemaColumn|null)=>JSON.stringify(c&&[c.index,c.header,c.inferredType,[...new Set(c.formats)].sort()]);
/** Compare positions, not suggestions. Never select a replacement on behalf of the user. */
export function diagnoseQuestions(original:SchemaSnapshot,current:SchemaSnapshot):Result<readonly QuestionDiagnostic[]> {
  if(!canonicalSchema(original).ok||!canonicalSchema(current).ok||!sameDestination(original,current))return failure('invalid-input');
  const moved=original.startRow!==current.startRow||original.headerRow!==current.headerRow||original.worksheetName!==current.worksheetName||original.tableName!==current.tableName;
  return {ok:true,value:original.bindings.map(b=>{
    const old=original.columns.find(c=>c.index===b.columnIndex)!;
    const now=current.columns.find(c=>c.index===b.columnIndex)??null;
    return {fieldId:b.fieldId,original:{...old,formats:[...old.formats]},current:now?{...now,formats:[...now.formats]}:null,affected:moved||evidence(old)!==evidence(now)};
  })};
}
/** Every question requires a deliberate choice; no implicit carry-over, no type coercion.
 * Recheck the exact displayed structure, then confirm the draft and revalidate twice. */
export async function reviewBindings(port:InventoryReadPort,original:SchemaSnapshot,shown:SchemaSnapshot,fields:readonly DraftField[],choices:readonly ReviewChoice[]):Promise<Result<SchemaSnapshot>> {
  try{
    if(!diagnoseQuestions(original,shown).ok||!Array.isArray(fields)||!Array.isArray(choices)||fields.length!==original.bindings.length||choices.length!==fields.length)return failure('invalid-input');
    const old=structuredCopy(original),displayed=structuredCopy(shown);
    const selected=new Map<string,ReviewChoice>();
    for(const c of choices){
      if(!c||typeof c.fieldId!=='string'||!Number.isSafeInteger(c.columnIndex)||c.reviewedType!==true||selected.has(c.fieldId)||!displayed.columns.some(x=>x.index===c.columnIndex))return failure('invalid-input');
      selected.set(c.fieldId,{...c});
    }
    const revised:DraftField[]=[];
    const seen=new Set<string>(),columns=new Set<number>();
    for(const f of fields){
      const b=old.bindings.find(x=>x.fieldId===f.id),c=selected.get(f.id);
      if(!b||!c||seen.has(f.id)||columns.has(c.columnIndex)||f.columnIndex!==b.columnIndex||f.type!==b.type)return failure('invalid-input');
      seen.add(f.id);columns.add(c.columnIndex);revised.push({...f,columnIndex:c.columnIndex,reviewedType:c.reviewedType});
    }
    const d=await selectDestination(port,{scope:{kind:old.scope,id:old.workbookId},worksheetId:old.worksheetId,tableId:old.tableId,headerRow:displayed.headerRow});
    if(!d.ok)return d;
    const confirmed=await confirmDraft(port,editDraft(createDraft(d.value),revised));
    if(!confirmed.ok)return confirmed;
    const snapshot=snapshotDraft(confirmed.value);
    if(!snapshot.ok)return snapshot;
    // Bindings intentionally differ; compare all other evidence against what was shown.
    if(!compareSchemas({...displayed,bindings:snapshot.value.bindings},snapshot.value).compatible)return failure('schema-changed');
    const check=await revalidateSchema(port,snapshot.value);
    return check.status==='compatible'?snapshot:failure('schema-changed');
  }catch{return failure('invalid-input');}
}
function structuredCopy(s:SchemaSnapshot):SchemaSnapshot {
  return {...s,columns:s.columns.map(c=>({...c,formats:[...c.formats]})),bindings:s.bindings.map(b=>({...b}))};
}
