import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createClient } from '@sanity/client';
import { load } from 'cheerio';

const source = 'https://voltcanarias.com';
const pilot = {
  'blackvue-dr770x-1ch': { brand: 'blackvue', productType: 'dashcams', purchaseMode: 'simple' },
  'starline-ms-06-bt': { brand: 'starline', productType: 'accesorios', purchaseMode: 'variable' },
  'starline-s9-v2-4g-gps': { brand: 'starline', productType: 'alarmas', purchaseMode: 'quote' },
};
const assetBase = `${source}/wp-content/uploads/`;
const slug = (current) => ({ _type: 'slug', current });
const key = (value) => createHash('sha256').update(value).digest('hex').slice(0, 16);
const clean = (text = '') => text.replace(/\s+/g, ' ').trim();

function localUrl(value, base = source) {
  try {
    const url = new URL(value, base);
    if (url.protocol === 'https:' && url.origin === source && !url.username && !url.password) return url;
  } catch {}
  return null;
}

function safeLink(value) {
  if (!value) return null;
  try {
    const url = new URL(value, source);
    if (url.protocol === 'https:' && !url.username && !url.password) {
      // Preserve current article navigation, and leave other existing pages at their source.
      if (url.origin === source && articlePaths.has(url.pathname)) return url.pathname + url.hash;
      return url.href;
    }
  } catch {}
  return null;
}

const args = process.argv.slice(2);
const apply = args.includes('--apply');
const snapshotPath = args.find((arg) => arg.startsWith('--snapshots='))?.split('=')[1];
const projectId = process.env.SANITY_PROJECT_ID;
let client;
if (apply) {
  let token = process.env.SANITY_WRITE_TOKEN;
  if (args.includes('--token-stdin')) {
    for await (const chunk of process.stdin) token = (token ?? '') + chunk;
    token = token?.trim();
  }
  if (!projectId || !token) throw new Error('Configura el Project ID y un token editorial en el entorno.');
  client = createClient({ projectId, dataset: 'production', token, apiVersion: '2025-02-19', useCdn: false, perspective: 'raw' });
}

async function fetchSource(path, file) {
  if (snapshotPath && file) return readFile(resolve(snapshotPath, file), 'utf8');
  const url = localUrl(path);
  if (!url) throw new Error('Fuera del origen editorial autorizado.');
  const result = await fetch(url, { signal: AbortSignal.timeout(20000), redirect: 'error' });
  if (!result.ok) throw new Error(`Error HTTP ${result.status} en ${url.pathname}`);
  return result.text();
}

function urls(xml) {
  const $ = load(xml, { xml: true });
  return $('loc').map((_, tag) => $(tag).text()).get()
    .map((value) => localUrl(value)).filter(Boolean);
}

const index = urls(await fetchSource('/sitemap_index.xml', 'sitemap.xml'));
const postMap = index.find((url) => url.pathname === '/post-sitemap.xml');
const productMap = index.find((url) => url.pathname === '/product-sitemap.xml');
if (!postMap || !productMap) throw new Error('Falta el sitemap de artículos o de productos.');
const [articles, products] = await Promise.all([
  fetchSource(postMap, 'post.xml').then(urls),
  fetchSource(productMap, 'product.xml').then(urls),
]);
const articlePaths = new Set(articles.map((url) => url.pathname));
const pageSlug = (url) => url.pathname.split('/').filter(Boolean).at(-1);
for (const name of Object.keys(pilot)) {
  if (!products.some((url) => pageSlug(url) === name)) throw new Error(`Falta la URL de ${name} en el sitemap.`);
}

