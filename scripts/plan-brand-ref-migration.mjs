import assert from 'node:assert/strict';
import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createClient } from '@sanity/client';
import { transitionBrands } from '../src/data/brands-transition.mjs';
import { demoCatalogSlugs } from '../src/data/demo-catalog.mjs';

const projectId = process.env.SANITY_PROJECT_ID;
const token = process.env.SANITY_READ_TOKEN;
assert.equal(projectId, 'mkqe6ycf');
assert(token, 'Hace falta SANITY_READ_TOKEN de lectura.');
const client = createClient({ projectId, dataset: 'production', token, perspective: 'raw', useCdn: false, apiVersion: '2025-02-19' });
assert.equal(new Set(demoCatalogSlugs).size, 36);
const ids = demoCatalogSlugs.map(slug => `volt-product-${slug}`);
const { brands, products } = await client.fetch(`{
  "brands": *[_type == "catalogBrand"]{_id,name,slug},
  "products": *[_type == "productEditorial" && (slug.current in $slugs || _id in $ids)]{_id,_rev,slug,brand,brandRef}
}`, { slugs: demoCatalogSlugs, ids });
const toCreate = new Map();
const patches = [];

for (const slug of demoCatalogSlugs) {
  const id = `volt-product-${slug}`;
  const matching = products.filter(doc => doc.slug?.current === slug || doc._id === id);
  assert(matching.length === 1 && matching[0]._id === id && matching[0].slug?.current === slug,
    `Ficha ausente o edición concurrente: ${slug}`);
  const [doc] = matching;
  assert(Object.hasOwn(transitionBrands, doc.brand), `Marca histórica no reconocida: ${slug}`);
  const brandSlug = doc.brand;
  const brandId = `volt-catalog-brand-${brandSlug}`;
  const candidates = brands.filter(brand => brand.slug?.current === brandSlug ||
    [brandId, `drafts.${brandId}`].includes(brand._id));
  const [brand] = candidates;
  assert(candidates.length <= 1 && (!brand || (
    brand.slug?.current === brandSlug && brand.name?.trim().toLowerCase() === transitionBrands[brandSlug].toLowerCase() &&
    !brand._id.startsWith('drafts.') && !brand._id.startsWith('versions.')
  )), `Marca con colisión o borrador pendiente: ${brandSlug}`);
  if (!brand) toCreate.set(brandId, {
    _id: brandId, _type: 'catalogBrand', name: transitionBrands[brandSlug], slug: { _type: 'slug', current: brandSlug },
  });
  const reference = { _type: 'reference', _ref: brand?._id ?? brandId };
  if (doc.brandRef) {
    assert(doc.brandRef._ref === reference._ref && doc.brandRef._weak !== true, `Referencia existente requiere revisión: ${slug}`);
    continue;
  }
  patches.push({ id, ifRevisionId: doc._rev, setIfMissing: { brandRef: reference } });
}

const folder = await mkdtemp(join(tmpdir(), 'voltcanarias-brand-ref-'));
const creations = [...toCreate.values()];
await writeFile(join(folder, 'plan.json'), JSON.stringify({ brandsToCreate: creations, productPatches: patches }, null, 2), { mode: 0o600 });
console.log(JSON.stringify({ plan: join(folder, 'plan.json'), reviewed: ids.length,
  brandsToCreate: creations.length, refsToPatch: patches.length, publishedByScript: 0 }, null, 2));
