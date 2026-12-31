# 0.183 · Parcelas de las casas reclasificadas

299 de las 327 viviendas visualmente clasificadas como chalets o adosados
en 0.182 tienen ahora una parcela individual adicional respaldada por
INSPIRE CP (criterio >=92% de intersección con huella, parcela >=108% del
área del edificio, una sola vivienda asociada). Las restantes 28 no son
suficientemente seguras o coinciden con superficies anteriores. No se
fuerzan subdivisiones en edificios de pisos. 110.434,11 m² de parcela
catastral; 66.723,17 m² de nuevo suelo renderizado. 442 piezas de patio,
1.394 tramos nominales y 12.932,12 m de divisiones; se ha recortado un
solape de 14,86 m en un límite exterior casi coincidente con una división
compartida. La altura y materiales de las vallas son aproximados,
no inventario de puertas ni accesos particulares.

Calles: Rompetechos, Rosa Montero, Carmen Sarmiento, Félix Grande, Fresno,
Torcada, Acebo, Olivo, Aloe y otras zonas residenciales.

Fuentes: [Catastro INSPIRE CP, 28123](https://www.catastro.hacienda.gob.es/INSPIRE/CadastralParcels/28/28123-RIVAS%20VACIAMADRID/A.ES.SDGC.CP.28123.zip);
[IGN PNOA](https://www.ign.es/wms-inspire/pnoa-ma) (14 marcos en
`inventario/PNOA-PARCELAS-v183.json`). No se distribuye ortofoto ni
archivo catastral original, no hay datos de titulares.

Reproducción desde 0.182: `tools/cartografia/parcelas_almendros.py CP.zip --zona tools/cartografia/zonas/reclasificadas-v183.json --base BASE182/data/urban_plots.json --mascara-pueblo --salida data/urban_plots.json --inventario inventario/PARCELAS-RECLASIFICADAS-v183.json`;
`tools/cartografia/parcelas_solapes_183.py BASE182/data/urban_plots.json data/urban_plots.json inventario/PARCELAS-RECLASIFICADAS-v183.json`;
`tools/cartografia/parcelas_color_reclasificadas_183.py BASE182/data/urban_plots.json data/urban_plots.json ORTOS`.

QA real ambas ediciones: 149.890/149.890 muestras de suelo y
5.856/5.856 muestras de divisiones (1.755 compartidas, 4.101 exteriores).
366.121 puntos de ejes viales; cero conflictos con canal de circulación,
edificios, terreno o zonas verdes previas. Preservados todos los hashes de
malla de parcelas anteriores y sus 998.336 muestras de suelo y 69.596 de
divisiones. SHA de colisiones idéntico. Compresión PLT3 exacta y restantes
datos idénticos; móvil 5.022.172 B. Registro de edificios ajustados
6.186/15.493 (39,93%), sin cambios.
