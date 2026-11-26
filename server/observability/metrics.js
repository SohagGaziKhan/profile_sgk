import { monitoringConfig } from '../config/monitoring.config.js';

// Minimal in-process metrics registry (single instance). Exposes Prometheus text format.
const requests = new Map(); // "METHOD|route|status" -> count
const buckets = monitoringConfig.latencyBuckets;
const histo = new Map(); // "METHOD|route" -> { counts: number[], sum, count }
const startedAt = Date.now();
let inflight = 0;
const counters = { errors5xx: 0, errors4xx: 0 };

export function requestStarted() { inflight += 1; }
export function requestFinished({ method, route, status, seconds }) {
  inflight -= 1;
  const k = `${method}|${route}|${status}`;
  requests.set(k, (requests.get(k) || 0) + 1);
  if (status >= 500) counters.errors5xx += 1; else if (status >= 400) counters.errors4xx += 1;
  const hk = `${method}|${route}`;
  const h = histo.get(hk) || { counts: new Array(buckets.length).fill(0), sum: 0, count: 0 };
  buckets.forEach((b, i) => { if (seconds <= b) h.counts[i] += 1; });
  h.sum += seconds; h.count += 1;
  histo.set(hk, h);
}

export function snapshot() {
  const total = [...requests.values()].reduce((a, b) => a + b, 0);
  const slowest = [...histo.entries()]
    .map(([k, h]) => ({ endpoint: k.replace('|', ' '), count: h.count, avgMs: Math.round((h.sum / h.count) * 1000) }))
    .sort((a, b) => b.avgMs - a.avgMs).slice(0, 10);
  return { uptimeSeconds: Math.round((Date.now() - startedAt) / 1000), inflight, totalRequests: total, ...counters, slowestEndpoints: slowest };
}

export function renderPrometheus() {
  const lines = ['# TYPE http_requests_total counter'];
  for (const [k, v] of requests) {
    const [method, route, status] = k.split('|');
    lines.push(`http_requests_total{method="${method}",route="${route}",status="${status}"} ${v}`);
  }
  lines.push('# TYPE http_request_duration_seconds histogram');
  for (const [k, h] of histo) {
    const [method, route] = k.split('|');
    buckets.forEach((b, i) => lines.push(`http_request_duration_seconds_bucket{method="${method}",route="${route}",le="${b}"} ${h.counts[i]}`));
    lines.push(`http_request_duration_seconds_bucket{method="${method}",route="${route}",le="+Inf"} ${h.count}`);
    lines.push(`http_request_duration_seconds_sum{method="${method}",route="${route}"} ${h.sum.toFixed(6)}`);
    lines.push(`http_request_duration_seconds_count{method="${method}",route="${route}"} ${h.count}`);
  }
  const mem = process.memoryUsage();
  lines.push('# TYPE process_resident_memory_bytes gauge', `process_resident_memory_bytes ${mem.rss}`);
  lines.push('# TYPE nodejs_heap_used_bytes gauge', `nodejs_heap_used_bytes ${mem.heapUsed}`);
  lines.push('# TYPE http_requests_in_flight gauge', `http_requests_in_flight ${inflight}`);
  lines.push('# TYPE process_uptime_seconds gauge', `process_uptime_seconds ${Math.round(process.uptime())}`);
  return `${lines.join('\n')}\n`;
}

export function resetMetrics() { requests.clear(); histo.clear(); counters.errors4xx = 0; counters.errors5xx = 0; inflight = 0; }
