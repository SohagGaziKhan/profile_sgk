// Deep-redacts sensitive values before they reach logs or audit metadata.
const SENSITIVE_KEY = /pass(word)?|secret|token|authorization|cookie|credential|csrf|hash|api[-_]?key|private/i;
const MAX_DEPTH = 6;
const MAX_STRING = 500;

export const REDACTED = '[REDACTED]';

export function sanitizeForLog(value, depth = 0, seen = new WeakSet()) {
  if (value === null || value === undefined) return value;
  if (typeof value === 'string') return value.length > MAX_STRING ? `${value.slice(0, MAX_STRING)}…[truncated]` : value;
  if (typeof value !== 'object') return typeof value === 'function' ? '[Function]' : value;
  if (value instanceof Date) return value;
  if (Buffer.isBuffer(value)) return `[Buffer ${value.length}b]`;
  if (seen.has(value)) return '[Circular]';
  if (depth >= MAX_DEPTH) return '[MaxDepth]';
  seen.add(value);

  if (Array.isArray(value)) return value.slice(0, 50).map((v) => sanitizeForLog(v, depth + 1, seen));

  const out = {};
  for (const [k, v] of Object.entries(value)) {
    out[k] = SENSITIVE_KEY.test(k) ? REDACTED : sanitizeForLog(v, depth + 1, seen);
  }
  return out;
}
