import type { CellValue, Result, SheetDescriptor, WorkbookReadPort, WorkbookScope } from './workbook';
import { failure } from './errors';
import { classifyNumberFormat, FORMAT_LIMIT, type NumberFormatKind } from './number-format';

/** MAP-001: bounded discovery, no mapping, no writes, no host dependencies.
 * All row/column offsets are zero-based worksheet coordinates. */
export const DISCOVERY_LIMITS = Object.freeze({ rows: 32, columns: 64, sheets: 128, tablesPerSheet: 64, headerRows: 24, sampleRows: 12, pageCells: 4096, pageRows: 128, textLength: 1024 });
export interface TableDescriptor {
  readonly id: string; readonly name: string;
  readonly startRow: number; readonly startColumn: number;
  readonly rowCount: number; readonly columnCount: number;
}
export interface SheetMetadata extends SheetDescriptor {
  readonly used: { readonly startRow: number; readonly startColumn: number; readonly rowCount: number; readonly columnCount: number } | null;
  readonly tables: readonly TableDescriptor[];
}
export interface PreviewRequest { readonly worksheetId: string; readonly startRow: number; readonly startColumn: number; readonly rowCount: number; readonly columnCount: number; }
export interface PreviewSnapshot { readonly rows: readonly (readonly CellValue[])[]; readonly formats: readonly (readonly (string | null)[])[]; }
export interface InventoryReadPort extends WorkbookReadPort {
  describeSheet(worksheetId: string): Promise<Result<SheetMetadata>>;
  preview(request: PreviewRequest): Promise<Result<readonly (readonly CellValue[])[]>>;
  /** Optional combined read; implementations may detect drift but must not promise atomicity. */
  previewSnapshot?(request: PreviewRequest): Promise<Result<PreviewSnapshot>>;
  /** Optional format matrix, same coordinates and dimensions as preview. Null = no metadata. */
  previewFormats?(request: PreviewRequest): Promise<Result<readonly (readonly (string | null)[])[]>>;
}
export type InferredType = 'empty' | 'text' | 'integer' | 'decimal' | 'boolean' | 'mixed' | 'currency' | 'percent' | 'date' | 'time' | 'datetime' | 'duration';
export interface ColumnCandidate { readonly columnIndex: number; readonly header: string | null; readonly duplicate: boolean; readonly type: InferredType; readonly confidence: 'none' | 'low' | 'medium' | 'high'; readonly alternatives: readonly InferredType[]; readonly sampleCount: number; readonly formatKinds: readonly NumberFormatKind[]; }
export interface HeaderCandidate { readonly rowIndex: number; readonly score: number; readonly columns: readonly ColumnCandidate[]; readonly issues: readonly ('missing' | 'duplicate')[]; readonly confidence: 'low' | 'medium' | 'high'; }
export interface SheetInventory { readonly metadata: SheetMetadata; readonly candidates: readonly HeaderCandidate[]; readonly truncated: boolean; readonly requiresConfirmation: true; }
export interface TableInventory { readonly table: TableDescriptor; readonly candidate: HeaderCandidate | null; readonly truncated: boolean; readonly requiresConfirmation: true; }
export interface Inventory { readonly scope: WorkbookScope; readonly sheets: readonly SheetDescriptor[]; }

