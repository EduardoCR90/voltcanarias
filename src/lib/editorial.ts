import { createClient } from '@sanity/client';
import { SANITY_PROJECT_ID, SANITY_READ_TOKEN } from 'astro:env/server';
import { productTypes, type CatalogPrice, type EditorialProduct, type ProductImage } from '../data/catalog';
import { transitionBrands } from '../data/brands-transition.mjs';
import { demoCatalogSlugs } from '../data/demo-catalog.mjs';
import { site, services } from '../data/site';
import { dashcamsService, homeUpdate, installationSteps } from '../data/home-copy';
import { reviewedImageAlt } from '../data/reviewed-image-alts';
import { productUses } from '../data/editorial-taxonomy.mjs';
import installedPrices from '../../docs/precios-instalados-56.json';

type Image = { src: string; alt?: string };
type BrandSettings = typeof site & { symbol?: Image };
export type ArticleCover = { src: string; alt?: string; width?: number; height?: number };
type PublishedRevision = { _rev?: string };
export type ArticleSummary = { title: string; slug: string; publishedAt: string; topic?: string | null; cover?: ArticleCover };
export type Article = ArticleSummary & {
  body: Extract<import('astro-portabletext/types').PortableTextProps['value'], unknown[]>;
};

const fallbackHome = {
  ...homeUpdate,
  solutionsIntro: 'Instalamos alarmas, inmovilizadores, GPS y soluciones avanzadas.',
  benefits: ['Instalación en Canarias', 'Asesoramiento y montaje profesional', 'Protección para cualquier vehículo'],
  heroImage: { src: '/media/hero.webp', alt: '' },
  services: [...services, dashcamsService],
  installationSteps,
  contactTitle: 'Seguridad para vehículos en Tenerife.',
  contactText: '¿Tienes dudas? Llámanos e infórmate sin compromiso. Nuestro equipo técnico te ayuda en todo el proceso.',
  contactImage: { src: '/media/install.webp', alt: 'Detalle de los mandos de climatización de un vehículo' },
  featuredProduct: null as EditorialProduct | null,
};

const client = SANITY_PROJECT_ID && SANITY_READ_TOKEN ? createClient({
  projectId: SANITY_PROJECT_ID,
  dataset: 'production',
  token: SANITY_READ_TOKEN,
  apiVersion: '2025-02-19',
  useCdn: false,
  perspective: 'published',
  timeout: 8000,
  maxRetries: 0,
}) : undefined;

const image = '"src": asset->url, alt';
const thumbs = `gallery[]{${image}, label}`;
const productFields = `
  _rev, title, "slug": slug.current, brand, brandRef->{_type,name,"slug":slug.current},
  "compatibleBrands": compatibleBrandRefs[]->name, "type": productType, uses, summary, ${thumbs}, sourceUrl,
  purchaseMode, sku, stripePurchase{status, paymentLink, whitePaymentLink, blackPaymentLink},
  description, specs[]{label, value}, features
`;
type RawProduct = Omit<EditorialProduct, 'brand' | 'brandName' | 'price' | 'uses'> & PublishedRevision & {
  brand?: string;
  uses?: string[] | null;
  brandRef?: { _type?: string; name?: string; slug?: string };
  sourceUrl?: string;
};
const pricesBySlug = new Map(installedPrices.map(entry => [entry.slug, entry]));
const eligible = '_type == "productEditorial" && defined(slug.current) && defined(title)';
const blogFields = `title, "slug": slug.current, publishedAt, topic, cover{
  ${image}, "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height
}`;
const loggedUiSources = new Set<string>();

function logUiSource(field: string, revision: string | undefined, published: number, total: number) {
  if (process.env.SANITY_LOG_UI_PROVENANCE !== '1') return;
  const line = `Sanity UI [production/published] ${field}: ${published}/${total} desde campos publicados; revisión ${revision ?? 'ausente'}.`;
  if (loggedUiSources.has(line)) return;
  loggedUiSources.add(line);
  console.info(line);
}

async function query<T>(query: string, params = {}) {
  if (!client) return undefined;
  try {
    return await client.fetch<T>(query, params);
  } catch {
    // Surface a safe outage state to callers without leaking connector details.
    return undefined;
  }
}

