# Voltcanarias

Escaparate Astro estático con contenido editorial de Sanity `mkqe6ycf`, dataset
privado `production`. Conserva las URL `/producto/<slug>/`. GitHub Pages es la
preview temporal bajo `/voltcanarias/`. El build para la raíz del dominio se
genera en `dist-site/`, para el futuro alojamiento estático en SiteGround.

```sh
npm ci
npm run check
npm run build
npm run preview
npm run build:pages
npm run verify:pages
```

El build lee la perspectiva publicada de Sanity. Guarda `SANITY_READ_TOKEN` de
lectura en un `.env` local protegido o usa el secreto `SANITY_DEV_TOKEN` de
GitHub Actions. Node es necesario para la generación, no para el alojamiento
estático. El workflow de Pages comprueba `noindex`, las rutas piloto y la
ausencia del token y que solo se publican los tres enlaces Stripe de prueba autorizados. Para refrescar contenido,
vuelve a generar el sitio después de publicar en Sanity.

Studio es independiente. Ejecuta `npm --prefix studio ci` y `npm run studio`.
Su esquema local sigue apuntando al dataset existente. En esta fase no se
requiere una nueva importación ni se despliega Studio.

## Piloto de compra con instalación

Solo `BLA14X` (BlackVue) y `st009` (padre StarLine) son aptos para compra directa
en pruebas. Conserva los SKU existentes. El modelo `stripePurchase` de Sanity
permite elegir **Compra directa con instalación**, **Solo presupuesto** o
**Agotado**. BlackVue tiene un campo de enlace simple. StarLine usa un campo
por Color, Blanco y Negro. El S9 v2 conserva **Pedir presupuesto**. El WhatsApp
comercial `+34 680 257 204` coincide con la opción de WhatsApp de la web pública.

En local se habilita la compra con `STRIPE_PILOT_LOCAL=1 npm run dev`
y enlaces `https://buy.stripe.com/test_…` válidos. Astro escucha en loopback
por defecto. Los dos enlaces de StarLine tienen que ser distintos. Una ficha
sin enlaces válidos, agotada o con compra deshabilitada sigue visible. En Pages
se usan solo los tres enlaces de `src/data/pages-stripe-pilot.mjs`, con aviso
visible de modo prueba. Astro muestra por separado los precios de catálogo
verificados. Este archivo contiene
URLs públicas del sandbox, sin credenciales. El build de la raíz para SiteGround
mantiene la compra deshabilitada.

Para probar sin publicar cambios editoriales, el entorno local admite
`STRIPE_PILOT_FIXTURES`, un objeto JSON indexado por slug con la misma
estructura que `stripePurchase`. Los ajustes publicados tienen prioridad.
Ejemplo de estructura, con marcadores que debes sustituir en tu entorno local:

```json
{
  "blackvue-dr770x-1ch": {"status":"direct","paymentLink":"<enlace de prueba BlackVue>"},
  "starline-ms-06-bt": {"status":"direct","whitePaymentLink":"<enlace de prueba Blanco>","blackPaymentLink":"<enlace de prueba Negro>"}
}
```

### Configuración en Stripe

1. En un sandbox de Stripe, crea tres Payment Links. Los conceptos deben
   identificar **BlackVue DR770X 1CH con instalación**, **StarLine MS-06 BT
   Blanco con instalación** y **StarLine MS-06 BT Negro con instalación**.
   Usa importes de prueba hasta confirmar los precios con instalación.
2. En cada enlace, fija una unidad y activa la recogida de nombre del cliente
   y teléfono obligatorio. El Checkout alojado recoge el correo. Usa datos
   sintéticos y una tarjeta de prueba de Stripe en el sandbox. Comprueba en
   los detalles de pago que el concepto, el importe y los datos de contacto
   estén disponibles para el dueño.
3. En **After payment**, activa la página de confirmación y añade: «Voltcanarias
   contactará contigo para acordar la cita de instalación. El pago no reserva
   una fecha». Mantén el flujo de confirmación alojado en Stripe.
4. Activa los recibos de pagos correctos en **Settings → Customer emails** y
   configura el aviso de pagos correctos en las preferencias de comunicaciones
   de la cuenta del dueño. Verifica por separado la entrega real de correos.
   Los datos del cliente quedan en Stripe.
5. Si hay que validar vehículo, ubicación o precio antes de cobrar, elige
   **Solo presupuesto**. Si un producto se agota, actualiza Sanity y
   **desactiva también los Payment Links guardados en Stripe**. Una URL antigua
   puede seguir circulando tras ocultar el botón. Si se publica un precio,
   mantenlo alineado con el importe y las condiciones del enlace activo.

Documentación oficial: [personalizar Payment Links](https://docs.stripe.com/payment-links/customize),
[confirmación](https://docs.stripe.com/payment-links/post-payment),
[recibos](https://docs.stripe.com/receipts) y [pruebas](https://docs.stripe.com/testing).

## Inventario y transición futura

`docs/inventario-catalogo.csv` enumera las 59 fichas del
[sitemap](https://voltcanarias.com/sitemap_index.xml), consultadas en solo
lectura el 11 de diciembre de 2026. **Modalidad observada** describe el CTA de
la tienda actual. **Modalidad objetivo** recoge las decisiones para la demo.
Una celda de variantes vacía indica que no consta un selector público
verificable. Los SKU de variantes consignados aparecen en las fichas públicas
de origen y no se usan como claves del nuevo piloto.

La demo también incluye BlackVue DR770X 2CH, DR770X BOX 3CH y DR970X PLUS 1CH
en modalidad de presupuesto. Las fichas conservan sus slugs, usan el tipo
Dashcams en el filtro y recogen en el contenido editorial las categorías de
origen [Dashcam](https://voltcanarias.com/categoria-producto/dashcam/) y
[Seguridad](https://voltcanarias.com/categoria-producto/seguridad/).

La [simulación del catálogo restante](docs/revision-importacion-catalogo.csv)
registra por ficha las categorías de origen, los filtros previstos y los
bloqueos detectados. La demo incluye las 11 fichas listas de esa revisión,
agrupadas por tipo y en modalidad de presupuesto.

WordPress y WooCommerce de producción quedan fuera de esta fase. Antes de
retirar WooCommerce, conserva su historial de pedidos y confirma si sigue
activo el flujo de renovación de SIM. El inventario no implica migración.

La [transición de marcas](docs/migracion-catalogo.md) conserva los
identificadores del filtro. Los precios de este lote se leen del
[registro de precios verificados](docs/precios-lote-36.json).
