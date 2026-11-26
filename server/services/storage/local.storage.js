import fs from 'node:fs/promises';
import path from 'node:path';
import config from '../../config/app.config.js';

const KEY_PATTERN = /^\d{4}\/\d{2}\/[a-f0-9]{32}\.[a-z0-9]{2,5}$/;
const root = path.resolve(config.upload.dir);

// Keys are always server-generated; this guard makes path traversal impossible even if a bad key reaches here.
function resolveSafe(key) {
  if (!KEY_PATTERN.test(key)) throw new Error('Invalid storage key');
  const full = path.resolve(root, key);
  if (!full.startsWith(root + path.sep)) throw new Error('Invalid storage path');
  return full;
}

export default {
  name: 'local',
  async save({ key, buffer }) {
    const full = resolveSafe(key);
    await fs.mkdir(path.dirname(full), { recursive: true });
    await fs.writeFile(full, buffer, { flag: 'wx', mode: 0o644 });
    return { key, url: this.urlFor(key) };
  },
  async delete(key) {
    try { await fs.unlink(resolveSafe(key)); } catch (err) { if (err.code !== 'ENOENT') throw err; }
  },
  urlFor: (key) => `${config.upload.publicBaseUrl}/uploads/${key}`,
  root,
};
