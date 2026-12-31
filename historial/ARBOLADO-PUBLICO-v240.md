# 0.240 — Arbolado público de Almendros y Lagos

Candidatos seleccionados a partir de dos marcos de IGN PNOA, 1200×1200
píxeles (2 px/m), sin copiar la ortofoto al mapa. Los límites son
interpretaciones conservadoras del espacio arbolado visible, no
delimitaciones catastrales ni inferencias de accesos.

- Avenida de los Almendros, a la altura de Calle de Barcelona y
  Avenida de la Zarzuela: 28 candidatos, 3.084 m².
- Avenida de los Almendros, junto a Tablas de Daimiel, cerca de
  Aigües Tortes y Río Tajuña: 8 candidatos, 3.235 m².
- Lago Ontario / Lago Garda: 4 candidatos, 514 m².

La primera interpretación norte fue descartada por solaparse
visualmente con viviendas y se volvió a trazar exclusivamente el
corredor verde de la avenida. Se descartó otro candidato al lado de
Víctimas del Terrorismo por posible balsa, y otro en Levante por estar
ya mayoritariamente modelado.

Se usa segmentación de copas oscuras y máximos del campo de distancia
con comprobación visual; no se atribuyen especies ni inventario
exacto de individuos. Los límites de carreteras, caminos, parcelas,
edificios, superficies previas, mobiliario y arbolado existente
se excluyen antes de construir las superficies.

Fuente: IGN PNOA WMS https://www.ign.es/wms-inspire/pnoa-ma.
Marcos UTM 30N: 454651,4468879,455251,4469479 y
456222,4463888,456822,4464488.
Reproducir con `tools/cartografia/arbolado_publico_240.py` y los
manifiestos REGION-*-v240.json, en el orden norte, sur, noreste.
No se incluyen los marcos originales.

## Resultado de QA
40/40 árboles aceptados en juego, 200/200 grupos de copa y raíces
ancladas. 6.831,95 m² de suelo forestal real, con 13.130/13.130
muestras y 2.374 comprobaciones de ejes viales, sin conflictos,
duplicados, solapamiento con parcelas, edificios o superficies previas.
PC/móvil: resultados idénticos salvo indicador de edición. Jardines
anteriores 2.845, hash exacto respecto a 0.239; 157 bancos, 27 farolas,
22 árboles cartografiados y hash de colisiones idéntico. Sin errores
JS ni peticiones externas. CAD3 y 11 flujos restantes anteriores
intactos salvo las tres nuevas entradas de vegetación. Móvil
4.916.026 bytes (1.361 más que 0.239; margen 326.854).
Los nuevos árboles son una aproximación paisajística, no aumentan el
recuento de estructuras de edificios ajustadas.
