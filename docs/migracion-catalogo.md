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

## Fase 2 · Marca por referencia

El Studio versionado incorpora el documento `catalogBrand` con nombre y
slug, y la referencia `productEditorial.brandRef`. El selector de la ficha
permite publicar con `brandRef` y deja el texto `brand` como respaldo
durante la transición. La compatibilidad se registra en
`compatibleBrandRefs`. Astro da prioridad a la referencia y deriva las
opciones del filtro de sus fichas publicadas. El slug de producto y los slugs
de marca se conservan, incluidos los enlaces con `?marca=blackvue`.

### Aplicación

1. Registrar el tipo `catalogBrand` y ambos campos de referencia en el
   esquema que valida publicaciones de `mkqe6ycf / production`. Comprobar
   el resultado con `get_schema`. El descriptor activo sigue siendo el
   administrado por MCP. El paquete del Studio y el descriptor legado
   `_.schemas.default` por sí solos no acreditan el cambio.
2. Ejecutar `node --env-file=.env scripts/plan-brand-ref-migration.mjs`.
   El plan de solo lectura identifica las marcas ausentes y las 36 fichas
   por ID, con la revisión de cada ficha por completar. Un borrador
   concurrente, un slug duplicado o una referencia incoherente detiene
   el plan. Revisar la simulación antes de usarla.
3. Validar y publicar solo las nuevas marcas necesarias. Releer las 36
   revisiones, añadir `brandRef` solo donde falte y validar las fichas
   afectadas con el esquema activo antes de publicarlas. Conservar
   `brand`, el ID y el slug. Volver a ejecutar el plan para confirmar que
   detecta cero altas y cero referencias por completar.
4. En Studio crear una marca de prueba y asociarla a una ficha controlada
   sin añadirla a la lista de rutas de Pages. Comprobar en una reconstrucción
   aislada que aparece en el filtro y probar una ficha sin `brand`. Verificar
   en Pages que hay exactamente 36 fichas y que los filtros vacíos quedan
   excluidos. La retirada de `brand` queda para una fase posterior.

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
