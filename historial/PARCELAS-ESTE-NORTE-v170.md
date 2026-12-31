# 0.170 · Parcelas residenciales al norte y este

Se incorporan los contornos de 1.134 parcelas vinculadas a huellas residenciales
individuales en cuatro ámbitos de La Partija y Las Canteras. Se contrastan las
huellas de vivienda OSM con cuatro ortofotos PNOA y el parcelario INSPIRE del
Catastro (municipio 28123). Se admiten únicamente correspondencias con una
vivienda individual y una cobertura de su huella de al menos el 92%, con
exclusión de solapes con otras casas y espacios previamente modelados. De
1.635 huellas candidatas, no todas tienen una parcela que cumpla este criterio.

| Marco EPSG:25830 | Parcelas |
|---|---:|
| 454200–4468800 | 256 |
| 454800–4468800 | 270 |
| 456000–4467000 | 353 |
| 456000–4467600 | 255 |

El recuento corresponde a 420.103,91 m² de parcelario y 1.552 piezas de suelo
del modelo, con 5.506 tramos de separación. Se rectifica una duplicación
prácticamente colineal de 7,01 m detectada en las pruebas; el contorno
compartido se conserva y se recorta únicamente el tramo exterior duplicado.
Los contornos son catastrales; las alturas y acabados de los muros son
representativos, no mediciones de vallas particulares. Sin añadir puertas ni
inferir accesos. Los acabados de patio se distinguen mediante las familias
verde, mixta, cálida y clara de la ortofoto (sin incorporar la ortofoto como textura).

## Fuente y reproducción

- [INSPIRE Catastro CP](https://www.catastro.hacienda.gob.es/INSPIRE/CadastralParcels/28/28123-RIVAS%20VACIAMADRID/A.ES.SDGC.CP.28123.zip), contornos derivados sin referencias catastrales ni datos personales.
- [IGN PNOA](https://www.ign.es/wms-inspire/pnoa-ma), cuatro marcos de 660 × 660 m a 2 px/m; manifestados en `inventario/PNOA-MARCOS-v170.json`.
- Desde 0.169: `/usr/bin/python3 tools/cartografia/parcelas_almendros.py CP.zip --zona tools/cartografia/zonas/este-norte-v170.json --base BASE169/data/urban_plots.json --mascara-pueblo --salida TEMP.json --inventario inventario/PARCELAS-ESTE-NORTE-v170.json`.
- `/usr/bin/python3 tools/cartografia/deduplicar_borde_170.py TEMP.json data/urban_plots.json`.
- `/usr/bin/python3 tools/cartografia/parcelas_color_este_norte_170.py BASE169/data/urban_plots.json data/urban_plots.json ORTOFOTOS` genera los códigos de tono.
- Pruebas: `pruebas/parcelas-este-norte-v170.cjs`. No se distribuyen los archivos originales.

No aumenta el contador de edificios específicamente reconstruidos: las parcelas
mejoran la lectura de la vivienda y la distribución de los patios.

## Resultado de pruebas

Escritorio y móvil emulado: las 265.744 muestras del suelo son visibles,
261.021,02 m² de suelo nuevo real; las 22.079 muestras de muros
(11.328 compartidas, 10.751 exteriores) son correctas. Comprobados 76.688
puntos de ejes viales, con cero intrusiones de calzada, conflictos de
edificios, terreno bajo las superficies o solapes con jardines anteriores.
Los hashes de los azulejos y de las muestras antiguas coinciden exactamente;
colisiones sin cambios. Ambas ediciones sin errores de red o JavaScript.
Móvil: 4.388.895 bytes; no se afirma mejora de tiempo de carga.
