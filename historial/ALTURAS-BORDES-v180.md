# 0.180 · Segunda expansión masiva de viviendas

1.044 huellas residenciales distintas (750 sector, 294 expansión)
reciben 4.174 cuerpos de alturas diferentes. Superficie 125.875,411 m².
Se mantiene el contorno previo OSM, colisiones y red vial. 609 cubiertas
teja, 63 claras, 18 grafito y 354 tonos anteriores. Nuevos sectores
en Oviedo/Gijón, Simone de Beauvoir, plazas Musgo/Romero, Carmen Martín
Gaite, Haya, Jovellanos, Robledal, Juan José Millás, Manuel Azaña
y otros. Trece marcos con viviendas confirmadas de los diecisiete
nuevos marcos PNOA comparados.

Mismo método de 0.178: 664 coincidencias directas de al menos 95,5%;
380 coincidencias de al menos 88% solamente con diferencia periférica
estrecha (resto fuera de franja de 75 cm ≤0,25% del área). Mínimo
directo 88,0056%, ponderado 96,1303%, residuo máximo 0,2471%.
Se descartan 32 solapes significativos y 3 naves comerciales detectadas
en la revisión visual; no se presentan como chalets. Las alturas y el
acabado de cubiertas siguen siendo aproximaciones, no copia exacta.

Fuente DG Catastro INSPIRE BU, 28123 y IGN PNOA
(https://www.ign.es/wms-inspire/pnoa-ma), marcos de 660×660 m a 2 px/m
en inventario/PNOA-MARCOS-v180.json. No se distribuye nueva ortofoto ni
datos identificativos originales de Catastro.

Reproducción desde las fuentes 0.179:
`tools/cartografia/alturas_bordes_180.py BU.zip RAW`;
`tools/cartografia/tonos_bordes_180.py ORTOS RAW BASE179/src/places/alturas_este_norte_data.js BASE179/src/places/alturas_bordes_data.js 671637677 671893207 671893208`.
Se preservan exactamente los registros anteriores de ambas fuentes y
el transporte binario móvil PLT3 de 0.179.

Escritorio/móvil: 65.416/65.416 rayos en nuevas cubiertas y
170.198/170.198 rayos de regresión sobre las cubiertas planas anteriores,
sin ocultación, fallos de color, suelo sobre cubiertas ni cambio de
colisiones (SHA-256 cc9df887f88854d26827aceb7fc6b229ebed5cea9707778c5f5c81654ef30bab).
Sin errores JavaScript/red. CAD1 exacto, campos anteriores intactos.
Móvil 5.106.409 B, 136.471 B bajo 5 MiB. 

5.836/15.493 edificios del modelo con ajuste estructural específico
(37,7%). No equivale al avance total de beta ni censo oficial.
