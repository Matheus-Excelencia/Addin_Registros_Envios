import type { CellValue } from '../../core/src/workbook';
/** Preserve typed values and neutralize formula-like user text, matching legacy write boundary. */
export function safeCell(value: CellValue): CellValue {
  if (typeof value === 'number' && !Number.isFinite(value)) throw new Error('Valor numérico inválido.');
  if (typeof value === 'string' && /^[\s\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]*[=+\-@']/.test(value)) return "'" + value;
  if (value === null || typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') return value;
  throw new Error('Tipo de célula inválido.');
}
