import { STRIPE_PILOT_LOCAL, STRIPE_PILOT_FIXTURES } from 'astro:env/server';
import { pagesT700Pilot } from '../data/pages-t700-pilot.mjs';
import type { EditorialProduct, StripePurchaseSettings } from '../data/catalog';

const pagesCheckout = import.meta.env.VOLT_STRIPE_PAGES === true;
const localCheckout = import.meta.env.VOLT_STRIPE_DEV === true && STRIPE_PILOT_LOCAL === '1';

function readLocalFixtures(): Record<string, StripePurchaseSettings> {
  if (!localCheckout || !STRIPE_PILOT_FIXTURES) return {};
  const data = JSON.parse(STRIPE_PILOT_FIXTURES);
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('STRIPE_PILOT_FIXTURES debe contener un objeto JSON.');
  }
  return data;
}

const localFixtures = readLocalFixtures();
const starlineColors = ['Blanco', 'Negro'] as const;
type ColorLink = { label: typeof starlineColors[number]; href: string };
export type Purchase =
  | { kind: 'quote' | 'sold-out' | 'unavailable' }
  | { kind: 'simple'; href: string }
  | { kind: 'catalog-test'; href: string }
  | { kind: 'colors'; options: [ColorLink, ColorLink] }
  | { kind: 'color-preview'; options: typeof starlineColors };

function testPaymentLink(value: unknown): string | undefined {
  return typeof value === 'string' && /^https:\/\/buy\.stripe\.com\/test_[A-Za-z0-9]+$/.test(value) ? value : undefined;
}

export function getPurchase(editorial: EditorialProduct): Purchase {
  // Published stock and quote settings take precedence over local fixtures.
  const settings = editorial.stripePurchase ?? (Object.hasOwn(localFixtures, editorial.slug) ? localFixtures[editorial.slug] : undefined);
  if (pagesCheckout) {
    if (settings?.status === 'sold-out') return { kind: 'sold-out' };
    const { slug, sku, amountMinor, paymentLink } = pagesT700Pilot;
    const { price } = editorial;
    const href = testPaymentLink(paymentLink);
    if (editorial.slug === slug && editorial.sku === sku && price?.kind === 'fixed' &&
      price.amountMinor === amountMinor && price.installation === 'included' && href) {
      return { kind: 'catalog-test', href };
    }
    return { kind: 'quote' };
  }
  if (editorial.purchaseMode === 'quote' || settings?.status === 'quote') return { kind: 'quote' };
  if (settings?.status === 'sold-out') return { kind: 'sold-out' };

  const canCheckout = settings?.status === 'direct' && localCheckout;

  if (editorial.slug === 'starline-ms-06-bt' && editorial.sku === 'st009') {
    if (canCheckout) {
      const white = testPaymentLink(settings.whitePaymentLink);
      const black = testPaymentLink(settings.blackPaymentLink);
      if (white && black && white !== black) {
        return { kind: 'colors', options: [{ label: starlineColors[0], href: white }, { label: starlineColors[1], href: black }] };
      }
    }
    return { kind: 'color-preview', options: starlineColors };
  }

  if (canCheckout
    && editorial.slug === 'blackvue-dr770x-1ch' && editorial.sku === 'BLA14X') {
    const href = testPaymentLink(settings.paymentLink);
    if (href) return { kind: 'simple', href };
  }

  return { kind: 'unavailable' };
}
