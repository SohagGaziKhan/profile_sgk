import { z } from 'zod';
import {
  plain, plainRequired, richHtml, objectId, slug, displayOrder, optionalHttpUrl, optionalMediaUrl,
  mediaUrl, makeSchemas, paginationQuery, boolQuery, stringList, issue,
} from './common.validator.js';
import { CONTENT_STATUS } from '../model/project.model.js';

const GIT_HOSTS = ['github.com', 'gitlab.com', 'bitbucket.org'];

function host(u) {
  try { return new URL(u).hostname.toLowerCase().replace(/^www\./, ''); } catch { return ''; }
}
function pathOf(u) {
  try { return new URL(u).pathname; } catch { return ''; }
}
const sameUrl = (a, b) => a && b && a.replace(/\/+$/, '').toLowerCase() === b.replace(/\/+$/, '').toLowerCase();

const shape = {
  title: plainRequired(160),
  slug: slug,
  shortDescription: plainRequired(400),
  fullDescription: richHtml(50000),
  featuredImage: optionalMediaUrl,
  gallery: z.array(z.object({ url: mediaUrl, alt: plain(200).optional() }).strict()).max(20),
  category: plain(80, 1),
  technologies: z.array(objectId).max(50),
  features: stringList(300, 40),
  architecture: plain(20000),
  challenges: plain(20000),
  solutions: plain(20000),
  securityImplementation: plain(20000),
  problemStatement: plain(20000),
  developmentProcess: plain(20000),
  lessonsLearned: plain(20000),
  relatedProjects: z.array(objectId).max(6),
  githubUrl: optionalHttpUrl,
  liveDemoUrl: optionalHttpUrl,
  supportUrl: optionalHttpUrl,
  documentationUrl: optionalHttpUrl,
  status: z.enum(CONTENT_STATUS),
  projectStatus: z.enum(['', 'planning', 'in_progress', 'testing', 'completed', 'on_hold']),
  isFeatured: z.boolean(),
  seo: z.object({ title: plain(70), description: plain(200), ogImage: optionalMediaUrl }).partial().strict(),
  displayOrder,
  publishedAt: z.coerce.date().nullable(),
};

// Each external link is validated on its own and the three can never be confused.
// Exported so the service can re-check the MERGED values on partial updates.
export function projectLinkIssues(d) {
  const out = [];
  if (d.githubUrl && !GIT_HOSTS.includes(host(d.githubUrl))) {
    out.push({ path: 'githubUrl', message: `Repository URL must be hosted on ${GIT_HOSTS.join(', ')}` });
  }
  if (d.supportUrl && GIT_HOSTS.includes(host(d.supportUrl)) && /^\/[^/]+\/[^/]+\/?$/.test(pathOf(d.supportUrl))) {
    out.push({ path: 'supportUrl', message: 'Support URL must not be a repository URL; use githubUrl for the repository' });
  }
  if (sameUrl(d.supportUrl, d.githubUrl)) out.push({ path: 'supportUrl', message: 'supportUrl must differ from githubUrl' });
  if (sameUrl(d.liveDemoUrl, d.githubUrl)) out.push({ path: 'liveDemoUrl', message: 'liveDemoUrl must differ from githubUrl' });
  if (sameUrl(d.liveDemoUrl, d.supportUrl)) out.push({ path: 'liveDemoUrl', message: 'liveDemoUrl must differ from supportUrl' });
  return out;
}

const refineLinks = (d, ctx) => projectLinkIssues(d).forEach((i) => issue(ctx, i.path, i.message));

const { create, update } = makeSchemas(shape, refineLinks);
export const createProjectSchema = create
  .refine((d) => d.title, { path: ['title'], message: 'title is required' })
  .refine((d) => d.shortDescription, { path: ['shortDescription'], message: 'shortDescription is required' });
export const updateProjectSchema = update;

export const projectQuerySchema = z.object({
  ...paginationQuery,
  category: z.string().trim().max(80).optional(),
  technology: objectId.optional(),
  featured: boolQuery.optional(),
  status: z.enum(CONTENT_STATUS).optional(),
});
