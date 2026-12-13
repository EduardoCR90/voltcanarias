# Handoff de UI, SEO y accesibilidad para Dot

Proyecto `mkqe6ycf`, dataset `production`. Publicar únicamente los campos indicados en estos seis documentos. Registrar primero el esquema de Studio versionado con dos campos opcionales, `brandSettings.adviceMessage` y `home.installationSteps`. Antes de aplicar, comprobar la revisión y que las imágenes mantienen sus referencias. Mantener los campos existentes, los slugs y las publicaciones ajenas al lote. Si un campo tiene una edición posterior, presentarla antes de sustituirla.

## Marca y contacto

Documento `volt-brand`, campo `adviceMessage`

> Hola, me gustaría recibir asesoramiento sobre seguridad para mi vehículo. ¿Qué opciones serían compatibles?

## Portada

Documento `volt-home`

| Campo | Valor aprobado |
| --- | --- |
| `title` | Seguridad para vehículos |
| `titleAccent` | en Canarias |
| `intro` | Voltcanarias instala alarmas, inmovilizadores, dashcams y localizadores GPS para vehículos en Canarias. |
| `contactText` | ¿Tienes dudas? Llámanos e infórmate sin compromiso. Nuestro equipo técnico te ayuda en todo el proceso. |

`installationSteps`, en este orden

1. Cuéntanos qué vehículo tienes y qué quieres proteger.
2. Revisamos la compatibilidad y las opciones de instalación en Canarias.
3. Acordamos contigo el lugar y la fecha de la cita.

Añadir a `services` solo si aún no figura Dashcams. Conservar los tres elementos actuales y sus claves.

- `title` del elemento nuevo — Dashcams
- `description` del elemento nuevo — Consulta cámaras para grabar tus trayectos y elige con nosotros la que mejor encaje con tu vehículo.

## Textos alternativos de los artículos

| Documento | Campo | Valor aprobado |
| --- | --- | --- |
| `volt-post-protocolo-can-bus-que-es` | `cover.alt` | Vista frontal de un Toyota azul en el taller. |
| Mismo documento | `body[_key=="88408b35b3505155"].alt` | Dos coches estacionados uno junto al otro, vistos de frente. |
| Mismo documento | `body[_key=="17ee5935079d5575"].alt` | Ilustración de un coche con datos binarios superpuestos y una llave en primer plano. |
| `volt-post-puedo-montar-led-en-un-coche-actual-resolvemos-todas-tus-dudas` | `cover.alt` | Primer plano del faro delantero de un coche azul. |
| Mismo documento | `body[_key=="d0716912d0d04afb"].alt` | Primer plano del faro delantero de un coche azul. |
| Mismo documento | `body[_key=="19e951b98278cfbf"].alt` | Faro encendido con una línea horizontal de luz LED. |
| `volt-post-video-asi-las-roban-las-mafias-un-coche-en-30-segundos-te-ensenamos-como-evitarlo` | `cover.alt` | Persona con pasamontañas negro. |
| Mismo documento | `body[_key=="9eaa8042ddd02872"].alt` | Una persona manipula con una herramienta la manilla de un coche. |
| Mismo documento | `body[_key=="0e8c1df257cf8f50"].alt` | Gráfico de 2020 sobre robos en España. Indica 120 coches al día y 42.000 al año. |
| Mismo documento | `body[_key=="49d1839abccf1dd4"].alt` | Kit antirrobo IGLA con la caja, módulos y cableado. |

## Thinkware T700

Documento `volt-product-thinkware-t700`

| Campo | Valor aprobado |
| --- | --- |
| `gallery[_key=="e02632839e7b5761"].alt` | Thinkware T700 vista de frente, con el objetivo a la derecha. |
| `gallery[_key=="6d5eebf548002ede"].alt` | Vista de la cara inferior y del lateral de la Thinkware T700. |
| `gallery[_key=="7e5fd22b6ed6b8a3"].alt` | Vista frontal en ángulo de la Thinkware T700 sobre fondo blanco. |
| `gallery[_key=="37d85675a4ed1cb5"].alt` | Thinkware T700 montada en la parte superior del parabrisas. |

Astro usa los valores publicados de Sanity. Durante el traspaso muestra los textos aprobados si detecta la portada anterior o un texto alternativo ausente o genérico en los recursos revisados. Los dos campos nuevos también tienen respaldo hasta que se publiquen.

Las dos variantes del build conservan `noindex`. El sitemap y los canonical ya usan `https://voltcanarias.com`. La activación de la indexación de producción forma parte del lanzamiento.
