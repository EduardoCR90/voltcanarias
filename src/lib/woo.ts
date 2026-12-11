import type { Commerce, EditorialProduct, WooOption, WooPrice } from '../data/catalog';

export const wooOrigin = 'https://eduardoc72.sg-host.com';

type WooProduct = {
  id: number;
  sku: string;
  type: string;
  status: string;
  stock_status: string;
  purchasable: boolean;
};

type WooVariation = Omit<WooProduct, 'sku' | 'type'> & {
  attributes: { name: string; option: string }[];
};

type StorePrice = {
  id: number;
  prices?: {
    price: string;
    regular_price: string;
    currency_code: string;
    currency_minor_unit: number;
  };
};

export function getCartUrl(configured?: string): URL | null {
  if (!configured) return null;
  try {
    const url = new URL(configured);
    if (url.origin !== wooOrigin || url.username || url.password || url.search || url.hash
      || url.pathname === '/' || /checkout|finalizar-compra|wp-admin|wp-json/i.test(url.pathname)) return null;
    return url;
  } catch {
    return null;
  }
}

function toPrice(entry?: StorePrice): WooPrice | null {
  const value = entry?.prices;
  if (!value || !/^\d+$/.test(value.price) || !/^[A-Z]{3}$/.test(value.currency_code)
    || !Number.isInteger(value.currency_minor_unit) || value.currency_minor_unit < 0
    || value.currency_minor_unit > 4) return null;
  const amount = Number(value.price);
  const regular = /^\d+$/.test(value.regular_price) ? Number(value.regular_price) : amount;
  if (!Number.isSafeInteger(amount) || !Number.isSafeInteger(regular)) return null;
  return { amount, regular, currency: value.currency_code, minorUnit: value.currency_minor_unit };
}

export function sellableChoices(commerce: Commerce): WooOption[] {
  if ((commerce.kind !== 'simple' && commerce.kind !== 'variable') || !commerce.cartReady) return [];
  return (commerce.kind === 'simple' ? [commerce.choice] : commerce.choices)
    .filter((choice) => choice.available && choice.price);
}

function variationLabel(variation: WooVariation) {
  if (!variation.attributes?.length || variation.attributes.some(({ name, option }) => !name?.trim() || !option?.trim())) {
    return '';
  }
  return variation.attributes.map(({ name, option }) => `${name}: ${option}`).join(' · ');
}

export function createWooReader({
  key, secret, confirmedCartUrl, transport = fetch,
}: { key?: string; secret?: string; confirmedCartUrl?: string; transport?: typeof fetch }) {
  const cartUrl = getCartUrl(confirmedCartUrl);

  async function get<T>(namespace: 'wc/v3' | 'wc/store/v1', path: string, params = {}) {
    const url = new URL(`/wp-json/${namespace}/${path}`, wooOrigin);
    url.search = new URLSearchParams(params).toString();
    const headers: Record<string, string> = { Accept: 'application/json', 'Cache-Control': 'no-cache' };
    if (namespace === 'wc/v3') headers.Authorization = `Basic ${Buffer.from(`${key}:${secret}`).toString('base64')}`;
    const response = await transport(url, { headers, cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(6000) });
    if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) throw new Error('WooCommerce no disponible');
    // Woo's collection endpoints cap results at 100. An incomplete list cannot establish uniqueness.
    if (Number(response.headers.get('x-wp-totalpages')) > 1) throw new Error('Listado incompleto');
    return await response.json() as T;
  }

  async function resolve(editorial: EditorialProduct): Promise<Commerce> {
    if (editorial.purchaseMode === 'quote') return { kind: 'quote' };
    const sku = editorial.sku?.trim();
    if (!key || !secret || !sku || !['simple', 'variable'].includes(editorial.purchaseMode)) return { kind: 'unverified' };

    try {
      const products = await get<WooProduct[]>('wc/v3', 'products', { sku, status: 'any', per_page: '100' });
      const matches = products.filter((product) => product.sku === sku);
      if (matches.length !== 1) return { kind: 'unverified' };
      const product = matches[0];
      if (!Number.isSafeInteger(product.id) || product.id <= 0 || product.status !== 'publish'
        || product.type !== editorial.purchaseMode) return { kind: 'unverified' };

      if (product.type === 'simple') {
        const storefront = await get<StorePrice>('wc/store/v1', `products/${product.id}`);
        const price = toPrice(storefront?.id === product.id ? storefront : undefined);
        if (!price) return { kind: 'unverified' };
        return {
          kind: 'simple', cartReady: Boolean(cartUrl),
          choice: { id: product.id, label: '', price, available: product.purchasable && product.stock_status === 'instock' },
        };
      }

      const variations = await get<WooVariation[]>('wc/v3', `products/${product.id}/variations`, { per_page: '100' });
      const candidates = variations.filter((item) => item.status === 'publish' && Number.isSafeInteger(item.id)
        && item.id > 0 && variationLabel(item));
      if (!candidates.length || new Set(candidates.map(variationLabel)).size !== candidates.length
        || new Set(candidates.map((item) => item.id)).size !== candidates.length) return { kind: 'unverified' };

      const storefront = await get<StorePrice[]>('wc/store/v1', 'products', {
        type: 'variation', include: candidates.map((item) => item.id).join(','), per_page: '100',
      });
      const prices = new Map(storefront.map((item) => [item.id, toPrice(item)]));
      return {
        kind: 'variable', cartReady: Boolean(cartUrl),
        choices: candidates.map((item) => ({
          id: item.id, label: variationLabel(item), price: prices.get(item.id) ?? null,
          available: item.purchasable && item.stock_status === 'instock',
        })),
      };
    } catch {
      return { kind: 'unverified' };
    }
  }

  return { resolve, cartUrl };
}

// WooCommerce uses the variation ID to derive its parent and concrete attributes.
export function makeCartDestination(cartUrl: URL, choice: WooOption) {
  const destination = new URL(cartUrl);
  destination.searchParams.set('add-to-cart', String(choice.id));
  destination.searchParams.set('quantity', '1');
  return destination;
}
