import type { Result, FieldType, FailureCode, WorkbookScope } from './workbook';
import { failure } from './errors';
import { DISCOVERY_LIMITS, validRegion, validMetadata, inspectWindow, inspectTable, type InventoryReadPort, type InferredType, type HeaderCandidate } from './inventory';
import type { NumberFormatKind } from './number-format';
import { selectDestination, validateDraft, createDraft, editDraft, FIELD_TYPES, type DestinationSelection, type MappingDraft, type DraftField } from './mapping';

/** MAP-003 v1: structural evidence, not authorization or a write token. */
export const SCHEMA_VERSION = 1 as const;
export const SCHEMA_LIMITS = Object.freeze({ columns: DISCOVERY_LIMITS.columns, fields: DISCOVERY_LIMITS.columns, canonicalChars: 262144, revalidationPasses: 2 });
export interface SchemaColumn {
  readonly index: number;
  readonly header: string;
  readonly normalizedHeader: string;
  readonly inferredType: InferredType;
  readonly formats: readonly NumberFormatKind[];
}
export interface SchemaBinding {
  readonly fieldId: string;
  readonly columnIndex: number;
  readonly type: FieldType;
}
export interface SchemaSnapshot {
  readonly version: typeof SCHEMA_VERSION;
  readonly scope: WorkbookScope['kind'];
  readonly workbookId: string;
  readonly worksheetId: string;
  readonly worksheetName: string;
  readonly tableId: string | null;
  readonly tableName: string | null;
  readonly startRow: number;
  readonly startColumn: number;
  readonly headerRow: number;
  readonly columnCount: number;
  readonly columns: readonly SchemaColumn[];
  readonly bindings: readonly SchemaBinding[];
}
export type SchemaIssueCode = 'unsupported-version' | 'invalid-snapshot' | 'workbook-changed' | 'worksheet-changed' | 'table-changed' | 'geometry-changed' | 'column-added' | 'column-removed' | 'header-changed' | 'type-changed' | 'format-changed' | 'binding-changed';
export interface SchemaIssue { readonly code: SchemaIssueCode; readonly columnIndex?: number; }
export interface SchemaComparison { readonly compatible: boolean; readonly issues: readonly SchemaIssue[]; }
const text = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0 && v.length <= DISCOVERY_LIMITS.textLength;
const id = (v: unknown): v is string => typeof v === 'string' && /^[A-Za-z0-9_-]{1,128}$/.test(v);
const validScope = (kind:unknown, value:unknown):boolean => kind==='demo'?id(value):kind==='office'&&typeof value==='string'&&/^[a-f0-9]{64}$/.test(value);
const normalize = (v: string) => v.normalize('NFKC').trim().toLowerCase();
const types: readonly InferredType[] = ['empty','text','integer','decimal','boolean','mixed','currency','percent','date','time','datetime','duration'];
const formats: readonly NumberFormatKind[] = ['number','currency','percent','date','time','datetime','duration','unknown'];
const ordered = <T extends string>(values: readonly T[]): T[] => [...new Set(values)].sort();
const byId = (a: SchemaBinding,b: SchemaBinding) => a.fieldId < b.fieldId ? -1 : a.fieldId > b.fieldId ? 1 : 0;

