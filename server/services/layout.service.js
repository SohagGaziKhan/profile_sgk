import Layout from '../model/layout.model.js';
import logger from '../logging/logger.js';
import { ApiError } from '../utils/ApiError.util.js';
import { clone } from '../utils/merge.util.js';
import { layoutSchema, SECTION_VARIANTS } from '../validators/layout.validator.js';

const TITLES = {
  hero: 'Hello', about: 'About Me', skills: 'Skills', projects: 'Projects', blog: 'Blog',
  experience: 'Experience', education: 'Education', certifications: 'Certifications', research: 'Research', contact: 'Get in Touch',
  intro: 'Introduction', currentWork: 'Currently Working On', github: 'GitHub Activity', services: 'What I Can Do', social: 'Social Media',
};

// Homepage order follows the public brief; legacy sections remain configurable in admin but are not rendered on Home.
const DEFAULT_ORDER = ['hero', 'services', 'skills', 'github', 'blog', 'contact', 'intro', 'about', 'experience', 'projects', 'currentWork', 'education', 'certifications', 'social', 'research'];

export const DEFAULT_LAYOUT = Object.freeze({
  sections: DEFAULT_ORDER.map((key, i) => ({ key, title: TITLES[key], description: '', order: (i + 1) * 10, visible: true, layout: SECTION_VARIANTS[key][0] })),
  navigation: [
    { label: 'Home', href: '/', order: 10, visible: true, openInNewTab: false },
    { label: 'About', href: '/about', order: 20, visible: true, openInNewTab: false },
    { label: 'Services', href: '/services', order: 30, visible: true, openInNewTab: false },
    { label: 'Skills', href: '/skills', order: 40, visible: true, openInNewTab: false },
    { label: 'Experience', href: '/experience', order: 50, visible: true, openInNewTab: false },
    { label: 'Blog', href: '/blog', order: 60, visible: true, openInNewTab: false },
    { label: 'Contact', href: '/contact', order: 70, visible: true, openInNewTab: false },
  ],
  footer: { text: '', showSocialLinks: true, links: [] },
  homepageBlocks: [],
});

const byOrder = (a, b) => a.order - b.order;

function publicView(config) {
  return {
    sections: config.sections.filter((s) => s.visible).sort(byOrder),
    navigation: config.navigation.filter((n) => n.visible).sort(byOrder),
    footer: config.footer,
    homepageBlocks: config.homepageBlocks.filter((b) => b.visible).sort(byOrder),
  };
}

/** Layouts saved before a section type existed get that section appended (visible) so upgrades never hide new content. */
function withNewSections(config) {
  const have = new Set((config.sections || []).map((s) => s.key));
  const missing = clone(DEFAULT_LAYOUT).sections.filter((s) => !have.has(s.key));
  const oldPageLinks = { '/#about': '/about', '/#experience': '/experience', '/#projects': '/projects' };
  const navigation = (config.navigation || [])
    .map((item) => oldPageLinks[item.href] ? { ...item, href: oldPageLinks[item.href] } : item)
    .filter((item) => !/^(projects?|hire me|dashboard)$/i.test(item.label) && !/\/dashboard(?:\/|$)/i.test(item.href));
  const defaultPageLinks = clone(DEFAULT_LAYOUT).navigation
    .filter((item) => ['/services', '/skills', '/experience', '/blog', '/contact'].includes(item.href))
    .map((item) => item.href === '/services' ? { ...item, order: 25 } : item);
  for (const link of defaultPageLinks) {
    if (!navigation.some((item) => item.href === link.href)) navigation.push(link);
  }
  if (!missing.length && navigation.every((item, index) => item === config.navigation?.[index])) return config;
  return { ...config, sections: [...(config.sections || []), ...missing], navigation };
}

async function load() {
  try {
    const doc = await Layout.findOne({ key: 'main' }).lean();
    if (doc) return { config: withNewSections(doc.config), version: doc.version, updatedAt: doc.updatedAt, source: 'database' };
  } catch (err) {
    logger.error({ err }, 'Layout lookup failed; serving default layout');
  }
  return { config: clone(DEFAULT_LAYOUT), version: 0, updatedAt: null, source: 'default' };
}

export async function getPublic() {
  const { config, version, updatedAt } = await load();
  return { version, updatedAt, ...publicView(config) };
}

export async function getAdmin() {
  const { config, ...meta } = await load();
  return { ...meta, ...config, availableSections: SECTION_VARIANTS };
}

function validateFull(config) {
  const r = layoutSchema.safeParse(config);
  if (!r.success) throw ApiError.unprocessable('Validation failed', r.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })));
  return r.data;
}

async function write(config, adminId) {
  const current = await Layout.findOne({ key: 'main' }).lean();
  if (!current) {
    try { return await Layout.create({ key: 'main', config, version: 1, updatedBy: adminId }); } catch (err) {
      if (err?.code === 11000) throw ApiError.conflict('Layout was modified concurrently; retry');
      throw err;
    }
  }
  const updated = await Layout.findOneAndUpdate({ key: 'main', version: current.version }, { $set: { config, version: current.version + 1, updatedBy: adminId } }, { new: true });
  if (!updated) throw ApiError.conflict('Layout was modified concurrently; reload and retry');
  return updated;
}

export async function update(partial, adminId) {
  const { config: current } = await load();
  const merged = validateFull({ ...current, ...partial }); // top-level keys replace; the whole result is re-validated
  const doc = await write(merged, adminId);
  return { version: doc.version, updatedAt: doc.updatedAt, ...doc.config };
}

export async function resetToDefault(adminId) {
  const doc = await write(clone(DEFAULT_LAYOUT), adminId);
  return { version: doc.version, updatedAt: doc.updatedAt, ...doc.config };
}
