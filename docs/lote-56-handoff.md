# Handoff de las 20 fichas aprobadas

Esta rama amplía la demo de 36 a 56 fichas. Aplica al proyecto `mkqe6ycf`,
dataset `production`. Dot se encarga de Sanity. Codex integra esta rama
en `main` y verifica Pages después de la confirmación de Dot. La rama de
handoff queda fuera del disparador automático de Pages.

## Alcance de Sanity

- Crear solo las marcas ausentes `volt-catalog-brand-genevo`,
  `volt-catalog-brand-scs` y `volt-catalog-brand-thinkware`.
- Crear y publicar por ID las 20 fichas de
  [lote-56-editorial.json](lote-56-editorial.json). Todas tienen modo
  `quote`. SCS BIO V3 pertenece a SCS y referencia a StarLine en
  `compatibleBrandRefs`. Las seis Genevo tienen el tipo `genevo`.
- Excluir `atlantis-moto-go`, `atlantis-moto-sensorcaida` y
  `alai-secure-tarjeta-sim`. Las 36 fichas existentes quedan fuera de
  las escrituras. Las etiquetas, los relacionados y el mensaje de
  presupuesto conjunto se editan en
  [catalog-labels.mjs](../src/data/catalog-labels.mjs).
- El importe y la condición se leen de la sección `price` de la ficha
  en el manifiesto. El JSON contiene la URL, el importe visible y la fecha
  de comprobación. Es información de catálogo para Astro. Los tres enlaces
  de prueba siguen en su configuración actual.

## Procedimiento para Dot

1. Confirmar con `get_schema` sin selectores que el schema activo
   acepta el nuevo valor `genevo` en la lista de `productType`.
   [El Studio versionado](../studio/schema.mjs) añade esa opción.
   Si el esquema activo no la admite, desplegar la actualización del Studio
   por la vía autorizada y volver a comprobar el descriptor autoritativo
   antes de crear fichas. Conservar las reglas de marca por referencia.
2. Consultar en perspectiva `raw` los IDs, slugs, SKU y URLs de origen de las
   20 fichas y los IDs y slugs de las marcas. Buscar colisiones en publicados,
   borradores y releases. Reutilizar una marca publicada si el slug y nombre
   coinciden con la marca verificada, y resolver la referencia al ID de ese
   documento. Detenerse ante cualquier coincidencia contradictoria o edición
   ajena. Guardar la revisión de las 36 fichas publicadas antes de aplicar
   cambios para comparar al final.
3. Resolver los 35 activos de `images` por SHA-1. El manifiesto identifica
   tres reutilizables en la lectura inicial. Comprobar la huella y URL de
   origen y reutilizar el activo idéntico. Subir solo los archivos ausentes,
   conservar la atribución de origen y volver a leer sus huellas. Si una URL
   ya identifica contenido distinto, detener esa alta y devolver el conflicto.
4. Validar y publicar solo las nuevas marcas necesarias. Crear los borradores
   exactos de `products[].content`. En cada borrador, incorporar
   `products[].gallery`, retirar de cada foto la clave de trabajo `url` y
   asignar `asset: {_type: "reference", _ref: "<ID del activo resuelto>"}`.
   Conservar `alt`, `label` y `_key`. Las secciones `price`,
   `visiblePrice`, `sourceCategories` y `images` son evidencia de trabajo.
5. Validar remotamente los 20 borradores contra el esquema activo. Publicar
   únicamente ese conjunto por ID y con las revisiones que pasaron la
   validación. Si falla un documento, mantener el lote en borrador y devolver
   el ID y el campo. Tras publicar, verificar los 20 IDs, las referencias de
   marca, las fotos, la compatibilidad SCS/StarLine, los slugs y las 36
   revisiones de partida. Confirmar en este hilo el resultado para activar
   el despliegue. Una repetición con el mismo lote debe detectar cero altas.

## IDs e importes del lote

Los importes se cotejaron el 13 de diciembre de 2026 con la ficha pública y
Woo Store API. E9 ECO y E9 Mini declaran expresamente que el importe es una
estimación. Las condiciones de instalación de las 13 fichas vienen de la
confirmación del propietario.

| ID en Sanity | Importe | Condición junto al precio |
|---|---:|---|
| `volt-product-genevo-max` | 560,00 € |  |
| `volt-product-genevo-one-m` | 490,00 € |  |
| `volt-product-genevo-pro` | 1.299,00 € | Instalación no incluida |
| `volt-product-genevo-pro-2` | 1.499,00 € | Instalación no incluida |
| `volt-product-genevo-pro-2-duo` | 1.999,00 € | Instalación no incluida |
| `volt-product-genevo-protector` | 1.900,00 € |  |
| `volt-product-scs-bio-v3` | 350,00 € |  |
| `volt-product-thinkware-t700` | 518,00 € | Instalación incluida |
| `volt-product-atlantis-moto-max` | 299,00 € | Instalación incluida |
| `volt-product-atlantis-moto-max-2025` | 239,00 € | Instalación incluida |
| `volt-product-atlantis-moto-maxplus` | 339,00 € | Instalación incluida |
| `volt-product-atlantis-van` | 239,00 € | Instalación incluida |
| `volt-product-starline-e9-eco` | Orientativo 699,00 € | Instalación y configuración incluidas |
| `volt-product-starline-e9-mini` | Orientativo 649,00 € | Instalación y configuración incluidas |
| `volt-product-starline-v66` | 343,00 € | Instalación y configuración incluidas |
| `volt-product-starline-bp-06` | 79,00 € | Instalación y configuración incluidas |
| `volt-product-starline-bt-tag` | 64,00 € | Instalación y configuración incluidas |
| `volt-product-starline-ec-1` | 35,00 € | Instalación y configuración incluidas |
| `volt-product-starline-m13` | 159,00 € | Instalación y configuración incluidas |
| `volt-product-igla231` | 550,00 € | Instalación y configuración incluidas |
