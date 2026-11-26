import { describe, it, expect } from 'vitest';
import { createProjectSchema, updateProjectSchema, projectLinkIssues } from '../../validators/project.validator.js';
import { themeSchema, themeUpdateSchema } from '../../validators/theme.validator.js';
import { blocksSchema, createBlogSchema, scheduleSchema } from '../../validators/blog.validator.js';
import { layoutSchema } from '../../validators/layout.validator.js';
import { password, mediaUrl } from '../../validators/common.validator.js';
import { loginSchema } from '../../validators/auth.validator.js';
import { createExperienceSchema } from '../../validators/experience.validator.js';
import { createServiceSchema } from '../../validators/service.validator.js';
import { createSkillSchema } from '../../validators/skill.validator.js';
import { globalSeoSchema, pageSeoSchema } from '../../validators/seo.validator.js';
import { DEFAULT_THEME } from '../../services/theme.service.js';
import { DEFAULT_LAYOUT } from '../../services/layout.service.js';
import { DEMO_MARK, DEMO_SLUG_PREFIX, demoServices, demoSkills } from '../../db/seeders/demo.data.js';

const validProject = { title: 'My Project', shortDescription: 'Short' };
const oid = 'a'.repeat(24);

describe('project validation', () => {
  it('requires title and shortDescription', () => {
    expect(createProjectSchema.safeParse({}).success).toBe(false);
    expect(createProjectSchema.safeParse(validProject).success).toBe(true);
  });
  it('rejects unknown fields (mass assignment)', () => {
    expect(createProjectSchema.safeParse({ ...validProject, role: 'admin', _id: oid }).success).toBe(false);
  });
  it('keeps GitHub, demo and support URLs independent', () => {
    const repo = 'https://github.com/me/repo';
    expect(createProjectSchema.safeParse({ ...validProject, githubUrl: repo }).success).toBe(true);
    expect(createProjectSchema.safeParse({ ...validProject, githubUrl: 'https://example.com/me/repo' }).success).toBe(false);
    expect(createProjectSchema.safeParse({ ...validProject, githubUrl: repo, supportUrl: repo }).success).toBe(false);
    expect(createProjectSchema.safeParse({ ...validProject, supportUrl: 'https://github.com/me/repo' }).success).toBe(false);
    expect(createProjectSchema.safeParse({ ...validProject, supportUrl: 'https://support.example.com/help' }).success).toBe(true);
    expect(projectLinkIssues({ githubUrl: repo, liveDemoUrl: repo, supportUrl: '' })).toHaveLength(1);
  });
  it('rejects javascript: links and sanitizes HTML descriptions', () => {
    expect(createProjectSchema.safeParse({ ...validProject, liveDemoUrl: 'javascript:alert(1)' }).success).toBe(false);
    const r = createProjectSchema.parse({ ...validProject, fullDescription: '<p>ok</p><script>x</script>' });
    expect(r.fullDescription).toBe('<p>ok</p>');
  });
  it('strips markup from plain-text fields', () => {
    expect(createProjectSchema.parse({ ...validProject, title: '<b>Bold</b> title' }).title).toBe('Bold title');
  });
  it('update requires at least one field', () => {
    expect(updateProjectSchema.safeParse({}).success).toBe(false);
    expect(updateProjectSchema.safeParse({ isFeatured: true }).success).toBe(true);
  });
});

describe('theme validation', () => {
  it('accepts the default theme', () => {
    expect(themeSchema.safeParse(JSON.parse(JSON.stringify(DEFAULT_THEME))).success).toBe(true);
  });
  it('rejects CSS injection in colors and fonts', () => {
    expect(themeUpdateSchema.safeParse({ light: { primary: 'red; background:url(//evil)' } }).success).toBe(false);
    expect(themeUpdateSchema.safeParse({ light: { primary: 'url(https://evil)' } }).success).toBe(false);
    expect(themeUpdateSchema.safeParse({ typography: { fontFamily: 'Arial; } body { display:none' } }).success).toBe(false);
    expect(themeUpdateSchema.safeParse({ borderRadius: { sm: '4px; x:y' } }).success).toBe(false);
  });
  it('accepts hex, rgb and hsl', () => {
    for (const c of ['#fff', '#112233', 'rgb(1,2,3)', 'rgba(1,2,3,0.5)', 'hsl(200, 50%, 50%)']) {
      expect(themeUpdateSchema.safeParse({ light: { primary: c } }).success).toBe(true);
    }
  });
  it('accepts partial updates but rejects unknown keys', () => {
    expect(themeUpdateSchema.safeParse({ dark: { text: '#fff' } }).success).toBe(true);
    expect(themeUpdateSchema.safeParse({ evil: 1 }).success).toBe(false);
  });
});

