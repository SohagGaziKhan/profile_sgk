import { requestStarted, requestFinished } from './metrics.js';
import { monitoringConfig } from '../config/monitoring.config.js';

/** Records latency/status metrics and structured access logs (method, route, status, duration, requestId; never bodies). */
export function instrumentation(req, res, next) {
  const start = process.hrtime.bigint();
  requestStarted();
  res.on('finish', () => {
    const seconds = Number(process.hrtime.bigint() - start) / 1e9;
    // Use the route PATTERN (not the raw URL) to keep metric cardinality bounded
    const route = req.route ? `${req.baseUrl || ''}${req.route.path}` : 'unmatched';
    requestFinished({ method: req.method, route, status: res.statusCode, seconds });
    const ms = Math.round(seconds * 1000);
    const entry = { requestId: req.id, method: req.method, route, status: res.statusCode, durationMs: ms };
    if (res.statusCode >= 500) req.log.error(entry, 'request completed');
    else if (ms >= monitoringConfig.slowRequestMs) req.log.warn(entry, 'slow request');
    else req.log.info(entry, 'request completed');
  });
  next();
}
