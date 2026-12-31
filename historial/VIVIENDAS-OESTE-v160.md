# 0.160 · Ampliación de las viviendas bajas del oeste

324 nuevas huellas residenciales diferenciadas en 1.260 cuerpos
escalonados, según el ajuste geométrico de partes de edificio del
Catastro (INSPIRE BU) sobre las huellas OSM existentes. La cobertura
directa mínima es 95,5195%; ponderada por superficie, 97,8599%.
Se conservan el perímetro y el único collider original de cada
vivienda, junto a todas las 192 viviendas del ajuste de 0.155.
En esta fase hay 516 huellas / 1.918 cuerpos ajustados en este
registro específico, sin confundirlo con todos los edificios de Rivas.

- 38.011,757 m² de huellas nuevas.
- 203 viviendas con cuerpos de 1/2/3 alturas, 101 con 1/2,
  18 con 1/3 y dos con 2/3.
- 143 nuevos tonos de cubierta: 108 teja, 27 claros, 8 grafito.
  181 conservan paleta anterior por evidencia insuficiente.
- Cuatro marcos IGN PNOA: 191 oeste-centro (Acacias, Margarita,
  Torcada, Beleño, Álamos), 50 Eucaliptos–Encina Verde–Rododendro,
  43 Naranjos–Fresno–Paseo de la Chopera y 40 Lavanda–Canela–
  Zarzamora–Malva.
- De 1.019 candidatas iniciales no modeladas, 420 pasan la
  revisión geométrica; 326 dentro de los cuatro marcos. Dos
  candidatas se descartan de la versión final por sendos puntos de
  cubierta ocultos en la prueba real; quedan las geometrías previas.
  Los 94 candidatos fuera de los nuevos marcos no se han probado.

Fuentes: [INSPIRE Catastro BU](https://www.catastro.hacienda.gob.es/INSPIRE/Buildings/28/28123-RIVAS%20VACIAMADRID/A.ES.SDGC.BU.28123.zip),
[IGN PNOA WMS](https://www.ign.es/wms-inspire/pnoa-ma),
marcos EPSG:25830 (2 px/m) en inventario/PNOA-MARCOS-v160.json.
No se incluyen archivos catastrales originales, referencias personales,
ni fotografías. No se afirman alturas exactas de fachadas, faldones
o patios; queda pendiente la delimitación de los nuevos lotes que
aún no tienen parcela construida.

## Pruebas
25.334/25.334 rayos sobre los cuerpos de las 516 viviendas correctos.
Se conservan los 394 rayos de faldón, 192 cierres de pared, 164
comprobaciones de continuidad 0.159 y 232 rayos de otras huellas
grafito. Cero cubiertas ocultas, enterradas o rayos sin color
correcto; cobertura proyectada mínima 0,99997366 y máxima 1,00002948.
Ninguna de las huellas nuevas solapa >1 m² con otras huellas
de edificio no canopy. Colisiones completas con el mismo hash.
Escritorio y móvil emulado coinciden. El archivo móvil ocupa
4.504.514 B (margen 738.366 B bajo 5 MiB).

## Regeneración
Conservar de la 0.159 el fichero src/places/alturas_oeste_data.js
como BASE, y de la 0.155 inventario/ALTURAS-RESIDENCIALES-v155.json
como AUDIT (incluido en ambos ZIP). Ejecutar:

    /usr/bin/python3 tools/cartografia/alturas_oeste_160.py BU.zip REF/raw BASE
    /usr/bin/python3 tools/cartografia/tonos_oeste_160.py REF BASE AUDIT 421427613 1388383808

REF contiene frames.json (copia del inventario de marcos) y
los cuatro JPG del WMS consultados según esos límites, además
del directorio raw con los candidatos intermedios. El ajuste y
los tres ficheros entregados coinciden byte a byte al regenerarlos.
Las regresiones de 0.156 (parcelas) y 0.158 (zonas verdes) coinciden byte a byte; los acabados previos no cambian.
