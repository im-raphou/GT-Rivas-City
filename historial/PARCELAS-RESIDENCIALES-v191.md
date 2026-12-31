# 0.191 · Parcelas residenciales individuales

217 de las 223 casas añadidas en 0.190 enlazadas individualmente con
Catastro CP. 74.233,89 m² de parcela, 243 piezas de patio, 1.218 tramos;
339,97 m entre parcelas y 11.512,67 m de bordes exteriores (11,85 km).
Se conservan los contornos de las vías y 225 huellas nuevas de 0.190.
No se añaden accesos particulares ni se atribuye exactitud a materiales
de los muros, que mantienen el tratamiento visual representativo.

24 cuadros PNOA revisados, tonos de suelo representativos muestreados.
Fuentes: [Catastro CP 28123](https://www.catastro.hacienda.gob.es/INSPIRE/CadastralParcels/28/28123-RIVAS%20VACIAMADRID/A.ES.SDGC.CP.28123.zip)
e [IGN PNOA](https://www.ign.es/wms-inspire/pnoa-ma). No se redistribuyen
ortofotos ni ficheros catastrales originales o referencias personales.

Regeneración: `tools/cartografia/parcelas_almendros_cache_186.py CP.zip --zona tools/cartografia/zonas/residenciales-v191.json --base BASE190/data/urban_plots.json --mascara-pueblo --salida data/urban_plots.json --inventario inventario/PARCELAS-RESIDENCIALES-v191.json`;
`tools/cartografia/parcelas_color_residenciales_191.py BASE190/data/urban_plots.json data/urban_plots.json ORTOS`.

## Control de calidad

En ambas ediciones: 82.523/82.523 muestras de suelo, 5.379/5.379 de
divisiones, 650.213 muestras de vías, cero intrusiones ni conflictos con
edificios, terreno o paisajismo. 48.748,73 m² de suelo renderizado. Los
hashes de 1.299.200 muestras anteriores de suelo y 83.668 de divisiones,
todos los mosaicos anteriores, colisiones y demás datos son idénticos
a 0.190. Geometría previa de parcelas y todos los otros datasets intactos.
12 flujos Base85 verificados; móvil 5.077.207 bytes con 165.673 bytes
de margen. El recuento 7.000/15.493 estructuras específicas no cambia.
