import approvedBatch from '../../docs/lote-56-editorial.json' with { type: 'json' };

export const blackVueBatchSlugs = [
  'blackvue-dr770x-2ch',
  'blackvue-dr770x-box-3ch',
  'blackvue-dr970x-plus-1ch',
];

export const pilotCatalogSlugs = [
  'blackvue-dr770x-1ch',
  'starline-ms-06-bt',
  'starline-s9-v2-4g-gps',
];

export const catalogReviewByType = {
  dashcams: [
    'blackvue-dr770x-2ch-taxi',
    'blackvue-dr770x-2ch-truck',
    'blackvue-dr770x-box-pro-truck',
    'navitel-rs2-duo',
    'navitel-rs3-duo',
  ],
  alarmas: ['igla-alarm', 'starline-b9-v2-pro', 'starline-s9-v3-4g-gps'],
  antirrobo: ['igla-kvant', 'igla-obd-block'],
  accesorios: ['navitel-smart-box-max'],
};

export const catalogReviewSlugs = Object.values(catalogReviewByType).flat();

export const brandReviewSlugs = [
  'cobra-sc-100',
  'finevu-gx1000',
  'finevu-gx1000-cloud',
  'finevu-gx35-cloud',
  'finevu-gx4k',
  'neoline-argus-4k',
  'neoline-c3-pro',
  'neoline-flash-2k',
  'neoline-flash-2k-dual',
  'neoline-g-tech-x62',
  'neoline-pulse-4k-dual',
  'neoline-smartway-2ch',
  'neoline-wowcam',
  'neoline-x-54',
  'atlantis-moto-sirena',
  'baliza-v16-dgt',
  'finevu-lte-pro',
  'neoline-fuse-cord-flash',
  'neoline-fuse-cord-wow',
];

export const finalBatchSlugs = approvedBatch.products.map(({ slug }) => slug);
export const demoCatalogSlugs = [...pilotCatalogSlugs, ...blackVueBatchSlugs, ...catalogReviewSlugs, ...brandReviewSlugs, ...finalBatchSlugs];
