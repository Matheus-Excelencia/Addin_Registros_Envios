import type { CellValue, Result, SheetDescriptor, WorkbookReadPort, WorkbookScope } from './workbook';
import { failure } from './errors';

/** MAP-001: bounded discovery, no mapping, no writes, no host dependencies.
 * All row/column offsets are zero-based worksheet coordinates. */
export const DISCOVERY_LIMITS = Object.freeze({ rows: 32, columns: 64, sheets: 128, tablesPerSheet: 64, headerRows: 8, sampleRows: 12, pageCells: 4096, pageRows: 128, textLength: 1024 });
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
export interface InventoryReadPort extends WorkbookReadPort {
  describeSheet(worksheetId: string): Promise<Result<SheetMetadata>>;
  preview(request: PreviewRequest): Promise<Result<readonly (readonly CellValue[])[]>>;
}
export type InferredType = 'empty' | 'text' | 'integer' | 'decimal' | 'boolean' | 'mixed';
export interface ColumnCandidate { readonly columnIndex: number; readonly header: string | null; readonly duplicate: boolean; readonly type: InferredType; readonly confidence: 'none' | 'low' | 'medium' | 'high'; readonly alternatives: readonly InferredType[]; readonly sampleCount: number; }
export interface HeaderCandidate { readonly rowIndex: number; readonly score: number; readonly columns: readonly ColumnCandidate[]; readonly issues: readonly ('missing' | 'duplicate')[]; }
export interface SheetInventory { readonly metadata: SheetMetadata; readonly candidates: readonly HeaderCandidate[]; readonly truncated: boolean; readonly requiresConfirmation: true; }
export interface Inventory { readonly scope: WorkbookScope; readonly sheets: readonly SheetDescriptor[]; }

const validInt = (n: number) => Number.isSafeInteger(n) && n >= 0;
export function validPreview(r: PreviewRequest): boolean {
  return typeof r.worksheetId === 'string' && r.worksheetId.length > 0 &&
    validInt(r.startRow) && validInt(r.startColumn) && validInt(r.rowCount) && validInt(r.columnCount) &&
    r.rowCount > 0 && r.rowCount <= DISCOVERY_LIMITS.rows && r.columnCount > 0 && r.columnCount <= DISCOVERY_LIMITS.columns &&
    r.startRow + r.rowCount <= 1048576 && r.startColumn + r.columnCount <= 16384;
}
const blank = (v: CellValue | undefined) => v == null || (typeof v === 'string' && v.trim() === '');
const normalized = (v: string) => v.normalize('NFKC').trim().toLowerCase();
function infer(values: readonly (CellValue | undefined)[]): Pick<ColumnCandidate, 'type' | 'confidence' | 'alternatives' | 'sampleCount'> {
  const kinds = new Set<InferredType>();
  let sampleCount = 0;
  for (const v of values) {
    if (blank(v)) continue;
    sampleCount++;
    if (typeof v === 'number') kinds.add(Number.isInteger(v) ? 'integer' : 'decimal');
    else if (typeof v === 'boolean') kinds.add('boolean');
    else kinds.add('text');
  }
  if (kinds.size === 0) return { type: 'empty', confidence: 'none', alternatives: [], sampleCount };
  if (kinds.has('decimal')) kinds.delete('integer');
  if (kinds.size > 1) return { type: 'mixed', confidence: 'low', alternatives: [...kinds], sampleCount };
  const type = [...kinds][0]!;
  return { type, confidence: sampleCount >= 3 ? 'medium' : 'low', alternatives: type === 'integer' ? ['decimal'] : [], sampleCount };
}
function candidates(rows: readonly (readonly CellValue[])[], startRow: number, startColumn: number, width: number): HeaderCandidate[] {
  const result: HeaderCandidate[] = [];
  for (let i = 0; i < Math.min(rows.length, DISCOVERY_LIMITS.headerRows); i++) {
    const row = rows[i]!;
    const labels = Array.from({ length: width }, (_, c) => {
      const v = row[c]; return typeof v === 'string' && v.trim() ? v.trim() : null;
    });
    const present = labels.filter((x): x is string => x !== null);
    if (!present.length) continue;
    const counts = new Map<string, number>();
    for (const h of present) counts.set(normalized(h), (counts.get(normalized(h)) ?? 0) + 1);
    const columns = labels.map((header, c): ColumnCandidate => ({
      columnIndex: startColumn + c, header, duplicate: header !== null && (counts.get(normalized(header)) ?? 0) > 1,
      ...infer(rows.slice(i + 1, i + 1 + DISCOVERY_LIMITS.sampleRows).map(r => r[c]))
    }));
    const issues: ('missing' | 'duplicate')[] = [];
    if (present.length !== width) issues.push('missing');
    if (columns.some(c => c.duplicate)) issues.push('duplicate');
    // Heuristic, not a probability: prefer coverage, unique labels and populated samples.
    const score = Math.round(100 * (0.45 * present.length / width + 0.35 * counts.size / width + 0.20 * columns.filter(c => c.sampleCount > 0).length / width));
    result.push({ rowIndex: startRow + i, score, columns, issues });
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
    if (metadata.id !== worksheetId || metadata.tables.length > DISCOVERY_LIMITS.tablesPerSheet) return failure('invalid-input');
    const used = metadata.used;
    if (!used) return { ok: true, value: { metadata, candidates: [], truncated: false, requiresConfirmation: true } };
    const request: PreviewRequest = { worksheetId, startRow: used.startRow, startColumn: used.startColumn,
      rowCount: Math.min(used.rowCount, DISCOVERY_LIMITS.rows), columnCount: Math.min(used.columnCount, DISCOVERY_LIMITS.columns) };
    if (!validInt(used.rowCount) || !validInt(used.columnCount) || used.startRow + used.rowCount > 1048576 || used.startColumn + used.columnCount > 16384 || !validPreview(request)) return failure('invalid-input');
    const preview = await port.preview(request); if (!preview.ok) return preview;
    if (preview.value.length !== request.rowCount || preview.value.some(row => row.length !== request.columnCount || row.some(v => !(v === null || typeof v === 'boolean' || (typeof v === 'number' && Number.isFinite(v)) || (typeof v === 'string' && v.length <= DISCOVERY_LIMITS.textLength))))) return failure('invalid-input');
    return { ok: true, value: { metadata, candidates: candidates(preview.value, request.startRow, request.startColumn, request.columnCount),
      truncated: used.rowCount > request.rowCount || used.columnCount > request.columnCount, requiresConfirmation: true } };
  } catch { return failure('unavailable'); }
}
