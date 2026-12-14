import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { load } from 'cheerio';
import { catalogReviewByType, demoCatalogSlugs } from '../src/data/demo-catalog.mjs';
import { pagesPilotLinks } from '../src/data/pages-stripe-pilot.mjs';
import { pagesT700Pilot } from '../src/data/pages-t700-pilot.mjs';
import installedPrices from '../docs/precios-instalados-56.json' with { type: 'json' };
import { bundleQuoteMessage, verifiedComplements } from '../src/data/catalog-labels.mjs';
import approvedBatch from '../docs/lote-56-editorial.json' with { type: 'json' };

const directory = 'dist-pages';
const pagesBase = new URL('https://eduardocr90.github.io/voltcanarias/');
const resourceSelector = 'script[src], link[rel="stylesheet"], link[rel="modulepreload"], link[rel="preload"][as="style"], link[rel="preload"][as="script"]';
const checkedResources = new Set();
const token = process.env.SANITY_READ_TOKEN?.trim();
assert(token, 'Hace falta SANITY_READ_TOKEN para comprobar que el resultado no lo contiene.');
const secrets = [token, Buffer.from(token).toString('base64')];
const requireFinal = process.env.SANITY_REQUIRE_FINAL_INSTALLED_PRICES === '1';
const checkoutLink = pagesT700Pilot.paymentLink;
if (requireFinal) assert(checkoutLink, 'Falta el Payment Link de prueba del T700 para Pages.');
if (checkoutLink) {
  assert(/^https:\/\/buy\.stripe\.com\/test_[A-Za-z0-9]+$/.test(checkoutLink), 'El T700 requiere un enlace Stripe de prueba.');
  assert(!Object.values(pagesPilotLinks).includes(checkoutLink), 'El T700 requiere su propio enlace de prueba.');
}
const allowed = new Set(checkoutLink ? [checkoutLink] : []);
const found = new Set();
const generatedCanonicals = new Set();
const productPath = (slug) => `/voltcanarias/producto/${slug}/`;
const productRoutes = new Set(demoCatalogSlugs.map(productPath));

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
      const pageUrl = new URL(path.replace(/index\.html$/, ''), pagesBase);
      for (const resource of $(resourceSelector).toArray()) {
        const href = $(resource).attr(resource.tagName === 'script' ? 'src' : 'href');
        if (!href) continue;
        const url = new URL(href, pageUrl);
        if (url.origin !== pagesBase.origin) continue;
        const pathname = decodeURIComponent(url.pathname);
        assert(pathname.startsWith(pagesBase.pathname) && !pathname.slice(pagesBase.pathname.length).split('/').some((part) => part === '..'),
          `CSS/JS fuera del prefijo de Pages en ${path}: ${href}`);
        if (checkedResources.has(pathname)) continue;
        const file = await stat(join(directory, pathname.slice(pagesBase.pathname.length))).catch(() => undefined);
        assert(file?.isFile(), `Falta CSS/JS local referenciado en ${path}: ${href}`);
        checkedResources.add(pathname);
      }
      assert(/(^|,\s*)noindex(\s*,|$)/i.test($('meta[name=robots]').attr('content') ?? ''), `Falta noindex en ${path}`);
      const canonical = `https://voltcanarias.com/${path.replace(/index\.html$/, '')}`;
      assert.equal($('link[rel=canonical]').attr('href'), canonical, path);
      assert.equal($('meta[property="og:url"]').attr('content'), canonical, path);
      assert.match($('meta[property="og:image"]').attr('content') ?? '', /^https:\/\//, path);
      assert.equal($('meta[name="twitter:card"]').attr('content'), 'summary_large_image', path);
      assert.equal($('h1').length, 1, path);
      generatedCanonicals.add(canonical);
      const catalog = $('.footer-catalog');
      const footerLinks = catalog.find('a');
      assert.equal(catalog.attr('open'), undefined, path);
      assert.equal(footerLinks.length, productRoutes.size, path);
      assert.deepEqual(new Set(footerLinks.map((_, link) => $(link).attr('href')).get()), productRoutes, path);
      assert(footerLinks.toArray().every((link) => $(link).attr('data-astro-prefetch') === 'false'), path);
      if (relative) {
        assert.equal($('.crumb [aria-current=page]').length, 1, path);
        const graph = JSON.parse($('script[type="application/ld+json"]').text())['@graph'];
        const breadcrumb = graph.find((entry) => entry['@type'] === 'BreadcrumbList');
        assert.equal(breadcrumb.itemListElement.at(-1).item, canonical, path);
        assert(graph.every((entry) => !entry.offers), path);
      }
    }
  }
}

await audit(directory);
assert(checkedResources.size > 0, 'El verificador no encontró recursos CSS/JS locales.');
console.log(`Referencias de CSS/JS comprobadas bajo ${pagesBase.pathname}: ${checkedResources.size}.`);
assert.deepEqual(found, allowed);
const sitemap = load(await readFile(join(directory, 'sitemap.xml')), { xml: true });
assert.deepEqual(new Set(sitemap('loc').map((_, location) => sitemap(location).text()).get()), generatedCanonicals);
assert.equal(sitemap('loc').length, generatedCanonicals.size);

async function page(path) {
  return load(await readFile(join(directory, path, 'index.html')));
}

