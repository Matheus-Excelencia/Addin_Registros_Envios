import type { FailureCode, Result } from './workbook';
import type { InventoryReadPort } from './inventory';
import { canonicalSchema, compareSchemas, revalidateSchema, type SchemaSnapshot, type SchemaIssue, type ObservationIssue } from './schema';

/** MAP-003 increment 04: hypothetical operation context, not a persisted profile. */
export const PREWRITE_VERSION = 1 as const;
export interface PrewriteContext {
  readonly version: typeof PREWRITE_VERSION;
  readonly scope: 'demo';
  readonly profileId: string;
  readonly revision: number;
  readonly formId: string;
  readonly schema: SchemaSnapshot;
}
/** Caller supplies a fresh read of configuration; no implementation of storage here.
 * Source must be scoped to the selected workbook/profile/form by future REV-002. */
export interface ConfigurationReadPort {
  readContext(query: Readonly<{workbookId:string; profileId:string; formId:string}>): Promise<Result<PrewriteContext>>;
}
export type PrewriteDecision =
  | { readonly status:'observed-compatible'; readonly contractVersion:typeof PREWRITE_VERSION }
  | { readonly status:'blocked'; readonly code:'invalid-context'|'unsupported-version'|'identity-mismatch'|'configuration-conflict'|'configuration-unavailable'|'structure-incompatible'|'structure-unavailable'; readonly cause?:FailureCode; readonly schemaIssues?:readonly SchemaIssue[]; readonly observationIssues?:readonly ObservationIssue[] };

const validId=(v:unknown):v is string=>typeof v==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(v);
const fail=(code:Extract<PrewriteDecision,{status:'blocked'}>['code'],cause?:FailureCode):PrewriteDecision=>cause===undefined?{status:'blocked',code}:{status:'blocked',code,cause};
function valid(c:PrewriteContext):boolean{
  return !!c&&c.version===PREWRITE_VERSION&&c.scope==='demo'&&validId(c.profileId)&&validId(c.formId)&&Number.isSafeInteger(c.revision)&&c.revision>=1&&c.schema?.scope==='demo'&&canonicalSchema(c.schema).ok;
}
function copy(c:PrewriteContext):PrewriteContext{
  return {version:c.version,scope:c.scope,profileId:c.profileId,revision:c.revision,formId:c.formId,schema:{...c.schema,columns:c.schema.columns.map(x=>({...x,formats:[...x.formats]})),bindings:c.schema.bindings.map(x=>({...x}))}};
}
function compareContext(a:PrewriteContext,b:PrewriteContext):PrewriteDecision|null{
  if(b&&b.version!==PREWRITE_VERSION)return fail('unsupported-version');
  if(!valid(b))return fail('invalid-context');
  if(a.schema.workbookId!==b.schema.workbookId||a.profileId!==b.profileId||a.formId!==b.formId)return fail('identity-mismatch');
  if(a.revision!==b.revision||!compareSchemas(a.schema,b.schema).compatible)return fail('configuration-conflict');
  return null;
}
const knownFailure=(v:unknown):FailureCode=>v==='permission-denied'||v==='invalid-input'||v==='schema-changed'||v==='conflict'||v==='unknown-outcome'||v==='unavailable'?v:'unavailable';

/** Read-only observation, never an authorization, reusable token, lock or write receipt.
 * Caller must run again for each future attempt and handle races after return.
 * No retry, no data payload, no mutation of configuration or workbook. */
export async function assessPrewrite(port:InventoryReadPort,configs:ConfigurationReadPort,expected:PrewriteContext):Promise<PrewriteDecision>{
  let baseline:PrewriteContext;
  try{
    if(expected&&expected.version!==PREWRITE_VERSION)return fail('unsupported-version');
    if(!valid(expected))return fail('invalid-context');
    baseline=copy(expected);
  }catch{return fail('invalid-context');}
  const query=Object.freeze({workbookId:baseline.schema.workbookId,profileId:baseline.profileId,formId:baseline.formId});
  async function checkIdentity():Promise<PrewriteDecision|null>{
    try{
      const r=await port.identify();
      if(!r.ok)return fail('structure-unavailable',knownFailure(r.code));
      return r.value.kind==='demo'&&r.value.id===query.workbookId?null:fail('identity-mismatch');
    }catch{return fail('structure-unavailable','unavailable');}
  }
  async function checkConfig():Promise<PrewriteDecision|null>{
    try{
      const r=await configs.readContext(query);
      if(!r.ok){const cause=knownFailure(r.code);return fail(cause==='conflict'||cause==='schema-changed'?'configuration-conflict':'configuration-unavailable',cause);}
      return compareContext(baseline,r.value);
    }catch{return fail('configuration-unavailable','unavailable');}
  }
  const identity=await checkIdentity();if(identity)return identity;
  const before=await checkConfig();if(before)return before;
  try{
    const structure=await revalidateSchema(port,baseline.schema);
    if(structure.status==='incompatible')return {status:'blocked',code:'structure-incompatible',schemaIssues:structure.issues};
    if(structure.status==='blocked')return {status:'blocked',code:'structure-unavailable',observationIssues:structure.issues.map(i=>i.cause===undefined?{code:i.code}:{code:i.code,cause:knownFailure(i.cause)})};
  }catch{return fail('structure-unavailable','unavailable');}
  const after=await checkConfig();if(after)return after;
  const finalIdentity=await checkIdentity();if(finalIdentity)return finalIdentity;
  return {status:'observed-compatible',contractVersion:PREWRITE_VERSION};
}
