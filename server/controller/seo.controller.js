import { asyncHandler } from '../utils/asyncHandler.util.js';
import { sendSuccess } from '../helpers/response.helper.js';
import * as seo from '../services/seo.service.js';

export const getAll = asyncHandler(async (_req, res) => sendSuccess(res, { data: await seo.getPublicAll(), message: 'SEO configuration retrieved' }));
export const getPage = asyncHandler(async (req, res) => sendSuccess(res, { data: await seo.getPage(req.params.pageKey), message: 'Page SEO retrieved' }));
export const sitemap = asyncHandler(async (_req, res) => sendSuccess(res, { data: await seo.sitemap(), message: 'Sitemap data retrieved' }));
export const setGlobal = asyncHandler(async (req, res) => sendSuccess(res, { data: await seo.setGlobal(req.body, req.admin.id), message: 'Global SEO updated successfully' }));
export const setPage = asyncHandler(async (req, res) => sendSuccess(res, { data: await seo.setPage(req.params.pageKey, req.body, req.admin.id), message: 'Page SEO updated successfully' }));
export const deletePage = asyncHandler(async (req, res) => {
  await seo.deletePage(req.params.pageKey);
  sendSuccess(res, { data: null, message: 'Page SEO removed' });
});

const xmlEscape = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** GET /api/v1/seo/sitemap.xml: crawler-ready sitemap. Point your frontend host's /sitemap.xml at this (see DEPLOYMENT notes). */
export const sitemapXml = asyncHandler(async (_req, res) => {
  const { enabled, entries } = await seo.sitemap();
  const body = enabled
    ? entries.map((e) => `  <url><loc>${xmlEscape(e.loc)}</loc>${e.lastmod ? `<lastmod>${new Date(e.lastmod).toISOString()}</lastmod>` : ''}<changefreq>${e.changefreq}</changefreq><priority>${e.priority}</priority></url>`).join('\n')
    : '';
  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`);
});
