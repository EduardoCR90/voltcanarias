import { transitionBrands } from '../src/data/brands-transition.mjs';
import { postTopics, productUses } from '../src/data/editorial-taxonomy.mjs';

const field = (name, type, title, extra = {}) => ({ name, type, title, ...extra });
const alt = field('alt', 'string', 'Texto alternativo');
const label = field('label', 'string', 'Nombre de la vista');
const image = (name, title) => field(name, 'image', title, { fields: [alt] });
const strings = (name, title) => field(name, 'array', title, { of: [{ type: 'string' }] });
const sourceUrl = field('sourceUrl', 'url', 'URL de origen', { readOnly: true });
const catalogBrandTarget = { to: [{ type: 'catalogBrand' }] };
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const documents = [
  {
    name: 'catalogBrand', type: 'document', title: 'Marca del catálogo',
    fields: [
      field('name', 'string', 'Nombre visible', { validation: (rule) => rule.required().min(1) }),
      field('slug', 'slug', 'Identificador de filtro', {
        description: 'Usa minúsculas y guiones. El identificador se conserva después de publicar.',
        options: { source: 'name' },
        validation: (rule) => rule.required().custom(async (value, { document, getClient }) => {
          if (!value?.current || !slugPattern.test(value.current)) return 'Usa letras minúsculas, números y guiones.';
          const id = document?._id?.replace(/^drafts\./, '');
          if (!id) return true;
          const publishedSlug = await getClient({ apiVersion: '2025-02-19' })
            .withConfig({ perspective: 'published', useCdn: false })
            .fetch('*[_id == $id][0].slug.current', { id });
          return !publishedSlug || publishedSlug === value.current || 'Conserva el identificador de la marca publicada.';
        }),
      }),
    ],
  },
  {
    name: 'brandSettings', type: 'document', title: 'Marca y contacto',
    fields: [
      field('title', 'string', 'Nombre'), field('location', 'string', 'Ubicación'),
      field('description', 'text', 'Descripción'), field('email', 'string', 'Correo público'),
      field('phone', 'string', 'Teléfono internacional'), field('phoneLabel', 'string', 'Teléfono visible'),
      field('adviceMessage', 'text', 'Mensaje de asesoramiento por WhatsApp'),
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
      strings('installationSteps', 'Pasos para acordar la instalación'),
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
      field('topic', 'string', 'Tema', {
        options: { list: Object.entries(postTopics).map(([value, title]) => ({ title, value })) },
        validation: (rule) => rule.custom((value) => !value || Object.hasOwn(postTopics, value) || 'Selecciona un tema de la lista.'),
      }),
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
      field('brand', 'string', 'Marca anterior', {
        hidden: true,
        readOnly: true,
        options: { list: Object.entries(transitionBrands).map(([value, title]) => ({ title, value })) },
      }),
      field('brandRef', 'reference', 'Marca del producto', {
        ...catalogBrandTarget,
        validation: (rule) => rule.custom((value, { document }) =>
          Boolean(value?._ref || Object.hasOwn(transitionBrands, document?.brand ?? '')) || 'Selecciona la marca del producto.'),
      }),
      field('compatibleBrandRefs', 'array', 'Marcas compatibles', {
        of: [{ type: 'reference', ...catalogBrandTarget }],
        validation: (rule) => rule.unique(),
      }),
      field('productType', 'string', 'Tipo', { options: { list: [{ title: 'Dashcams', value: 'dashcams' }, { title: 'Alarmas', value: 'alarmas' }, { title: 'Antirrobo', value: 'antirrobo' }, { title: 'Accesorios', value: 'accesorios' }, { title: 'Sistemas Genevo', value: 'genevo' }] } }),
      field('uses', 'array', 'Usos en la tienda', {
        description: 'Marca Localización GPS si el equipo sirve para consultar la posición del vehículo en remoto. Que registre GPS durante un trayecto no basta.',
        of: [{ type: 'string' }],
        options: { list: productUses },
        validation: (rule) => rule.unique().custom((values) => !values || values.every((value) =>
          productUses.some((option) => option.value === value)) || 'Selecciona usos de la lista.'),
      }),
      field('summary', 'text', 'Resumen'),
      field('gallery', 'array', 'Fotos', { of: [{ type: 'image', fields: [alt, label] }] }),
      strings('description', 'Descripción'), strings('features', 'Características'),
      field('specs', 'array', 'Especificaciones', { of: [{ type: 'object', fields: [label, field('value', 'string', 'Valor')] }] }),
      field('purchaseMode', 'string', 'Modo histórico', { readOnly: true, description: 'El S9 v2 conserva el recorrido de presupuesto.' }),
      field('sku', 'string', 'SKU comercial', { description: 'Conserva el SKU existente. StarLine usa el SKU del padre.' }),
      field('stripePurchase', 'object', 'Compra y disponibilidad', {
        description: 'Si se agota, actualiza este estado y desactiva los enlaces en Stripe. Si hay que validar vehículo, ubicación o precio, usa presupuesto.',
        fields: [
          field('status', 'string', 'Estado', {
            initialValue: 'quote',
            options: { list: [
              { title: 'Compra directa con instalación', value: 'direct' },
              { title: 'Solo presupuesto', value: 'quote' },
              { title: 'Agotado', value: 'sold-out' },
            ] },
            validation: (rule) => rule.required(),
          }),
          field('paymentLink', 'url', 'Payment Link de prueba · BlackVue'),
          field('whitePaymentLink', 'url', 'Payment Link de prueba · StarLine Blanco'),
          field('blackPaymentLink', 'url', 'Payment Link de prueba · StarLine Negro'),
        ],
      }),
      sourceUrl,
    ],
  },
];
