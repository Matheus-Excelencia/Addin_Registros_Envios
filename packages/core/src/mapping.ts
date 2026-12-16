import type { FieldType, FieldDefinition, Result, WorkbookScope } from './workbook';
import { failure } from './errors';
import { inspectSheet, inspectTable, inspectWindow, validRegion, validMetadata, DISCOVERY_LIMITS, type InventoryReadPort, type ColumnCandidate } from './inventory';

/** MAP-002: in-memory drafts for demo or bound Office inventory, not publishable profiles. */
export interface DestinationSelection {
  readonly scope: WorkbookScope;
  readonly worksheetId: string;
  readonly tableId: string | null;
  readonly headerRow: number;
}
export interface MappingDestination extends DestinationSelection {
  readonly worksheetName: string;
  readonly tableName: string | null;
  readonly region: { readonly startRow:number; readonly startColumn:number; readonly rowCount:number; readonly columnCount:number };
  readonly columns: readonly ColumnCandidate[];
}
export interface DraftField extends FieldDefinition {
  readonly columnIndex: number;
  /** Explicit acknowledgement of an uncertain or different suggested type. */
  readonly reviewedType: boolean;
}
export interface MappingDraft {
  readonly destination: MappingDestination;
  readonly fields: readonly DraftField[];
  readonly state: 'draft' | 'confirmed';
}
export type MappingIssueCode = 'invalid-destination' | 'empty-form' | 'invalid-field' | 'duplicate-id' | 'duplicate-column' | 'unknown-column' | 'ambiguous-header' | 'review-type' | 'destination-changed';
export interface MappingIssue { readonly code:MappingIssueCode; readonly fieldId?:string; }
export const FIELD_TYPES: readonly FieldType[] = Object.freeze(['text','long-text','integer','decimal','currency','percent','date','time','boolean','single-choice','multi-choice']);
const nonempty=(x:unknown):x is string=>typeof x==='string'&&x.trim().length>0&&x.length<=1024;
const stableId=(x:unknown):x is string=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(x);
const validScope=(s:WorkbookScope):boolean=>!!s&&(s.kind==='demo'?stableId(s.id):s.kind==='office'&&typeof s.id==='string'&&/^[a-f0-9]{64}$/.test(s.id));
const sameScope=(a:WorkbookScope,b:WorkbookScope)=>a.kind===b.kind&&a.id===b.id;
const cloneColumn=(c:ColumnCandidate):ColumnCandidate=>({...c,alternatives:[...c.alternatives],formatKinds:[...c.formatKinds]});
function cloneDestination(d:MappingDestination):MappingDestination {
  return {...d,scope:{...d.scope},region:{...d.region},columns:d.columns.map(cloneColumn)};
}
/** Explicit row required; never accept a heuristic recommendation automatically. */
export async function selectDestination(port:InventoryReadPort,s:DestinationSelection):Promise<Result<MappingDestination>> {
  try {
    if(!validScope(s.scope)||!nonempty(s.worksheetId)||(s.tableId!==null&&!nonempty(s.tableId))||!Number.isSafeInteger(s.headerRow)||s.headerRow<0) return failure('invalid-input');
    const scope=await port.identify();if(!scope.ok)return scope;
    if(!sameScope(scope.value,s.scope))return failure('schema-changed');
    const meta=await port.describeSheet(s.worksheetId);if(!meta.ok)return meta;
    if(meta.value.id!==s.worksheetId||!validMetadata(meta.value))return failure('invalid-input');
    const table=s.tableId===null?null:meta.value.tables.find(t=>t.id===s.tableId);
    if(s.tableId!==null&&!table)return failure('invalid-input');
    const region=table??meta.value.used;
    if(!region||s.headerRow<region.startRow||s.headerRow>=region.startRow+region.rowCount)return failure('invalid-input');
    let candidate;
    if(table){const r=await inspectTable(port,s.worksheetId,table.id);if(!r.ok)return r;candidate=r.value.candidate;}
    else {const r=await inspectSheet(port,s.worksheetId);if(!r.ok)return r;candidate=r.value.candidates.find(c=>c.rowIndex===s.headerRow);
      if(!candidate){const w=await inspectWindow(port,{worksheetId:s.worksheetId,startRow:s.headerRow,startColumn:region.startColumn,rowCount:Math.min(DISCOVERY_LIMITS.rows,region.startRow+region.rowCount-s.headerRow),columnCount:Math.min(DISCOVERY_LIMITS.columns,region.columnCount)});if(!w.ok)return w;candidate=w.value.find(c=>c.rowIndex===s.headerRow);}}
    if(!candidate||candidate.rowIndex!==s.headerRow)return failure('invalid-input');
    const latest=await port.describeSheet(s.worksheetId);if(!latest.ok)return latest;
    const shape=(x:typeof meta.value)=>JSON.stringify([x.id,x.name,x.used,x.tables]);
    if(!validMetadata(latest.value)||shape(latest.value)!==shape(meta.value))return failure('schema-changed');
    const after=await port.identify();if(!after.ok)return after;
    if(!sameScope(after.value,s.scope))return failure('schema-changed');
    return {ok:true,value:cloneDestination({...s,worksheetName:meta.value.name,tableName:table?.name??null,region:{startRow:region.startRow,startColumn:region.startColumn,rowCount:region.rowCount,columnCount:region.columnCount},columns:candidate.columns})};
  }catch{return failure('unavailable');}
}
export function createDraft(destination:MappingDestination):MappingDraft {
  return {destination:cloneDestination(destination),fields:[],state:'draft'};
}
/** Replacing/reordering fields never changes IDs or bindings by implication. */
export function editDraft(draft:MappingDraft,fields:readonly DraftField[]):MappingDraft {
  return {destination:cloneDestination(draft.destination),fields:fields.map(f=>({...f})),state:'draft'};
}
export function validateDraft(draft:MappingDraft):readonly MappingIssue[] {
  const issues:MappingIssue[]=[];
  if(!draft)return [{code:'invalid-destination'}];
  const d=draft.destination;
  // Typed callers may still supply deserialized or malformed runtime values.
  if(!d||!d.scope||!d.region||!Array.isArray(d.columns)||!Array.isArray(draft.fields))return [{code:'invalid-destination'}];
  if(d.columns.some(c=>!c||!Number.isSafeInteger(c.columnIndex)||c.columnIndex<d.region.startColumn||c.columnIndex>=d.region.startColumn+d.region.columnCount||(c.header!==null&&!nonempty(c.header))||typeof c.duplicate!=='boolean'||!Array.isArray(c.formatKinds)||!Array.isArray(c.alternatives)))return [{code:'invalid-destination'}];
  if(!validScope(d.scope)||!nonempty(d.worksheetId)||!validRegion(d.region)||!Number.isSafeInteger(d.headerRow)||d.headerRow<d.region.startRow||d.headerRow>=d.region.startRow+d.region.rowCount||!d.columns.length||d.columns.length>DISCOVERY_LIMITS.columns||new Set(d.columns.map(c=>c.columnIndex)).size!==d.columns.length)issues.push({code:'invalid-destination'});
  if(draft.fields.length>DISCOVERY_LIMITS.columns)return [{code:'invalid-field'}];
  if(!draft.fields.length)issues.push({code:'empty-form'});
  const ids=new Set<string>(),columns=new Set<number>();
  for(const f of draft.fields){
    if(!f||typeof f!=='object'){issues.push({code:'invalid-field'});continue;}
    const issue=(code:MappingIssueCode)=>issues.push({code,fieldId:f.id});
    if(!stableId(f.id)||!nonempty(f.label)||!FIELD_TYPES.includes(f.type)||typeof f.required!=='boolean'||typeof f.reviewedType!=='boolean')issue('invalid-field');
    if(ids.has(f.id))issue('duplicate-id');ids.add(f.id);
    if(columns.has(f.columnIndex))issue('duplicate-column');columns.add(f.columnIndex);
    const c=d.columns.find(c=>c.columnIndex===f.columnIndex);
    if(!c||!Number.isSafeInteger(f.columnIndex)||f.columnIndex<d.region.startColumn||f.columnIndex>=d.region.startColumn+d.region.columnCount){issue('unknown-column');continue;}
    if(!c.header||c.duplicate)issue('ambiguous-header');
    if((c.type!==f.type||c.confidence==='low'||c.confidence==='none'||c.formatKinds.includes('unknown'))&&!f.reviewedType)issue('review-type');
  }
  return issues;
}
/** Structural comparison, NOT a schema signature or write authorization.
 * Row count can grow normally; changes in column layout, names or header row require review. */
