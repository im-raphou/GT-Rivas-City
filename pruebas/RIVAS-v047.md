# 0.47 · piloto visual a pie en Pablo Iglesias

El objetivo es probar el acabado desde la calle, no ampliar el mapa ni dar por reproducidas casas particulares. Se conserva la base 0.46, tanto el trazado como las huellas, la colisión, la altura de partida y la circulación. No se incorporan fotografías, mallas ni texturas de terceros.

## Cómo repetir la comparación

`vistas-aereas.cjs` toma imágenes del render del propio juego. Se fijan la luz diurna, temporización, exposición, posición de cámara, objetivo y focal. El primer encuadre es el de la captura enviada en la 0.46: posición del juego `[-211,-113.9]`, altura 3,8 m relativa al terreno, mira a `[-187,-108]`, campo 74°. Hay una segunda comprobación con el punto de vista más bajo (1,67 m) y campo 71°. Estos valores son parámetros de cámara del juego, no cotas de la calle real.

Antes: generar desde la 0.46 sin cambios. Después: generar desde el HTML privado 0.47. Ambas deben usar exactamente el mismo arreglo para el encuadre que se compara, con Chromium y WebGL. Se conserva la comparación, sin filtros externos o ajustes de contraste independientes.

## Criterio del acabado

El [diagnóstico municipal](https://www.rivasciudad.es/portal/RecursosWeb/DOCUMENTOS/1/0_7866_1.pdf#page=26) menciona la rehabilitación de fachadas y entorno, no el material exacto de cada finca. El estudio publicado por [Arquitectura/COAM](https://www.coam.org/media/Default%20Files/fundacion/biblioteca/revista-arquitectura-100/1977-1980/docs/revista-articulos/revista-arquitectura-1980-n226-pag49.pdf) y las fotos de los portales ya contrastados sirven de referencia de tipología. El nuevo acabado es una interpretación de revoco mineral mate, no un levantamiento de materiales por edificio. No se asignan fábricas de ladrillo, colores exactos, ventanas abiertas o puertas nuevas sin evidencia.

`render-piloto.cjs` fija tres vistas sobre el mismo perfil táctil emulado. Contrasta llamadas, triángulos y programas de sombreado y comprueba el límite del HTML móvil. No convierte esas cifras en segundos o FPS medidos en un teléfono. `pablo-adyacente.cjs`, `pablo-red.cjs` y `ruta-bambu-trafico.cjs` comprueban huellas, navegación y la ruta completa, respectivamente.

## Tramo de Calle de Zeus

Eje de calle compartida de [OpenStreetMap w90056317](https://www.openstreetmap.org/way/90056317), con firme no etiquetado. No se toca la calzada. Se representan dos franjas laterales con losas y juntas de un material plausible, recortadas contra las máscaras de calzada, bordillo, huecos, edificios y zonas verdes. El canto visible no añade una barrera ni cambia la navegación. No se han medido juntas, espesores o colores reales.

Resultado de la máscara: 104,14 m² en dos bandas, 2.804 triángulos, 1.218 puntos aceptados sin invadir calzada ni acera preexistente. Se han probado interacciones de mapa en escritorio y táctil emulado; no en un iPhone físico.

La prueba integrada Futura → parking → Bambú se completó dos veces sin choques. La geometría del piloto no cambia las huellas ni la cota de colisión. El HTML móvil final pesa 5.239.598 bytes; margen 3.282 bytes sobre 5 MiB. El informe de render conserva las medidas de las tres vistas; no se han medido FPS reales.