const validInt = (n: number) => Number.isSafeInteger(n) && n >= 0;
export function validPreview(r: PreviewRequest): boolean {
  return typeof r.worksheetId === 'string' && r.worksheetId.length > 0 &&
    validInt(r.startRow) && validInt(r.startColumn) && validInt(r.rowCount) && validInt(r.columnCount) &&
    r.rowCount > 0 && r.rowCount <= DISCOVERY_LIMITS.rows && r.columnCount > 0 && r.columnCount <= DISCOVERY_LIMITS.columns &&
    r.startRow + r.rowCount <= 1048576 && r.startColumn + r.columnCount <= 16384;
}
export function validRegion(r: { readonly startRow: number; readonly startColumn: number; readonly rowCount: number; readonly columnCount: number }): boolean {
  return validInt(r.startRow) && validInt(r.startColumn) && validInt(r.rowCount) && validInt(r.columnCount) &&
    r.rowCount > 0 && r.columnCount > 0 && r.startRow + r.rowCount <= 1048576 && r.startColumn + r.columnCount <= 16384;
}
export function validMetadata(m: SheetMetadata): boolean {
  if (typeof m.id !== 'string' || !m.id.trim() || typeof m.name !== 'string' || !m.name.trim() ||
      !Array.isArray(m.tables) || m.tables.length > DISCOVERY_LIMITS.tablesPerSheet ||
      (m.used !== null && !validRegion(m.used))) return false;
  const used = m.used;
  const ids = new Set<string>(), names = new Set<string>();
  for (const t of m.tables) {
    if (!used || typeof t.id !== 'string' || !t.id.trim() || typeof t.name !== 'string' || !t.name.trim() || !validRegion(t) ||
        ids.has(t.id) || names.has(t.name.normalize('NFKC').trim().toLowerCase()) ||
        t.startRow < used.startRow || t.startColumn < used.startColumn ||
        t.startRow + t.rowCount > used.startRow + used.rowCount || t.startColumn + t.columnCount > used.startColumn + used.columnCount) return false;
    ids.add(t.id); names.add(t.name.normalize('NFKC').trim().toLowerCase());
  }
  return true;
}
const blank = (v: CellValue | undefined) => v == null || (typeof v === 'string' && v.trim() === '');
const normalized = (v: string) => v.normalize('NFKC').trim().toLowerCase();
function infer(values: readonly (CellValue | undefined)[], formats: readonly (string | null | undefined)[]): Pick<ColumnCandidate, 'type' | 'confidence' | 'alternatives' | 'sampleCount' | 'formatKinds'> {
  const kinds = new Set<InferredType>(), formatKinds = new Set<NumberFormatKind>();
  let sampleCount = 0, uncertainFormat = false;
  for (let i=0; i<values.length; i++) {
    const v = values[i];
    if (blank(v)) continue;
    sampleCount++;
    if (typeof v === 'number') {
      const raw = formats[i];
      const f = raw == null ? 'number' : classifyNumberFormat(raw);
      if (raw != null) formatKinds.add(f);
      if (f === 'unknown') uncertainFormat = true;
      if (f === 'number' || f === 'unknown') kinds.add(Number.isInteger(v) ? 'integer' : 'decimal');
      else kinds.add(f);
    } else if (typeof v === 'boolean') kinds.add('boolean');
    else kinds.add('text');
  }
  const base = {sampleCount, formatKinds: [...formatKinds]};
  if (kinds.size === 0) return { ...base, type: 'empty', confidence: 'none', alternatives: [] };
  if (kinds.has('decimal')) kinds.delete('integer');
  if (kinds.size > 1) return { ...base, type: 'mixed', confidence: 'low', alternatives: [...kinds] };
  const type = [...kinds][0]!;
  const special = ['currency','percent','date','time','datetime','duration'].includes(type);
  const alternatives: InferredType[] = special ? ['decimal'] : type === 'integer' ? ['decimal'] : [];
  return { ...base, type, confidence: uncertainFormat || sampleCount < 3 ? 'low' : special ? 'high' : 'medium', alternatives };
}
function candidates(rows: readonly (readonly CellValue[])[], startRow: number, startColumn: number, width: number, formats: readonly (readonly (string | null)[])[] = [], fixedHeader = false): HeaderCandidate[] {
  const result: HeaderCandidate[] = [];
  for (let i = 0; i < Math.min(rows.length, fixedHeader ? 1 : DISCOVERY_LIMITS.headerRows); i++) {
    const row = rows[i]!;
    const labels = Array.from({ length: width }, (_, c) => {
      const v = row[c]; return typeof v === 'string' && v.trim() ? v.trim() : null;
    });
    const present = labels.filter((x): x is string => x !== null);
    if (!present.length && !fixedHeader) continue;
    const counts = new Map<string, number>();
    for (const h of present) counts.set(normalized(h), (counts.get(normalized(h)) ?? 0) + 1);
    const columns = labels.map((header, c): ColumnCandidate => ({
      columnIndex: startColumn + c, header, duplicate: header !== null && (counts.get(normalized(header)) ?? 0) > 1,
      ...infer(rows.slice(i + 1, i + 1 + DISCOVERY_LIMITS.sampleRows).map(r => r[c]), formats.slice(i + 1, i + 1 + DISCOVERY_LIMITS.sampleRows).map(r => r[c]))
    }));
    const issues: ('missing' | 'duplicate')[] = [];
    if (present.length !== width) issues.push('missing');
    if (columns.some(c => c.duplicate)) issues.push('duplicate');
    // Heuristic, not a probability: prefer coverage, unique labels and populated samples.
    const score = Math.round(100 * (0.45 * present.length / width + 0.35 * counts.size / width + 0.20 * columns.filter(c => c.sampleCount > 0).length / width));
    result.push({ rowIndex: startRow + i, score, columns, issues, confidence: issues.length || score < 70 ? 'low' : fixedHeader && score >= 90 ? 'high' : 'medium' });
  }
  return result.sort((a, b) => b.score - a.score || a.rowIndex - b.rowIndex);
}
export async function inventoryWorkbook(port: InventoryReadPort): Promise<Result<Inventory>> {
  try {
    const scope = await port.identify(); if (!scope.ok) return scope;
    const sheets = await port.listSheets(); if (!sheets.ok) return sheets;
    if (sheets.value.length > DISCOVERY_LIMITS.sheets || new Set(sheets.value.map(s => s.id)).size !== sheets.value.length) return failure('invalid-input');
    return { ok: true, value: { scope: scope.value, sheets: sheets.value.map(s => ({ id: s.id, name: s.name })) } };
  } catch { return failure('unavailable'); }
}
export async function inspectSheet(port: InventoryReadPort, worksheetId: string): Promise<Result<SheetInventory>> {
  if (typeof worksheetId !== 'string' || !worksheetId.trim()) return failure('invalid-input');
  try {
    const m = await port.describeSheet(worksheetId); if (!m.ok) return m;
    const metadata = m.value;
    if (metadata.id !== worksheetId || !validMetadata(metadata)) return failure('invalid-input');
    const used = metadata.used;
    if (!used) return { ok: true, value: { metadata, candidates: [], truncated: false, requiresConfirmation: true } };
    const request: PreviewRequest = { worksheetId, startRow: used.startRow, startColumn: used.startColumn,
      rowCount: Math.min(used.rowCount, DISCOVERY_LIMITS.rows), columnCount: Math.min(used.columnCount, DISCOVERY_LIMITS.columns) };
    if (!validInt(used.rowCount) || !validInt(used.columnCount) || used.startRow + used.rowCount > 1048576 || used.startColumn + used.columnCount > 16384 || !validPreview(request)) return failure('invalid-input');
    const preview = await readWindow(port, request); if (!preview.ok) return preview;
    if (port.previewSnapshot) { const after=await port.describeSheet(worksheetId); if (!after.ok) return after; if (!sameMetadata(metadata,after.value)) return failure('schema-changed'); }
    return { ok: true, value: { metadata, candidates: candidates(preview.value.rows, request.startRow, request.startColumn, request.columnCount, preview.value.formats),
      truncated: used.rowCount > request.rowCount || used.columnCount > request.columnCount, requiresConfirmation: true } };
  } catch { return failure('unavailable'); }
}

