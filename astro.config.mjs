import { rm } from 'node:fs/promises';
import { defineConfig, envField } from 'astro/config';
import node from '@astrojs/node';

const pages = process.env.PAGES_PREVIEW === '1';
const previewHost = process.env.VOLTCANARIAS_PREVIEW_HOST;
if (previewHost && !/^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(previewHost)) {
  throw new Error('VOLTCANARIAS_PREVIEW_HOST debe ser un hostname concreto, sin esquema ni comodines.');
}

export default defineConfig({
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  ...(pages
    ? { base: '/voltcanarias', outDir: './dist-pages', output: 'static' }
    : { adapter: node({ mode: 'standalone' }) }),
  integrations: [{
    name: 'voltcanarias-routes',
    hooks: {
      'astro:config:setup': ({ injectRoute }) => {
        if (pages) return;
        injectRoute({ pattern: '/api/carrito', entrypoint: './src/server/cart.ts', prerender: false });
        injectRoute({ pattern: '/studio/[...path]', entrypoint: './src/server/studio.ts', prerender: false });
      },
      'astro:route:setup': ({ route }) => {
        if (pages && ['/tienda', '/producto/[slug]'].includes(route.route)) route.prerender = true;
      },
      'astro:build:done': async ({ dir }) => {
        // A locally generated Studio can be present in public/ from Cloud QA.
        if (pages) await rm(new URL('studio/', dir), { recursive: true, force: true });
      },
    },
  }],
  security: {
    // The preview proxy terminates HTTPS. Keep Astro's origin check enabled.
    checkOrigin: true,
    allowedDomains: previewHost ? [{ hostname: previewHost, protocol: 'https' }] : [],
  },
  env: {
    schema: {
      SANITY_PROJECT_ID: envField.string({ context: 'server', access: 'secret', optional: true }),
      SANITY_READ_TOKEN: envField.string({ context: 'server', access: 'secret', optional: true }),
      WOO_REST_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      WOO_REST_SECRET: envField.string({ context: 'server', access: 'secret', optional: true }),
      WOO_CART_URL: envField.string({ context: 'server', access: 'secret', optional: true }),
      PAGES_PREVIEW: envField.string({ context: 'server', access: 'public', optional: true }),
      WOO_PILOT_LINKS: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: previewHost ? [previewHost] : [],
  },
  vite: {
    server: { strictPort: true },
    preview: { strictPort: true },
  },
});
