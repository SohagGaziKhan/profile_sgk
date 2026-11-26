// Synchronizes indexes for every model. Run after deploys: `npm run migrate`.
// (autoIndex is disabled in production so index builds never happen implicitly at boot.)
import { connectDB, disconnectDB } from '../connectDB.js';
import mongoose from 'mongoose';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const modelDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../model');

async function run() {
  await connectDB();
  for (const f of fs.readdirSync(modelDir).filter((n) => n.endsWith('.model.js'))) {
    // eslint-disable-next-line no-await-in-loop
    await import(path.join(modelDir, f));
  }
  for (const [name, model] of Object.entries(mongoose.models)) {
    // eslint-disable-next-line no-await-in-loop
    await model.syncIndexes();
    console.log(`indexes synced: ${name}`);
  }
}

run()
  .then(async () => { await disconnectDB(); process.exit(0); })
  .catch(async (err) => { console.error('Migration failed:', err.message); await disconnectDB().catch(() => {}); process.exit(1); });
