import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { load } from 'cheerio';
import { blackVueBatchSlugs, brandReviewSlugs, catalogReviewByType, catalogReviewSlugs, demoCatalogSlugs } from '../src/data/demo-catalog.mjs';
import { pagesPilotLinks } from '../src/data/pages-stripe-pilot.mjs';
import { bundleQuoteMessage, verifiedComplements } from '../src/data/catalog-labels.mjs';
import approvedBatch from '../docs/lote-56-editorial.json' with { type: 'json' };

const directory = 'dist-pages';
const token = process.env.SANITY_READ_TOKEN?.trim();
assert(token, 'Hace falta SANITY_READ_TOKEN para comprobar que el resultado no lo contiene.');
const secrets = [token, Buffer.from(token).toString('base64')];
const allowed = new Set(Object.values(pagesPilotLinks));
const found = new Set();
assert.equal(allowed.size, 3);
for (const link of allowed) assert.match(link, /^https:\/\/buy\.stripe\.com\/test_[A-Za-z0-9]+$/);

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
    const html = data.toString('utf8');
    assert(!/eduardoc72\.sg-host\.com/i.test(html), `Destino WooCommerce en el build público: ${path}`);
    const stripe = [...html.matchAll(/https:\/\/buy\.stripe\.com\/[^\s"'<>)]*/gi)].map(([link]) => link);
    assert.equal((html.match(/buy\.stripe\.com/gi) ?? []).length, stripe.length, `Destino Stripe inesperado en ${path}`);
    for (const link of stripe) {
      assert(allowed.has(link), `Enlace Stripe no autorizado en ${path}`);
      found.add(link);
    }
    if (entry.name.endsWith('.html')) {
      const $ = load(data);
      assert(/(^|,\s*)noindex(\s*,|$)/i.test($('meta[name=robots]').attr('content') ?? ''), `Falta noindex en ${path}`);
    }
  }
}

await audit(directory);
assert.deepEqual(found, allowed);

async function page(path) {
  return load(await readFile(join(directory, path, 'index.html')));
}

const home = await page('');
assert.match(home('h1').text(), /Alarmas inteligentes/);
assert.equal((await page('blog'))('.article-list article').length, 3);
const shop = await page('tienda');
assert.equal(new Set(demoCatalogSlugs).size, 56);
assert.equal(shop('[data-product]').length, demoCatalogSlugs.length);
const cardBrands = new Set(shop('[data-product]').map((_, card) => shop(card).attr('data-brand')).get());
const filterBrands = shop('[data-filter="marca"] button').map((_, button) => shop(button).attr('data-value')).get();
const brandLabels = shop('[data-filter="marca"] button[data-value!=""]').map((_, button) => shop(button).text().trim()).get();
assert.equal(filterBrands[0], '');
assert.equal(filterBrands.length, cardBrands.size + 1);
assert.deepEqual(new Set(filterBrands.slice(1)), cardBrands);
assert.equal(new Set(brandLabels).size, cardBrands.size);
const blackVueHrefs = shop('[data-product][data-brand="blackvue"] a').map((_, a) => shop(a).attr('href')).get();
const productPath = (slug) => `/voltcanarias/producto/${slug}/`;
const productRoutes = new Set(demoCatalogSlugs.map(productPath));
const typesByRoute = new Map(shop('[data-product]').toArray().map((card) =>
  [shop(card).find('a').attr('href'), shop(card).attr('data-type')]));
assert.deepEqual(new Set(typesByRoute.keys()), productRoutes);
for (const slug of approvedBatch.excludedSlugs) assert(!productRoutes.has(productPath(slug)));
assert.deepEqual(blackVueHrefs, demoCatalogSlugs.filter((slug) => slug.startsWith('blackvue-')).map(productPath));
for (const [type, slugs] of Object.entries(catalogReviewByType)) {
  for (const slug of slugs) {
    const card = shop(`[data-product][data-type="${type}"]:has(a[href="${productPath(slug)}"])`);
    assert.equal(card.length, 1, `Tipo incorrecto para ${slug}`);
    assert.equal(shop(`[data-filter="marca"] button[data-value="${card.attr('data-brand')}"]`).length, 1);
  }
}
for (const slug of [...blackVueBatchSlugs, ...catalogReviewSlugs, ...brandReviewSlugs, ...approvedBatch.products.map(({ slug }) => slug)]) {
  const product = await page(join('producto', slug));
  assert.equal(product('.purchase-block a').length, 1);
  assert.match(product('.purchase-block a').attr('href') ?? '', /^https:\/\/wa\.me\/34680257204\?text=/);
  assert.equal(product('.purchase-block a').text(), product('[data-catalog-price]').length ? 'Pedir presupuesto' : 'Consultar precio');
  assert.equal(product('.purchase-block form, .purchase-block button, .purchase-block select, .purchase-test-notice').length, 0);
  assert.equal(product('.gallery-main img[src^="https://cdn.sanity.io/"]').length, 1);
  assert(!/(?:€|\bEUR\b)/i.test(product('.purchase-block').text()), `Importe en el bloque de compra de ${slug}`);
}
const eur = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });
const normalized = (text) => text.replace(/\s+/gu, ' ').trim();
const installationLabels = {
  included: 'Instalación incluida',
  'included-with-setup': 'Instalación y configuración incluidas',
  'not-included': 'Instalación no incluida',
};
for (const { slug, price, content } of approvedBatch.products) {
  const product = await page(join('producto', slug));
  const priceBlock = product('[data-catalog-price]');
  assert.equal(priceBlock.attr('data-catalog-price'), price.kind, slug);
  assert(normalized(priceBlock.find('strong').text()).endsWith(normalized(eur.format(price.amountMinor / 100))), slug);
  assert.equal(priceBlock.find('[data-installation]').text().trim(), installationLabels[price.installation] ?? '', slug);
  assert.equal(typesByRoute.get(productPath(slug)), content.productType, slug);
  assert(product('.product-summary .catalog-tags li').length > 0, slug);
}
assert.equal((await page('producto/scs-bio-v3'))('[data-brand-compatibility]').text().trim(), 'Compatible con StarLine');

