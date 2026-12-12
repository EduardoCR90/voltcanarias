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
    assert(!/buy\.stripe\.com|eduardoc72\.sg-host\.com/i.test(data.toString('utf8')), `Destino de pago o WooCommerce en el build público: ${path}`);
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
  assert.match(product('.purchase-block a').attr('href') ?? '', /^https:\/\/wa\.me\/34680257204\?text=/);
  assert(!/(?:€|\bEUR\b|ficticio)/i.test(product('.purchase-block').text()));
  assert.equal(product('.purchase-block a').length, 1);
  assert.equal(product('.purchase-options button:not([disabled])').length, 0);
  assert.equal(product('[data-stripe-checkout]').length, 0);
  if (slug === 'starline-ms-06-bt') {
    assert.deepEqual(product('#checkout-color option').map((_, option) => product(option).attr('value')).get(), ['', 'Blanco', 'Negro']);
    assert.equal(product('.purchase-options button[disabled]').length, 1);
  } else {
    assert.equal(product('.purchase-block button').length, 0);
  }
  assert.equal(product('.purchase-block form').length, 0);
}
const quote = await page('producto/starline-s9-v2-4g-gps');
assert.equal(quote('.purchase-block a').text(), 'Pedir presupuesto');
assert.match(quote('.purchase-block a').attr('href') ?? '', /^https:\/\/wa\.me\/34680257204\?text=/);
assert.equal(quote('.purchase-block form').length, 0);
console.log('Artefacto comprobado: rutas, selector, presupuesto, noindex y ausencia de credenciales y destinos de pago.');
