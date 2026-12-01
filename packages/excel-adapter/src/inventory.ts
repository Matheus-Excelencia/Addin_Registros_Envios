import type { CellValue, Page, PageRequest, Result, SheetDescriptor, WorkbookScope } from '../../core/src/workbook';
import { failure } from '../../core/src/errors';
import { DISCOVERY_LIMITS as L, validMetadata, validPreview, validRegion, type InventoryReadPort, type PreviewRequest, type PreviewSnapshot, type SheetMetadata, type TableDescriptor } from '../../core/src/inventory';
import { FORMAT_LIMIT } from '../../core/src/number-format';
import type { ReadContext, ReadRunner, ReadSheet, ReadRange } from './read-host';
import type { RequirementProbe } from './capabilities';

const int = (x: number) => Number.isSafeInteger(x) && x >= 0;
const label = (x: unknown): x is string => typeof x === 'string' && x.trim().length > 0 && x.length <= L.textLength;
type Region = {startRow:number;startColumn:number;rowCount:number;columnCount:number};
const geometry = (r: ReadRange): Region => ({startRow:r.rowIndex,startColumn:r.columnIndex,rowCount:r.rowCount,columnCount:r.columnCount});
const geometryFields = 'rowIndex,columnIndex,rowCount,columnCount';
class Rejected extends Error { constructor(readonly reason: 'invalid-input' | 'unavailable' | 'schema-changed') { super(reason); } }
const check = (ok: unknown, reason: Rejected['reason'] = 'invalid-input'): void => { if (!ok) throw new Rejected(reason); };
function matrix<T>(data: unknown, rows:number, cols:number, accept:(v:unknown)=>v is T): T[][] {
  check(Array.isArray(data) && data.length === rows);
  return (data as unknown[]).map(row => {
    check(Array.isArray(row) && row.length === cols && Array.from(row).every(accept));
    return [...row as T[]];
  });
}
const cell = (v: unknown): v is CellValue => v === null || typeof v === 'boolean' || (typeof v === 'number' && Number.isFinite(v)) || (typeof v === 'string' && v.length <= L.textLength);
const format = (v: unknown): v is string | null => v === null || (typeof v === 'string' && v.length <= FORMAT_LIMIT);
/** Conservative decoded JSON upper-bound: UTF-16 code units may require six escaped bytes. */
export const READ_BUDGET = Object.freeze({ responseBytes: 1024*1024, batchCells: 128 });
function guardPayload(matrices: readonly (readonly (readonly CellValue[])[])[]): void {
  let bytes=0;
  for(const m of matrices) for(const row of m) for(const v of row) {
    bytes+=typeof v==='string'?6*v.length+16:48;
    check(bytes<=READ_BUDGET.responseBytes);
  }
}
function equalMatrix(a:readonly (readonly CellValue[])[],b:readonly (readonly CellValue[])[]):boolean {
  return a.length===b.length && a.every((r,i)=>r.length===b[i]?.length && r.every((v,j)=>Object.is(v,b[i]?.[j])));
}
const blankCell = (v: CellValue): CellValue => v;
/** Caller supplies an opaque workbook-instance ID and runner bound to that workbook.
 * The ID is not authentication; real host binding has not been homologated. */
