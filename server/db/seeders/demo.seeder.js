// Adds / removes clearly-labelled SAMPLE content so the website can be previewed with data.
//   npm run seed:demo          add (idempotent: running it twice does not duplicate)
//   npm run seed:demo:remove   delete exactly the sample records (and nothing else)
// Requires an existing admin (blog posts need an author): run `npm run seed:admin` first.
import { connectDB, disconnectDB } from '../connectDB.js';
import Admin from '../../model/admin.model.js';
import Project from '../../model/project.model.js';
import Service from '../../model/service.model.js';
import Skill from '../../model/skill.model.js';
import Technology from '../../model/technology.model.js';
import Experience from '../../model/experience.model.js';
import Education from '../../model/education.model.js';
import Certification from '../../model/certification.model.js';
import CurrentWork from '../../model/currentWork.model.js';
import SocialLink from '../../model/socialLink.model.js';
import Blog from '../../model/blog.model.js';
import Category from '../../model/category.model.js';
import { prepareContent } from '../../services/blog.service.js';
import {
  DEMO_SLUG_PREFIX, DEMO_MARK, DEMO_CATEGORY, demoTechnologies, demoSkills, demoServices, demoProjects,
  demoExperience, demoEducation, demoCertifications, demoCurrentWork, demoSocialLinks, demoBlogs,
} from './demo.data.js';

const mark = new RegExp(DEMO_MARK.replace(/[()]/g, '\\$&'));
const slugRx = new RegExp(`^${DEMO_SLUG_PREFIX}`);

async function add() {
  const admin = await Admin.findOne({}).select('_id').lean();

  // Technologies are shared, real records: only created if missing, never removed by the demo cleanup.
  const techIds = {};
  for (const t of demoTechnologies) {
    // eslint-disable-next-line no-await-in-loop
    const doc = await Technology.findOneAndUpdate({ name: t.name }, { $setOnInsert: { ...t, icon: '', description: '', displayOrder: 0, isVisible: true } }, { upsert: true, new: true, collation: { locale: 'en', strength: 2 } });
    techIds[t.name] = doc._id;
  }
  for (const skill of demoSkills) {
    // eslint-disable-next-line no-await-in-loop
    await Skill.updateOne(
      { name: skill.name },
      { $setOnInsert: { ...skill, proficiency: null, experienceLevel: null, technologies: [], isVisible: true } },
      { upsert: true },
    );
  }
  for (const service of demoServices) {
    // eslint-disable-next-line no-await-in-loop
    await Service.updateOne(
      { slug: service.slug },
      { $setOnInsert: { ...service, icon: '', isVisible: true } },
      { upsert: true },
    );
  }
  const now = new Date();
  for (const p of demoProjects) {
    const { technologies = [], ...rest } = p;
    // eslint-disable-next-line no-await-in-loop
    await Project.updateOne({ slug: p.slug }, { $setOnInsert: { ...rest, technologies: technologies.map((n) => techIds[n]).filter(Boolean), publishedAt: now } }, { upsert: true });
  }
  for (const e of demoExperience) await Experience.updateOne({ jobTitle: e.jobTitle, company: e.company }, { $setOnInsert: { ...e, isVisible: true } }, { upsert: true }); // eslint-disable-line no-await-in-loop
  for (const e of demoEducation) await Education.updateOne({ institution: e.institution, degree: e.degree }, { $setOnInsert: { ...e, isVisible: true } }, { upsert: true }); // eslint-disable-line no-await-in-loop
  for (const c of demoCertifications) await Certification.updateOne({ name: c.name }, { $setOnInsert: { ...c, isVisible: true } }, { upsert: true }); // eslint-disable-line no-await-in-loop
  for (const w of demoCurrentWork) await CurrentWork.updateOne({ name: w.name }, { $setOnInsert: { ...w, isVisible: true } }, { upsert: true }); // eslint-disable-line no-await-in-loop
  for (const s of demoSocialLinks) await SocialLink.updateOne({ url: s.url }, { $setOnInsert: { ...s, isVisible: true } }, { upsert: true }); // eslint-disable-line no-await-in-loop

  let blogsAdded = 0;
  if (admin) {
    const category = await Category.findOneAndUpdate({ slug: DEMO_CATEGORY.slug }, { $setOnInsert: DEMO_CATEGORY }, { upsert: true, new: true });
    for (const [i, b] of demoBlogs.entries()) {
      // eslint-disable-next-line no-await-in-loop
      if (await Blog.exists({ slug: b.slug })) continue;
      const { content, ...rest } = b;
      // eslint-disable-next-line no-await-in-loop
      await Blog.create({ ...rest, ...prepareContent('html', content), contentFormat: 'html', category: category._id, author: admin._id, status: 'published', publishedAt: new Date(now.getTime() - (i + 1) * 86400000) });
      blogsAdded += 1;
    }
  } else {
    console.warn(`Skipped ${demoBlogs.length} sample blog posts: run npm run seed:admin first so posts have a real author.`);
  }
  console.log(`Sample data added: 3 skills, 6 services, 2 projects, 2 experience, 2 education, 2 certifications, 2 current-work, 2 social links, ${blogsAdded} blog posts.`);
  console.log('Remove it any time with: npm run seed:demo:remove');
}

async function remove() {
  const r = {
    skills: (await Skill.deleteMany({ name: { $in: demoSkills.map((s) => s.name) } })).deletedCount,
    services: (await Service.deleteMany({ slug: { $in: demoServices.map((s) => s.slug) } })).deletedCount,
    projects: (await Project.deleteMany({ slug: slugRx })).deletedCount,
    experience: (await Experience.deleteMany({ company: mark })).deletedCount,
    education: (await Education.deleteMany({ institution: mark })).deletedCount,
    certifications: (await Certification.deleteMany({ name: mark })).deletedCount,
    currentWork: (await CurrentWork.deleteMany({ name: mark })).deletedCount,
    socialLinks: (await SocialLink.deleteMany({ url: { $in: demoSocialLinks.map((s) => s.url) } })).deletedCount,
    blogs: (await Blog.deleteMany({ slug: slugRx })).deletedCount,
  };
  const cat = await Category.findOne({ slug: DEMO_CATEGORY.slug }).lean();
  if (cat && !(await Blog.exists({ category: cat._id }))) await Category.deleteOne({ _id: cat._id });
  console.log('Sample data removed:', JSON.stringify(r));
}

const removing = process.argv.includes('--remove');
connectDB()
  .then(() => (removing ? remove() : add()))
  .then(async () => { await disconnectDB(); process.exit(0); })
  .catch(async (err) => { console.error('Demo seeding failed:', err.message); await disconnectDB().catch(() => {}); process.exit(1); });
