# 0.161 · Parcelas residenciales del oeste

Se añaden 252 parcelas compatibles con las viviendas bajas diferenciadas
en 0.160, sobre las zonas Acacias–Álamos–Margarita, Eucaliptos–Encina Verde,
Nogales–Naranjos/Almendros sur y Lavanda–Canela. Los límites proceden de
Catastro INSPIRE CP (municipio 28123) y la selección se contrasta con
las huellas de edificio y el parcelario previamente incorporado.

- 95.035,44 m² de parcela catastral; 393 piezas de suelo que, una vez recortadas,
  aportan 60.574,13 m² de superficie renderizada.
- 1.397 segmentos de separación; 3.422,49 m de linde interior y 9.568,06 m exterior.
- 341 piezas de suelo reciben tonos representativos según la ortofoto PNOA:
  59 verdes, 156 mixtos, 10 claros y 116 cálidos. 52 conservan el tono previo.
- 55 candidatos rechazados antes de generar la geometría por incompatibilidades
  con parcelas, viviendas o superficies anteriores.
- Distribución: oeste-centro 135, Eucaliptos norte 44, Almendros sur 34,
  Artos sur 39.

Las alturas y materiales de las divisiones son aproximaciones visuales, no
mediciones de vallas reales. No se inventan accesos privados ni se cambia el
sistema de colisiones. Quedan parcelas no asociadas con suficiente confianza,
vegetación, cubiertas y detalles individuales pendientes.

## Pruebas y reproducción

`pruebas/parcelas-oeste-v161.cjs` comprueba ambos HTML:
109.880 muestras de suelo y 5.947 de divisiones visibles; 83.722 comprobaciones
sobre ejes viarios. Cero intrusiones, conflictos de edificios, carreteras o
superficies previas. Preservados los hashes de los anteriores azulejos
de geometría/normal/color y la firma de colisiones. Se conserva asimismo la
regresión de 25.334 rayos de tejados de la versión 0.160.

El manifiesto `tools/cartografia/zonas/oeste-v161.json` y los generadores
`parcelas_almendros.py` / `parcelas_color_oeste_161.py` reproducen los datos
a partir del CP municipal y los cuatro marcos PNOA de 0.160.
Los inventarios y el resumen SHA-256 están en `inventario` y `pruebas`.
No se incluyen los archivos catastrales ni la ortofoto bruta.

## Menú de escritorio

Integra la contribución de **atunfrito**, [PR #1](https://github.com/im-raphou/GT-Rivas-City/pull/1):
menú desplegable por categorías, prioridad de Escape y bloqueo de teclas
mientras está abierto, manteniendo el menú táctil separado. Se integró sobre
la versión privada de desarrollo sin reemplazar su cartografía por la versión web.
