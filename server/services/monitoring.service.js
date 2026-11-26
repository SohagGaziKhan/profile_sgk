import { pingDatabase } from '../observability/healthCheck.js';
import { collectDiagnostics } from '../observability/diagnostics.js';
import { renderPrometheus } from '../observability/metrics.js';

export const liveness = () => ({ status: 'ok', timestamp: new Date().toISOString() });
export async function readiness() {
  const db = await pingDatabase();
  return { ready: db.ok, status: db.ok ? 'ok' : 'degraded' }; // intentionally no internal detail
}
export const diagnostics = () => collectDiagnostics();
export const metricsText = () => renderPrometheus();
