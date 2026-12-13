# Decisiones sobre precios finales

Base de 56 fichas y 57 líneas comerciales. La [matriz](precios-instalados-56.csv)
conserva el importe y modalidad observados junto al precio final autorizado.
Edu confirmó el 13 de diciembre de 2026 que el importe público de producción
se adopta como final y que, si hay opciones, se usa la que incluye instalación.

Quedan 53 precios finales. Las cinco estimaciones conservan su importe como
precio fijo por decisión de Edu. Se mantienen las condiciones ya aprobadas de
instalación y configuración. Las variantes Blanco `st009-1` y Negro `st009-2`
del MS-06 BT quedan a 72,00 € cada una con instalación.

## Totales instalados pendientes

Woo y la ficha pública presentan un solo importe por modelo, sin opción
instalada. La descripción excluye expresamente el servicio de instalación.

| Modelo | SKU | Precio publicado del equipo | Importe que falta confirmar |
|---|---|---:|---|
| Genevo PRO | `gn003` | 1.299,00 € | Total con instalación |
| Genevo PRO 2 | `gn004` | 1.499,00 € | Total con instalación |
| Genevo PRO 2 DUO | `gn005` | 1.999,00 € | Total con instalación |

La demo pública conserva su despliegue actual hasta completar esos importes y
verificar el Payment Link de prueba real del T700.

## Checkout de prueba del Thinkware T700

Crear un **Payment Link en modo prueba** en Stripe para «Thinkware T700 con
instalación», SKU `th001`, con un cargo único de **518,00 EUR** y cantidad
fija 1. Comprobar que el checkout muestre 518,00 € como total, sin recargos
ni descuentos adicionales. Mantener el aviso de que la cita de instalación
se acuerda después del pago. Proporcionar el enlace público
`https://buy.stripe.com/test_…` para configurar
[pages-t700-pilot.mjs](../src/data/pages-t700-pilot.mjs). Este enlace de
prueba es público por diseño. Las credenciales de Stripe permanecen en
Stripe. Para verificar también el registro en Payments, hace falta acceso
autorizado al Dashboard de trabajo en modo prueba.

Los tres [enlaces de prueba anteriores](../src/data/pages-stripe-pilot.mjs)
quedan archivados en el mismo archivo. El selector de Pages de esta fase
solo habilita el enlace del T700. Los presupuestos de varios productos
siguen por WhatsApp. El workflow queda condicionado a 56 precios finales y
un único enlace de prueba. Consultar el [inventario de enlaces
candidatos de producción](stripe-produccion-por-sku.csv) antes de activar
cualquier compra real.
