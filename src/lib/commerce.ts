import { PAGES_PREVIEW, WOO_CART_URL, WOO_REST_KEY, WOO_REST_SECRET } from 'astro:env/server';
import type { Commerce, EditorialProduct } from '../data/catalog';
import { getPilotPurchase } from './pilot-purchase';
import { createWooReader } from './woo';

export const woo = createWooReader({ key: WOO_REST_KEY, secret: WOO_REST_SECRET, confirmedCartUrl: WOO_CART_URL });

export async function resolveCommerce(editorial: EditorialProduct): Promise<Commerce> {
  const pilot = getPilotPurchase(editorial);
  if (pilot) return pilot;
  if (PAGES_PREVIEW === '1') {
    return { kind: editorial.purchaseMode === 'quote' ? 'quote' : 'unverified' };
  }
  return woo.resolve(editorial);
}