function sameMetadata(a:SheetMetadata,b:SheetMetadata):boolean {
  const key=(m:SheetMetadata)=>JSON.stringify([m.id,m.name,m.used&&[m.used.startRow,m.used.startColumn,m.used.rowCount,m.used.columnCount],m.tables.map(t=>[t.id,t.name,t.startRow,t.startColumn,t.rowCount,t.columnCount]).sort((x,y)=>String(x[0]).localeCompare(String(y[0])))]);
  return validMetadata(b) && key(a)===key(b);
}
async function readWindow(port: InventoryReadPort, request: PreviewRequest): Promise<Result<{rows: readonly (readonly CellValue[])[]; formats: readonly (readonly (string | null)[])[]}>> {
  if (!validPreview(request)) return failure('invalid-input');
  const snapshot = port.previewSnapshot ? await port.previewSnapshot(request) : null;
  if (snapshot && !snapshot.ok) return snapshot;
  const preview = snapshot ? {ok:true as const,value:snapshot.value.rows} : await port.preview(request); if (!preview.ok) return preview;
  if (!Array.isArray(preview.value) || preview.value.length !== request.rowCount || preview.value.some(row => !Array.isArray(row) || row.length !== request.columnCount || Array.from(row).some(v => !(v === null || typeof v === 'boolean' || (typeof v === 'number' && Number.isFinite(v)) || (typeof v === 'string' && v.length <= DISCOVERY_LIMITS.textLength))))) return failure('invalid-input');
  const formats = snapshot ? {ok:true as const,value:snapshot.value.formats} : port.previewFormats ? await port.previewFormats(request) : {ok:true as const, value: []};
  if (!formats.ok) return formats;
  if ((snapshot || port.previewFormats) && (!Array.isArray(formats.value) || formats.value.length !== request.rowCount || formats.value.some(row => !Array.isArray(row) || row.length !== request.columnCount || Array.from(row).some(v => !(v === null || (typeof v === 'string' && v.length <= FORMAT_LIMIT)))))) return failure('invalid-input');
  return {ok:true,value:{rows:preview.value,formats:formats.value}};
}
/** Read a selected table only; never scans all tables or persists a selection. */
export async function inspectTable(port: InventoryReadPort, worksheetId: string, tableId: string): Promise<Result<TableInventory>> {
  if (typeof worksheetId !== 'string' || !worksheetId.trim() || typeof tableId !== 'string' || !tableId.trim()) return failure('invalid-input');
  try {
    const m=await port.describeSheet(worksheetId); if (!m.ok) return m;
    if (m.value.id !== worksheetId || !validMetadata(m.value)) return failure('invalid-input');
    const table=m.value.tables.find(t=>t.id===tableId); if (!table) return failure('invalid-input');
    const request={worksheetId,startRow:table.startRow,startColumn:table.startColumn,rowCount:Math.min(table.rowCount,DISCOVERY_LIMITS.rows),columnCount:Math.min(table.columnCount,DISCOVERY_LIMITS.columns)};
    const p=await readWindow(port,request); if (!p.ok) return p;
    if (port.previewSnapshot) { const after=await port.describeSheet(worksheetId); if (!after.ok) return after; if (!sameMetadata(m.value,after.value)) return failure('schema-changed'); }
    return {ok:true,value:{table:{...table},candidate:candidates(p.value.rows,request.startRow,request.startColumn,request.columnCount,p.value.formats,true)[0] ?? null,truncated:table.rowCount>request.rowCount || table.columnCount>request.columnCount,requiresConfirmation:true}};
  } catch { return failure('unavailable'); }
}
/** Explicit preview window for headers beyond automatic scan. Coordinates absolute. */
export async function inspectWindow(port: InventoryReadPort, request: PreviewRequest): Promise<Result<readonly HeaderCandidate[]>> {
  try {
    const p=await readWindow(port,request); if (!p.ok) return p;
    return {ok:true,value:candidates(p.value.rows,request.startRow,request.startColumn,request.columnCount,p.value.formats)};
  } catch { return failure('unavailable'); }
}
