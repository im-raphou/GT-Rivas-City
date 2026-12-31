# 0.166 · Más chalets y adosados del norte

375 huellas de vivienda diferenciadas, 1.165 cuerpos escalonados,
53.293,545 m² de huellas modeladas. Registro de cuerpos residenciales
590 → 965 huellas y 2.150 → 3.315 cuerpos. El aspecto de una vivienda
se contrasta con su volumen catastral y la ortofoto; no se trata de
clonar un modelo sobre cada calle. Una huella antes con perfil de
apartamentos pasa a vivienda baja. Los otros 374 ya eran perfil casa.
185 tonos conservan el anterior, 146 terracota, 41 claros, 3 grafito.

953 candidatas iniciales en seis marcos, 377 pasaron controles de
cobertura y geometría (sin intersecciones entre huellas >1 m²).
Las pruebas de malla real detectaron dos ya descartadas en v160
(421427613 y 1388383808), con cubiertas ocultas. Se conservaron
sus modelos anteriores, sin afirmar que se hayan reparado.
En los modelos definitivos, cobertura directa mínima 95,5152%;
media ponderada 98,2097%. Los pequeños huecos residuales se asignan
a la pieza contigua; no se añaden plantas arbitrarias. Cada cuerpo
tiene 2,78m por planta y 0,47 m de margen, como en la serie anterior:
son alturas aproximadas a partir de plantas catastrales, no alturas
medidas de cada faldón. Se conservan las colisiones y contornos 2D.

## Localización

- Calle de Boras / Manuel de Falla / avenida de la Zarzuela
  (377,-1248): 181 huellas.
- Paseo de la Chopera / Robles / Jilgueros / Nogales
  (1029,-1319): 139 huellas.
- Plaza de los Madroños / Granados / Tamarindo / Rododendro
  (1533,-1220): 54 huellas.
- Una huella junto a Avenida de la Integración, Ricardo Zamora;
  las dos candidatas de Acacias/Castaños se rechazan por la prueba
  de cubierta oculta.

## Parcelas y separaciones

Se añadieron 294 parcelas contrastadas con las nuevas viviendas
con datos catastrales previos conservados sin alteración. La
superficie catastral total nueva es 145.663,7 m²; 372 piezas de suelo,
1.644 segmentos de linde (5.622,96m interiores y 9.332,46m exteriores).
133 parcelas en el marco Boras/Zarzuela, 113 Chopera/Nogales,
47 Madroños/Tamarindo y 1 Integración/Ricardo Zamora.
Los tonos de sus 372 piezas de suelo: 214 mixtos, 84 cálidos,
42 verdes, 8 claros y 24 conservan el anterior. Se mantiene la forma
de las 1.406 piezas y 4.760 segmentos anteriores, sin solapes
muestrales con edificaciones ni caminos. Las divisiones son aproximaciones
visuales sobre las lindes, no un registro de materiales de muros.
Todavía quedan 81 huellas de esta tanda sin nueva parcela aceptada,
algunas pueden ya tener una. La vegetación individual y el perfil
exacto de cubierta siguen pendientes. No se suponen accesos,
propietarios ni usos privados.

Reproducir parcelas: `/usr/bin/python3 tools/cartografia/parcelas_almendros.py CP.zip --zona tools/cartografia/zonas/norte-v166.json --base BASE165 --salida NUEVO --mascara-pueblo --inventario AUDIT` y `/usr/bin/python3 tools/cartografia/parcelas_color_norte_166.py BASE165 NUEVO REF166`.

## Fuentes y piloto de aceleración

- © Dirección General del Catastro, INSPIRE BU, 28123.
- © IGN España · PNOA ortofoto: 5 marcos EPSG:25830 con 2 px/m
  en inventario/PNOA-MARCOS-v166.json.
- © IGN España · MDSnE2,5 primera cobertura, CC BY 4.0. Se descargó
  un recorte de 2 km x 2 km (easting 453300–455300,
  northing 4467300–4469300), WCS mdsn_e025, 799x799,
  tamaño de píxel efectivo 2,5031m. El piloto detectó 116 candidatas
  a revisión de alturas sobre huellas residenciales antiguas;
  la revisión de partes catastrales mostró que muchas eran
  escalonadas y no debía aplanarse su cubierta a la mediana MDS.
  El MDS ayudó a identificar candidatos de vivienda baja; no se
  incorporaron alturas planas del MDS a estas 375 huellas.
  Los datos auxiliares están en inventario/PILOTO-MDS-NORTE-v166.json,
  el procedimiento en tools/cartografia/auditar_alturas_norte_166.py.
  No se distribuye el raster original.

Reproducción desde 0.165:
1. `/usr/bin/python3 tools/cartografia/alturas_norte_166.py BU.zip REF166/raw BASE_JS PILOTO-MDS-NORTE-v166.json`.
2. Copiar PNOA-MARCOS-v166.json a REF166/frames.json, disponer
   las ortofotos del manifiesto con sus nombres de marco.
   `/usr/bin/python3 tools/cartografia/tonos_norte_166.py REF166 BASE_JS BASE_INVENTARIO 421427613 1388383808`.
3. Compilar las dos ediciones. No se distribuyen las imágenes de
   referencia ni los datos originales de Catastro.

El piloto no representa 116 edificios adicionales ni un inventario oficial.

## Comprobaciones

Las dos ediciones verificaron 43.864 muestras de cubiertas residenciales,
sin huecos ni ocultaciones, 1.135 muestras de cubierta industrial y
1.763 muestras de paredes industriales; siguen intactas 121 alturas
industriales de 0.165. El registro de 590 viviendas previo conserva sus
objetos byte a byte; los nuevos datos se regeneraron exactamente.

En las parcelas, ambas ediciones verifican 186.069 muestras del suelo
real (94.531,00 m² de patios y jardines renderizados), 6.875 muestras
de divisiones (2.529 interiores y 4.346 exteriores) y 74.683 puntos
de ejes viales, sin invasiones, solapes muestrales ni cotas ocultas.
Los 311 azulejos anteriores y los hashes del prefijo de muestras
(375.002 suelo / 19.514 divisiones) conservan los valores exactos.
No se computan nuevos edificios por cada división: el indicador
es de IDs distintos. La firma de colisiones permanece idéntica.
Regeneración del parcelario, inventario y tonos bit a bit.
La edición móvil ocupa 4.850.994 B, 391.886 B por debajo de 5 MiB.
No se afirma una mejora del tiempo de carga ni FPS.

Registro específico del mapa: 2.574 de 15.493 IDs de edificio modelo
(16,61%), no porcentaje de beta acabada ni censo oficial.
La regresión final móvil de cubiertas tras incorporar las parcelas
coincide byte a byte con la prueba de viviendas previa; todas las
muestras conservan su resultado.
