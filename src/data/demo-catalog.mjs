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
export const demoCatalogSlugs = [...pilotCatalogSlugs, ...blackVueBatchSlugs, ...catalogReviewSlugs];
