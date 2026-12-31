# 0.190 · Huellas residenciales contrastadas

225 edificios (223 casas y 2 bloques; 38 casas antes figuraban como
apartamentos), 939 volúmenes de distintas alturas. Se corrige el propio
contorno del edificio según la geometría del padre catastral, no únicamente
el reparto de altura dentro de la antigua huella OSM. 225 huellas nuevas
con una diferencia relativa de área simétrica del 8,03 al 43,05%.
Son **7.000 de 15.493 edificios** del modelo con ajuste estructural
específico (45,18%), no un censo oficial ni porcentaje de beta.

Distribuidos especialmente por Rivas Centro, Las Canteras, Los Montecillos,
Rivas Este y Pueblo. Las formas y niveles se aproximan mediante cartografía;
fachadas y huecos representativos, no ventanas verificadas individualmente.
24 cuadros ortofotográficos contrastados visualmente; seis construcciones
en fase de obra en la imagen disponible se excluyeron, y cuatro candidatos
se retiraron después de encontrar interferencias visuales con otras cubiertas
en el primer ensayo de ambas ediciones.

Fuentes: [Catastro INSPIRE BU, municipio 28123](https://www.catastro.hacienda.gob.es/webinspire/),
[IGN PNOA](https://www.ign.es/wms-inspire/pnoa-ma), y OSM. No se incluyen
ortofotos ni ficheros catastrales originales, propietarios, referencias
catastrales o domicilios personales. Las identificaciones de trabajo son
las de los objetos OSM ya integrados.

Método reproducible: partir de BASE188, ejecutar
`tools/cartografia/alturas_huellas_190.py BASE188 BU.zip RAW`;
`tools/cartografia/filtrar_huellas_190.py BASE188 RAW FILTRADO`;
`tools/cartografia/aplicar_huellas_190.py BASE188 FILTRADO [IDs excluidos]`;
`tools/cartografia/tonos_huellas_190.py ORTOS FILTRADO BASE188/src/places/alturas_este_norte_data.js BASE188/src/places/alturas_bordes_data.js [IDs excluidos]`.
Los IDs excluidos se documentan en `inventario/RESUMEN-HUELLAS-v190.json`.
Correspondencia única, al menos 78% mutuo, centro a ≤1,8 m, protección
de viales, parcelas, linderos, zonas ajardinadas y geometrías vecinas.
Las 225 sustituciones y el contorno previo están registrados en
`inventario/REEMPLAZOS-HUELLAS-v190.json`. Las colisiones cambian únicamente
dentro de dichas huellas; no se han modificado los trazados, parcelas o
vegetación previos.

La optimización experimental 0.189 no se incorpora: aunque la prueba
inicial aceleró el cálculo de las parcelas, el ensayo en orden inverso
no reprodujo la mejora global de carga. Se conserva el comportamiento
estable 0.188 con geometrías exactas.

## Comprobaciones en ambas ediciones

12.406/12.406 rayos nuevos y 304.028/304.028 de regresión; cuatro
rayos de anillo interior y 521 muros correctos. Cero cubiertas ocultas,
puntos sin superficie, conflictos con calzada, errores de navegador
o peticiones externas. Exactamente 225 polígonos de colisión sustituidos:
al normalizarlos a sus contornos anteriores, el hash de todos los bloques
es idéntico al de 0.188. Todas las geometrías GEO1 salvo las 225 huellas,
todos los registros CAD2 anteriores, parcelas y relieve idénticos.
12 flujos Base85 verificados; móvil 5.023.418 bytes, margen 219.462
bytes respecto a 5 MiB.
