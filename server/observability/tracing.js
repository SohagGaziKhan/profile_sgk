import logger from '../logging/logger.js';
import { monitoringConfig } from '../config/monitoring.config.js';

/**
 * Lightweight timing spans (not OpenTelemetry). Wrap hot operations to log them when they exceed the slow threshold.
 * Swap this module for the OpenTelemetry SDK if distributed tracing is needed.
 */
export async function withSpan(name, fn, { thresholdMs = monitoringConfig.slowRequestMs } = {}) {
  const start = process.hrtime.bigint();
  try {
    return await fn();
  } finally {
    const ms = Number(process.hrtime.bigint() - start) / 1e6;
    if (ms >= thresholdMs) logger.warn({ span: name, durationMs: Math.round(ms) }, 'Slow operation');
  }
}
