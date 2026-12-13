import { rm } from 'node:fs/promises';
import { defineConfig, envField } from 'astro/config';

const pages = process.env.PAGES_PREVIEW === '1';

export default defineConfig({
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  output: 'static',
  prefetch: { prefetchAll: false },
  base: pages ? '/voltcanarias' : '/',
  outDir: pages ? './dist-pages' : './dist-site',
  integrations: [{
    name: 'voltcanarias-static-pilot',
    hooks: {
      'astro:config:setup': ({ command, updateConfig }) => {
        updateConfig({ vite: { define: {
          'import.meta.env.VOLT_STRIPE_DEV': JSON.stringify(command === 'dev' && !pages),
          'import.meta.env.VOLT_STRIPE_PAGES': JSON.stringify(command === 'build' && pages),
        } } });
      },
      'astro:build:done': ({ dir }) => rm(new URL('studio/', dir), { recursive: true, force: true }),
    },
  }],
  env: {
    schema: {
      SANITY_PROJECT_ID: envField.string({ context: 'server', access: 'secret', optional: true }),
      SANITY_READ_TOKEN: envField.string({ context: 'server', access: 'secret', optional: true }),
      STRIPE_PILOT_LOCAL: envField.string({ context: 'server', access: 'secret', optional: true }),
      STRIPE_PILOT_FIXTURES: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },
  server: { host: '127.0.0.1', port: 3000 },
  vite: {
    server: { strictPort: true },
    preview: { strictPort: true },
  },
});
