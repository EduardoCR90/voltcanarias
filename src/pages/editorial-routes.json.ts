import type { APIRoute } from 'astro';
import { articleUrl, getBlog } from '../lib/editorial';

export const prerender = true;

export const GET: APIRoute = async () => {
  const { articles } = await getBlog();
  const routes = ['/', '/blog/', ...articles.map(articleUrl)];
  return Response.json(routes);
};
