import fs from 'node:fs';
import path from 'node:path';
import pino from 'pino';

// stdout always; optionally a file as well.
export function createDestination(filePath) {
  if (!filePath) return pino.destination({ sync: false });
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  return pino.multistream([
    { stream: process.stdout },
    { stream: pino.destination({ dest: filePath, sync: false, mkdir: true }) },
  ]);
}