function layout(d:MappingDestination):string {
  return JSON.stringify([d.scope.kind,d.scope.id,d.worksheetId,d.worksheetName,d.tableId,d.tableName,d.headerRow,d.region.startRow,d.region.startColumn,d.region.columnCount,d.columns.map(c=>[c.columnIndex,c.header,c.duplicate])]);
}
export async function confirmDraft(port:InventoryReadPort,draft:MappingDraft):Promise<Result<MappingDraft>> {
  if(validateDraft(draft).length)return failure('invalid-input');
  // Snapshot before awaiting the adapter; callers cannot mutate the pending confirmation.
  draft=editDraft(draft,draft.fields);
  const current=await selectDestination(port,draft.destination);
  if(!current.ok)return current.code==='invalid-input'?failure('schema-changed'):current;
  if(layout(current.value)!==layout(draft.destination))return failure('schema-changed');
  // Acknowledgement applies to the observed suggestion, not an altered format.
  for(const f of draft.fields){
    const before=draft.destination.columns.find(c=>c.columnIndex===f.columnIndex);
    const after=current.value.columns.find(c=>c.columnIndex===f.columnIndex);
    const evidence=(c:ColumnCandidate|undefined)=>JSON.stringify(c&&[c.type,c.formatKinds.slice().sort(),c.alternatives.slice().sort(),c.confidence==='low'||c.confidence==='none']);
    if(evidence(before)!==evidence(after))return failure('schema-changed');
  }
  const updated=editDraft(createDraft(current.value),draft.fields);
  if(validateDraft(updated).length)return failure('schema-changed');
  return {ok:true,value:{...updated,state:'confirmed'}};
}

/** Human-readable diagnostics; no raw host data or exception messages. */
export function mappingMessage(code:MappingIssueCode):string {
  const messages:Record<MappingIssueCode,string>={'invalid-destination':'Selecione um destino válido.','empty-form':'Adicione pelo menos uma pergunta.','invalid-field':'Confira o nome e o tipo da pergunta.','duplicate-id':'Identificador repetido. Recrie a pergunta.','duplicate-column':'Esta coluna já recebe outra pergunta.','unknown-column':'Selecione uma coluna disponível.','ambiguous-header':'Escolha uma coluna com cabeçalho único e preenchido.','review-type':'Confira e confirme o tipo escolhido.','destination-changed':'A estrutura mudou. Revise o destino.'};
  return messages[code];
}
/** Local sequence, scoped to a draft editor. Deleted IDs are never reused in that editor. */
export function createFieldIdSequence():()=>string {let next=0;return ()=> 'field-'+(++next);}
