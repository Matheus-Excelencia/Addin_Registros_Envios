/** Conservative subset of Excel number formats. Never converts or evaluates a value. */
export type NumberFormatKind = 'number' | 'currency' | 'percent' | 'date' | 'time' | 'datetime' | 'duration' | 'unknown';
export const FORMAT_LIMIT = 256;
export function classifyNumberFormat(format: string): NumberFormatKind {
  if (typeof format !== 'string' || !format.trim() || format.length > FORMAT_LIMIT) return 'unknown';
  // Split sections only outside quoted strings/brackets; escaped characters are literals.
  const sections: string[] = [''];
  let quoted = false, bracket = false;
  for (let i = 0; i < format.length; i++) {
    const c = format[i]!;
    if (c === '\\' || (!quoted && !bracket && (c === '_' || c === '*'))) {
      if (++i >= format.length) return 'unknown';
      sections[sections.length - 1] += '\\' + format[i]!;
    } else if (c === '"' && !bracket) { quoted = !quoted; sections[sections.length - 1] += c; }
    else if (c === '[' && !quoted) { if (bracket) return 'unknown'; bracket = true; sections[sections.length - 1] += c; }
    else if (c === ']' && !quoted) { if (!bracket) return 'unknown'; bracket = false; sections[sections.length - 1] += c; }
    else if (c === ';' && !quoted && !bracket) sections.push('');
    else sections[sections.length - 1] += c;
  }
  if (quoted || bracket || sections.length > 4) return 'unknown';
  const classify = (section: string): NumberFormatKind => {
    if (!section.trim()) return 'unknown';
    let code = '', currency = false, elapsed = false, invalid = false;
    for (let i = 0; i < section.length; i++) {
      const c = section[i]!;
      if (c === '\\') { i++; continue; }
      if (c === '"') {
        const end = section.indexOf('"', i + 1);
        if (end < 0) return 'unknown';
        const literal = section.slice(i + 1, end).trim();
        if (/^(?:R\$|US\$|[$€£¥₹]|BRL|USD|EUR)$/i.test(literal)) currency = true;
        i = end; continue;
      }
      if (c === '[') {
        const end = section.indexOf(']', i + 1);
        if (end < 0) return 'unknown';
        const token = section.slice(i + 1, end);
        if (/^[hms]{1,2}$/i.test(token) && new Set(token.toLowerCase()).size === 1) elapsed = true;
        else if (/^\$/.test(token)) { if (token.slice(1).split('-')[0]) currency = true; }
        else if (/^(?:black|blue|cyan|green|magenta|red|white|yellow|color\d+)$/i.test(token)) { /* color only */ }
        else invalid = true; // conditional and unfamiliar directives deliberately unsupported
        i = end; continue;
      }
      code += c.toLowerCase();
    }
    if (invalid) return 'unknown';
    if (code.trim() === 'general') return currency || elapsed ? 'unknown' : 'number';
    const ampm = /am\/pm|a\/p/.test(code);
    code = code.replace(/am\/pm|a\/p/g, '');
    if (/[r]\$/.test(code)) { currency = true; code = code.replace(/r\$/g, ''); }
    if (/[$€£¥₹]/.test(code)) { currency = true; code = code.replace(/[$€£¥₹]/g, ''); }
    const percent = code.includes('%');
    const date = /[dy]/.test(code) || /m{3,}/.test(code);
    const time = /[hs]/.test(code) || ampm;
    const numeric = /[0#?]/.test(code);
    if (/[a-z]/.test(code.replace(/[dymhs]/g, '').replace(/e[+-]?[0#?]+/g, ''))) return 'unknown';
    if ((currency || percent) && (date || time || elapsed || /m/.test(code))) return 'unknown';
    if (currency && percent) return 'unknown';
    if (elapsed) return date || currency || percent ? 'unknown' : 'duration';
    if (date || time || /m/.test(code)) {
      if (date && time) return 'datetime';
      if (time) return 'time';
      return date ? 'date' : 'unknown'; // m/mm alone can mean month or minute
    }
    if (!numeric) return 'unknown';
    if (currency) return 'currency';
    if (percent) return 'percent';
    return 'number';
  };
  const kinds = sections.slice(0, 3).filter(s => s.trim()).map(classify);
  // Conflicting numeric sections or unsupported directives are not guessed.
  return kinds.length && kinds.every(k => k === kinds[0]) ? kinds[0]! : 'unknown';
}
