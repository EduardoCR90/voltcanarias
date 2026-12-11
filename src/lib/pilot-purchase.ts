import { PAGES_PREVIEW, WOO_PILOT_LINKS } from 'astro:env/server';
import type { Commerce, EditorialProduct } from '../data/catalog';

// Temporary destinations for the preview pilot, keyed by Sanity's existing WooCommerce SKU.
const destinations = new Map([
  ['BLA14X', 'https://eduardoc72.sg-host.com/producto/blackvue-dr770x-1ch/'],
  ['st009', 'https://eduardoc72.sg-host.com/producto/starline-ms-06-bt/'],
]);

export function getPilotPurchase(product: EditorialProduct): Commerce | undefined {
  if ((PAGES_PREVIEW !== '1' && WOO_PILOT_LINKS !== '1') || product.purchaseMode === 'quote' || !product.sku) return;
  const href = destinations.get(product.sku.trim());
  if (href) return { kind: 'pilot-link', href };
}
