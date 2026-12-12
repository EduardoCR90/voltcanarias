export const productTypes = {
  dashcams: 'Dashcams',
  antirrobo: 'Antirrobo',
  alarmas: 'Alarmas',
  accesorios: 'Accesorios',
} as const;

export type ProductImage = { src: string; alt: string; label: string };
export type ProductSpec = { label: string; value: string };
export type CatalogPrice = {
  kind: 'fixed' | 'from' | 'estimate';
  amountMinor: number;
  sourceUrl: string;
  verifiedOn: string;
  installationIncluded?: boolean;
} | {
  kind: 'variants';
  variants: { label: string; amountMinor: number }[];
  sourceUrl: string;
  verifiedOn: string;
  installationIncluded?: boolean;
};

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
  brand: string;
  brandName: string;
  price?: CatalogPrice;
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
