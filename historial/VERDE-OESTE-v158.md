# 0.158 · Zonas comunes del oeste y borde arbolado

Se parte de las 188 parcelas de 0.156. En esta versión se distingue
el espacio común entre bloques, las islas de las plazas y el borde
forestal visible, a partir de los tres marcos PNOA de 0.155.
No se infiere quién gestiona cada espacio ni su acceso. El bosque
recibe una representación inicial de los grupos de copa visibles;
se trata de una aproximación de vegetación continua, no un inventario
de árboles uno a uno ni una identificación de especies.

| Zona | Suelo modelado | Árboles aproximados |
| --- | ---: | ---: |
| Plaza del Arándano | 3.997,93 m² | 22 |
| Nogales–Naranjos | 4.702,03 m² | 18 |
| Olivo–Aloe y borde forestal de Eucaliptos/Acebo | 26.156,45 m² | 101 |
| Total | 34.856,40 m² | 141 |

2.157,75 m² pavimentados, 4.328,50 m² compactos, 6.983,41 m²
verdes y 21.386,75 m² arbolados. Dos familias estéticas de copas:
57 más redondeadas y 84 pinoides, sin afirmar especies.
183 candidatos de posición; 42 descartados por las máscaras,
proximidad a otro árbol, pasada de caminos o falta de soporte.
Todavía quedan cierres privados, jardines individuales, fachadas
y tejados por revisar. No se modifican accesos, calzadas,
colisiones ni rutas de conducción.

Referencias: [IGN PNOA WMS](https://www.ign.es/wms-inspire/pnoa-ma),
marcos EPSG:25830 exactos en inventario/PNOA-MARCOS-v155.json.
La geometría derivada protege las huellas OSM, las parcelas ya
modeladas y otros acabados. No incluye fotografías de referencia.
Regeneración: /usr/bin/python3 tools/cartografia/verde_oeste_158.py
en esta versión. Los datos y resumen coinciden byte a byte.

Localización orientativa en el mundo (x,z, coordenadas del juego):
- Plaza del Arándano (729,-110), junto a avenida de José Hierro.
- Nogales–Naranjos (953,-1109).
- Zona común Olivo–Aloe (1433,-758).
- Borde forestal Eucaliptos–Acebo (1736,-549).

## Pruebas
38.490 muestras de superficie contra los triángulos reales, todas
visibles y apoyadas. 3.187 puntos de ejes viales, sin intrusiones
de suelos o troncos. Todos los árboles aceptados enraizados y fuera
de parcelas ya delimitadas y huellas de edificio. Cero solapamientos
de muestras con las parcelas y zonas previas, cero geometría oculta.
Escritorio y móvil emulado coinciden. El hash de las colisiones
permanece idéntico. HTML móvil 4.412.434 B; margen 830.446 B bajo 5 MiB.
Las regresiones de las parcelas del oeste (0.156) y Santa Marta (0.152) coinciden byte a byte; los acabados previos no cambian.