const uploadCache = new Map();
async function image(value, alt, label, caption) {
  const url = localUrl(value);
  if (!url?.pathname.startsWith('/wp-content/uploads/')) return null;
  let asset = `image-preview-${key(url.pathname)}`;
  if (client) {
    if (!uploadCache.has(url.href)) {
      uploadCache.set(url.href, (async () => {
        const previous = await client.fetch('*[_type == "sanity.imageAsset" && source.id == $url][0]._id', { url: url.href });
        if (previous) return previous;
        const response = await fetch(url, { signal: AbortSignal.timeout(25000), redirect: 'error' });
        if (!response.ok || !response.headers.get('content-type')?.startsWith('image/')) {
          throw new Error(`Foto no disponible: ${url.pathname}`);
        }
        const stored = await client.assets.upload('image', Buffer.from(await response.arrayBuffer()), {
          filename: url.pathname.split('/').at(-1),
          source: { id: url.href, name: 'Voltcanarias', url: url.href },
          extract: ['palette'],
        });
        return stored._id;
      })());
    }
    asset = await uploadCache.get(url.href);
  } else {
    uploadCache.set(url.href, Promise.resolve(asset));
  }
  return {
    _type: 'image', asset: { _type: 'reference', _ref: asset }, alt: clean(alt),
    ...(label ? { label } : {}), ...(caption ? { caption } : {}),
  };
}

function portableBlock($, node, id, list) {
  const styles = { h2: 'h2', h3: 'h3', h4: 'h4', blockquote: 'blockquote' };
  const block = { _type: 'block', _key: id, style: styles[node.name] ?? 'normal', markDefs: [], children: [] };
  if (list) Object.assign(block, { listItem: list, level: 1 });
  function walk(current, marks = []) {
    if (current.type === 'text') {
      const text = current.data.replace(/\s+/g, ' ');
      if (text) block.children.push({ _type: 'span', _key: key(`${id}:${block.children.length}`), text, marks });
      return;
    }
    if (current.name === 'br') {
      block.children.push({ _type: 'span', _key: key(`${id}:${block.children.length}`), text: '\n', marks });
      return;
    }
    if (['script', 'style', 'img', 'iframe'].includes(current.name)) return;
    const mark = { strong: 'strong', b: 'strong', em: 'em', i: 'em' }[current.name];
    if (mark) marks = [...marks, mark];
    if (current.name === 'a') {
      const href = safeLink($(current).attr('href'));
      if (href) {
        const linkKey = key(`${id}:link:${block.markDefs.length}`);
        block.markDefs.push({ _type: 'link', _key: linkKey, href });
        marks = [...marks, linkKey];
      }
    }
    for (const child of current.children ?? []) walk(child, marks);
  }
  walk(node);
  return block.children.some((span) => span.text.trim()) ? block : null;
}

async function article(url) {
  const current = pageSlug(url);
  const $ = load(await fetchSource(url, `${current}.html`));
  const content = $('.et_pb_post_content').first();
  const title = clean($('.et_pb_post_title .entry-title').first().text()
    || $('meta[property="og:title"]').attr('content')?.replace(/ - Voltcanarias$/, ''));
  const publishedAt = $('meta[property="article:published_time"]').attr('content');
  const cover = await image($('meta[property="og:image"]').attr('content'), '');
  if (!content.length || !title || !publishedAt || !cover) throw new Error(`Artículo incompleto: ${current}`);
  const body = [];
  for (const node of content.children().toArray()) {
    const id = key(`${current}:body:${body.length}`);
    const element = $(node);
    if (node.name === 'ul' || node.name === 'ol') {
      for (const li of element.children('li').toArray()) {
        const bullet = portableBlock($, li, key(`${id}:${body.length}`), node.name === 'ul' ? 'bullet' : 'number');
        if (bullet) body.push(bullet);
      }
    } else if (['p', 'h2', 'h3', 'h4', 'blockquote'].includes(node.name)) {
      const block = portableBlock($, node, id);
      if (block) body.push(block);
    }
    for (const photo of element.find('img').toArray()) {
      const img = $(photo);
      const asset = await image(img.attr('data-src') ?? img.attr('src'), img.attr('alt'), '', clean(element.find('figcaption').text()));
      if (asset) body.push({ _key: key(`${id}:img:${body.length}`), ...asset });
    }
    for (const embed of element.find('iframe, .wp-block-embed__wrapper a').toArray()) {
      const link = safeLink($(embed).attr('data-src') ?? $(embed).attr('src') ?? $(embed).attr('href'));
      if (link) body.push({ _type: 'videoLink', _key: key(`${id}:video:${body.length}`), url: link });
    }
  }
  if (!body.length) throw new Error(`Artículo vacío: ${current}`);
  return { title, slug: slug(current), publishedAt, cover, body, sourceUrl: url.href };
}