/** Reject incomplete width and ambiguous headers, including unbound columns. */
export function snapshotDraft(draft: MappingDraft): Result<SchemaSnapshot> {
  try {
    if(draft.state !== 'confirmed' || validateDraft(draft).length) return failure('invalid-input');
    return fromDraft(draft);
  }catch{return failure('invalid-input');}
}
function fromDraft(draft: MappingDraft): Result<SchemaSnapshot> {
  const d=draft.destination;
  if(!validScope(d.scope.kind,d.scope.id)||d.region.columnCount>SCHEMA_LIMITS.columns||d.columns.length!==d.region.columnCount||!validRegion(d.region))return failure('invalid-input');
  const columns: SchemaColumn[]=[];
  const seen=new Set<string>();
  for(let i=0;i<d.columns.length;i++){
    const c=d.columns[i];
    if(!c||c.columnIndex!==d.region.startColumn+i||!text(c.header)||c.duplicate||!types.includes(c.type)||!Array.isArray(c.formatKinds)||c.formatKinds.length>formats.length||c.formatKinds.some(f=>!formats.includes(f)))return failure('invalid-input');
    const key=normalize(c.header);
    if(!text(key)||seen.has(key))return failure('invalid-input');
    seen.add(key);
    columns.push({index:c.columnIndex,header:c.header,normalizedHeader:key,inferredType:c.type,formats:ordered(c.formatKinds)});
  }
  const s:SchemaSnapshot={version:SCHEMA_VERSION,scope:d.scope.kind,workbookId:d.scope.id,worksheetId:d.worksheetId,worksheetName:d.worksheetName,tableId:d.tableId,tableName:d.tableName,startRow:d.region.startRow,startColumn:d.region.startColumn,headerRow:d.headerRow,columnCount:d.region.columnCount,columns,bindings:draft.fields.map(f=>({fieldId:f.id,columnIndex:f.columnIndex,type:f.type})).sort(byId)};
  return canonicalSchema(s).ok?{ok:true,value:s}:failure('invalid-input');
}

/** Fixed positional encoding, no locale-dependent sort, no record values or labels.
 * Full canonical text is compared in v1; no digest or persistence. */
export function canonicalSchema(s: SchemaSnapshot): Result<string> {
  try{
    if(!s||s.version!==SCHEMA_VERSION||!validScope(s.scope,s.workbookId)||!text(s.worksheetId)||!text(s.worksheetName)||
       (s.tableId===null?s.tableName!==null:!text(s.tableId)||!text(s.tableName))||
       !Number.isSafeInteger(s.headerRow)||s.headerRow<s.startRow||s.headerRow>=1048576||
       !validRegion({startRow:s.startRow,startColumn:s.startColumn,rowCount:1,columnCount:s.columnCount})||
       s.columnCount>SCHEMA_LIMITS.columns||!Array.isArray(s.columns)||s.columns.length!==s.columnCount||
       !Array.isArray(s.bindings)||!s.bindings.length||s.bindings.length>SCHEMA_LIMITS.fields)return failure('invalid-input');
    if(s.tableId!==null&&s.headerRow!==s.startRow)return failure('invalid-input');
    const names=new Set<string>(), indices=new Set<number>(), ids=new Set<string>(), bound=new Set<number>();
    const columns=Array.from(s.columns,(c,i)=>{
      if(!c||c.index!==s.startColumn+i||!text(c.header)||!text(c.normalizedHeader)||c.normalizedHeader!==normalize(c.header)||names.has(c.normalizedHeader)||!types.includes(c.inferredType)||!Array.isArray(c.formats)||c.formats.length>formats.length||Array.from(c.formats).some(f=>typeof f!=='string'||!formats.includes(f as NumberFormatKind)))throw Error('invalid');
      names.add(c.normalizedHeader);indices.add(c.index);
      return [c.index,c.header,c.normalizedHeader,c.inferredType,ordered(c.formats)];
    });
    const bindings=Array.from(s.bindings,b=>{
      if(!b||!id(b.fieldId)||ids.has(b.fieldId)||!indices.has(b.columnIndex)||bound.has(b.columnIndex)||!FIELD_TYPES.includes(b.type))throw Error('invalid');
      ids.add(b.fieldId);bound.add(b.columnIndex);return {fieldId:b.fieldId,columnIndex:b.columnIndex,type:b.type};
    }).sort(byId).map(b=>[b.fieldId,b.columnIndex,b.type]);
    const value=JSON.stringify([SCHEMA_VERSION,s.scope,s.workbookId,s.worksheetId,s.worksheetName,s.tableId,s.tableName,s.startRow,s.startColumn,s.headerRow,s.columnCount,columns,bindings]);
    return value.length<=SCHEMA_LIMITS.canonicalChars?{ok:true,value}:failure('invalid-input');
  }catch{return failure('invalid-input');}
}
export function compareSchemas(expected:SchemaSnapshot,current:SchemaSnapshot):SchemaComparison {
  const fail=(code:SchemaIssueCode):SchemaComparison=>({compatible:false,issues:[{code}]});
  if(!expected||!current)return fail('invalid-snapshot');
  if(expected.version!==SCHEMA_VERSION||current.version!==SCHEMA_VERSION)return fail('unsupported-version');
  const a=canonicalSchema(expected),b=canonicalSchema(current);
  if(!a.ok||!b.ok)return fail('invalid-snapshot');
  if(expected.scope!==current.scope||expected.workbookId!==current.workbookId)return fail('workbook-changed');
  if(expected.worksheetId!==current.worksheetId||expected.worksheetName!==current.worksheetName)return fail('worksheet-changed');
  if(expected.tableId!==current.tableId||expected.tableName!==current.tableName)return fail('table-changed');
  if(a.value===b.value)return {compatible:true,issues:[]};
  const issues:SchemaIssue[]=[];
  if(expected.startRow!==current.startRow||expected.startColumn!==current.startColumn||expected.headerRow!==current.headerRow||expected.columnCount!==current.columnCount)issues.push({code:'geometry-changed'});
  const old=new Map(expected.columns.map(c=>[c.index,c])), now=new Map(current.columns.map(c=>[c.index,c]));
  for(const c of expected.columns){
    const n=now.get(c.index);
    if(!n){issues.push({code:'column-removed',columnIndex:c.index});continue;}
    if(c.header!==n.header)issues.push({code:'header-changed',columnIndex:c.index});
    if(c.inferredType!==n.inferredType)issues.push({code:'type-changed',columnIndex:c.index});
    if(JSON.stringify(ordered(c.formats))!==JSON.stringify(ordered(n.formats)))issues.push({code:'format-changed',columnIndex:c.index});
  }
  for(const c of current.columns)if(!old.has(c.index))issues.push({code:'column-added',columnIndex:c.index});
  const bindingKey=(s:SchemaSnapshot)=>JSON.stringify([...s.bindings].sort(byId).map(f=>[f.fieldId,f.columnIndex,f.type]));
  if(bindingKey(expected)!==bindingKey(current))issues.push({code:'binding-changed'});
  return {compatible:false,issues:issues.length?issues:[{code:'invalid-snapshot'}]};
}
/** Bounded read using MAP-001/002. Captures evidence, not a confirmed profile.
 * Type review is a separate MAP-002 decision; changed types must remain observable. */
