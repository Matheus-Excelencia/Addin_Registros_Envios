/** Domain contracts only; no Office, DOM, network or storage dependencies. */
export type CellValue = string | number | boolean | null;
export type WorkbookScope = { readonly kind: 'office' | 'demo'; readonly id: string };
export type FieldType = 'text' | 'long-text' | 'integer' | 'decimal' | 'currency' | 'percent' | 'date' | 'time' | 'boolean' | 'single-choice' | 'multi-choice';
export interface FieldDefinition { readonly id: string; readonly label: string; readonly type: FieldType; readonly required: boolean; }
export interface ColumnMapping { readonly fieldId: string; readonly columnIndex: number; readonly header: string; }
export interface Destination { readonly worksheetId: string; readonly schemaSignature: string; readonly columns: readonly ColumnMapping[]; }
export interface FormDefinition { readonly id: string; readonly fields: readonly FieldDefinition[]; readonly destination: Destination; }
export interface Profile { readonly schemaVersion: 1; readonly id: string; readonly revision: number; readonly scope: WorkbookScope; readonly forms: readonly FormDefinition[]; }
export interface SheetDescriptor { readonly id: string; readonly name: string; }
export interface PageRequest { readonly worksheetId: string; readonly offset: number; readonly limit: number; readonly columns: readonly number[]; }
export interface Page { readonly rows: readonly (readonly CellValue[])[]; readonly nextOffset: number | null; }
export type FailureCode = 'unavailable' | 'permission-denied' | 'invalid-input' | 'schema-changed' | 'conflict' | 'unknown-outcome';
export type Result<T> = { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: FailureCode };
export interface WorkbookReadPort { identify(): Promise<Result<WorkbookScope>>; listSheets(): Promise<Result<readonly SheetDescriptor[]>>; readPage(request: PageRequest): Promise<Result<Page>>; }
/** Write port is a future contract, not a working writer. Unknown outcome must not be retried blindly. */
export interface WriteRequest { readonly scope: WorkbookScope; readonly destination: Destination; readonly recordId: string; readonly values: Readonly<Record<string, CellValue>>; }
export interface WorkbookWritePort { revalidate(scope: WorkbookScope, destination: Destination): Promise<Result<boolean>>; write(request: WriteRequest): Promise<Result<'created' | 'already-exists'>>; }
