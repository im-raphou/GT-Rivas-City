# 0.149 · Clarín, Dolores Ibárruri y Plaza de Joan Miró

Referencia visual: IGN PNOA, fotograma EPSG:25830
452840,4467901,453029,4468341, 756 × 1760 px (4 px/m). Cruce con
las huellas/ejes OSM incluidos en el mapa y las geometrías de suelo
ya construidas. No se distribuye la ortofoto de revisión. No son un
inventario topográfico ni delimitaciones de propiedad.

## Intervención

- 22.524,11 m² de acabados: 19.332,64 m² de zonas verdes y estratos
  granulares interpretados, 1.410,10 m² de aceras y pasos, 1.549,41 m²
  de bordes de asfalto/aparcamientos y 231,97 m² de superficies
  compactas. Mantener el relieve existente y las franjas ciclistas.
- 167 árboles (170 candidatos por copa visible, 3 descartados por las
  máscaras); especies y dimensiones aproximadas. El segundo trazado
  estrecha la franja verde de la avenida donde se ven plazas de
  aparcamiento. Sin inventar acceso, recorrido ni plazas reglamentarias.
- Se acopla el asfalto del cruce donde se ve una bifurcación y
  aparcamientos adyacentes, y se pintan dos pasos y el cebreado
  visible de la bifurcación (29,05 m² en total). El generador
  subdivide y deja precalculada la pintura sobre el asfalto real, sin pintar tierra,
  bordillos o escalones. Las dimensiones son interpretadas, no
  medidas in situ.
- 10 cubiertas de bloques existentes reciben una familia cromática
  terracota (sin cambiar altura/volumen). Muestreo de la foto dentro de
  cada huella, erosionada 1,25 m: mínimo 85% de píxeles válidos y 82%
  de dominancia rojiza; dos casas y los bloques ya ajustados no se
  reconsideran. La cubierta mixta 101623433 queda pendiente, sin
  atribuir un único tono.
- Proyección de los viales sobre el terreno visual real en
  [-675,-1015,-466,-540], manteniendo geometría física, carreteras y
  anchos de OSM. 164 puntos con asfalto enterrado o casi coincidente
  con terreno (máximo 10,84 cm), y dos puntos sin polígono en Clarín:
  de 166 incidencias a 0 en 3.582 comprobaciones. Se preservan
  exactamente 22 puntos de borde no libres preexistentes; ningún
  centro del eje bloqueado ni nueva colisión. 757.691 → 763.403
  triángulos de viales; 0.148 conserva los 57.988 detalles de
  fachada agrupados espacialmente, sin volver al lote global.
- Acceso Mapa → COVIBAR · CLARÍN (móvil Menú → Mapa). Punto
  [-573.89,-803.865], en el eje real de la avenida.

## Validación

`pruebas/clarin-entorno-v149.cjs` en los dos HTML entregados,
escritorio y móvil Chromium emulado: 2.351 comprobaciones de suelo, todas
correctas, y 1.582 rayos sobre ejes de vías, 29 sobre ejes de escalones,
sin invadirlos. 167/167 troncos apoyados y seguros. 2.799/2.799
muestras de pintura apoyadas y 242/242 rayos de tejados correctos.
Hash de colisiones idéntico a 0.148. Recorrido de 194,709 m a 27,87
km/h, desviación máxima 0,650 m, sin contactos ni vuelo (tráfico
desactivado durante la prueba). Escalinata preexistente: 46 peldaños,
5 tramos, 649 pasos en cada sentido, desnivel por paso máximo 0,156 m,
no admite coches. Botón de mapa verificado en ambas ediciones.

Los resultados detallados de viales, incluyendo los 22 bordes no
libres, son comparables punto por punto con 0.148.
`tools/cartografia/clarin_149.py` regenera las superficies y marcas;
`tools/cartografia/clarin_cubiertas_149.py` regenera la clasificación de
cubiertas a partir de la referencia indicada. Los mapas públicos
utilizados se citan en los créditos del juego. Fachadas/tejados aún
provisionales: el tono no implica que la pendiente o forma real esté
modelada.

Regresiones adicionales: la prueba de 0.146 devuelve exactamente las
4.496 comprobaciones de cubiertas previas y su hash de colisiones.
La Partija mantiene los mismos resultados locales (incluido el
recorrido de 177,403 m); solo cambian los contadores globales de
triángulos del viario por la intervención de Clarín. Prueba del HTML
móvil sin instrumentar: acceso al mapa, mapa ampliado, teletransporte
a Cristo, avance 2,539 m, giro 0,104 rad, modo horizontal y vertical.
Sin recursos externos ni errores. Los tres archivos de datos derivados
se regeneran byte a byte.

## Optimización de la pintura estática

La subdivisión y comprobación de la superficie mediante rayos se realiza
una sola vez al generar los datos. El juego carga la malla precalculada
con Float32 little-endian y calcula sus normales como antes. 2.799
triángulos y 100.764 bytes de vértices puros, sin pérdida de precisión.

Posiciones SHA-256 `a26b50c2835eeea21b273d3e09c123e8afedf3c73d435648117a8dba5bada59e`;
normales SHA-256 `a6abcc52830ba82f21945a682a61794ff5fdefbd3e595882794b2d132b36cb00`.
El generador `tools/cartografia/bake_clarin_paint_149.cjs` fuerza la
ruta original de cálculo, incluso en la compilación precalculada.
Si cambian los viales, terreno o polígonos de pintura de Clarín,
regenerar `src/game/clarin_paint_baked.js` y repetir la prueba de
apoyo antes de publicar. No se toca lógica física ni geometría de
la carretera.

La regeneración del bake a partir del HTML final (forzando el algoritmo
original) ha devuelto exactamente el mismo fichero. Las dos ediciones
precalculadas conservan todos los resultados de la ruta calculada, y
las cuatro capturas JPG de escritorio son idénticas byte por byte.

Medición de arranque CPU, orden AB/BA por edición:

ESCRITORIO: .148 27.057/26.396s; .149 final 28.296/26.966s. Fase de pintura: piloto 5892.0/6098.7 ms → precalculada 26.9/34.8 ms.
MOVIL: .148 35.156/25.213s; .149 final 27.913/26.951s. Fase de pintura: piloto 5466.2/7116.3 ms → precalculada 28.4/30.3 ms.
La fase de pintura se reduce de aproximadamente seis segundos a unas decenas de milisegundos, sin pérdida del resultado. Tiempos totales variables según las tandas; no se atribuye mejora global ni FPS en hardware del usuario.
Prueba táctil del HTML final precalculado: avance 2,700m, giro 0,104rad; mapa, traslado a Cristo, horizontal y vertical, sin errores ni red externa.