export async function captureSchema(port:InventoryReadPort,selection:DestinationSelection,fields:readonly DraftField[]):Promise<Result<SchemaSnapshot>> {
  try{
    if(!validScope(selection.scope.kind,selection.scope.id)||!Array.isArray(fields)||!fields.length||fields.length>SCHEMA_LIMITS.fields)return failure('invalid-input');
    const copied=fields.map(f=>({...f}));
    const selected=await selectDestination(port,{...selection,scope:{...selection.scope}});
    if(!selected.ok)return selected;
    const draft=editDraft(createDraft(selected.value),copied);
    if(validateDraft(draft).some(i=>i.code!=='review-type'))return failure('invalid-input');
    return fromDraft(draft);
  }catch{return failure('unavailable');}
}
/** Independent observation: missing bindings must not hide structural divergence. */
export type ObservationIssueCode = 'invalid-baseline' | 'identity-mismatch' | 'destination-missing' | 'invalid-metadata' | 'width-limit' | 'header-unavailable' | 'ambiguous-header' | 'read-failed' | 'unstable-observation' | 'binding-unavailable';
export interface ObservationIssue { readonly code: ObservationIssueCode; readonly cause?: FailureCode; }
export type RevalidationResult =
  | { readonly status: 'compatible'; readonly issues: readonly [] }
  | { readonly status: 'incompatible'; readonly issues: readonly SchemaIssue[] }
  | { readonly status: 'blocked'; readonly issues: readonly ObservationIssue[] };