function normalizeProduct(doc: RawProduct, requireBrandRef = false): EditorialProduct | null {
  const { _rev, brandRef, brand: legacyBrand, ...product } = doc;
  const brand = brandRef?.slug?.trim();
  const brandName = brandRef?.name?.trim();
  const referencedBrand = brandRef?._type === 'catalogBrand' && brand && brandName && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(brand)
    ? { brand, brandName } : null;
  if (requireBrandRef && !referencedBrand) throw new Error(`La ficha ${doc.slug} requiere una brandRef publicada y válida.`);
  const fallbackBrand = legacyBrand && Object.hasOwn(transitionBrands, legacyBrand)
    ? { brand: legacyBrand, brandName: transitionBrands[legacyBrand as keyof typeof transitionBrands] } : null;
  const resolvedBrand = referencedBrand ?? fallbackBrand;
  if (!resolvedBrand || !Object.hasOwn(productTypes, doc.type) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(doc.slug)) return null;

  let publishedAlts = 0;
  const gallery = (doc.gallery ?? []).filter((item) => item?.src).map((item, index): ProductImage => {
    const label = item.label || `Vista ${index + 1}`;
    const editorialAlt = item.alt?.trim();
    const genericAlt = `${doc.title} · ${label}`;
    const fromSanity = editorialAlt && editorialAlt !== genericAlt;
    if (fromSanity) publishedAlts++;
    const alt = fromSanity ? editorialAlt : reviewedImageAlt(item.src) ?? genericAlt;
    return { ...item, alt, label };
  });
  if (doc.slug === 'thinkware-t700') logUiSource('thinkware-t700.gallery.alt', _rev, publishedAlts, gallery.length);
  const [first, ...other] = gallery;
  if (!first) return null;
  const audited = pricesBySlug.get(doc.slug);
  const quotePilot = doc.slug === 'starline-s9-v2-4g-gps' && doc.purchaseMode === 'quote' && !doc.sku && audited?.sku === 'st003';
  const price = audited?.status === 'confirmed' && audited.sourceUrl === doc.sourceUrl && (audited.sku === doc.sku || quotePilot)
    ? audited.finalPrice as CatalogPrice : undefined;
  const installationNowIncluded = audited?.observed.installation === 'not-included' && price?.installation === 'included';
  const updateInstallation = (text: string) => installationNowIncluded
    ? text.replace(/el precio indicado no incluye instalación/gi, 'el precio incluye la instalación sin suplemento')
    : text;
  const uses = (doc.uses ?? []).filter((use) => productUses.some(({ value }) => value === use));
  return { ...product, ...resolvedBrand, uses, price, summary: updateInstallation(doc.summary), gallery: [first, ...other],
    description: (doc.description ?? []).map(updateInstallation),
    specs: (doc.specs ?? []).map((spec) => ({ ...spec, value: updateInstallation(spec.value) })),
    features: (doc.features ?? []).map(updateInstallation) };
}

export async function getBrand(): Promise<BrandSettings> {
  const document = await query<Partial<BrandSettings> & PublishedRevision>(`*[_id == "volt-brand"][0]{
    _rev, "name": title, location, description, email, phone, phoneLabel, adviceMessage, symbol{${image}}
  }`);
  if (!document && process.env.SANITY_REQUIRE_EDITORIAL === '1') throw new Error('No se pudo leer la marca publicada.');
  if (!document) return site;
  const { _rev, ...settings } = document;
  const adviceMessage = settings.adviceMessage?.trim();
  logUiSource('brandSettings.adviceMessage', _rev, Number(Boolean(adviceMessage)), 1);
  return {
    ...site,
    ...Object.fromEntries(Object.entries(settings).filter(([, value]) => value != null)),
    adviceMessage: adviceMessage || site.adviceMessage,
  };
}

