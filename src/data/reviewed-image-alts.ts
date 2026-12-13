// Reviewed fallbacks for these specific assets until the alt fields are published.
const alts: Record<string, string> = {
  e695ec2c76e46bab8ab8365d4fe384d448b6d35f: 'Vista frontal de un Toyota azul en el taller.',
  '9de842dfa4e64e40986d29f3e83ecf07bb35e6fc': 'Dos coches estacionados uno junto al otro, vistos de frente.',
  '1abc39bad704928677f4bb3d3e08c79be0d2004b': 'Ilustración de un coche con datos binarios superpuestos y una llave en primer plano.',
  '90982c61b3e9ad0f21badd26bd929e0d2497c8da': 'Primer plano del faro delantero de un coche azul.',
  '50a9d637ce9f384336581abf3e949d823b162499': 'Faro encendido con una línea horizontal de luz LED.',
  f663aa35c7829e361869af69903aa5c228a4d80e: 'Persona con pasamontañas negro.',
  '5b37f4f5533e2f2903461845d7b537a4906d3e05': 'Una persona manipula con una herramienta la manilla de un coche.',
  '3b4523d0bb2756e18c5eccdff59f806d19e98d91': 'Gráfico de 2020 sobre robos en España. Indica 120 coches al día y 42.000 al año.',
  '9658b2ee5d73f182efad12493e079d640239b02a': 'Kit antirrobo IGLA con la caja, módulos y cableado.',
  '2128e20a84af9ce80d08bd20d8f5826646b0f5e7': 'Thinkware T700 vista de frente, con el objetivo a la derecha.',
  '38c9e07e0c822381b61a955a1bf1c0ad2756ae75': 'Vista de la cara inferior y del lateral de la Thinkware T700.',
  f1e4649481b3d4a59ba79c8036df65c2481fb530: 'Vista frontal en ángulo de la Thinkware T700 sobre fondo blanco.',
  e8dc6793993109443b6734a73542dba92d126ef9: 'Thinkware T700 montada en la parte superior del parabrisas.',
};

export function reviewedImageAlt(src: string) {
  const asset = src.match(/^https:\/\/cdn\.sanity\.io\/images\/mkqe6ycf\/production\/([\da-f]+)-/i)?.[1];
  return asset ? alts[asset] : undefined;
}
