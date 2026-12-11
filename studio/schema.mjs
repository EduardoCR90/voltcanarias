const field = (name, type, title, extra = {}) => ({ name, type, title, ...extra });
const alt = field('alt', 'string', 'Texto alternativo');
const label = field('label', 'string', 'Nombre de la vista');
const image = (name, title) => field(name, 'image', title, { fields: [alt] });
const strings = (name, title) => field(name, 'array', title, { of: [{ type: 'string' }] });
const sourceUrl = field('sourceUrl', 'url', 'URL de origen', { readOnly: true });

export const documents = [
  {
    name: 'brandSettings', type: 'document', title: 'Marca y contacto',
    fields: [
      field('title', 'string', 'Nombre'), field('location', 'string', 'Ubicación'),
      field('description', 'text', 'Descripción'), field('email', 'string', 'Correo público'),
      field('phone', 'string', 'Teléfono internacional'), field('phoneLabel', 'string', 'Teléfono visible'),
      image('logo', 'Logotipo'), image('symbol', 'Símbolo'), sourceUrl,
    ],
  },
  {
    name: 'home', type: 'document', title: 'Portada',
    fields: [
      field('title', 'string', 'Título'), field('titleAccent', 'string', 'Final del título'),
      field('intro', 'text', 'Introducción'), field('solutionsIntro', 'text', 'Introducción a soluciones'),
      strings('benefits', 'Ventajas'), image('heroImage', 'Imagen principal'),
      field('services', 'array', 'Soluciones', { of: [{ type: 'object', fields: [field('title', 'string', 'Título'), field('description', 'text', 'Descripción')] }] }),
      field('contactTitle', 'string', 'Título de contacto'),
      field('contactText', 'text', 'Texto de contacto'), image('contactImage', 'Foto de contacto'),
      field('featuredProduct', 'reference', 'Producto destacado', { to: [{ type: 'productEditorial' }] }),
      sourceUrl,
    ],
  },
  {
    name: 'blogSettings', type: 'document', title: 'Portada del blog',
    fields: [field('title', 'string', 'Título'), sourceUrl],
  },
  {
    name: 'post', type: 'document', title: 'Artículo',
    fields: [
      field('title', 'string', 'Título'),
      field('slug', 'slug', 'Slug', { options: { source: 'title' } }),
      field('publishedAt', 'datetime', 'Fecha de publicación'),
      image('cover', 'Imagen de portada'),
      field('body', 'array', 'Contenido', { of: [
        { type: 'block' },
        { type: 'image', fields: [alt, field('caption', 'string', 'Pie de foto')] },
        { type: 'object', name: 'videoLink', title: 'Enlace de vídeo', fields: [field('url', 'url', 'URL')] },
      ] }),
      sourceUrl,
    ],
  },
  {
    name: 'productEditorial', type: 'document', title: 'Ficha editorial de producto',
    fields: [
      field('title', 'string', 'Título original'),
      field('slug', 'slug', 'Slug', { options: { source: 'title' } }),
      field('brand', 'string', 'Marca', { options: { list: [{ title: 'BlackVue', value: 'blackvue' }, { title: 'StarLine', value: 'starline' }, { title: 'IGLA', value: 'igla' }, { title: 'Navitel', value: 'navitel' }, { title: 'Thinkware', value: 'thinkware' }] } }),
      field('productType', 'string', 'Tipo', { options: { list: [{ title: 'Dashcams', value: 'dashcams' }, { title: 'Alarmas', value: 'alarmas' }, { title: 'Antirrobo', value: 'antirrobo' }, { title: 'Accesorios', value: 'accesorios' }] } }),
      field('summary', 'text', 'Resumen'),
      field('gallery', 'array', 'Fotos', { of: [{ type: 'image', fields: [alt, label] }] }),
      strings('description', 'Descripción'), strings('features', 'Características'),
      field('specs', 'array', 'Especificaciones', { of: [{ type: 'object', fields: [label, field('value', 'string', 'Valor')] }] }),
      field('purchaseMode', 'string', 'Recorrido comercial', { options: { list: [
        { title: 'Compra simple', value: 'simple' }, { title: 'Compra con variantes', value: 'variable' },
        { title: 'Pedir presupuesto', value: 'quote' },
      ] } }),
      field('sku', 'string', 'SKU comercial', { description: 'Única referencia a WooCommerce. Solo se habilita al confirmar una coincidencia exacta y única.' }),
      sourceUrl,
    ],
  },
];
