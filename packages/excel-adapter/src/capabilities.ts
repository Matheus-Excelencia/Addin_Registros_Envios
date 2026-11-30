/** Capability detection accepts an injected host; does not access Office globals or workbook data. */
export interface RequirementProbe { isSetSupported(name: string, version: string): boolean; }
export interface Capabilities { readonly excel: boolean; readonly identity: boolean; }
export function detectCapabilities(probe: RequirementProbe | null | undefined): Capabilities {
  const supported = (name: string, version: string): boolean => {
    try { return probe?.isSetSupported(name, version) === true; } catch { return false; }
  };
  return { excel: supported('ExcelApi', '1.4'), identity: supported('IdentityAPI', '1.3') };
}
