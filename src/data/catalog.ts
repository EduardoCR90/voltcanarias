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
export interface StripePurchaseSettings {
  status?: 'direct' | 'quote' | 'sold-out';
  paymentLink?: string;
  whitePaymentLink?: string;
  blackPaymentLink?: string;
}

export interface EditorialProduct {
  slug: string;
  title: string;
  brand: keyof typeof brands;
  type: keyof typeof productTypes;
  summary: string;
  gallery: [ProductImage, ...ProductImage[]];
  purchaseMode: 'simple' | 'variable' | 'quote';
  sku?: string;
  stripePurchase?: StripePurchaseSettings;
  description: string[];
  specs: ProductSpec[];
  features: string[];
}

export const productUrl = (product: EditorialProduct) => `/producto/${product.slug}/`;
export const productName = (product: EditorialProduct) => product.title;