export async function getHome() {
  const document = await query<Omit<typeof fallbackHome, 'featuredProduct'> & PublishedRevision & { featuredProduct?: RawProduct }>(`*[_id == "volt-home"][0]{
    _rev, title, titleAccent, intro, solutionsIntro, benefits, heroImage{${image}},
    services, installationSteps, contactTitle, contactText, contactImage{${image}},
    "featuredProduct": featuredProduct->{${productFields}}
  }`);
  if (!document && process.env.SANITY_REQUIRE_EDITORIAL === '1') throw new Error('No se pudo leer la portada publicada.');
  if (!document) return fallbackHome;
  const { _rev, ...publishedHome } = document;
  const publishedSteps = (document.installationSteps ?? []).filter((step) => step.trim());
  logUiSource('home.installationSteps', _rev, publishedSteps.length, document.installationSteps?.length || installationSteps.length);
  const publishedDashcams = document.services?.filter(({ title }) => title.toLowerCase() === 'dashcams').length ?? 0;
  logUiSource('home.services (Dashcams)', _rev, publishedDashcams, 1);
  const home = {
    ...fallbackHome,
    ...Object.fromEntries(Object.entries(publishedHome).filter(([, value]) => value != null)),
    featuredProduct: document.featuredProduct ? normalizeProduct(document.featuredProduct) : null,
  };
  if (home.title === 'Alarmas inteligentes' && home.titleAccent === 'en Canarias.') {
    home.title = homeUpdate.title;
    home.titleAccent = homeUpdate.titleAccent;
  }
  if (home.intro === 'Protege tu vehículo con seguridad inteligente y localización en tiempo real.') home.intro = homeUpdate.intro;
  home.contactText = home.contactText.replace('compromiso.Nuestro', 'compromiso. Nuestro');
  if (!home.services.some(({ title }) => title.toLowerCase() === 'dashcams')) {
    home.services = [...home.services, dashcamsService];
  }
  home.installationSteps = publishedSteps.length ? publishedSteps : installationSteps;
  return home;
}

let catalogPromise: ReturnType<typeof loadCatalog> | undefined;

export function getCatalog() {
  return import.meta.env.DEV ? loadCatalog() : (catalogPromise ??= loadCatalog());
}

async function loadCatalog() {
  const slugs = demoCatalogSlugs;
  const requireBrandRef = process.env.SANITY_REQUIRE_CATALOG_BRAND_REF === '1';
  const documents = await query<RawProduct[]>(`*[${eligible} && slug.current in $slugs]{${productFields}}`, { slugs });
  const catalog = documents?.map((document) => normalizeProduct(document, requireBrandRef)).filter((product) => product !== null);
  const products = slugs.map((slug) => {
    const matches = catalog?.filter((product) => product.slug === slug);
    if (matches?.length !== 1) throw new Error(`Ficha editorial no disponible: ${slug}`);
    return matches[0];
  });
  if (requireBrandRef) console.info(`Catálogo: ${products.length}/${slugs.length} fichas resueltas mediante brandRef. 0 con respaldo de texto.`);
  if (process.env.SANITY_REQUIRE_FINAL_INSTALLED_PRICES === '1') {
    const pending = products.filter(({ price }) => !price).map(({ slug }) => slug);
    if (pending.length) throw new Error(`Faltan precios finales aprobados para ${pending.length} fichas: ${pending.join(', ')}.`);
  }
  return products;
}

export async function getBlog() {
  const result = await query<{ title?: string; articles: ArticleSummary[] }>(`{
    "title": *[_id == "volt-blog"][0].title,
    "articles": *[_type == "post" && defined(slug.current)] | order(publishedAt desc){${blogFields}}
  }`);
  if (!result?.title && process.env.SANITY_REQUIRE_EDITORIAL === '1') throw new Error('No se pudo leer el blog publicado.');
  return { title: result?.title ?? 'Blog', articles: result?.articles ?? [] };
}

export async function getArticle(slug: string) {
  const article = await query<Article & PublishedRevision>(`*[_type == "post" && slug.current == $slug][0]{
    _rev, ${blogFields}, body[]{..., _type == "image" => { "src": asset->url }}
  }`, { slug });
  if (article) {
    const images = (article.body ?? []).filter((block) => block._type === 'image' && 'src' in block && typeof block.src === 'string');
    const bodyAlts = images.filter((block) => 'alt' in block && typeof block.alt === 'string' && block.alt.trim()).length;
    const hasCoverAlt = Number(Boolean(article.cover?.alt?.trim()));
    logUiSource(`${slug}.cover.alt`, article._rev, hasCoverAlt, Number(Boolean(article.cover?.src)));
    logUiSource(`${slug}.body image alt`, article._rev, bodyAlts, images.length);
  }
  return article;
}

export const articleUrl = (article: ArticleSummary) => `/${article.slug}/`;
export const formatDate = (date: string) =>
  new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeZone: 'Atlantic/Canary' }).format(new Date(date));
