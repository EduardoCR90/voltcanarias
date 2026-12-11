import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { load } from 'cheerio';

const directory = 'dist-pages';
const token = process.env.SANITY_READ_TOKEN?.trim();
assert(token, 'Hace falta SANITY_READ_TOKEN para comprobar que el resultado no lo contiene.');
const secrets = [token, Buffer.from(token).toString('base64')];

async function audit(folder, relative = '') {
  for (const entry of await readdir(folder, { withFileTypes: true })) {
    const path = join(relative, entry.name);
    assert(!entry.name.endsWith('.map') && !entry.name.startsWith('.env'), `Archivo inesperado: ${path}`);
    assert(!['api', 'studio', '.git', 'server', 'node_modules'].includes(entry.name), `Ruta no publicable: ${path}`);

    if (entry.isDirectory()) {
      await audit(join(folder, entry.name), path);
      continue;
    }

    assert(entry.isFile(), `El artefacto debe contener solo archivos regulares: ${path}`);
    const data = await readFile(join(folder, entry.name));
    for (const secret of secrets) {
      // Keep secrets out of assertion details and CI output.
      assert(!data.includes(secret), `Se detectó una credencial en ${path}.`);
    }
    if (entry.name.endsWith('.html')) {
      const $ = load(data);
      assert(/(^|,\s*)noindex(\s*,|$)/i.test($('meta[name=robots]').attr('content') ?? ''), `Falta noindex en ${path}`);
    }
  }
}

await audit(directory);

async function page(path) {
  return load(await readFile(join(directory, path, 'index.html')));
}

const home = await page('');
assert.match(home('h1').text(), /Alarmas inteligentes/);
assert.equal((await page('blog'))('.article-list article').length, 3);
assert.equal((await page('tienda'))('[data-product]').length, 3);

for (const slug of ['blackvue-dr770x-1ch', 'starline-ms-06-bt']) {
  const product = await page(join('producto', slug));
  assert.equal(product('.purchase-block a').attr('href'), `https://eduardoc72.sg-host.com/producto/${slug}/`);
  assert.equal(product('.purchase-block form').length, 0);
}
const quote = await page('producto/starline-s9-v2-4g-gps');
assert.equal(quote('.purchase-block a').attr('href'), '/voltcanarias/#asesoramiento');
assert.equal(quote('.purchase-block form').length, 0);
console.log('Artefacto comprobado: rutas piloto, enlaces, noindex y ausencia del token.');
