# 0.177 · Corrección de alturas residenciales

78 huellas de vivienda en Covibar, Almendros, Zarzuela, Chopera y cercanías
con altura anterior claramente distinta del número de plantas
documentado en Catastro. 36 de dos plantas, 24 de tres y 18 de una.
Las cubiertas y huellas mantienen su contorno OSM y colisiones;
no se infiere el alzado real ni las pendientes. Alturas estimadas:
3,25 m, 6,03 m y 8,81 m, respectivamente. No se toca ninguna ficha
que ya tuviera una corrección específica.

Se exige cobertura superior al 97%, planta dominante cubriendo al
menos 96,2% de la huella, diferencia de altura superior a 0,82 m, sin
conflicto con las plantas OSM explícitas ni solape relevante de edificios.
Se descartaron dos huellas no suficientemente reconocibles como vivienda
en el repaso de ortofotos. 6 tonos teja y 1 claro confirmados
estadísticamente; los demás conservan su apariencia anterior.

Referencias: [INSPIRE BU Catastro, 28123](https://www.catastro.hacienda.gob.es/INSPIRE/Buildings/28/28123-RIVAS%20VACIAMADRID/A.ES.SDGC.BU.28123.zip);
[IGN PNOA](https://www.ign.es/wms-inspire/pnoa-ma), marcos de 660 × 660 m
a 2 px/m listados en `inventario/PNOA-MARCOS-v177.json`.
No se incluyen archivos originales ni datos identificativos de Catastro.

Reproducción desde 0.176: `tools/cartografia/auditar_un_nivel.py BASE176 BU.zip RAW.json`,
seguido por `tools/cartografia/tonos_un_nivel_177.py RAW.json ORTOS`.
El resultado independiente es `src/places/altura_un_nivel_data.js`.

Pruebas: 792/792 rayos sobre cubiertas en escritorio y móvil; todas visibles,
sin errores de color, ocultación o solape, misma firma de colisiones,
sin errores JavaScript/red. La superficie de parcelas y vías no cambia.
Móvil: 4.816.728 B.

Registro estructural específico del modelo: 3.614/15.493 edificios (23,3%).
No equivale a porcentaje de beta acabada ni censo oficial.
