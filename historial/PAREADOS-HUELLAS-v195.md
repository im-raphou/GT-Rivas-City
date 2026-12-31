# 0.195 · Pares de viviendas con contornos diferenciados

42 edificios del modelo que agrupan 84 contornos catastrales residenciales
(2 por huella). Redibujada la envolvente real de cada pareja; se conservan
los grupos de cuerpos separados aunque toquen entre sí. Las 84 unidades son
geometrías padre de edificio, no un número oficial de hogares. Las 42
huellas ajustadas cuentan una vez en el progreso: 7.223 de 15.493 (46,62%).

Fuentes: [Catastro INSPIRE BU](https://www.catastro.hacienda.gob.es/webinspire/)
y [IGN PNOA](https://www.ign.es/wms-inspire/pnoa-ma). Cuatro cuadros
visualmente contrastados en Rivas Centro/Santa Mónica/Montecillos y
ladera este. No se incluyen los archivos originales o referencias
catastrales, domicilios ni titulares. Se descartan 3 geometrías por
proximidad a vías o incompatibilidad con la máscara.

Método: identificación de múltiples padres en una huella con cobertura
mutua alta, geometría unida simple, centroides a ≤3 m y preservación de
vías, parcelas y demás superficies. Se ajustan los cuerpos al contorno
real, preservando el ordinal anónimo de cada grupo. Regeneración:
`tools/cartografia/alturas_conjuntos_huellas_195.py BASE194 BU.zip RAW`;
`tools/cartografia/filtrar_huellas_195.py BASE194 RAW FILTRADO`;
`tools/cartografia/aplicar_huellas_195.py BASE194 FILTRADO`;
`tools/cartografia/tonos_conjuntos_195.py ORTOS FILTRADO BASE194/src/places/alturas_este_norte_data.js BASE194/src/places/alturas_bordes_data.js`.

QA real ambas ediciones: 5.818/5.818 rayos nuevos y 331.012/331.012
de regresión, 662 muros de anillo, cero cubiertas ocultas o intrusiones.
Exactamente 42 polígonos de colisión sustituidos. Al normalizarlos a
sus huellas anteriores, el hash de todos los bloques coincide con
0.194. Todas las geometrías GEO1 salvo las 42 huellas, registros CAD3
anteriores, relieve y parcelas idénticos. 12 flujos Base85 exactos.
Móvil 5.028.201 bytes, margen 214.679 bytes.
