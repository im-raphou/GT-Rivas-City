# 0.165 · Naves industriales del oeste

Antes de esta revisión, numerosos pabellones aparecían como viviendas o
bloques residenciales. Se conservan las diez naves revisadas en 0.162 y
se incorporan **303 huellas** de naves y edificaciones auxiliares dentro
de recintos de uso industrial visibles en cuatro ortofotos PNOA. Se
cambia la familia visual, no se inventan entradas, empresas o ventanas.

- 164 perfiles anteriores de apartamentos, 102 de casa, 34 naves y 3 comercios.
- Acabados: 173 claros, 69 gris azulados, 56 neutros y 5 terracota.
- Superficie en planta: 145.683,873 m². Los contornos existentes no cambian.
- Se rechazan intersecciones de más de 1 m², huellas parciales,
  duplicadas o con un modelo especial previo. La estadística de descartes
  cuenta comprobaciones de marcos, no necesariamente IDs distintos.
  Un candidato adicional (670991176) queda descartado al detectar una
  cubierta oculta en la prueba real; no se borra su malla previa.

## Alturas con datos públicos contrastados

En 121 huellas (70.493,57 m²), se usa la mediana de la altura
normalizada de edificación del IGN, no la altura por defecto de un
piso residencial. El WCS devuelve píxeles de 2,5 m relativos al suelo,
primera cobertura de PNOA-LiDAR (clase 6). No son las alturas LiDAR
de 2024 ni una medición de la forma exacta de cada tejado.

Se exigieron al menos 12 celdas del interior erosionado 1,5 m,
90% de muestras válidas, rango intercuartílico ≤ 2,5 m, mediana 3–20 m,
diferencia ≥2 m respecto a la altura anterior, y coincidencia con
parcelas edificadas de uso industrial de Catastro construidas a más
tardar en 2008 (cobertura ≥90%, observada mínima 96,284%; otro uso
≤5%). Se comprobaron los volúmenes visibles en las ortofotos.
La corrección mediana es +4,4 m. El plano de cubierta sigue aproximado;
no se reconstruyen todavía pendientes ni lucernarios. La antigua
geometría 2D de colisión, terreno y calzada permanecen intactos.

Fuentes:
- © IGN España · [PNOA ortofoto](https://www.ign.es/wms-inspire/pnoa-ma),
  marcos definidos en inventario/PNOA-MARCOS-v162.json.
- © IGN España · [MDSnE2,5 primera cobertura](https://centrodedescargas.cnig.es/CentroDescargas/modelo-digital-superficies-edificacion-mdsne2_5-primera-cobertura) · CC BY 4.0, [WCS](https://wcs-mds.idee.es/mds). El GetCapabilities confirma la cobertura y licencia. Alturas derivadas.
- © Dirección General del Catastro · INSPIRE BU, municipio 28123.
  No se distribuyen datos de dueños, imágenes de referencia ni GeoTIFF.

Reproducción:
1. `/usr/bin/python3 tools/cartografia/naves_oeste_165.py <carpeta REF162> <industrias_oeste_data.js 0.164> <INDUSTRIAS-OESTE-v162.json>`
2. Obtener WCS mdsn_e025: EPSG:3042 con easting 453600–454900 y
   northing 4465800–4467100, 520x520, resolución 2,5 m.
   `/usr/bin/python3 tools/cartografia/alturas_naves_165.py <BU.zip> <GeoTIFF>`
3. Compilar las dos ediciones. Las alturas aceptadas y motivos de
   exclusión quedan en inventario/ALTURAS-INDUSTRIALES-v165.json.

## Localización (x,z)
- Fragua / Técnica / Berbiquí (632,1043).
- Electrodo / Torno / Cincel / Martillo (527,586).
- Ignacio Zuloaga / Joaquín Sorolla (957,1141).
- Tornillo / Fundición / Clavo (897,789).

Los sectores aún tienen formas industriales pendientes, especialmente
donde hay volúmenes superpuestos. No se afirma que cada nave tenga
ventanas, puertas o perfil de cubierta fiel, ni que las alturas de
2026 sean exactas. No se modifican accesos, seguridad ni rutas.

## Comprobaciones de la compilación

313 huellas del registro industrial en total (303 nuevas). Las 1.135
muestras de cubierta y las 1.763 de paredes pasan en ambas ediciones,
incluidas las 121 alturas representativas. Las 28.588 muestras de
cubiertas residenciales de las 590 viviendas anteriores pasan y los
resultados no industriales de su regresión permanecen idénticos.
El hash de colisiones 2D es idéntico al de 0.164. No hay errores JS ni
peticiones externas durante la prueba. Datos derivados reproducidos
byte a byte en ambos generadores. El archivo móvil ocupa 4.644.062 bytes,
598.818 bytes por debajo de 5 MiB. El posterior ajuste del crédito IGN
no cambió el JS del juego (SHA256 comprobado). No se afirma un aumento
de FPS.

Registro específico del mapa: 2.199 de 15.493 IDs de edificio modelo
(14,19%), no porcentaje de beta acabada ni censo oficial de edificios.
