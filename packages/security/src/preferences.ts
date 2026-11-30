/** Opaque scope identifiers must already be derived by the identity adapter; no raw URLs or tokens. */
export type PreferenceScope = { readonly kind: 'office'; readonly accountId: string; readonly workbookId: string } | { readonly kind: 'demo'; readonly sessionId: string };
const opaque = /^[a-f0-9]{64}$/;
export function preferenceKey(scope: PreferenceScope): string | null {
  if (scope.kind === 'demo') return opaque.test(scope.sessionId) ? 'registra:v3:demo:' + scope.sessionId : null;
  if (!opaque.test(scope.accountId) || !opaque.test(scope.workbookId)) return null;
  return 'registra:v3:office:' + scope.accountId + ':' + scope.workbookId;
}
