import type { FailureCode, Result } from './workbook';
/** Fixed messages only. Never expose raw host exceptions, workbook URLs or records. */
const messages: Readonly<Record<FailureCode, string>> = Object.freeze({
  unavailable: 'Serviço indisponível. Verifique a conexão e tente novamente.',
  'permission-denied': 'Acesso não autorizado. Consulte o responsável.',
  'invalid-input': 'Revise os campos informados.',
  'schema-changed': 'A estrutura da planilha mudou. Revise o mapeamento.',
  conflict: 'Conflito identificado. Atualize os dados antes de continuar.',
  'unknown-outcome': 'Resultado da gravação desconhecido. Confira o registro pelo ID antes de repetir.'
});
export function failureMessage(code: FailureCode): string { return messages[code]; }
export function failure(code: FailureCode): Result<never> { return { ok: false, code }; }
export function mayRetryRead(code: FailureCode): boolean { return code === 'unavailable'; }
/** A failed or interrupted write must be reconciled, not automatically retried. */
export function mayRetryWrite(_code: FailureCode): false { return false; }
