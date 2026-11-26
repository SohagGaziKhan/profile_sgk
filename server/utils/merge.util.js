const isPlain = (v) => v && typeof v === 'object' && !Array.isArray(v) && !(v instanceof Date);

/** Deep merge: plain objects merge key by key; arrays and scalars are replaced; explicit null clears. */
export function deepMerge(base, patch) {
  if (!isPlain(base) || !isPlain(patch)) return patch;
  const out = { ...base };
  for (const [k, v] of Object.entries(patch)) {
    if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
    out[k] = isPlain(v) && isPlain(base[k]) ? deepMerge(base[k], v) : v;
  }
  return out;
}

export const clone = (v) => JSON.parse(JSON.stringify(v));
