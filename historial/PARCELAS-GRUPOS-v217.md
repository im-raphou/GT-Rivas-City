# 0.217 · Parcelas residenciales tras la corrección de alturas

125 parcelas residenciales nuevas, asociadas exclusivamente a 125 de
las huellas de vivienda diferenciadas en 0.216. Catastro INSPIRE CP,
municipio 28123, 23-12-2026; 44.808,64 m² de parcela, 147 piezas de
patio, 589 tramos de límite; 544,49 m de división interior y 5.225,57 m
de borde exterior (5,77 km). Los bordes son una representación de la
parcela según contorno público, no un levantamiento exacto de cierres,
vallas, accesos ni derechos privados. 13 marcos ortofotográficos PNOA
revisados, colores del suelo representativos.

Ámbitos con más actuaciones: Levante / Salvador Allende / Holanda
(35); Naciones / Cristina Iglesias / Antonio Gaudí (28); Salvador
Allende / Manuel Azaña (20); Suiza / Noruega (14); Robledal / Tejo (10).
Los nombres indican calles próximas, no direcciones personales.

Reproducir desde 0.216:
`tools/cartografia/parcelas_grupos_196.py CP.zip --zona tools/cartografia/zonas/residenciales-v217.json --base BASE216/data/urban_plots.json --mascara-pueblo --salida data/urban_plots.json --inventario inventario/PARCELAS-GRUPOS-v217.json`.
Luego `tools/cartografia/parcelas_color_grupos_217.py BASE216/data/urban_plots.json data/urban_plots.json ORTOS`.
Fuentes: [Catastro CP 28123](https://www.catastro.hacienda.gob.es/INSPIRE/CadastralParcels/28/28123-RIVAS%20VACIAMADRID/A.ES.SDGC.CP.28123.zip),
[IGN PNOA](https://www.ign.es/wms-inspire/pnoa-ma). No se distribuye
el ZIP original ni referencias identificativas.

QA del modelo emitido en escritorio y móvil: 35.443/35.443 muestras de
suelo, 2.583/2.583 de división; 339.102 puntos de ejes viales, cero
invasiones; sin conflictos de edificio, calzada, terreno ni zonas
verdes previas. 27.944,78 m² de suelo renderizado. Hashes de 1.459.477
muestras de suelo previo, 92.924 límites, todos los mosaicos anteriores
y colisiones idénticos. 147 piezas y 589 tramos nuevos en PLT3; todos
los demás flujos de datos exactos. Móvil 5.162.385 bytes, 80.495 bytes
hasta 5 MiB. No se toca la física ni las estructuras de edificio
introducidas anteriormente.

Avance: 8.807/15.493 estructuras con ajustes específicos, 56,8 %.
No equivale a porcentaje de beta acabada.
