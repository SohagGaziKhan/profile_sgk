import mongoose from 'mongoose';
import { monitoringConfig } from '../config/monitoring.config.js';

const STATES = ['disconnected', 'connected', 'connecting', 'disconnecting'];
export const dbState = () => STATES[mongoose.connection.readyState] ?? 'unknown';

/** Real round-trip to the database, bounded by a timeout. */
export async function pingDatabase() {
  if (mongoose.connection.readyState !== 1) return { ok: false, state: dbState() };
  const start = Date.now();
  try {
    await Promise.race([
      mongoose.connection.db.admin().ping(),
      new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), monitoringConfig.dbPingTimeoutMs)),
    ]);
    return { ok: true, state: 'connected', latencyMs: Date.now() - start };
  } catch {
    return { ok: false, state: dbState() };
  }
}
