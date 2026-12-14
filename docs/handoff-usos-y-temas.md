# Handoff para Dot · usos de tienda y temas de blog

Proyecto `mkqe6ycf`, dataset `production`. Registra el esquema versionado de este commit en el Studio activo antes de editar. Los cambios se limitan a un campo opcional en `productEditorial` y otro en `post`. Conserva las revisiones vigentes, las URLs y la validación del esquema. Si hay una edición concurrente en cualquiera de los campos, confirma qué valor debe prevalecer.

## Fichas con localización GPS

Campo `productEditorial.uses`, array de strings. Añade el valor estable `localizacion-gps` (etiqueta «Localización GPS») una vez en cada ficha. Conserva cualquier otro uso presente.

| ID publicado | Motivo de inclusión |
| --- | --- |
| `volt-product-starline-m13` | Localizador GPS y GLONASS, posición y geocercas en StarLine 2. |
| `volt-product-starline-s9-v2-4g-gps` | Equipo combinado con seguimiento GPS/GLONASS y consulta remota. |
| `volt-product-starline-s9-v3-4g-gps` | Localización en tiempo real con conexión 4G. |
| `volt-product-atlantis-moto-max` | Consulta de posición en AtlantisMOTO APP. |
| `volt-product-atlantis-moto-max-2025` | Consulta de posición y alertas remotas en AtlantisMOTO APP. |
| `volt-product-atlantis-moto-maxplus` | Pack que incorpora el localizador GPS MAX y consulta de ubicación en la app. |
| `volt-product-atlantis-van` | Consulta de posición de la camper o autocaravana mediante la app. |

La propiedad editorial es la fuente del filtro. Usa el campo para equipos que permiten localizar el vehículo en remoto. Una ficha que solo registra coordenadas en vídeos o que es un accesorio de otro equipo queda fuera de esta selección. Mantén las categorías, marcas, precios, galerías, relacionados y checkout existentes.

## Entradas publicadas

Campo `post.topic`, string de opción única.

| ID publicado | Valor | Etiqueta |
| --- | --- | --- |
| `volt-post-puedo-montar-led-en-un-coche-actual-resolvemos-todas-tus-dudas` | `iluminacion` | Iluminación |
| `volt-post-protocolo-can-bus-que-es` | `tecnologia-del-vehiculo` | Tecnología del vehículo |
| `volt-post-video-asi-las-roban-las-mafias-un-coche-en-30-segundos-te-ensenamos-como-evitarlo` | `antirrobo` | Antirrobo |

Las cuatro entradas nuevas siguen fuera de esta publicación. Sus IDs no aparecían en la lectura disponible a Codex. Cuando toque revisarlas por separado, asigna uno de los valores anteriores según el contenido de cada entrada. Astro incluirá las que estén publicadas a partir de sus slugs de Sanity.

## Dos enlaces del artículo Antirrobo

En `volt-post-video-asi-las-roban-las-mafias-un-coche-en-30-segundos-te-ensenamos-como-evitarlo`, conserva las demás secciones del cuerpo.

| Bloque de Portable Text | Cambio propuesto a partir del contenido existente |
| --- | --- |
| `body[_key=="26cfbb9cfb717f68"].url` | Sustituye la URL de inserción por `https://www.youtube.com/watch?v=eYii1u7Im3E`. Conserva el mismo vídeo. |
| `body[_key=="24d695ec51bdb4e7"]` | Sustituye el texto plano antiguo `www.voltcanarias.com/productos/#igla` por «Ver sistemas antirrobo IGLA» con una marca Portable Text `link` cuyo `href` sea `/tienda/?tipo=antirrobo&marca=igla`. Conserva la clave del bloque e incorpora la clave de la marca al span correspondiente. |

El enlace relativo se adapta al prefijo de Pages y a la raíz del dominio. Si el destino aprobado fuera otro, indícalo en la confirmación antes del despliegue.

## Confirmación para continuar

Devuelve los IDs publicados, el esquema registrado y la confirmación de los dos destinos. Tras recibirla, Codex reconstruye Pages desde el código revisado y verifica la selección GPS sin marca forzada, el filtro móvil, los temas y ambos enlaces.
