# Decisiones sobre precios finales

Base de 56 fichas y 57 líneas comerciales. La [matriz](precios-instalados-56.csv)
conserva el importe y modalidad observados junto al precio final autorizado.
Edu confirmó el 13 de diciembre de 2026 que el importe público de producción
se adopta como final y que, si hay opciones, se usa la que incluye instalación.

Quedan 56 precios finales. Las cinco estimaciones conservan su importe como
precio fijo por decisión de Edu. Se mantienen las condiciones ya aprobadas de
instalación y configuración. Las variantes Blanco `st009-1` y Negro `st009-2`
del MS-06 BT quedan a 72,00 € cada una con instalación.

## Totales instalados Genevo aprobados

Edu confirmó estos tres precios con instalación incluida y sin suplemento.
El precio observado en Woo queda como evidencia de origen.

| Modelo | SKU | Precio final con instalación |
|---|---|---:|
| Genevo PRO | `gn003` | 1.299,00 € |
| Genevo PRO 2 | `gn004` | 1.499,00 € |
| Genevo PRO 2 DUO | `gn005` | 1.999,00 € |

## Checkout de prueba del Thinkware T700

El [Payment Link de prueba del T700](../src/data/pages-t700-pilot.mjs) usa
el precio de catálogo de **518,00 EUR** con instalación. Para comprobar un
pago de prueba en Payments, hace falta acceso autorizado al Dashboard de
Stripe en modo prueba.

Los tres [enlaces de prueba anteriores](../src/data/pages-stripe-pilot.mjs)
quedan archivados en el mismo archivo. El selector de Pages de esta fase
solo habilita el enlace del T700. Los presupuestos de varios productos
siguen por WhatsApp. El workflow queda condicionado a 56 precios finales y
un único enlace de prueba. Consultar el [inventario de enlaces
candidatos de producción](stripe-produccion-por-sku.csv) antes de activar
cualquier compra real.
