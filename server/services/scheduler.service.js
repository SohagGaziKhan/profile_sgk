import cron from 'node-cron';
import config from '../config/app.config.js';
import logger from '../logging/logger.js';
import { publishDueScheduled } from './blog.service.js';

let task = null;
let running = false;

/** One tick: publish due posts. Re-entrancy guard + atomic per-document updates (see blog.service) prevent duplicates. */
export async function runSchedulerTick() {
  if (running) return 0;
  running = true;
  try {
    const n = await publishDueScheduled();
    if (n) logger.info({ published: n }, 'Scheduled posts published');
    return n;
  } catch (err) {
    logger.error({ err }, 'Scheduler tick failed');
    return 0;
  } finally {
    running = false;
  }
}

export function startScheduler() {
  if (!config.scheduler.enabled || task) return;
  runSchedulerTick(); // catch up on anything that came due while the server was down
  task = cron.schedule('* * * * *', runSchedulerTick); // every minute
  logger.info('Blog scheduler started (every minute)');
}

export function stopScheduler() {
  task?.stop();
  task = null;
}
