# 0.173 · Viviendas de La Luna, entorno de las Cañadas y Pueblo/Levante

305 huellas residenciales adicionales (1.155 cuerpos) diferencian
los niveles de las partes de edificio INSPIRE BU. Son estimaciones
de altura por planta (2,95 m más remate), no cotas de cubierta ni
mediciones de cada fachada. Se mantiene la huella y colisión de OSM.

| Marco ETRS89 UTM 30N | Viviendas |
|---|---:|
| 453600–4469400 | 59 |
| 454200–4469400 | 18 |
| 454800–4469400 | 122 |
| 455400–4464600 | 22 |
| 455400–4468800 | 20 |
| 455400–4469400 | 7 |
| 456000–4464000 | 20 |
| 456000–4464600 | 33 |
| 456600–4464000 | 4 |

Referencias próximas: Simone de Beauvoir, Beguinas, Zaragoza,
Agatha Christie, Paseo de las Provincias, Cañadas, Italia, Luxemburgo,
Miralrío y los Lagos. Cobertura directa mínima 95,5016% de cada huella;
se descartan 40 solapes relevantes y una cubierta con ocultación.
En el Pueblo y Levante, numerosas huellas no alcanzan el criterio de
encaje por diferencia entre geometría de cubierta y parte catastral;
se conservan sus representaciones anteriores antes que forzar el ajuste.
109 tonos teja, 31 claros, 8 grafito y 157 con el acabado anterior.

## Parcelas

1.290 parcelas individuales de cuatro marcos del Pueblo/Levante
(338.200,93 m² catastrales; 2.178 piezas de suelo; 6.273 tramos
de separación, 27.717,88 m compartidos y 16.610,72 exteriores).
Patios con tonos mixto, cálido, claro y vegetal a partir de las fotos;
las vallas son tratamientos representativos, no mediciones de
materiales o accesos particulares. Las divisiones anteriores y el
contorno vial no cambian.

## Fuentes

- [INSPIRE BU Catastro, 28123](https://www.catastro.hacienda.gob.es/INSPIRE/Buildings/28/28123-RIVAS%20VACIAMADRID/A.ES.SDGC.BU.28123.zip).
- [INSPIRE CP Catastro, 28123](https://www.catastro.hacienda.gob.es/INSPIRE/CadastralParcels/28/28123-RIVAS%20VACIAMADRID/A.ES.SDGC.CP.28123.zip).
- [IGN PNOA](https://www.ign.es/wms-inspire/pnoa-ma), marcos de 660 × 660 m a 2 px/m listados en `inventario/PNOA-MARCOS-v173.json` y `inventario/PNOA-PARCELAS-v173.json`.

Reproducción desde 0.172: `tools/cartografia/alturas_pueblo_173.py BU.zip RAW`;
`tools/cartografia/tonos_pueblo_173.py ORTOS RAW BASE172/src/places/alturas_este_norte_data.js 512640086`.
Parcelas: `tools/cartografia/parcelas_almendros.py CP.zip --zona tools/cartografia/zonas/pueblo-levante-v173.json --base BASE172/data/urban_plots.json --mascara-pueblo --salida data/urban_plots.json --inventario inventario/PARCELAS-PUEBLO-v173.json`;
`tools/cartografia/parcelas_color_pueblo_173.py BASE172/data/urban_plots.json data/urban_plots.json ORTOS`.
No se incluyen archivos catastrales originales, referencias personales ni ortofotos.

El registro específico del mapa suma 3.536/15.493 edificios modelo (22,82%).
No representa un censo oficial ni el porcentaje de beta acabada.

## Comprobaciones

57.788 rayos de cubiertas del registro este/norte (962 viviendas, de
las cuales 305 son nuevas) correctos tanto en móvil como escritorio.
No hay ocultaciones, suelos sobre cubiertas ni errores de color.
Las áreas de cuerpos frente a huellas están en 0,9999437–1,0000235.
Parcelas: 171.521/171.521 muestras del suelo visible, 209.394,77 m²
nuevos de patios renderizados, 21.128/21.128 muestras de muros
(13.036 compartidas, 8.092 exteriores). Verificados 74.985 puntos
de ejes viales, con cero intrusiones, solapes o conflictos. Una
microscópica cara (0,002068 m²) que colapsaba en float32 se descarta
en el nuevo lote; las caras finas se orientan según el valor
cuantizado y su punto de verificación corresponde a la cara emitida.
Todos los azulejos y muestras anteriores conservan sus hashes exactos.
Colisiones idénticas. Ambas ediciones sin errores de red o JavaScript.
HTML móvil: 4.776.436 bytes.
