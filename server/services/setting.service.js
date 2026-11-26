import Setting from '../model/setting.model.js';
import { deepMerge, clone } from '../utils/merge.util.js';
import { SETTING_DEFAULTS } from '../validators/setting.validator.js';

export async function getSetting(key) {
  const doc = await Setting.findOne({ key }).lean();
  return { ...clone(SETTING_DEFAULTS[key]), ...(doc?.value || {}) };
}

export async function setSetting(key, partial, adminId) {
  const current = await getSetting(key);
  const value = deepMerge(current, partial);
  await Setting.findOneAndUpdate({ key }, { $set: { value, updatedBy: adminId } }, { upsert: true, new: true, setDefaultsOnInsert: true });
  return value;
}

export async function getAllSettings() {
  const docs = await Setting.find().lean();
  const out = {};
  for (const key of Object.keys(SETTING_DEFAULTS)) out[key] = { ...clone(SETTING_DEFAULTS[key]), ...(docs.find((d) => d.key === key)?.value || {}) };
  return out;
}
