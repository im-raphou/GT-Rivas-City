# 0.186 · Parcelas de viviendas del nuevo lote

369 de las 423 casas de 0.185 cuentan ahora con una correspondencia
individual adicional con Catastro CP. 118.810,48 m² catastrales, 474 piezas
de patio, 2.009 límites nominales, 3.974,28 m compartidos y 13.950,44 m
exteriores. 31 candidatos descartados antes de generar la geometría.
Se mantienen las parcelas anteriores, vías, edificios y geometría de
colisión. Materiales y alturas de cierres son representativos, no
reproducción de accesos particulares.

Calles: Abedul, Cerezo, Lirio, Camelia, Dulce Chacón, Beguinas, Manzano y
Robledal. Consulta `inventario/PARCELAS-RESIDENCIALES-v186.json` para
la distribución por cuadro. 24 cuadros visualmente contrastados con
[IGN PNOA](https://www.ign.es/wms-inspire/pnoa-ma). Fuente de contorno:
[Catastro CP 28123](https://www.catastro.hacienda.gob.es/INSPIRE/CadastralParcels/28/28123-RIVAS%20VACIAMADRID/A.ES.SDGC.CP.28123.zip).
No se incluyen archivos catastrales originales, referencias personales ni ortofotos.

## Desarrollo más rápido

`tools/cartografia/parcelas_almendros_cache_186.py` calcula una sola vez
dos máscaras geométricas invariantes que antes se volvían a construir
para cada parcela. Se ejecutaron las dos variantes sobre la misma
entrada y tanto el archivo de geometría como el inventario coincidieron
byte por byte. La variante con caché acabó en aproximadamente un minuto
frente a varios minutos de la anterior, con cargas concurrentes; no es
una medición de rendimiento controlada ni una mejora de FPS del juego.

Reproducir:
`tools/cartografia/parcelas_almendros_cache_186.py CP.zip --zona tools/cartografia/zonas/residenciales-v186.json --base BASE185/data/urban_plots.json --mascara-pueblo --salida data/urban_plots.json --inventario inventario/PARCELAS-RESIDENCIALES-v186.json`;
`tools/cartografia/parcelas_color_residenciales_186.py BASE185/data/urban_plots.json data/urban_plots.json ORTOS`.

El registro específico de edificios 6.630/15.493 (42,79%) se mantiene;
las parcelas no cuentan como edificios nuevos.

## Comprobaciones de ambas ediciones

150.974/150.974 muestras nuevas de suelo y 8.216/8.216 de divisiones
(1.782 compartidas, 6.434 exteriores) visibles. 77.124,27 m² de suelo
efectivamente renderizado. 660.343 ejes de vías verificados, cero
intrusiones, conflictos con edificios, zonas verdes o terreno.
Los hashes de los azulejos anteriores y de todas sus 1.148.226 muestras
de suelo y 75.452 de división conservados. Colisiones idénticas.
Compresión PLT3 y demás datasets exactos; 12 flujos Base85 iguales.
Móvil final 4.907.467 B, 335.413 B por debajo de 5 MiB.