async function product(url) {
  const current = pageSlug(url);
  const $ = load(await fetchSource(url, `${current}.html`));
  const title = clean($('h1.product_title').first().text() || $('h1').first().text());
  const summary = clean($('.et_pb_wc_description_0_tb_body p').first().text());
  const paragraphs = $('.et_pb_wc_description_1_tb_body p').map((_, node) => clean($(node).text())).get();
  const features = paragraphs.flatMap((p) => p.startsWith('✅') ? p.split('✅').map(clean).filter(Boolean) : []);
  const description = paragraphs.flatMap((paragraph) => {
    if (!paragraph || paragraph.startsWith('✅')) return [];
    if (!paragraph.startsWith('El precio indicado')) return [paragraph];
    // Do not seed an indicative price for the quote flow. Preserve the SIM requirement.
    return paragraph.match(/Requiere tarjeta SIM no incluida\./g) ?? [];
  });
  if (!title || !summary || !description.length) throw new Error(`Ficha incompleta: ${current}`);
  const gallery = [];
  for (const [index, node] of $('.woocommerce-product-gallery').first().find('.woocommerce-product-gallery__image img').toArray().entries()) {
    const item = $(node);
    const label = current.startsWith('blackvue') ? ['Frontal', 'Perspectiva', 'Lateral', 'Conexiones', 'Trasera'][index] : `Vista ${index + 1}`;
    const photo = await image(item.attr('data-src') ?? item.attr('src'), `${title} · ${label}`, label);
    if (photo) gallery.push({ _key: key(`${current}:foto:${index}`), ...photo });
  }
  if (!gallery.length) throw new Error(`Sin fotos: ${current}`);
  const publicSkus = new Set();
  for (const node of $('script[type="application/ld+json"]').toArray()) {
    let json;
    try { json = JSON.parse($(node).text()); } catch { continue; }
    for (const entry of (json['@graph'] ?? [json])) {
      if ([entry['@type']].flat().includes('Product') && typeof entry.sku === 'string') publicSkus.add(entry.sku.trim());
    }
  }
  const lookup = publicSkus.size === 1 && pilot[current].purchaseMode !== 'quote' ? [...publicSkus][0] : '';
  const blackvueSpecs = [
    ['Grabación', 'Full HD 1080p · 60 fps'], ['Sensor', 'Sony STARVIS'], ['Ángulo de visión', '139° en diagonal'],
    ['Conectividad', 'Wi-Fi, GPS y BlackVue Cloud'], ['Memoria incluida', '64 GB'], ['Alimentación', '12–24 V'],
  ];
  const specs = current === 'blackvue-dr770x-1ch'
    ? blackvueSpecs.map(([label, value]) => ({ _key: key(label), label, value }))
    : [];
  return {
    title, slug: slug(current), ...pilot[current], ...(lookup ? { sku: lookup } : {}),
    summary, description, features, specs, gallery, sourceUrl: url.href,
  };
}

