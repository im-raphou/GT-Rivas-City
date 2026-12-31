# 0.196 · Parcelas de pareados y casas

199 parcelas (119 asociadas a casas de 0.194 y 80 a grupos de cuerpos
diferenciados en 0.195). De 84 grupos de cuerpos, 80 se asocian a una
parcela individual con elevada correspondencia. Estos grupos son
geometrías de edificio, no hogares identificados. 64.351,64 m² de
parcela catastral, 239 piezas de patio, 875 límites, 1.585,82 m entre
parcelas y 6.966,55 m de bordes exteriores (8,55 km).

Se conservan las huellas, la red de circulación y toda la geometría
anterior. Cada grupo de vivienda se contrasta con una parcela CP única
(≥92% de cobertura) y se comprueba que no invade otra. La máscara de
edificios conserva las huellas completas de todos los pares; no se
abren entradas privadas ni se atribuyen derechos de acceso.
21 cuadros PNOA revisados; colores representativos.

Fuente: [Catastro CP 28123](https://www.catastro.hacienda.gob.es/INSPIRE/CadastralParcels/28/28123-RIVAS%20VACIAMADRID/A.ES.SDGC.CP.28123.zip)
e [IGN PNOA](https://www.ign.es/wms-inspire/pnoa-ma). Regenerar
`tools/cartografia/parcelas_grupos_196.py CP.zip --zona tools/cartografia/zonas/residenciales-v196.json --base BASE195/data/urban_plots.json --mascara-pueblo --salida data/urban_plots.json --inventario inventario/PARCELAS-GRUPOS-v196.json`;
`tools/cartografia/parcelas_color_grupos_196.py BASE195/data/urban_plots.json data/urban_plots.json ORTOS`.

QA real ambas ediciones: 77.754/77.754 muestras de suelo y
3.877/3.877 de división; 523.165 muestras de vías, cero conflictos.
39.812,64 m² de suelo renderizado. Hashes de 1.381.723 muestras previas,
89.047 de divisiones, todos los mosaicos anteriores y colisiones
idénticos. PLT3 previo y todos los demás datos exactos.
12 flujos Base85 exactos. Móvil 5,067,312 bytes, margen 175,568 bytes.
