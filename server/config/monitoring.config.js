import config from './app.config.js';

export const monitoringConfig = {
  slowRequestMs: config.slowRequestMs,
  // Prometheus-style latency buckets (seconds)
  latencyBuckets: [0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10],
  dbPingTimeoutMs: 2000,
};