async function brandAndHome() {
  const $ = load(await fetchSource('/', 'home.html'));
  const title = clean($('h1').first().text());
  const lead = (phrase) => clean($('p').filter((_, node) => clean($(node).text()).startsWith(phrase)).first().text());
  const description = lead('Voltcanarias es un taller móvil');
  const contactText = lead('¿Tienes dudas?');
  const intro = lead('Protege tu vehículo con seguridad inteligente');
  const solutionsIntro = lead('Instalamos alarmas');
  const footer = clean($('p').filter((_, node) => $(node).text().includes('Teléfono de contacto:')).first().text());
  const phone = footer.match(/Teléfono de contacto:\s*(\d{9})/)?.[1];
  const email = footer.match(/Email:\s*([\w.+-]+@voltcanarias\.com)/i)?.[1];
  const services = [
    ['Antirrobo', 'Protege tu vehículo con la instalación'],
    ['Alarmas', 'Optimiza la seguridad sobre tu vehículo'],
    ['Localización GPS', 'Añade efectividad a tu empresa'],
  ].map(([title, phrase]) => ({ _key: key(title), title, description: lead(phrase) }));
  if (![title, description, contactText, intro, solutionsIntro, phone, email, ...services.map((item) => item.description)].every(Boolean)) {
    throw new Error('Faltan datos de la portada original.');
  }
  return [
    {
      title: 'Voltcanarias', location: 'Tenerife · Islas Canarias', email, phone: `+34${phone}`,
      phoneLabel: phone.match(/.{3}/g).join(' '), description,
      logo: await image(`${assetBase}2021/04/VOLTCAN.jpg`, 'Voltcanarias'),
      symbol: await image(`${assetBase}2021/04/cropped-SOLO-LOGO-192x192.jpg`, ''),
      sourceUrl: `${source}/`,
    },
    {
      title: title.replace(/\s*en Canarias\.?$/i, ''),
      titleAccent: 'en Canarias.',
      intro, solutionsIntro,
      benefits: ['Instalación en Canarias', 'Asesoramiento y montaje profesional', 'Protección para cualquier vehículo'],
      heroImage: await image(`${assetBase}2021/08/auto-1022457_960_720.jpg`, ''),
      services,
      contactTitle: 'Seguridad para vehículos en Tenerife.',
      contactText,
      contactImage: await image(`${assetBase}2021/08/car-1458837_960_720.webp`, 'Detalle de los mandos de climatización de un vehículo'),
      featuredProduct: { _type: 'reference', _ref: 'volt-product-blackvue-dr770x-1ch' },
      sourceUrl: `${source}/`,
    },
  ];
}

const plan = [
  ...products.filter((url) => Object.hasOwn(pilot, pageSlug(url))).map((url) => ({
    id: `volt-product-${pageSlug(url)}`, type: 'productEditorial', slug: pageSlug(url), load: () => product(url),
  })),
  ...articles.map((url) => ({
    id: `volt-post-${pageSlug(url)}`, type: 'post', slug: pageSlug(url), load: () => article(url),
  })),
  { id: 'volt-brand', type: 'brandSettings', load: async () => (await homeDocuments())[0] },
  { id: 'volt-home', type: 'home', load: async () => (await homeDocuments())[1] },
  { id: 'volt-blog', type: 'blogSettings', load: () => ({ title: 'Blog', sourceUrl: `${source}/blog/` }) },
];
let homepage;
function homeDocuments() { return homepage ??= brandAndHome(); }

for (const entry of plan) {
  if (client) {
    const existing = await client.fetch(
      '*[_id in $ids || (_type == $type && defined($slug) && slug.current == $slug)]{_id}',
      { ids: [entry.id, `drafts.${entry.id}`], type: entry.type, slug: entry.slug ?? null },
    );
    if (existing.length) {
      console.log(`Conservado ${entry.id} (existe contenido o borrador)`);
      continue;
    }
  }
  const document = { _id: entry.id, _type: entry.type, ...await entry.load() };
  if (client) await client.createIfNotExists(document);
  console.log(`${client ? 'Importado' : 'Preparado'} ${entry.id}${document.gallery ? ` (${document.gallery.length} fotos, SKU editorial ${document.sku ? 'presente' : 'pendiente'})` : ''}`);
}
console.log(`${uploadCache.size} imágenes de origen procesadas`);
