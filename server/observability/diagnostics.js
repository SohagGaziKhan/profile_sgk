import os from 'node:os';
import { monitorEventLoopDelay } from 'node:perf_hooks';
import mongoose from 'mongoose';
import config from '../config/app.config.js';
import { snapshot } from './metrics.js';
import { pingDatabase } from './healthCheck.js';

const loop = monitorEventLoopDelay({ resolution: 20 });
loop.enable();

/** Sensitive internal diagnostics. Only exposed behind admin authentication; never contains secrets or connection strings. */
export async function collectDiagnostics() {
  const mem = process.memoryUsage();
  const db = await pingDatabase();
  return {
    environment: config.env,
    node: process.version,
    pid: process.pid,
    platform: `${os.platform()} ${os.arch()}`,
    uptimeSeconds: Math.round(process.uptime()),
    memoryMb: { rss: Math.round(mem.rss / 1048576), heapUsed: Math.round(mem.heapUsed / 1048576), heapTotal: Math.round(mem.heapTotal / 1048576) },
    loadAverage: os.loadavg(),
    eventLoopDelayMs: { mean: +(loop.mean / 1e6).toFixed(2), p99: +(loop.percentile(99) / 1e6).toFixed(2), max: +(loop.max / 1e6).toFixed(2) },
    database: { ...db, name: mongoose.connection.name, models: Object.keys(mongoose.models).length },
    storageDriver: config.upload.driver,
    schedulerEnabled: config.scheduler.enabled,
    http: snapshot(),
  };
}
