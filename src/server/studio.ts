import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { APIRoute } from 'astro';

export const prerender = false;

// Serve the same Studio shell for direct links into its editor.
export const GET: APIRoute = async ({ url }) => {
  if (/\.[a-z0-9]+$/i.test(url.pathname) && !url.pathname.endsWith('/index.html')) {
    return new Response(null, { status: 404 });
  }

  try {
    const html = await readFile(resolve('public/studio/index.html'), 'utf8');
    return new Response(html.replaceAll('href="/static/', 'href="/studio/static/'), {
      headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
    });
  } catch {
    return new Response('Studio requiere npm run build:studio.', { status: 503 });
  }
};
