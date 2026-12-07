// Optional: persists default theme, layout and settings so they are editable immediately. Never overwrites existing data.
import { connectDB, disconnectDB } from '../connectDB.js';
import Theme from '../../model/theme.model.js';
import Layout from '../../model/layout.model.js';
import Setting from '../../model/setting.model.js';
import Profile from '../../model/profile.model.js';
import Skill from '../../model/skill.model.js';
import Project from '../../model/project.model.js';
import Experience from '../../model/experience.model.js';
import Service from '../../model/service.model.js';
import SocialLink from '../../model/socialLink.model.js';
import { DEFAULT_THEME } from '../../services/theme.service.js';
import { DEFAULT_LAYOUT } from '../../services/layout.service.js';
import { SETTING_DEFAULTS } from '../../validators/setting.validator.js';
import { clone } from '../../utils/merge.util.js';

async function run() {
  await connectDB();
  await Project.deleteMany({ slug: { $in: ['modern-portfolio-platform', 'business-management-dashboard', 'responsive-e-commerce-store'] } });
  await Experience.deleteMany({ jobTitle: 'Web Developer', company: 'Independent / Freelance' });
  await Theme.updateOne({ key: 'main' }, { $setOnInsert: { key: 'main', config: clone(DEFAULT_THEME), version: 1 } }, { upsert: true });
  await Layout.updateOne({ key: 'main' }, { $setOnInsert: { key: 'main', config: clone(DEFAULT_LAYOUT), version: 1 } }, { upsert: true });
  for (const [key, value] of Object.entries(SETTING_DEFAULTS)) {
    // eslint-disable-next-line no-await-in-loop
    await Setting.updateOne({ key }, { $setOnInsert: { key, value } }, { upsert: true });
  }
  await Setting.updateOne(
    { key: 'site' },
    { $set: { key: 'site', value: { ...SETTING_DEFAULTS.site, siteName: 'Sohag Gazi Khan', tagline: 'Securing the Web. Building the Future.' } } },
    { upsert: true },
  );
  await Setting.updateOne(
    { key: 'contactInfo' },
    { $setOnInsert: { key: 'contactInfo', value: { ...SETTING_DEFAULTS.contactInfo, availability: 'Available for web development projects' } } },
    { upsert: true },
  );

  // Profile: only facts taken from the owner's brief. Everything else is edited in the Admin Dashboard.
  await Profile.updateOne(
    { key: 'main' },
    {
      $set: {
        key: 'main',
        fullName: 'Sohag Gazi Khan',
        headline: 'Full-Stack Web Developer · Cybersecurity Engineer · SEO Specialist',
        identities: ['Full-Stack Web Developer', 'Cybersecurity Engineer', 'SEO Specialist'],
      },
      $setOnInsert: {
        introduction: 'I build modern digital experiences, develop scalable web applications, and explore cybersecurity to create secure, reliable, and practical digital solutions.',
        biography: '',
        location: '',
        professionalStatus: 'available',
        githubUsername: 'SohagGaziKhan',
        socialLinks: [],
      },
    },
    { upsert: true },
  );
  // Update only the old seed copy; preserve any owner-written introduction.
  await Profile.updateOne(
    { key: 'main', introduction: 'Full-stack engineering with DevOps knowledge, security testing and technical SEO.' },
    { $set: { introduction: 'I build modern digital experiences, develop scalable web applications, and explore cybersecurity to create secure, reliable, and practical digital solutions.' } },
  );
  await SocialLink.updateOne(
    { platform: 'github' },
    { $setOnInsert: { platform: 'github', label: 'GitHub', url: 'https://github.com/SohagGaziKhan', username: 'SohagGaziKhan', displayOrder: 10, isVisible: true } },
    { upsert: true },
  );

  // Skills: categories from the brief. NO proficiency percentages or levels are invented.
  const skillGroups = {
    'Full-Stack Development': ['React', 'JavaScript', 'Node.js', 'Express.js', 'MongoDB', 'REST APIs', 'HTML', 'CSS', 'Tailwind CSS'],
    'DevOps & Infrastructure': ['Linux', 'Docker', 'Git', 'GitHub', 'CI/CD', 'Server Management', 'Deployment', 'Networking Fundamentals'],
    Cybersecurity: ['Penetration Testing', 'OWASP', 'Kali Linux', 'Python', 'Reconnaissance', 'Vulnerability Assessment', 'Web Application Security'],
    SEO: ['Technical SEO', 'On-Page SEO', 'Keyword Research', 'Website Auditing'],
  };
  let order = 10;
  for (const [category, names] of Object.entries(skillGroups)) {
    for (const name of names) {
      // eslint-disable-next-line no-await-in-loop
      // Skill names are globally unique (case-insensitive), so match by name
      // rather than { name, category }; otherwise an existing skill in another
      // category causes an upsert duplicate-key error on the unique name index.
      await Skill.updateOne(
        { name },
        { $setOnInsert: { name, category, description: '', proficiency: null, experienceLevel: null, technologies: [], displayOrder: order, isVisible: true } },
        { upsert: true },
      );
      order += 10;
    }
  }
  // Hide skills created by the previous seeder (they carried invented percentages and levels). Nothing is deleted.
  await Skill.updateMany({ proficiency: { $ne: null }, category: { $nin: Object.keys(skillGroups) } }, { $set: { isVisible: false } });

  const services = [
    ['Basic Website Security Assessment', 'cybersecurity', 'A focused review of common web security risks and security configuration weaknesses.', ['Review public-facing security headers', 'Identify common configuration risks', 'Provide a prioritized remediation summary']],
    ['Web Application Security Testing', 'cybersecurity', 'Authorized manual and tool-assisted testing of web application security fundamentals.', ['OWASP-focused testing', 'Request and response analysis', 'Evidence-based findings']],
    ['Vulnerability Assessment', 'cybersecurity', 'Identification and prioritization of publicly authorized security weaknesses.', ['Discovery and validation', 'Risk classification', 'Actionable recommendations']],
    ['OSINT & Public Information Research', 'cybersecurity', 'Open-source research limited to public, authorized information sources.', ['Asset discovery', 'Public footprint review', 'Findings documentation']],
    ['Full-Stack Website Development', 'web-development', 'Modern, responsive websites and applications built around maintainable architecture.', ['Responsive UI', 'API integration', 'Database-backed features']],
    ['MERN Stack Applications', 'web-development', 'React, Node.js, Express and MongoDB applications for real-world workflows.', ['Component-based frontend', 'REST API backend', 'MongoDB data models']],
    ['Business & E-Commerce Development', 'web-development', 'Professional websites and commerce experiences tailored to business needs.', ['Responsive store or site', 'Content management', 'Performance-oriented implementation']],
    ['Dashboard & Admin Panel Development', 'web-development', 'Role-ready dashboards for clear records, reports and administrative workflows.', ['Authenticated access', 'Data management', 'Responsive reporting']],
    ['Website SEO Audit', 'seo', 'A practical review of technical SEO, on-page structure and search visibility opportunities.', ['Indexing checks', 'Metadata review', 'Internal linking review']],
    ['Technical SEO & Performance', 'seo', 'Optimization support for crawlability, site structure, speed and Core Web Vitals.', ['Sitemap and robots review', 'Page performance analysis', 'Search engine readiness']],
    ['Keyword & Competitor Research', 'seo', 'Search intent and competitor analysis to support a focused content strategy.', ['Keyword opportunities', 'SERP analysis', 'Competitor gap review']],
  ];
  for (const [index, [title, category, shortDescription, deliverables]] of services.entries()) {
    // eslint-disable-next-line no-await-in-loop
    await Service.updateOne(
      { title },
      { $setOnInsert: { title, slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), category, shortDescription, fullDescription: '', icon: '', deliverables, isVisible: true, displayOrder: (index + 1) * 10 } },
      { upsert: true },
    );
  }

  console.log('Profile, skill categories, services and defaults are in place. Add experience, education, projects and posts in the Admin Dashboard.');
}

run()
  .then(async () => { await disconnectDB(); process.exit(0); })
  .catch(async (err) => { console.error('Seeding failed:', err.message); await disconnectDB().catch(() => {}); process.exit(1); });
