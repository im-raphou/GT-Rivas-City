# 0.156 · Parcelas y medianiles del oeste
La 0.155 corrigió los cuerpos de 192 viviendas bajas. Esta segunda fase
delimita 188 parcelas de esas viviendas: 109 Eucaliptos / Moreras / Acebo,
39 Nogales / Naranjos / Tilos y 40 Arándano / Zarzamora.
No son fincas nuevas inventadas: se cruzaron geometrías del INSPIRE CP
de la Dirección General del Catastro con las huellas ya contrastadas
en 0.155. Cada parcela aceptada cubre al menos el 92% de una única
huella confirmada y tiene al menos el 108% de su superficie.
La geometría de parcelas anteriores se mantiene íntegra.

- 78.369,90 m² de parcela, 284 polígonos de suelo después de proteger
  edificios y vías, 1.057 tramos candidatos de división.
- 2.788,53 m de líneas compartidas y 7.260,35 m de contorno candidatos
  antes de la protección en ejecución. Las divisiones se representan
  como muretes aproximados, no como una inspección real de cada cierre.
- 245 de los 284 polígonos reciben un tono de suelo representativo
  contrastado con PNOA (61 verdes, 109 mixtos, 10 claros y 65 cálidos);
  39 conservan la paleta previa por sombras u otros datos insuficientes.
  No se copian imágenes ni texturas privadas.

Fuentes: [INSPIRE Catastro CP](https://www.catastro.hacienda.gob.es/INSPIRE/CadastralParcels/28/28123-RIVAS%20VACIAMADRID/A.ES.SDGC.CP.28123.zip),
[IGN PNOA WMS](https://www.ign.es/wms-inspire/pnoa-ma),
marcos EPSG:25830 y huellas OSM de inventario/PNOA-MARCOS-v155.json.
No contiene propietarios ni referencias catastrales.
No se añaden portales, accesos, interiores ni colisiones de parcela.
Vegetación y fachadas siguen siendo aproximadas; quedan pendientes
los faldones de cubierta y los árboles/cierres específicos a comprobar.

Regeneración: en una copia de 0.155, conservar data/urban_plots.json
como base separada. Ejecutar el generador de parcelas con
--zona tools/cartografia/zonas/oeste-v156.json --base BASE --salida data/urban_plots.json
--inventario inventario/PARCELAS-OESTE-v156.json; el argumento posicional
es el ZIP CP oficial. Después ejecutar parcelas_color_oeste_156.py
BASE data/urban_plots.json DIRECTORIO_ORTOFOTOS. Los tres marcos
se consultan a 2 px/m. La regeneración coincidió byte a byte.

## Comprobaciones
Escritorio y móvil emulado: 106.580/106.580 superficies nuevas y
4.534/4.534 tramos de murete alcanzados por los rayos sobre los
triángulos del motor. El área de suelo renderizada aumenta 50.094,51 m²;
se materializan 2.788,53 m de medianiles y 7.260,35 m de contorno.
24.064 puntos en los ejes de vías, cero intrusiones; cero conflictos
con edificios o calzada, cero suelo enterrado. Las 92 teselas previas
mantienen hash del prefijo de posición, normal y color; también se
conservan muestras y hash de colisiones. Las dos salidas QA coinciden.
Los índices espaciales del test únicamente acotan los rayos de prueba
a los triángulos reales; no cambian la geometría del juego.
El HTML móvil ocupa 5.169.906 bytes (margen inferior al límite de 5 MiB:
72.974 bytes). No se afirma una mejora de FPS.
La regresión de las 192 viviendas (10.114 rayos) coincide byte a byte con la 0.155.
