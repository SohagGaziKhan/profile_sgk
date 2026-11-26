import Theme from '../model/theme.model.js';
import logger from '../logging/logger.js';
import { ApiError } from '../utils/ApiError.util.js';
import { deepMerge, clone } from '../utils/merge.util.js';
import { themeSchema } from '../validators/theme.validator.js';

export const HISTORY_LIMIT = 20;

const light = {
  primary: '#c2410c', secondary: '#ea580c', accent: '#f97316',
  background: '#fffaf6', surface: '#fff7ed', cardBackground: '#ffffff',
  text: '#1c1917', mutedText: '#78716c', border: '#fed7aa',
  navbar: '#fffaf6', footer: '#1c1917', button: '#ea580c', buttonText: '#ffffff',
};
const dark = {
  primary: '#ff5a1f', secondary: '#ff9a3c', accent: '#ff783f',
  background: '#07070a', surface: '#0c0c10', cardBackground: '#101014',
  text: '#f4f1ec', mutedText: '#8d8a85', border: '#26262c',
  navbar: '#07070a', footer: '#07070a', button: '#ff5a1f', buttonText: '#120800',
};

/** Used when no theme is stored or the database is unavailable, so the site always renders. */
export const DEFAULT_THEME = Object.freeze({
  light, dark, defaultMode: 'system',
  typography: { fontFamily: "Inter, system-ui, -apple-system, 'Segoe UI', sans-serif", headingFontFamily: "Inter, system-ui, sans-serif", baseFontSize: '16px', lineHeight: 1.6, headingWeight: 700, bodyWeight: 400, scale: 1.2 },
  borderRadius: { sm: '4px', md: '8px', lg: '16px', full: '9999px' },
  spacing: { unit: '4px', sectionGap: '96px', containerWidth: '1200px', cardPadding: '24px' },
});

const present = (doc) => ({ version: doc.version, updatedAt: doc.updatedAt, source: 'database', ...doc.config });

export async function getPublic() {
  try {
    const doc = await Theme.findOne({ key: 'main' }).lean();
    if (doc) return present(doc);
  } catch (err) {
    logger.error({ err }, 'Theme lookup failed; serving default theme');
  }
  return { version: 0, updatedAt: null, source: 'default', ...clone(DEFAULT_THEME) };
}

export async function getAdmin() {
  const doc = await Theme.findOne({ key: 'main' }).lean();
  if (!doc) return { version: 0, source: 'default', ...clone(DEFAULT_THEME), history: [] };
  return {
    ...present(doc),
    history: (doc.history || []).map((h) => ({ version: h.version, changedAt: h.changedAt, changedBy: h.changedBy, reason: h.reason })),
  };
}

export async function getHistory() {
  const doc = await Theme.findOne({ key: 'main' }).lean();
  return (doc?.history || []).map((h) => ({ version: h.version, changedAt: h.changedAt, changedBy: h.changedBy, reason: h.reason, config: h.config }));
}

function validateFull(config) {
  const r = themeSchema.safeParse(config);
  if (!r.success) throw ApiError.unprocessable('Validation failed', r.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })));
  return r.data;
}

/** Writes a new config with optimistic concurrency: a concurrent change makes this fail with 409 instead of silently overwriting. */
async function writeConfig(newConfig, adminId, reason) {
  const current = await Theme.findOne({ key: 'main' }).lean();
  if (!current) {
    try {
      return await Theme.create({ key: 'main', config: newConfig, version: 1, updatedBy: adminId, history: [] });
    } catch (err) {
      if (err?.code === 11000) throw ApiError.conflict('Theme was modified concurrently; retry');
      throw err;
    }
  }
  const history = [...current.history, { version: current.version, config: current.config, changedBy: current.updatedBy, changedAt: new Date(), reason }].slice(-HISTORY_LIMIT);
  const updated = await Theme.findOneAndUpdate(
    { key: 'main', version: current.version },
    { $set: { config: newConfig, version: current.version + 1, updatedBy: adminId, history } },
    { new: true },
  );
  if (!updated) throw ApiError.conflict('Theme was modified concurrently; reload and retry');
  return updated;
}

export async function update(partial, adminId) {
  const current = (await Theme.findOne({ key: 'main' }).lean())?.config ?? clone(DEFAULT_THEME);
  const merged = validateFull(deepMerge(current, partial)); // the MERGED result must be a complete valid theme
  return present(await writeConfig(merged, adminId, 'update'));
}

export async function restoreDefault(adminId) {
  return present(await writeConfig(clone(DEFAULT_THEME), adminId, 'restore_default'));
}

export async function restoreVersion(version, adminId) {
  const doc = await Theme.findOne({ key: 'main' }).lean();
  const entry = doc?.history?.find((h) => h.version === version) ?? (version === undefined ? doc?.history?.at(-1) : null);
  if (!entry) throw ApiError.notFound('Theme version not found in history');
  return present(await writeConfig(validateFull(entry.config), adminId, `restore_v${entry.version}`));
}
