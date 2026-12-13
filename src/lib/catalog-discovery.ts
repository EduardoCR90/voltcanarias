import type { EditorialProduct } from '../data/catalog';
import { catalogTagGroups, verifiedComplements } from '../data/catalog-labels.mjs';

export function productTags(slug: string): string[] {
  return Object.entries(catalogTagGroups).filter(([, slugs]) => slugs.includes(slug)).map(([tag]) => tag);
}

export function relatedProducts(product: EditorialProduct, catalog: EditorialProduct[]) {
  const others = catalog.filter((candidate) => candidate.slug !== product.slug);
  const complementSlugs = new Set(verifiedComplements.flatMap(({ accessory, products }) => {
    if (accessory === product.slug) return products;
    return products.includes(product.slug) ? [accessory] : [];
  }));
  const complements = others.filter((candidate) => complementSlugs.has(candidate.slug));
  const alternatives = others.filter((candidate) => candidate.type === product.type && !complementSlugs.has(candidate.slug));
  const sameBrand = (candidate: EditorialProduct) => Number(candidate.brand === product.brand);
  alternatives.sort((first, second) => sameBrand(second) - sameBrand(first));
  return [...complements, ...alternatives].slice(0, 3);
}
