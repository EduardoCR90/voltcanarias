# Decisiones sobre precios finales

Base de 56 fichas y 57 líneas comerciales. Los importes de catálogo y los
instalados se distinguen en la [matriz](precios-instalados-56.csv). Para las
45 fichas cuya condición quedaba pendiente se contrastó el importe visible
con Woo Store API el 13 de diciembre de 2026. Las 11 confirmadas conservan
los importes y condiciones de instalación ya aprobados.

Para fijar un precio, registrar el total definitivo en euros, la condición
de instalación o de instalación y configuración, y la confirmación que lo
respalda. Para accesorios sin montaje, confirmar expresamente si «No
requiere instalación» es la condición correcta.

## Cinco importes orientativos

Se necesita un total fijo por SKU. La instalación confirmada en una
estimación no sustituye la aprobación del importe final.

- **STARLINE B9 v2 PRO** · `st014` · 1.500,00 € orientativos.
- **STARLINE S9 V3 4G GPS** · `st013` · 1.249,00 € orientativos.
- **STARLINE S9 v2 4G GPS** · `st003` · 999,00 € orientativos.
- **STARLINE E9 ECO** · `st007` · 699,00 € orientativos.
- **STARLINE E9 V3 MINI 2** · `st001` · 649,00 € orientativos.

## Tres importes que excluyen instalación

Se necesita el total definitivo con instalación.

- **GENEVO PRO** · `gn003` · 1.299,00 € de equipo.
- **GENEVO PRO 2** · `gn004` · 1.499,00 € de equipo.
- **GENEVO PRO 2 DUO** · `gn005` · 1.999,00 € de equipo.

## Un producto con precio por variante

**StarLine MS-06 BT** · SKU padre `st009`. Woo muestra 72,00 € para Blanco `st009-1` y Negro `st009-2`. Confirmar el total y la condición de instalación de cada color.

## 36 importes con alcance de instalación sin definir

Confirmar si el importe observado cubre la instalación, si el producto no requiere montaje o si corresponde indicar otro total.


### Atlantis Moto

- SIRENA ACÚSTICA PARA MOTO · `th003` · 39,90 €.

### BlackVue

- BLACKVUE DR770X 2CH IR TAXI-VTC-SP · `BLA14X2chTAXI` · 438,00 €.
- BLACKVUE DR770X 2CH TRUCK · `BLA14X2chTRUCK` · 595,00 €.
- BLACKVUE DR770X BOX PRO TRUCK · `BLA770XBPT` · 684,00 €.
- BLACKVUE DR770X 1CH · `BLA14X` · 294,00 €.
- BLACKVUE DR770X 2CH · `BLA14X2ch` · 412,00 €.
- BLACKVUE DR770X BOX 3CH · `BLA15X` · 589,90 €.
- BLACKVUE DR970X PLUS 1CH · `DR970X1CH` · 433,00 €.

### Cobra

- COBRA SC-100 · `COBRA-SC100` · 124,00 €.

### FineVu

- FINEVU GX1000 · `FINEVU-GX1000` · 379,00 €.
- FINEVU GX1000 Cloud · `FINEVU-GX1000-CLOUD` · 389,00 €.
- FINEVU GX35 CLOUD · `FINEVU-GX35-CLOUD` · 379,00 €.
- FINEVU GX4K · `FINEVU-GX4K` · 399,00 €.
- FINEVU LTE-PRO · `FINEVU-LTE-PRO` · 69,95 €.

### Genevo

- GENEVO MAX · `gn001` · 560,00 €.
- GENEVO ONE M · `gn002` · 490,00 €.
- GENEVO PROTECTOR · `gen001` · 1.900,00 €.

### IGLA

- IGLA ALARM · `ig002` · 720,00 €.
- IGLA KVANT · `ig004` · 349,00 €.
- IGLA OBD BLOCK · `ig003` · 259,00 €.

### JBM

- Baliza V16 con Geolocalización Conectada con la DGT · `54735` · 36,90 €.

### Navitel

- NAVITEL RS2 DUO · `SCS-RS2DUO` · 130,00 €.
- NAVITEL RS3 DUO · `SCS-NVRS3DUO` · 179,00 €.
- NAVITEL SMART BOX MAX · `SCS-NVSMARTBOXMAX` · 19,00 €.

### Neoline

- NEOLINE ARGUS 4K · `NE-ARGUS4K` · 180,00 €.
- NEOLINE C3 PRO · `NEC3PRO` · 159,00 €.
- NEOLINE FLASH 2K · `NE-FLASH2K` · 129,00 €.
- NEOLINE FLASH 2K DUAL · `NE-FLASH2K.2CH` · 179,00 €.
- NEOLINE G-TECH X62 · `GTECHX62` · 179,00 €.
- NEOLINE PULSE 4K DUAL · `NE-PULSE4KDUAL` · 369,00 €.
- NEOLINE SMARTWAY 2CH · `NESMARTWAY` · 189,00 €.
- NEOLINE WOWCAM · `NE-WOWCAM` · 59,00 €.
- NEOLINE X-54 · `NEX54` · 299,00 €.
- NEOLINE FUSE CORD FLASH · `NEPARKINGTIPOC` · 24,90 €.
- NEOLINE FUSE CORD WOW · `NEFUSECORDWOW` · 24,90 €.

### SCS

- SCS BIO V3 · `BIO V-3` · 350,00 €.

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
