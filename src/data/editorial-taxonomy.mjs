export const gpsUse = 'localizacion-gps';

export const productUses = [
  { title: 'Localización GPS', value: gpsUse },
];

export const postTopics = {
  iluminacion: 'Iluminación',
  'tecnologia-del-vehiculo': 'Tecnología del vehículo',
  antirrobo: 'Antirrobo',
};

/** @param {string | null | undefined} topic */
export function postTopicLabel(topic) {
  return topic && Object.hasOwn(postTopics, topic)
    ? postTopics[/** @type {keyof typeof postTopics} */ (topic)]
    : undefined;
}
