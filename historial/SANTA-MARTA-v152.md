# Santa Marta · Aigües Tortes (0.152)

## Fuentes y alcance

- [Ficha municipal de Santa Marta](https://www.rivasciudad.es/equipamiento/pista-deportiva-de-barrio-santa-marta-2/): dos pistas deportivas de fútbol sala y baloncesto.
- [Fotografía y noticia municipal](https://www.rivasciudad.es/noticias/urbanismo-y-vivienda/2018/04/24/mejoras-en-las-pistas-deportivas-del-barrio-oeste/862600046230/): acabado azul con perímetro rojo, líneas blancas, canastas y paneles metálicos. Fotografía de 2018: no se afirma que la disposición exacta del equipamiento siga siendo idéntica.
- IGN PNOA, `OI.OrthoimageCoverage` EPSG:25830, marco 455000,4469030,455170,4469120, 1020×540 (6 px/m); se confirmaron forma, color y posición relativa. OSM vía 301967405/301967406 y parque 565683678; paso y caminos públicos existentes en las vías 1968, 1971, 1994 y 1996 del extracto del juego. No se distribuyen las imágenes ni el extracto consultado.
- `tools/cartografia/santa_marta_152.py` genera superficies anónimas trazadas sobre la ortofoto, intersectadas con máscaras de edificios, calzadas, parcelas y capas anteriores. Las dimensiones de las líneas y el equipamiento son interpretaciones visuales, no un levantamiento reglamentario.
- No se añaden interiores escolares, accesos a ellos, datos privados ni puertas inventadas. La geometría física original se conserva. Los paneles y elementos deportivos se representan como mobiliario decorativo; no se ha implementado su colisión ni se reconstruye la disposición de entradas.

## Resultado

- Dos pistas: 1.098,18 m² de superficie azul, 295,35 m² de borde rojo, 34,72 m² de marcas blancas. Dos porterías y dos canastas originales, 54 paneles metálicos representativos en los laterales.
- Jardín público próximo: 1.541,22 m² de verde y 75,99 m² de suelo compacto, ocho árboles (13 candidatos), 316,83 m² de pavimento peatonal en el entorno.
- 658,43 m² de asfalto lateral de Aigües Tortes y 46,58 m² de transición junto al paso. La geometría se amplía sólo visualmente, sin cambiar el grafo vial ni las colisiones.
- El paso de peatones existente tiene ocho bandas blancas proyectadas sobre el firme; las dos terminaciones se conectan con las aceras públicas. No se inventan pasos en otros cruces.
- Mapa → **SANTA MARTA** (Calle Aigües Tortes; Godmode para saltar a un punto de la calzada, sin teletransporte a recintos).

## Verificación

`pruebas/santa-marta-v152.cjs` en Chromium escritorio y móvil emulado, versiones HTML empaquetadas. El paso tiene 1.024/1.024 muestras de pintura sobre asfalto, 24/24 centros de bandas, 6/6 desembarcos y 81/81 muestras de enlaces con aceras. Todos los centros de calzada de la prueba permanecen libres. Se comprueba la posición y soporte de cada superficie, árboles y los elementos deportivos. No se afirma medición en iPhone real o RTX del usuario.
- 5.504/5.504 muestras de superficies correctas y 249/249 centros de calzada sin invasión. 8/8 árboles enraizados; 4/4 elementos de deporte y 54/54 paneles en suelo permitido. Los resultados escritorio/móvil son idénticos salvo el indicador de edición.
- Las pruebas de regresión de Partija v0.151 y Clarín v0.150 son idénticas byte por byte a sus resultados de referencia en escritorio. El hash global de colisiones originales sigue siendo cc9df887f88854d26827aceb7fc6b229ebed5cea9707778c5f5c81654ef30bab.