const home = await page('');
assert.equal(home('h1').text(), 'Seguridad para vehículos en Canarias');
assert.equal(home('title').text(), 'Seguridad para vehículos en Canarias | Voltcanarias');
assert.equal(home('header .nav-contact').attr('href'), home('.hero .button-primary').attr('href'));
assert.match(home('header .nav-contact').attr('href') ?? '', /^https:\/\/wa\.me\/34680257204\?text=/);
assert.equal((await page('contacto'))('#installation-contact').text(), 'Asesoramiento e instalación');
const blog = await page('blog');
const blogLinks = blog('.article-list h2 a').map((_, link) => blog(link).attr('href')).get();
assert.equal(new Set(blogLinks).size, blogLinks.length);
for (const slug of [
  'protocolo-can-bus-que-es',
  'puedo-montar-led-en-un-coche-actual-resolvemos-todas-tus-dudas',
  'video-asi-las-roban-las-mafias-un-coche-en-30-segundos-te-ensenamos-como-evitarlo',
]) {
  assert(blogLinks.includes(`/voltcanarias/${slug}/`), `Falta la URL existente del artículo ${slug}`);
}
for (const link of blogLinks) {
  assert(link.startsWith(pagesBase.pathname), link);
  const articlePath = link.slice(pagesBase.pathname.length);
  assert(generatedCanonicals.has(`https://voltcanarias.com/${articlePath}`), link);
  const article = await page(articlePath);
  const cardCover = blog('.article-list article').has(`h2 a[href="${link}"]`).find('.article-cover');
  const heroCover = article('.article-hero');
  assert.equal(cardCover.length, heroCover.length, `Portada incompleta en ${link}`);
  if (cardCover.length) {
    const asset = (src) => {
      const { origin, pathname } = new URL(src, pagesBase);
      return origin + pathname;
    };
    assert.equal(asset(cardCover.attr('src')), asset(heroCover.attr('src')), `Activos de portada distintos en ${link}`);
    const heroSrc = new URL(heroCover.attr('src'), pagesBase);
    if (heroSrc.origin === 'https://cdn.sanity.io') {
      assert(cardCover.attr('srcset') && heroCover.attr('srcset'), `Faltan tamaños adaptativos en ${link}`);
      assert(Number(heroSrc.searchParams.get('w')) >= Number(new URL(cardCover.attr('src'), pagesBase).searchParams.get('w')), link);
    }
  }
}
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
assert.equal(cardBrands.size, 12);
assert.deepEqual(home('.footer-brands > li > strong').map((_, group) => home(group).text()).get(),
  [...brandLabels].sort(new Intl.Collator('es', { numeric: true }).compare));
const blackVueHrefs = shop('[data-product][data-brand="blackvue"] a').map((_, a) => shop(a).attr('href')).get();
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
const eur = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });
const normalized = (text) => text.replace(/\s+/gu, ' ').trim();
const installationLabels = {
  included: 'Instalación incluida',
  'included-with-setup': 'Instalación y configuración incluidas',
  'not-required': 'No requiere instalación',
};
assert.deepEqual(new Set(installedPrices.map(({ slug }) => slug)), new Set(demoCatalogSlugs));
for (const { slug, finalPrice, status } of installedPrices) {
  const product = await page(join('producto', slug));
  const priceBlock = product('.product-summary [data-catalog-price]');
  const cardPrice = shop(`[data-product]:has(a[href="${productPath(slug)}"]) [data-catalog-price]`);
  assert.equal(normalized(cardPrice.text()), normalized(priceBlock.text()), slug);
  assert.equal(product('.gallery-main img[src^="https://cdn.sanity.io/"]').length, 1, slug);
  const purchase = product('.purchase-block');
  assert.equal(purchase.find('form, button, select').length, 0, slug);
  const isPilot = slug === pagesT700Pilot.slug && checkoutLink;
  const checkout = purchase.find('a[href^="https://buy.stripe.com/"]');
  assert.equal(checkout.length, isPilot ? 1 : 0, slug);
  assert.match(purchase.find('.whatsapp-banner a').attr('href') ?? '', /^https:\/\/wa\.me\/34680257204\?text=/, slug);
  if (isPilot) {
    assert.equal(checkout.attr('href'), checkoutLink, slug);
    assert.match(purchase.find('.purchase-test-notice').text(), /Modo prueba/, slug);
    assert.equal(finalPrice.amountMinor, pagesT700Pilot.amountMinor, slug);
  } else {
    assert.equal(purchase.find('.purchase-test-notice').length, 0, slug);
  }
  if (status !== 'confirmed') {
    assert(!requireFinal, `Precio final pendiente: ${slug}`);
    assert.equal(priceBlock.length, 0, slug);
    assert.equal(purchase.find('.whatsapp-banner a').text().trim(), 'Consultar precio', slug);
    continue;
  }

  assert.equal(priceBlock.attr('data-catalog-price'), finalPrice.kind, slug);
  const display = (amount) => normalized(eur.format(amount / 100));
  if (finalPrice.kind === 'variants') {
    const actual = priceBlock.find('dl div').toArray().map((entry) => [
      normalized(product(entry).find('dt').text()),
      normalized(product(entry).find('dd').text()),
    ]);
    assert.deepEqual(actual, finalPrice.variants.map(({ label, amountMinor }) => [label, display(amountMinor)]), slug);
  } else {
    assert.equal(finalPrice.kind, 'fixed', slug);
    assert.equal(normalized(priceBlock.find('strong').text()), display(finalPrice.amountMinor), slug);
  }
  assert(installationLabels[finalPrice.installation], slug);
  assert.equal(priceBlock.find('[data-installation]').text().trim(), installationLabels[finalPrice.installation], slug);
}
for (const slug of ['genevo-pro', 'genevo-pro-2', 'genevo-pro-2-duo']) {
  const product = await page(join('producto', slug));
  assert.doesNotMatch(product('.product-page article').text(), /no incluye (?:la )?instalación|instalación no incluida/i, slug);
}
for (const { slug, content } of approvedBatch.products) {
  const product = await page(join('producto', slug));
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

console.log(`Artefacto comprobado: precios finales y presupuestos de WhatsApp, noindex y ${allowed.size} enlace de prueba activo.`);
