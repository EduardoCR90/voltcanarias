import { createClient } from '@sanity/client';
import { PAGES_PREVIEW, SANITY_PROJECT_ID, SANITY_READ_TOKEN } from 'astro:env/server';
import { brands, productTypes, type EditorialProduct, type ProductImage } from '../data/catalog';
import { site, services } from '../data/site';

type Image = { src: string; alt?: string };
type BrandSettings = typeof site & { symbol?: Image };
type Cover = { src: string; alt?: string };
export type ArticleSummary = { title: string; slug: string; publishedAt: string; cover?: Cover };
export type Article = ArticleSummary & {
  body: import('astro-portabletext/types').PortableTextProps['value'];
};

const fallbackHome = {
  title: 'Alarmas inteligentes',
  titleAccent: 'en Canarias.',
  intro: 'Protege tu vehículo con seguridad inteligente y localización en tiempo real.',
  solutionsIntro: 'Instalamos alarmas, inmovilizadores, GPS y soluciones avanzadas.',
  benefits: ['Instalación en Canarias', 'Asesoramiento y montaje profesional', 'Protección para cualquier vehículo'],
  heroImage: { src: '/media/hero.webp', alt: '' },
  services,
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
  title, "slug": slug.current, brand, "type": productType, summary, ${thumbs},
  purchaseMode, sku, description, specs[]{label, value}, features
`;
const eligible = '_type == "productEditorial" && defined(slug.current) && defined(title)';
const blogFields = `title, "slug": slug.current, publishedAt, cover{${image}}`;

async function query<T>(query: string, params = {}) {
  if (!client) return undefined;
  try {
    return await client.fetch<T>(query, params);
  } catch {
    // Surface a safe outage state to callers without leaking connector details.
    return undefined;
  }
}

function normalizeProduct(doc: EditorialProduct): EditorialProduct | null {
  if (!Object.hasOwn(brands, doc.brand) || !Object.hasOwn(productTypes, doc.type)
    || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(doc.slug)) return null;

  const gallery = (doc.gallery ?? []).filter((item) => item?.src).map((item, index): ProductImage => ({
    ...item, alt: item.alt ?? '', label: item.label || `Vista ${index + 1}`,
  }));
  const [first, ...other] = gallery;
  if (!first) return null;
  return { ...doc, gallery: [first, ...other], description: doc.description ?? [], specs: doc.specs ?? [], features: doc.features ?? [] };
}

export async function getBrand(): Promise<BrandSettings> {
  const settings = await query<Partial<BrandSettings>>(`*[_id == "volt-brand"][0]{
    "name": title, location, description, email, phone, phoneLabel, symbol{${image}}
  }`);
  if (!settings && process.env.SANITY_REQUIRE_EDITORIAL === '1') throw new Error('No se pudo leer la marca publicada.');
  return settings ? Object.assign({}, site, Object.fromEntries(Object.entries(settings).filter(([, value]) => value != null))) : site;
}

export async function getHome() {
  const document = await query<typeof fallbackHome>(`*[_id == "volt-home"][0]{
    title, titleAccent, intro, solutionsIntro, benefits, heroImage{${image}},
    services, contactTitle, contactText, contactImage{${image}},
    "featuredProduct": featuredProduct->{${productFields}}
  }`);
  if (!document && process.env.SANITY_REQUIRE_EDITORIAL === '1') throw new Error('No se pudo leer la portada publicada.');
  if (!document) return fallbackHome;
  return {
    ...fallbackHome,
    ...Object.fromEntries(Object.entries(document).filter(([, value]) => value != null)),
    featuredProduct: document.featuredProduct ? normalizeProduct(document.featuredProduct) : null,
  };
}

export async function getCatalog() {
  const documents = await query<EditorialProduct[]>(`*[${eligible}] | order(_createdAt asc) {${productFields}}`);
  const catalog = documents?.map(normalizeProduct).filter((product) => product !== null);
  if (PAGES_PREVIEW !== '1') return catalog;

  // Allow-list the three previously approved editorial records for public preview.
  return ['blackvue-dr770x-1ch', 'starline-ms-06-bt', 'starline-s9-v2-4g-gps'].map((slug) => {
    const matches = catalog?.filter((product) => product.slug === slug);
    if (matches?.length !== 1) throw new Error(`Ficha del piloto no disponible: ${slug}`);
    return matches[0];
  });
}

export async function getEditorialProduct(slug: string) {
  const documents = await query<EditorialProduct[]>(`*[${eligible} && slug.current == $slug][0...2]{${productFields}}`, { slug });
  if (!documents) return undefined;
  if (documents.length !== 1) return null;
  return normalizeProduct(documents[0]);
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
  return query<Article>(`*[_type == "post" && slug.current == $slug][0]{
    ${blogFields}, body[]{..., _type == "image" => { "src": asset->url }}
  }`, { slug });
}

export const articleUrl = (article: ArticleSummary) => `/${article.slug}/`;
export const formatDate = (date: string) =>
  new Intl.DateTimeFormat('es-ES', { dateStyle: 'long', timeZone: 'Atlantic/Canary' }).format(new Date(date));
