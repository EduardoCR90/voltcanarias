export const productTypes = {
  dashcams: 'Dashcams',
  antirrobo: 'Antirrobo',
  alarmas: 'Alarmas',
  accesorios: 'Accesorios',
} as const;

export const brands = {
  blackvue: 'BlackVue',
  igla: 'IGLA',
  starline: 'StarLine',
  thinkware: 'Thinkware',
  navitel: 'Navitel',
} as const;

export type ProductImage = { src: string; alt: string; label: string };
export type ProductSpec = { label: string; value: string };

// Sanity owns the editorial record, including just one external lookup key, the SKU.
export interface EditorialProduct {
  slug: string;
  title: string;
  brand: keyof typeof brands;
  type: keyof typeof productTypes;
  summary: string;
  gallery: [ProductImage, ...ProductImage[]];
  purchaseMode: 'simple' | 'variable' | 'quote';
  sku?: string;
  description: string[];
  specs: ProductSpec[];
  features: string[];
}

// Only live WooCommerce results can enter these types.
export interface WooPrice {
  amount: number;
  regular: number;
  currency: string;
  minorUnit: number;
}
export interface WooOption {
  id: number;
  label: string;
  price: WooPrice | null;
  available: boolean;
}
export type Commerce =
  | { kind: 'quote' }
  | { kind: 'pilot-link'; href: string }
  | { kind: 'unverified' }
  | { kind: 'simple'; choice: WooOption; cartReady: boolean }
  | { kind: 'variable'; choices: WooOption[]; cartReady: boolean };

export type CatalogProduct = { editorial: EditorialProduct; commerce: Commerce };

export const productUrl = (product: EditorialProduct) => `/producto/${product.slug}/`;
export const productName = (product: EditorialProduct) => product.title;
export const formatPrice = ({ amount, currency, minorUnit }: WooPrice) =>
  new Intl.NumberFormat('es-ES', { style: 'currency', currency, maximumFractionDigits: minorUnit, minimumFractionDigits: minorUnit }).format(amount / 10 ** minorUnit);