export class OfficeInventoryReader implements InventoryReadPort {
  constructor(private readonly runner: ReadRunner, private readonly probe: RequirementProbe, private readonly scopeId: string) {}
  private binding: string | null = null;
  private busy=false;
  private async assertBinding():Promise<void> {
    if (!this.runner.bindingKey) throw new Rejected('unavailable');
    const key=await this.runner.bindingKey();
    check(typeof key==='string' && /^[a-zA-Z0-9_-]{1,128}$/.test(key));
    if (this.binding===null) this.binding=key;
    check(this.binding===key,'schema-changed');
  }
  private async execute<T>(fn:(context:ReadContext)=>Promise<T>): Promise<Result<T>> {
    if (this.busy) return failure('conflict');
    this.busy=true;
    try {
      if (!label(this.scopeId) || !/^[a-zA-Z0-9_-]{1,128}$/.test(this.scopeId)) return failure('invalid-input');
      if (this.probe.isSetSupported('ExcelApi','1.4') !== true) return failure('unavailable');
      await this.assertBinding();
      const value=await this.runner.run(async ctx=>{await this.assertBinding();const result=await fn(ctx);await this.assertBinding();return result;});
      await this.assertBinding();
      return {ok:true,value};
    } catch(e) {
      if (e instanceof Rejected) return failure(e.reason);
      const code = typeof e === 'object' && e !== null && 'code' in e ? e.code : null;
      return failure(code === 'AccessDenied' || code === 'PermissionDenied' ? 'permission-denied' : code === 'ItemNotFound' ? 'schema-changed' : 'unavailable');
    } finally { this.busy=false; }
  }
  async identify(): Promise<Result<WorkbookScope>> {
    return this.execute(async () => ({kind:'office',id:this.scopeId}));
  }
  private async sheets(ctx:ReadContext): Promise<readonly ReadSheet[]> {
    const collection=ctx.workbook.worksheets;
    const count=collection.getCount(); await ctx.sync();
    check(int(count.value) && count.value <= L.sheets);
    collection.load('items/id,items/name'); await ctx.sync();
    const items=collection.items;
    check(items.length === count.value,'schema-changed');
    check(items.every(s=>label(s.id)&&label(s.name)) && new Set(items.map(s=>s.id)).size === items.length);
    return items;
  }
  private async sheet(ctx:ReadContext,id:string): Promise<ReadSheet> {
    check(label(id));
    const s=(await this.sheets(ctx)).find(s=>s.id===id);
    if (!s) throw new Rejected('schema-changed');
    return s;
  }
  async listSheets(): Promise<Result<readonly SheetDescriptor[]>> {
    return this.execute(async ctx=>(await this.sheets(ctx)).map(s=>({id:s.id,name:s.name})));
  }
  async describeSheet(id:string): Promise<Result<SheetMetadata>> {
    return this.execute(async ctx=>{
      const s=await this.sheet(ctx,id);
      // Include formatting-only regions so empty structured tables remain discoverable.
      const usedRange=s.getUsedRangeOrNullObject(false);
      const count=s.tables.getCount(); usedRange.load(geometryFields); await ctx.sync();
      check(int(count.value) && count.value<=L.tablesPerSheet);
      const used=usedRange.isNullObject ? null : geometry(usedRange);
      if (used) check(validRegion(used));
      s.tables.load('items/id,items/name,items/showHeaders,items/showTotals'); await ctx.sync();
      check(s.tables.items.length===count.value,'schema-changed');
      const ranges=s.tables.items.map(t=>{const r=t.getRange();r.load(geometryFields);return {t,r};});
      await ctx.sync();
      const tables:TableDescriptor[]=ranges.map(({t,r})=>{
        check(t.showHeaders===true && typeof t.showTotals==='boolean'); // hidden headers unsupported
        const g=geometry(r);check(validRegion(g));
        return {id:t.id,name:t.name,...g,rowCount:g.rowCount-(t.showTotals?1:0)};
      });
      const metadata={id:s.id,name:s.name,used,tables};check(validMetadata(metadata));
      return metadata;
    });
  }
  private async window(r:PreviewRequest,kind:'values'): Promise<Result<readonly (readonly CellValue[])[]>> {
    if (!validPreview(r)) return failure('invalid-input');
    return this.execute(async ctx=>{
      const s=await this.sheet(ctx,r.worksheetId);
      const range=s.getRangeByIndexes(r.startRow,r.startColumn,r.rowCount,r.columnCount);
      range.load(kind); await ctx.sync();
      const values=matrix(range.values,r.rowCount,r.columnCount,cell);guardPayload([values]);return values;
    });
  }
  async previewSnapshot(r:PreviewRequest):Promise<Result<PreviewSnapshot>> {
    if (!validPreview(r)) return failure('invalid-input');
    return this.execute(async ctx=>{
      const s=await this.sheet(ctx,r.worksheetId);
      const read=async()=>{
        const rows:CellValue[][]=[], formats:(string|null)[][]=[];
        const step=Math.max(1,Math.floor(READ_BUDGET.batchCells/r.columnCount));
        for(let offset=0;offset<r.rowCount;offset+=step){
          const n=Math.min(step,r.rowCount-offset);
          const range=s.getRangeByIndexes(r.startRow+offset,r.startColumn,n,r.columnCount);
          range.load('values,numberFormat,'+geometryFields);await ctx.sync();
          check(range.rowIndex===r.startRow+offset && range.columnIndex===r.startColumn && range.rowCount===n && range.columnCount===r.columnCount,'schema-changed');
          rows.push(...matrix(range.values,n,r.columnCount,cell));
          formats.push(...matrix(range.numberFormat,n,r.columnCount,format));
          guardPayload([rows,formats]);await this.assertBinding();
        }
        return {rows,formats};
      };
      const first=await read(), second=await read();
      check(equalMatrix(first.rows,second.rows)&&equalMatrix(first.formats,second.formats),'schema-changed');
      return second;
    });
  }
  async preview(r:PreviewRequest): Promise<Result<readonly (readonly CellValue[])[]>> {return this.window(r,'values');}
  async previewFormats(r:PreviewRequest): Promise<Result<readonly (readonly (string|null)[])[]>> {
    if (!validPreview(r)) return failure('invalid-input');
    return this.execute(async ctx=>{
      const s=await this.sheet(ctx,r.worksheetId);
      const range=s.getRangeByIndexes(r.startRow,r.startColumn,r.rowCount,r.columnCount);
      range.load('numberFormat');await ctx.sync();
      const formats=matrix(range.numberFormat,r.rowCount,r.columnCount,format);guardPayload([formats]);return formats;
    });
  }
  async readPage(r:PageRequest): Promise<Result<Page>> {
    if (!label(r.worksheetId)||!int(r.offset)||r.offset>1048576||!int(r.limit)||r.limit<1||r.limit>L.pageRows||
      !Array.isArray(r.columns)||!r.columns.length||r.columns.length>L.columns||r.limit*r.columns.length>L.pageCells||
      new Set(r.columns).size!==r.columns.length||!Array.from(r.columns).every(c=>int(c)&&c<16384)) return failure('invalid-input');
    return this.execute(async ctx=>{
      const s=await this.sheet(ctx,r.worksheetId);
      const used=s.getUsedRangeOrNullObject(false);used.load(geometryFields);await ctx.sync();
      if (used.isNullObject) return {rows:[],nextOffset:null};
      const g=geometry(used);check(validRegion(g));
      const end=Math.min(r.offset+r.limit,g.startRow+g.rowCount), n=Math.max(0,end-r.offset);
      if (!n) return {rows:[],nextOffset:null};
      // Each requested column is loaded independently; no unselected columns.
      const columns:CellValue[][][]=[];
      const perBatch=Math.max(1,Math.floor(READ_BUDGET.batchCells/n));
      for(let i=0;i<r.columns.length;i+=perBatch){
        const selected=r.columns.slice(i,i+perBatch);
        const ranges=selected.map(c=>{const x=s.getRangeByIndexes(r.offset,c,n,1);x.load('values');return x;});
        await ctx.sync();
        columns.push(...ranges.map(x=>matrix(x.values,n,1,cell)));
        guardPayload(columns);await this.assertBinding();
      }
      const after=s.getUsedRangeOrNullObject(false);after.load(geometryFields);await ctx.sync();
      check(!after.isNullObject && JSON.stringify(geometry(after))===JSON.stringify(g),'schema-changed');
      const rows=Array.from({length:n},(_,i)=>columns.map(c=>blankCell(c[i]![0]!)));
      return {rows,nextOffset:end<g.startRow+g.rowCount?end:null};
    });
  }
}
