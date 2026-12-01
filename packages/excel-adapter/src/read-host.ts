/** Narrow structural subset of Office.js; injection only, no global Office/Excel access.
 * Read-only at the TypeScript boundary, not an Office permission sandbox. */
export interface Loadable { load(properties: string): unknown; }
export interface ClientCount { readonly value: number; }
export interface ReadRange extends Loadable {
  readonly isNullObject: boolean;
  readonly rowIndex: number; readonly columnIndex: number;
  readonly rowCount: number; readonly columnCount: number;
  readonly values: readonly (readonly unknown[])[];
  readonly numberFormat: readonly (readonly unknown[])[];
}
export interface ReadTable extends Loadable {
  readonly id: string; readonly name: string;
  readonly showHeaders: boolean; readonly showTotals: boolean;
  getRange(): ReadRange;
}
export interface ReadCollection<T> extends Loadable { readonly items: readonly T[]; getCount(): ClientCount; }
export interface ReadSheet extends Loadable {
  readonly id: string; readonly name: string;
  readonly tables: ReadCollection<ReadTable>;
  getUsedRangeOrNullObject(valuesOnly?: boolean): ReadRange;
  getRangeByIndexes(row: number, column: number, rowCount: number, columnCount: number): ReadRange;
}
export interface ReadContext {
  readonly workbook: { readonly worksheets: ReadCollection<ReadSheet> };
  sync(): Promise<unknown>;
}
export interface ReadRunner { /** Trusted host bridge must supply a stable opaque instance key, never a URL or token. */ bindingKey?(): string | Promise<string>; run<T>(callback: (context: ReadContext) => Promise<T>): Promise<T>; }
