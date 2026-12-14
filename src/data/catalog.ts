export const productTypes = {
  dashcams: 'Dashcams',
  antirrobo: 'Antirrobo',
  alarmas: 'Alarmas',
  accesorios: 'Accesorios',
  genevo: 'Sistemas Genevo',
} as const;

export type ProductImage = { src: string; alt: string; label: string };
export type ProductSpec = { label: string; value: string };
type PriceSource = {
  sourceUrl: string;
  verifiedOn: string;
  installationIncluded?: boolean;
  installation?: 'included' | 'included-with-setup' | 'not-included' | 'not-required';
};
export type CatalogPrice = PriceSource & ({
  kind: 'fixed' | 'from' | 'estimate';
  amountMinor: number;
} | {
  kind: 'variants';
  variants: { label: string; amountMinor: number }[];
});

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
  compatibleBrands?: string[];
  uses: string[];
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
