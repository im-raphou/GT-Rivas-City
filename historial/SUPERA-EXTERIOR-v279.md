# Supera La Luna: superficies exteriores

La tanda 0.278–0.279 distingue visualmente el centro deportivo de un bloque
residencial. La primera parte conserva sus huellas, alturas y colisiones y
aplica fachada de vidrio oscuro y revestimiento claro, cubierta clara y una
representación de módulos solares. Véase [fachada 0.278](SUPERA-APARIENCIA-v278.md).

La segunda parte representa dos vasos de piscina (rectangular y curvo),
solárium ajardinado, pavimentos, una pista azul y una zona deportiva de arena,
a partir de trazado aproximado en PNOA. Se deja sin reinterpretar el pequeño
rectángulo azul pálido cuya función no se ha podido confirmar. Son superficies
visuales sobre las alturas del terreno existente, no vasos excavados ni
superficies físicas de agua: no se afirma profundidad, acceso, natación ni
reconstrucción exacta. No se altera el campo de juego de la versión anterior.

Fuentes de la geometría: IGN PNOA, fotograma 454200-4469400 (CC BY 4.0);
trazos derivados en inventario/PNOA-SUPERA-SUELO-v279.json. Las instalaciones
exteriores se contrastan con las descripciones del
[Ayuntamiento](https://www.rivasciudad.es/equipamiento/centro-deportivo-supera-rivas-la-luna/)
y del [centro deportivo](https://www.centrosupera.com/rivas/instalaciones/).
No se reproducen fotografías ni se añaden interiores o accesos.

La generación recorta edificios, calzadas, carriles bici, parcelas y
superficies anteriores. Los materiales nuevos no se solapan: se separan
las categorías con un margen mínimo de 2,5 cm antes de triangular;
las marcas de pista requieren soporte de malla real.

## Comprobación de las mallas reales
PC y móvil emulado: los resultados son idénticos. 2.098,19 m² de pavimento,
5.161,42 m² de césped, 583,33 m² de agua visual, 1.144,29 m² de superficie
compacta, 426,83 m² de pista azul y 9,496 m² de marcas (18.972 muestras).
Cero muestras sin soporte, superpuestas con otras categorías o grupos,
en edificios, parcelas, calzadas o bajo el terreno; 142 comprobaciones
de ejes viales sin invasiones. Se conservan las mallas de los 82 grupos
paisajísticos anteriores (SHA-256 bddbd1bd6cd301b7c9585238c162da29c41ed129d74eed6d3c4d83f839782264)
y todas las colisiones (75ec9affd16fb00963fc8bfab866b5ebcd1d2fc73bbf3510da777c7c1ce5d545).
El primer candidato se descartó por solapamiento de triángulos; las geometrías
redondeadas corregidas se comprobaron también fuera del navegador: las áreas
de las triangulaciones coinciden exactamente con las de los polígonos.

## Regresión completa de PC y móvil
Se repitieron los ensayos de fachadas, cubiertas, contornos específicos,
jardines, setos y parcelas anteriores. Las salidas PC/móvil de cada grupo
coinciden, excluyendo únicamente la etiqueta de plataforma; las colisiones
mantienen la huella exacta. La prueba incluye las 357.720 muestras anteriores
de cubiertas y la comparación de todos los grupos de jardines/parcelas.
Los doce flujos comprimidos conservan los bytes originales, con rechazo de
ocho entradas inválidas en navegador y equivalencia WASM/JS.
La edición móvil real en navegador emulado también pasa apertura, menús,
mapa ampliado, teletransporte, aceleración, giro multitáctil y regreso
a vertical, sin errores ni peticiones externas. No se afirma una medida
de rendimiento en teléfonos físicos.
