# 0.178 · Viviendas escalonadas: ajuste masivo

1.178 huellas residenciales distintas (465 en sector, 713 en expansión)
reciben 3.915 cuerpos de una a tres plantas. Se conserva el polígono
base, sin desplazarlo ni modificar colisiones, circulación o parcelas.
La superficie de huellas evaluada es 143.730,607 m². 442 tonos teja,
55 claros, 28 grafito; 653 conservan tono anterior. Se han contrastado
18 marcos de PNOA, incluyendo Nibelungos/Bohemios, Ópera, Rododendro,
Casas Blancas, Picos de Europa, Provincias, Vázquez Montalbán,
Camilo José Cela, Pilar Bardem y José Isbert.

## Ajuste conservador
- 310 huellas tienen coincidencia directa de Catastro del 95,5% o más.
- 868 admiten coincidencia desde 88%, **solo** cuando el espacio
  fuera de una franja de 75 cm de los cuerpos no supera 0,25% del
  contorno. El peor caso de ese residuo fue 0,2493%; cobertura
  directa mínima 88,1734%, ponderada 94,2969%. No se aceptan alas
  o habitaciones ausentes ni se inventan alturas de cubierta.
- Dos niveles significativos como mínimo, solape vertical limitado
  a 0,3%, máximo tres plantas y sin conflicto importante con OSM.
  Al cerrar pequeñas diferencias, la franja se asigna al nivel
  colindante, conservando el contorno OSM.
- 60 candidatas rechazadas por solape de otra huella; 5 más por
  ocultación en la geometría real del motor. El número de plantas
  es una aproximación cartográfica; tejados y fachadas no son copias
  exactas. No se incluyen ortofotos nuevas ni datos identificativos
  originales de Catastro.

Fuente: DG Catastro INSPIRE BU, municipio 28123; IGN PNOA
(https://www.ign.es/wms-inspire/pnoa-ma), marcos 660×660 m a 2 px/m
documentados en inventario/PNOA-MARCOS-v178.json.

Reproducción desde las fuentes 0.177: ejecutar
`tools/cartografia/alturas_bordes_178.py BU.zip RAW`, seguido de
`tools/cartografia/tonos_bordes_178.py ORTOS RAW BASE177/src/places/alturas_este_norte_data.js 421427613 1341094240 1388383808 512640086 1491862171`.
El resultado conserva las fichas anteriores y suma `coreEdgeFit`.
Trazabilidad en ALTURAS-BORDES-v178.json y RESUMEN-BORDES-v178.json.

## Verificación
Escritorio y móvil: 68.030/68.030 rayos nuevos sobre cubiertas visibles
y 102.168/102.168 rayos de regresión sobre cubiertas planas anteriores,
con mismo color esperado, ningún punto oculto o enterrado, y las
colisiones intactas (SHA-256 cc9df887f88854d26827aceb7fc6b229ebed5cea9707778c5f5c81654ef30bab).
Sin errores JavaScript ni red. Los registros CAD1 anteriores se
recuperan exactamente, junto a los nuevos. Móvil 5.064.908 B
(177.972 B bajo 5 MiB).

Registro de edificios del modelo con ajuste estructural específico:
4.792/15.493 (30,9%). No equivale al avance total de beta ni censo oficial.