describe('blog validation', () => {
  it('validates structured blocks and rejects unknown block types', () => {
    expect(blocksSchema.safeParse([{ type: 'paragraph', text: 'Hi' }]).success).toBe(true);
    expect(blocksSchema.safeParse([{ type: 'html', html: '<script>' }]).success).toBe(false);
    expect(blocksSchema.safeParse([{ type: 'image', url: 'javascript:x', alt: 'a' }]).success).toBe(false);
    expect(blocksSchema.safeParse([{ type: 'link', label: 'x', url: 'javascript:alert(1)' }]).success).toBe(false);
  });
  it('strips markup inside block text', () => {
    expect(blocksSchema.parse([{ type: 'paragraph', text: '<img src=x onerror=1>Hello' }])[0].text).toBe('Hello');
  });
  it('requires a future scheduledAt when scheduling', () => {
    const base = { title: 'T', shortDescription: 'S', content: '<p>x</p>', category: oid };
    expect(createBlogSchema.safeParse({ ...base, status: 'scheduled' }).success).toBe(false);
    expect(createBlogSchema.safeParse({ ...base, status: 'scheduled', scheduledAt: new Date(Date.now() - 1000).toISOString() }).success).toBe(false);
    expect(createBlogSchema.safeParse({ ...base, status: 'scheduled', scheduledAt: new Date(Date.now() + 3600e3).toISOString() }).success).toBe(true);
    expect(scheduleSchema.safeParse({ scheduledAt: new Date(Date.now() - 1000).toISOString() }).success).toBe(false);
  });
  it('normalizes and de-duplicates tags', () => {
    const r = createBlogSchema.parse({ title: 'T', shortDescription: 'S', content: 'x', category: oid, tags: ['Node JS', 'node-js', 'Express'] });
    expect(r.tags).toEqual(['node-js', 'express']);
  });
});

describe('layout validation (predefined components only)', () => {
  it('accepts the default layout', () => {
    expect(layoutSchema.safeParse(JSON.parse(JSON.stringify(DEFAULT_LAYOUT))).success).toBe(true);
  });
  it('rejects unknown sections, wrong variants, duplicates and unsafe links', () => {
    const l = () => JSON.parse(JSON.stringify(DEFAULT_LAYOUT));
    let x = l(); x.sections[0].key = 'malware'; expect(layoutSchema.safeParse(x).success).toBe(false);
    x = l(); x.sections[0].layout = 'carousel'; expect(layoutSchema.safeParse(x).success).toBe(false);
    x = l(); x.sections.push({ ...x.sections[0] }); expect(layoutSchema.safeParse(x).success).toBe(false);
    x = l(); x.navigation[0].href = 'javascript:alert(1)'; expect(layoutSchema.safeParse(x).success).toBe(false);
  });
});

describe('misc validators', () => {
  it('enforces password policy', () => {
    expect(password.safeParse('short1A').success).toBe(false);
    expect(password.safeParse('alllowercase123456').success).toBe(false);
    expect(password.safeParse('Str0ngPassw0rd!x').success).toBe(true);
  });
  it('login rejects operator objects (NoSQL injection)', () => {
    expect(loginSchema.safeParse({ email: { $ne: null }, password: { $ne: null } }).success).toBe(false);
  });
  it('mediaUrl rejects dangerous schemes', () => {
    expect(mediaUrl.safeParse('data:text/html;base64,AAA').success).toBe(false);
    expect(mediaUrl.safeParse('/uploads/a.png').success).toBe(true);
  });
  it('experience dates must be consistent', () => {
    const base = { jobTitle: 'Dev', company: 'Acme', startDate: '2022-01-01' };
    expect(createExperienceSchema.safeParse(base).success).toBe(true);
    expect(createExperienceSchema.safeParse({ ...base, endDate: '2021-01-01' }).success).toBe(false);
    expect(createExperienceSchema.safeParse({ ...base, isCurrent: true, endDate: '2023-01-01' }).success).toBe(false);
  });
  it('SEO forbids arbitrary structured data / script injection', () => {
    expect(pageSeoSchema.safeParse({ structuredData: { type: 'Person', name: 'Me' } }).success).toBe(true);
    expect(pageSeoSchema.safeParse({ structuredData: { type: 'Person', script: '<script>x</script>' } }).success).toBe(false);
    expect(pageSeoSchema.safeParse({ structuredData: { type: 'Evil' } }).success).toBe(false);
    expect(globalSeoSchema.safeParse({ titleTemplate: '<script>%s' }).success).toBe(false);
    expect(pageSeoSchema.safeParse({ canonicalUrl: 'javascript:alert(1)' }).success).toBe(false);
  });
});

describe('database-backed demo page content', () => {
  it('provides valid service and skill records for public pages', () => {
    for (const service of demoServices) {
      expect(createServiceSchema.safeParse({ ...service, icon: '', isVisible: true }).success).toBe(true);
      expect(service.slug.startsWith(DEMO_SLUG_PREFIX)).toBe(true);
      expect(service.title).toContain(DEMO_MARK);
    }

    for (const skill of demoSkills) {
      expect(createSkillSchema.safeParse({
        ...skill,
        proficiency: null,
        experienceLevel: null,
        technologies: [],
        isVisible: true,
      }).success).toBe(true);
      expect(skill.name).toContain(DEMO_MARK);
    }
  });
});