type Observation = { readonly ok:true; readonly snapshot:SchemaSnapshot; readonly missingBindings:boolean } | { readonly ok:false; readonly issue:ObservationIssue };
const safeCause=(v:unknown):FailureCode=>v==='permission-denied'||v==='invalid-input'||v==='schema-changed'||v==='conflict'||v==='unknown-outcome'||v==='unavailable'?v:'unavailable';
const blocked = (code:ObservationIssueCode,cause?:FailureCode):Observation => ({ok:false,issue:cause===undefined?{code}:{code,cause:safeCause(cause)}});
// Copy observed geometry before another adapter call can mutate a shared object.
const geometry=(r:{startRow:number;startColumn:number;rowCount:number;columnCount:number})=>[r.startRow,r.startColumn,r.rowCount,r.columnCount];

/** Two bounded observations; never expands the window or scans for a replacement header.
 * Uses only the selected sheet/table and the original absolute header row. */
async function observe(port:InventoryReadPort,baseline:SchemaSnapshot):Promise<Observation>{
  try{
    const scope=await port.identify();
    if(!scope.ok)return blocked('read-failed',scope.code);
    if(scope.value.kind!==baseline.scope||scope.value.id!==baseline.workbookId)return blocked('identity-mismatch');
    const meta=await port.describeSheet(baseline.worksheetId);
    if(!meta.ok)return blocked(meta.code==='invalid-input'?'destination-missing':'read-failed',meta.code);
    if(!validMetadata(meta.value)||meta.value.id!==baseline.worksheetId)return blocked('invalid-metadata');
    const table=baseline.tableId===null?null:meta.value.tables.find(t=>t.id===baseline.tableId);
    if(baseline.tableId!==null&&!table)return blocked('destination-missing');
    const source=table??meta.value.used;
    if(!source)return blocked('destination-missing');
    const region={...source};
    const sheetName=meta.value.name, tableName=table?.name??null;
    const beforeShape=JSON.stringify([meta.value.id,sheetName,table?.id??null,tableName,geometry(region)]);
    if(region.columnCount>SCHEMA_LIMITS.columns)return blocked('width-limit');
    const headerRow=table?table.startRow:baseline.headerRow;
    if(headerRow<region.startRow||headerRow>=region.startRow+region.rowCount)return blocked('header-unavailable');
    let candidate:HeaderCandidate|null|undefined;
    if(table){
      const result=await inspectTable(port,baseline.worksheetId,table.id);
      if(!result.ok)return blocked(result.code==='schema-changed'?'unstable-observation':'read-failed',result.code);
      if(JSON.stringify(geometry(result.value.table))!==JSON.stringify(geometry(region))||result.value.table.name!==tableName||result.value.table.id!==baseline.tableId)return blocked('unstable-observation');
      candidate=result.value.candidate;
    }else{
      const result=await inspectWindow(port,{worksheetId:baseline.worksheetId,startRow:headerRow,startColumn:region.startColumn,rowCount:Math.min(DISCOVERY_LIMITS.rows,region.startRow+region.rowCount-headerRow),columnCount:region.columnCount});
      if(!result.ok)return blocked(result.code==='schema-changed'?'unstable-observation':'read-failed',result.code);
      candidate=result.value.find(c=>c.rowIndex===headerRow);
    }
    if(!candidate||candidate.rowIndex!==headerRow||candidate.columns.length!==region.columnCount)return blocked('header-unavailable');
    const columns:SchemaColumn[]=[];
    const names=new Set<string>();
    for(const c of candidate.columns){
      if(!text(c.header)||c.duplicate)return blocked('ambiguous-header');
      const key=normalize(c.header);
      if(names.has(key))return blocked('ambiguous-header');
      names.add(key);
      columns.push({index:c.columnIndex,header:c.header,normalizedHeader:key,inferredType:c.type,formats:ordered(c.formatKinds)});
    }
    const after=await port.describeSheet(baseline.worksheetId);
    if(!after.ok)return blocked('read-failed',after.code);
    if(!validMetadata(after.value)||after.value.id!==baseline.worksheetId)return blocked('invalid-metadata');
    const afterScope=await port.identify();
    if(!afterScope.ok)return blocked('read-failed',afterScope.code);
    if(afterScope.value.kind!==baseline.scope||afterScope.value.id!==baseline.workbookId)return blocked('unstable-observation');
    const shape=(m:typeof meta.value)=>{
      const t=baseline.tableId===null?null:m.tables.find(x=>x.id===baseline.tableId);
      const r=t??m.used;
      return JSON.stringify([m.id,m.name,t?.id??null,t?.name??null,r&&[r.startRow,r.startColumn,r.rowCount,r.columnCount]]);
    };
    if(beforeShape!==shape(after.value))return blocked('unstable-observation');
    const indices=new Set(columns.map(c=>c.index));
    const bindings=baseline.bindings.filter(b=>indices.has(b.columnIndex)).map(b=>({...b}));
    const missingBindings=bindings.length!==baseline.bindings.length;
    // A removed last binding cannot be encoded as a valid v1 schema. Fail closed.
    if(!bindings.length)return blocked('binding-unavailable');
    const snapshot:SchemaSnapshot={version:SCHEMA_VERSION,scope:baseline.scope,workbookId:baseline.workbookId,worksheetId:baseline.worksheetId,worksheetName:sheetName,tableId:baseline.tableId,tableName,startRow:region.startRow,startColumn:region.startColumn,headerRow,columnCount:region.columnCount,columns,bindings};
    if(!canonicalSchema(snapshot).ok)return blocked('invalid-metadata');
    return {ok:true,snapshot,missingBindings};
  }catch{return blocked('read-failed','unavailable');}
}