for (const slug of demoCatalogSlugs) {
  const product = await page(join('producto', slug));
  const route = productPath(slug);
  const related = product('.product-related a').map((_, a) => product(a).attr('href')).get();
  assert(related.length > 0 && related.length <= 3, slug);
  assert.equal(new Set(related).size, related.length, slug);
  const complements = new Set(verifiedComplements.flatMap(({ accessory, products }) =>
    accessory === slug ? products : products.includes(slug) ? [accessory] : []).map(productPath));
  assert.deepEqual(new Set(related.slice(0, complements.size)), complements, slug);
  for (const link of related) {
    assert(productRoutes.has(link) && link !== route, slug);
    assert(complements.has(link) || typesByRoute.get(link) === typesByRoute.get(route), slug);
  }
  const quote = product('.product-bundle a');
  assert.equal(quote.text().trim(), 'Pedir presupuesto por WhatsApp', slug);
  const href = new URL(quote.attr('href'));
  assert.equal(href.origin + href.pathname, 'https://wa.me/34680257204', slug);
  assert.equal(href.searchParams.get('text'), bundleQuoteMessage.replace('{producto}', () => product('h1').text()), slug);
}

for (const slug of ['blackvue-dr770x-1ch', 'starline-ms-06-bt']) {
  const product = await page(join('producto', slug));
  assert.match(product('.whatsapp-banner a').attr('href') ?? '', /^https:\/\/wa\.me\/34680257204\?text=/);
  assert.match(product('.purchase-test-notice').text(), /Modo prueba/);
  assert(!/(?:€|\bEUR\b)/i.test(product('.purchase-block').text()));
  if (slug === 'starline-ms-06-bt') {
    assert.deepEqual(product('#checkout-color option').map((_, option) => product(option).attr('value')).get(), ['', pagesPilotLinks.white, pagesPilotLinks.black]);
    assert.deepEqual(product('#checkout-color option').map((_, option) => product(option).text()).get(), ['Elige un color', 'Blanco', 'Negro']);
    assert.equal(product('.purchase-options button[disabled]').length, 1);
    assert.equal(product('[data-stripe-checkout][hidden]:not([href])').length, 1);
  } else {
    assert.equal(product('.purchase-block > a').attr('href'), pagesPilotLinks.blackvue);
    assert.equal(product('.purchase-block button').length, 0);
  }
  assert.equal(product('.purchase-block form').length, 0);
}
const quote = await page('producto/starline-s9-v2-4g-gps');
assert.equal(quote('.purchase-block a').text(), quote('[data-catalog-price]').length ? 'Pedir presupuesto' : 'Consultar precio');
assert.match(quote('.purchase-block a').attr('href') ?? '', /^https:\/\/wa\.me\/34680257204\?text=/);
assert.equal(quote('.purchase-block form').length, 0);
console.log('Artefacto comprobado: rutas, selector, presupuesto, noindex y aviso de prueba, tres destinos permitidos y ausencia de credenciales.');
