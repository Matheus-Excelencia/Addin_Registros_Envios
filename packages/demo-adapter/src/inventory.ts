import type { CellValue, Page, PageRequest, Result, SheetDescriptor, WorkbookScope } from '../../core/src/workbook';
import { failure } from '../../core/src/errors';
import { DISCOVERY_LIMITS, validPreview, validMetadata, type InventoryReadPort, type PreviewRequest, type SheetMetadata, type TableDescriptor } from '../../core/src/inventory';

import { FORMAT_LIMIT } from '../../core/src/number-format';

export interface FictionalSheet extends SheetDescriptor {
  readonly startRow: number; readonly startColumn: number;
  readonly rows: readonly (readonly CellValue[])[];
  readonly formats?: readonly (readonly (string | null)[])[];
  readonly tables?: readonly TableDescriptor[];
}
/** Only synthetic fixtures. Copies input; exposes no mutation, host or persistence API. */
export class FictionalWorkbook implements InventoryReadPort {
  private readonly sheets: readonly FictionalSheet[];
  constructor(private readonly id: string, sheets: readonly FictionalSheet[]) {
    if (!id.trim() || sheets.length > DISCOVERY_LIMITS.sheets || new Set(sheets.map(s => s.id)).size !== sheets.length) throw new Error('Fixture inválida.');
    this.sheets = sheets.map(s => {
      const width = s.rows.reduce((max, row) => Math.max(max, row.length), 0);
      if (!s.id.trim() || !Number.isSafeInteger(s.startRow) || s.startRow < 0 || !Number.isSafeInteger(s.startColumn) || s.startColumn < 0 || s.startRow + s.rows.length > 1048576 || s.startColumn + width > 16384 ||
        (s.tables?.length ?? 0) > DISCOVERY_LIMITS.tablesPerSheet || s.rows.some(row => row.some(v => !(v === null || typeof v === 'boolean' || (typeof v === 'number' && Number.isFinite(v)) || (typeof v === 'string' && v.length <= DISCOVERY_LIMITS.textLength))))) throw new Error('Fixture inválida.');
      const metadata={id:s.id,name:s.name,used:s.rows.length && width ? {startRow:s.startRow,startColumn:s.startColumn,rowCount:s.rows.length,columnCount:width}:null,tables:s.tables ?? []};
      if (!validMetadata(metadata) || (s.formats && (s.formats.length > s.rows.length || s.formats.some(r=>r.length>width || Array.from(r).some(v=>!(v===null || (typeof v==='string' && v.length<=FORMAT_LIMIT))))))) throw new Error('Fixture inválida.');
      return { id: s.id, name: s.name, startRow: s.startRow, startColumn: s.startColumn, rows: s.rows.map(r => [...r]), formats: (s.formats ?? []).map(r=>[...r]), tables: (s.tables ?? []).map(t => ({...t})) };
    });
  }
  async identify(): Promise<Result<WorkbookScope>> { return { ok: true, value: { kind: 'demo', id: this.id } }; }
  async listSheets(): Promise<Result<readonly SheetDescriptor[]>> { return { ok: true, value: this.sheets.map(s => ({ id: s.id, name: s.name })) }; }
  private sheet(id: string) { return this.sheets.find(s => s.id === id); }
  async describeSheet(id: string): Promise<Result<SheetMetadata>> {
    const s = this.sheet(id); if (!s) return failure('invalid-input');
    const width = s.rows.reduce((max, r) => Math.max(max, r.length), 0);
    return { ok: true, value: { id: s.id, name: s.name, used: s.rows.length && width ? { startRow: s.startRow, startColumn: s.startColumn, rowCount: s.rows.length, columnCount: width } : null, tables: (s.tables ?? []).map(t => ({...t})) } };
  }
  private cell(s: FictionalSheet, row: number, column: number): CellValue { return s.rows[row - s.startRow]?.[column - s.startColumn] ?? null; }
  async preview(r: PreviewRequest): Promise<Result<readonly (readonly CellValue[])[]>> {
    if (!validPreview(r)) return failure('invalid-input');
    const s = this.sheet(r.worksheetId); if (!s) return failure('invalid-input');
    return { ok: true, value: Array.from({length:r.rowCount}, (_, i) => Array.from({length:r.columnCount}, (_, j) => this.cell(s, r.startRow+i, r.startColumn+j))) };
  }
  async previewFormats(r: PreviewRequest): Promise<Result<readonly (readonly (string | null)[])[]>> {
    if (!validPreview(r)) return failure('invalid-input');
    const s=this.sheet(r.worksheetId); if (!s) return failure('invalid-input');
    return {ok:true,value:Array.from({length:r.rowCount},(_,i)=>Array.from({length:r.columnCount},(_,j)=>s.formats?.[r.startRow+i-s.startRow]?.[r.startColumn+j-s.startColumn] ?? null))};
  }
  async readPage(r: PageRequest): Promise<Result<Page>> {
    if (!Number.isSafeInteger(r.offset) || r.offset < 0 || r.offset > 1048576 || !Number.isSafeInteger(r.limit) || r.limit < 1 || r.limit > DISCOVERY_LIMITS.pageRows ||
      !Array.isArray(r.columns) || r.columns.length < 1 || r.columns.length > DISCOVERY_LIMITS.columns || r.limit * r.columns.length > DISCOVERY_LIMITS.pageCells ||
      new Set(r.columns).size !== r.columns.length || r.columns.some(c => !Number.isSafeInteger(c) || c < 0 || c >= 16384)) return failure('invalid-input');
    const s = this.sheet(r.worksheetId); if (!s) return failure('invalid-input');
    const end = Math.min(r.offset + r.limit, s.startRow + s.rows.length);
    const rows = Array.from({length:Math.max(0,end-r.offset)}, (_, i) => r.columns.map(c => this.cell(s,r.offset+i,c)));
    return { ok: true, value: { rows, nextOffset: end > r.offset && end < s.startRow+s.rows.length ? end : null } };
  }
}
