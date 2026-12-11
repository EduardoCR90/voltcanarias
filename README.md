# Voltcanarias · Fase 2

Astro + TypeScript sobre el proyecto de la fase 1. Usa Node.js 24 en la preview. El proyecto de Sanity es `mkqe6ycf` y su único dataset, `production`, es privado.

## Preview y Studio

```sh
npm ci
npm --prefix studio ci
npm run build:studio
npm run check
npm run build
HOST=0.0.0.0 PORT=3000 npm start
```

En el escritorio Cloud, abre `http://localhost:3000/` para el sitio y `http://localhost:3000/studio/` para Studio. El portal HTTP de Codex requiere acceso al entorno. Studio requiere una cuenta autorizada en el proyecto Sanity. Para permitir otro origen local, añade solo ese origen con credenciales en la configuración CORS del proyecto. Ningún Studio se ha desplegado con Sanity Hosting.

Para compilar la preview detrás del proxy HTTPS de Cloud, configura `VOLTCANARIAS_PREVIEW_HOST` con el hostname exacto del portal, sin esquema. Pásalo también a `npm run watch:editorial` si usas la regeneración. Astro solo admite ese hostname para `X-Forwarded-Host` y mantiene activa la comprobación de origen en el POST del carrito.

Guarda la configuración mediante secretos del entorno o en un `.env` local con permisos `0600`, excluido de Git. Usa `.env.example` como lista de variables y un token **Viewer** de Sanity para Astro. Los tokens de lectura y escritura quedan fuera de Studio y del código cliente. Si la máquina exige un proxy de salida para Node.js, arranca los procesos con `NODE_USE_ENV_PROXY=1`.

## Editorial

Sanity gestiona marca y contacto, portada, blog y las fichas del piloto. Las fotos y textos proceden de las páginas públicas del sitio original. Los archivos de imagen de Sanity usan su CDN y solo contienen material que ya era público en el sitio original. El dataset privado contiene exclusivamente contenido editorial y una referencia comercial por ficha.

```sh
npm run import:editorial
# Aplicar solo con un token con permisos de escritura inyectado en el proceso.
npm run import:editorial -- --apply
```

El origen se consulta en lectura. La primera orden revisa el contenido sin mutaciones. La segunda utiliza `SANITY_PROJECT_ID` y `SANITY_WRITE_TOKEN` del entorno y opera en `production`. Conserva todos los documentos y borradores existentes, incluidos los que ya usan un slug del piloto. Reutiliza los assets por URL de procedencia o hash. Si el origen cambia, revisa el contenido antes de editar el documento existente en Studio.

Inicio, el índice del blog y sus artículos se prerenderizan. Ejecuta `npm run watch:editorial` junto a `npm start` para regenerarlos al detectar revisiones publicadas de marca, portada, blog y producto destacado. El proceso comprueba Sanity cada 15 segundos, construye en una carpeta temporal y reemplaza los HTML de manera atómica por archivo. Para una regeneración puntual, usa `npm run regenerate:editorial`. Tienda y fichas consultan la perspectiva publicada de Sanity y WooCommerce bajo demanda. Sus respuestas incluyen `Cache-Control: no-store`.

## WooCommerce temporal

El adaptador admite solo `https://eduardoc72.sg-host.com`. Los SKU de origen son `BLA14X` y `st009`; son candidatos hasta demostrar correspondencia única en el catálogo temporal. El S9 v2 usa el recorrido de presupuesto sin SKU ni acción de carrito.

