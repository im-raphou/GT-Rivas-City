# Mobiliario público: paradas de autobús, papeleras y aparcabicis

Nodos públicos OSM recopilados el 24 de diciembre de 2026, filtrados al
límite municipal y extensión jugable; no se incluyen rutas, horarios ni
información de acceso. La consulta encuentra 218 paradas, 53 papeleras y
58 nodos de aparcamiento de bicicletas; se seleccionan 234 posiciones
candidatas: 171 paradas, 47 papeleras y 16 aparcabicis de tipo `stands`.
Solo se preseleccionan 14 marquesinas cuando OSM indica `shelter=yes` y
hay espacio aproximado fuera de carreteras/parcelas/edificios y mobiliario
existente. Si en ejecución el espacio no queda libre o el desnivel es
excesivo, se conserva únicamente el marcador de parada representativo.
No se infiere que una parada sin etiqueta tenga marquesina ni que las
barras tengan capacidad exacta.

La ubicación de cada objeto se conserva en sus coordenadas OSM dentro de
la proyección local. Los tamaños, color y orientación son representativos,
no imágenes de mobiliario real. Se usan instancias agrupadas por tesela;
los carteles «BUS» son genéricos, sin logos ni número de línea. La geometría
es visual: no se incorporan nuevos obstáculos físicos, rutas o accesos.
Se preserva la calzada, carril bici, aceras, parcelas y vegetación previa.

Fuente [OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL 1.0;
[límite municipal de Rivas](https://datosabiertos.rivasciudad.es/dataset/termino-municipal).
La selección provisional se confirma mediante comprobaciones en WebGL
antes de publicar la versión privada.

## Comprobación real en PC y móvil

228 puntos aceptados en el modelo: 168 paradas (14 marquesinas con etiqueta
de fuente y espacio suficiente), 45 papeleras y 15 aparcabicis. Se rechazan
6 candidatos adicionales por la comprobación en el juego. Se verifican
2.254 muestras de superficie, apoyo y pendiente, 410 instancias en teselas
y sus transformaciones, sin cruces de calzada, parcelas, duplicados ni
obstáculos anteriores. Los pies de las marquesinas y aparcabicis alcanzan
la base de terreno dentro de los límites de desnivel de la prueba. El
conjunto de mallas ajenas (hash SHA-256
43c43e6ffa1f26dddb84a566732009e76162d39ca01df3545ffc60487e2f3083),
relieve y colisiones permanecen exactos; hash de colisiones
967bfb546a1ffc9e16180f7e36e3767ee5b79f8d9475a0bbae6b50144480f4d2.
Capturas comprobadas: marquesina avenida Cerro del Telégrafo, parada
avenida Almendros, aparcabicis Paseo de la Chopera y papelera calle Toledo.
Diseños representativos, no recuento exacto de barras ni apariencia exacta
de cada marquesina. Los resultados de mobiliario de ambas ediciones son idénticos. Comparamos cada edición con su propia base 0.287 (el móvil tiene un objeto anterior menos que el PC); la escena previa coincide exactamente en ambos casos. Regresión completa superada en PC y móvil: 7 pruebas de cubiertas y fachadas, 2 de jardines y setos y 1 de parcelas con resultados idénticos entre ediciones. Transporte LZMA: 12 flujos exactos y 8 entradas corruptas rechazadas. Menú, mapa, teletransporte y conducción táctil comprobados en emulación móvil. HTML móvil 5.072.144 bytes. Sin errores de página ni solicitudes externas en las pruebas.
