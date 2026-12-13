export const catalogTagGroups = {
  'Taxi y VTC': ['blackvue-dr770x-2ch-taxi', 'neoline-g-tech-x62'],
  'Vehículo profesional': ['blackvue-dr770x-2ch-truck', 'blackvue-dr770x-box-pro-truck', 'atlantis-van', 'starline-m13'],
  'Seguridad para moto': ['atlantis-moto-sirena', 'atlantis-moto-max', 'atlantis-moto-max-2025', 'atlantis-moto-maxplus', 'starline-v66'],
  'Radar portátil': ['genevo-max', 'genevo-one-m'],
  'Radar de instalación': ['genevo-pro', 'genevo-pro-2', 'genevo-pro-2-duo'],
  'Protección keyless': ['genevo-protector'],
  'Control de acceso': ['scs-bio-v3', 'starline-bp-06', 'starline-bt-tag'],
  'Sensores para puertas': ['starline-ec-1', 'starline-ms-06-bt'],
  'Bloqueo de arranque': ['igla231', 'igla-kvant', 'igla-alarm'],
  'Protección del puerto OBD': ['igla-obd-block'],
  'Localización GPS': ['atlantis-moto-max', 'atlantis-moto-max-2025', 'atlantis-moto-maxplus', 'atlantis-van', 'starline-m13', 'starline-s9-v2-4g-gps', 'starline-s9-v3-4g-gps', 'starline-b9-v2-pro'],
  'Alarma con inmovilizador': ['starline-e9-mini', 'igla-alarm'],
  'Alarma CAN': ['starline-e9-eco', 'starline-e9-mini'],
  'Dashcam 4G': ['thinkware-t700', 'neoline-pulse-4k-dual'],
  'Cámara dual': ['blackvue-dr770x-2ch', 'blackvue-dr770x-2ch-taxi', 'blackvue-dr770x-2ch-truck', 'finevu-gx1000', 'finevu-gx1000-cloud', 'finevu-gx35-cloud', 'finevu-gx4k', 'navitel-rs2-duo', 'navitel-rs3-duo', 'neoline-flash-2k-dual', 'neoline-g-tech-x62', 'neoline-pulse-4k-dual', 'neoline-smartway-2ch', 'neoline-x-54'],
  'Tres canales': ['blackvue-dr770x-box-3ch', 'blackvue-dr770x-box-pro-truck'],
  'Cámara frontal': ['blackvue-dr770x-1ch', 'blackvue-dr970x-plus-1ch', 'cobra-sc-100', 'neoline-argus-4k', 'neoline-flash-2k', 'neoline-wowcam'],
  'Bicicleta y patinete': ['neoline-c3-pro'],
  'Alimentación para dashcam': ['navitel-smart-box-max', 'neoline-fuse-cord-flash', 'neoline-fuse-cord-wow'],
  'Conectividad en la nube': ['finevu-lte-pro', 'finevu-gx35-cloud', 'finevu-gx1000-cloud'],
  'Señalización de emergencia': ['baliza-v16-dgt'],
};

export const verifiedComplements = [
  {
    accessory: 'neoline-fuse-cord-flash',
    products: ['neoline-flash-2k', 'neoline-flash-2k-dual'],
    source: 'https://neoline.com/es/product-fuse-cord-3pin-for-flash-2k-flash-2k-dual/',
  },
  {
    accessory: 'neoline-fuse-cord-wow',
    products: ['neoline-wowcam', 'neoline-argus-4k'],
    source: 'https://neoline.com/es/product-fuse-cord-3pin-for-argus-4k-wowcam/',
  },
  {
    accessory: 'finevu-lte-pro',
    products: ['finevu-gx35-cloud', 'finevu-gx1000-cloud'],
    source: 'https://voltcanarias.com/producto/finevu-lte-pro/',
  },
  {
    accessory: 'atlantis-moto-sirena',
    products: ['atlantis-moto-max'],
    source: 'https://voltcanarias.com/producto/atlantis-moto-sirena/',
  },
];

export const bundleQuoteMessage = 'Hola, me gustaría pedir presupuesto para {producto}. También me interesan estos productos: ';