1. Confirma la instalación temporal en el administrador de WordPress y la página de carrito asignada en WooCommerce. Hasta entonces, deja `WOO_CART_URL` vacía.
2. Crea una clave REST de **solo lectura** para la cuenta de integración y configura `WOO_REST_KEY` y `WOO_REST_SECRET` en los secretos del servidor. Si el host está protegido, conserva la protección y habilita acceso autorizado para el servidor y, por separado, para la sesión del navegador. La clave REST autentica WooCommerce, no la protección adicional del host.
3. Revisa catálogo, precios mostrados por Store API, stock y atributos. Reutiliza los artículos existentes por coincidencia exacta y única de SKU. Si faltan y el sitio y los permisos están confirmados, crea solo las dos fichas piloto desde el administrador temporal. Crea dos variaciones con opciones concretas, valores distinguibles y sus propios precios y stock de prueba. Verifica qué configuración de impuestos representa el IGIC y la zona de envío en WooCommerce.
4. Una vez verificada la ruta de carrito con el navegador, configura la URL canónica completa en `WOO_CART_URL` y reinicia el proceso Astro para cargar secretos. El formulario verifica de nuevo el SKU, el stock, el precio y la pertenencia de la opción seleccionada antes de redirigir al carrito temporal. WooCommerce resuelve el ID de la variante seleccionada y calcula impuestos y envío. Si falta señal comercial válida, el control queda desactivado. Los cambios comerciales posteriores al alta se leen en cada solicitud.

En la primera revisión, la Store API estaba accesible pero el catálogo público estaba vacío y la API REST de gestión exigía autorización. En la revisión del 11 de diciembre de 2026, ambas APIs y `/carrito/` devolvieron HTML con un desafío de SiteGround (`202`, `/.well-known/sgcaptcha/`) desde Cloud. Para permitir lectura desde Astro, el hosting debe confirmar un acceso servidor a servidor acotado al host temporal y a las consultas GET de productos de REST y Store API, con una identidad autorizada y manteniendo el CAPTCHA de la navegación. La sesión de navegador debe poder ver la página funcional del carrito, que puede seguir cubierta por «Próximamente» aunque esté publicada y asignada.

## URLs y redirecciones propuestas

Se conservan `/`, `/blog/`, `/tienda/`, las tres URL de artículos del sitemap y las fichas `/producto/blackvue-dr770x-1ch/`, `/producto/starline-ms-06-bt/` y `/producto/starline-s9-v2-4g-gps/`. El sitemap de productos incluye 59 fichas y la tienda. Solo se han incorporado las tres fichas del piloto.

| Ruta original | Destino a revisar antes del cambio de dominio |
| --- | --- |
| `/contacto/` | `/#asesoramiento`, si se retira la página y se confirma el recorrido definitivo |
| `/categoria-producto/dashcam/` | `/tienda/?tipo=dashcams` |
| `/categoria-producto/alarmas/` | `/tienda/?tipo=alarmas` |
| `/categoria-producto/accesorios/` | `/tienda/?tipo=accesorios` |
| `/categoria-producto/starline/` | `/tienda/?marca=starline` |

Las equivalencias de categorías requieren que el catálogo objetivo esté publicado y que las agrupaciones coincidan antes de activar redirecciones. Las fichas restantes, archivos de etiquetas y contenido legal requieren inventario y decisión específica. Carrito, cuenta y checkout quedan en WooCommerce. En esta fase las redirecciones se documentan solamente.

Fuentes: [Voltcanarias](https://voltcanarias.com/), [inventario XML](https://voltcanarias.com/sitemap_index.xml), [WordPress temporal](https://eduardoc72.sg-host.com/).

## Preview pública temporal en GitHub Pages

El workflow `.github/workflows/pages.yml` publica el artefacto `dist-pages/` bajo
`/voltcanarias/`. Configura `SANITY_READ_TOKEN` como secreto de Actions con
permiso de lectura para el proyecto `mkqe6ycf`. El build lee la perspectiva
publicada del dataset privado `production` y verifica el artefacto antes de
subirlo. El token se usa en el paso de generación y comprobación.

```sh
npm run build:pages
npm run verify:pages
PAGES_PREVIEW=1 npm run preview
```

La preview incluye solo las tres fichas del piloto y está marcada `noindex`.
Los enlaces de compra llevan a SiteGround, donde se mantienen el CAPTCHA y
«Próximamente». El Studio y el endpoint de carrito quedan fuera del artefacto.
`npm run build` conserva el comportamiento Node del entorno privado.
