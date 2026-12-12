# Migración de marcas y precios

## Transición de la demo de 36 fichas

El primer despliegue conserva `productEditorial.brand` como texto. Dot
amplió las opciones y la validación del esquema activo con `neoline`,
`finevu`, `cobra`, `jbm` y `atlantis-moto`, junto a los cinco valores
anteriores. El 12 de diciembre de 2026 se verificó la definición activa de
`mkqe6ycf / production`, workspace `default`
(`uEiCUlw9yCHw2QRU8XXQ6P0nWC0fez6KPFKSGARHdts5vZA`). Los 19 borradores
identificados en el CSV pasaron la validación remota y se publicaron por
ID con sus revisiones verificadas.
La demo usa el [registro de precios verificados](precios-lote-36.json)
como fuente transitoria de solo lectura. El esquema remoto de esta fase solo
cambia el campo de marca.

La migración por referencia queda pendiente. Primero deben convivir el campo
de texto `brand` y la referencia `manufacturer`. Crear las marcas con los
mismos identificadores de filtro, rellenar las referencias y comprobar que
cada una conserva la marca histórica correcta. La lectura puede preferir
`manufacturer` y resolver `brand` por el mismo slug durante ese intervalo.
Hacer obligatoria la referencia y retirar el texto solo tras verificar todas
las fichas publicadas y borradores. Mantener los slugs de producto y de marca
para conservar las rutas y los enlaces como `?marca=blackvue`.

## Modelo de destino

Cada ficha referencia una `catalogBrand` mediante `manufacturer`. La marca
tiene nombre visible y slug estable. La compatibilidad se guarda por separado
en `compatibleBrands`. La tienda obtiene los filtros de las marcas presentes
en las fichas del build. Añadir una marca consiste en crearla en Sanity,
asignarla a una ficha y publicar ambos documentos antes de reconstruir.

El slug del producto sigue siendo el de la ficha. Las diez referencias
iniciales conservan identificadores como `blackvue`, de modo que siguen
funcionando las URLs con `?marca=blackvue`. Se conservan el tipo principal y
las categorías de origen verificadas de las 36 fichas. Para ordenar los
restantes, el tipo principal debe reflejar su uso y la compatibilidad puede
tener etiquetas propias. El kit FineVu LTE-PRO es de FineVu aunque incluya un
router Rebel. Una coincidencia de nombre requiere revisión antes de unir
marcas.

[Los precios del lote](precios-lote-36.json) se contrastaron el 12 de diciembre
de 2026 con el importe visible en la ficha y los datos públicos de la tienda.
El modelo guarda céntimos de euro, fecha y fuente. Distingue precio fijo,
«Desde», estimación y precio por variante. El S9 v2, S9 v3 y B9 v2 PRO tienen
una estimación de la tienda con instalación. Para el MS-06 BT, el selector
publicado muestra 72 € para cada color. Cuando falte evidencia, se deja el
campo vacío y la ficha enseña «Consultar precio» por WhatsApp. El SKU del
S9 v2 se contrastó en origen y el registro editorial sigue en presupuesto,
sin enlazar a un producto de compra.

## Aplicación posterior de la migración por referencia

1. Alinear el esquema **activo** de `mkqe6ycf / production` con
   `studio/schema.mjs` por una vía oficial que edite o sustituya la definición
   activa. Comprobar `catalogBrand`, la referencia obligatoria, el precio y
   la retirada de la lista cerrada del campo histórico. El esquema
   administrado por MCP es el que hoy valida los 19 borradores. Desplegar
   solo el descriptor antiguo `_.schemas.default` no acredita el cambio en
   el esquema efectivo.
2. Desde el trabajo de migración por referencia, ejecutar
   `node --env-file=.env scripts/prepare-catalog-migration.mjs` en la raíz.
   Es de solo lectura y escribe la simulación fuera del repositorio.
   Revisar colisiones, revisiones y fuentes, y validar `validacion.ndjson`
   contra el Studio. En la aplicación, crear solo marcas ausentes y aplicar
   únicamente los campos preparados, con guardas de revisión. Conservar
   slug, SKU, fotos y textos. El campo histórico de marca queda oculto
   durante la transición. La lectura temporal por slug exige que exista una
   marca publicada con el mismo identificador.
3. Volver a consultar y validar las 19 fichas en el esquema efectivo, y
   publicar solo esas revisiones de borrador. Comprobar las 36 fichas del
   artefacto con el dataset publicado. Verificar sin sesión precios, fotos y
   filtros, así como los tres destinos sandbox que ya estaban permitidos.

## Revisión posterior de 23 fichas

- **7 con trabajo editorial**. Las seis Genevo se pueden preparar bajo un
  tipo orientado a sus sistemas de detección y protección de radar, con
  Genevo como marca. Para SCS BIO V3, la ficha describe un módulo SCS
  compatible con StarLine. Usar SCS como marca, StarLine como compatibilidad
  y Accesorios como tipo.
- **13 con una decisión comercial pendiente**. Thinkware T700, Atlantis
  Moto Max, Moto Max 2025, Moto Max Plus, Atlantis Van, StarLine E9 ECO,
  E9 Mini, V66, BP-06, BT Tag, EC-1, M13 e IGLA 231 muestran un atributo de
  instalación sin combinaciones verificables. Confirmar qué cubre el precio
  anunciado y si la instalación se presupuesta aparte. Mantener el servicio
  fuera de los selectores de variantes.
- **3 casos reservados**. SIM Alai requiere confirmar su flujo de renovación.
  Atlantis Moto GO! requiere acreditar la ficha y el importe en el catálogo
  público. Sensor de caída requiere contrastar los SKU de 45° y 60°,
  sus importes y la asociación a Thinkware.
