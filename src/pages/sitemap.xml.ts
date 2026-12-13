import type { APIRoute } from 'astro';
import { articleUrl, getBlog, getCatalog } from '../lib/editorial';
import { productUrl } from '../data/catalog';
import { productionUrl } from '../lib/links';

export const GET: APIRoute = async () => {
  const [catalog, blog] = await Promise.all([getCatalog(), getBlog()]);
  const paths = ['/', '/tienda/', '/blog/', '/contacto/', ...catalog.map(productUrl), ...blog.articles.map(articleUrl)];
  const urls = paths.map((path) => {
    const location = productionUrl(path).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    return `  <url><loc>${location}</loc></url>`;
  }).join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