/** No retries, writes, persistence or remapping. Equal observations do not prove atomicity. */
export async function revalidateSchema(port:InventoryReadPort,expected:SchemaSnapshot):Promise<RevalidationResult>{
  const stop=(issue:ObservationIssue):RevalidationResult=>({status:'blocked',issues:[issue]});
  let baseline:SchemaSnapshot;
  try{
    if(!canonicalSchema(expected).ok)return stop({code:'invalid-baseline'});
    // Copy before any await: caller mutations cannot redefine the baseline mid-read.
    baseline={...expected,columns:expected.columns.map(c=>({...c,formats:[...c.formats]})),bindings:expected.bindings.map(b=>({...b}))};
    if(!canonicalSchema(baseline).ok)return stop({code:'invalid-baseline'});
  }catch{return stop({code:'invalid-baseline'});}
  const first=await observe(port,baseline);
  if(!first.ok)return stop(first.issue);
  const second=await observe(port,baseline);
  if(!second.ok)return stop(second.issue);
  if(!compareSchemas(first.snapshot,second.snapshot).compatible||first.missingBindings!==second.missingBindings)return stop({code:'unstable-observation'});
  const comparison=compareSchemas(baseline,second.snapshot);
  return comparison.compatible&&!second.missingBindings?{status:'compatible',issues:[]}:{status:'incompatible',issues:comparison.issues};
}
export function observationMessage(code:ObservationIssueCode):string{
  const messages:Record<ObservationIssueCode,string>={'invalid-baseline':'Configuração estrutural inválida ou versão incompatível.','identity-mismatch':'Pasta de trabalho diferente da configurada.','destination-missing':'Destino original indisponível.','invalid-metadata':'Informações da planilha inconsistentes.','width-limit':'Não foi possível conferir todas as colunas.','header-unavailable':'Cabeçalho original não encontrado.','ambiguous-header':'Cabeçalhos vazios ou repetidos.','read-failed':'Não foi possível consultar a estrutura.','unstable-observation':'A estrutura mudou durante a consulta. Tente novamente.','binding-unavailable':'Colunas vinculadas não estão disponíveis.'};
  return messages[code];
}

export function schemaMessage(code:SchemaIssueCode):string {
  const messages:Record<SchemaIssueCode,string>={'unsupported-version':'Versão de esquema incompatível.','invalid-snapshot':'Estrutura incompleta ou inválida.','workbook-changed':'A pasta de trabalho mudou.','worksheet-changed':'A aba mudou.','table-changed':'A tabela mudou.','geometry-changed':'A região de destino mudou.','column-added':'Coluna adicionada.','column-removed':'Coluna removida.','header-changed':'Cabeçalho alterado.','type-changed':'Tipo identificado alterado.','format-changed':'Formato identificado alterado.','binding-changed':'Vínculo alterado.'};
  return messages[code];
}
