# Patios residenciales · 0.153

La importación inicial de algunas relaciones OSM tomaba sólo los anillos
exteriores. Esto rellenaba patios abiertos y pozos de luz con una cubierta
continua, incluso en manzanas residenciales grandes. Se han recuperado
20 huecos, con 10.711,325 m² de área conjunta, en 8 huellas de edificio.

## Fuentes, decisiones y límites

- OSM, relaciones residenciales consultadas por la API pública, geometría
  de anillos internos y externos. `tools/cartografia/patios_osm_153.py`
  verifica anillos cerrados, contención, solape del exterior ≥95,5 %, umbral
  mínimo de área y ausencia de otros edificios que cubran el hueco.
  Candidatos con diferencia mayor, accesos no verificados o uso ambiguo
  se dejan como estaban. No se modelan espacios escolares.
- Catastro INSPIRE BU, municipio 28123, 21/08/2026:
  [archivo oficial](https://www.catastro.hacienda.gob.es/INSPIRE/Buildings/28/28123-RIVAS%20VACIAMADRID/A.ES.SDGC.BU.28123.zip).
  El cribado `patios_dgc_153.py` compara huecos de edificios completos
  con el exterior OSM; cuatro de los ocho casos tienen corroboración
  independiente por esta vía. `patios_masa_153.py` procesa partes por nivel,
  con máscara del patio, y acepta geometría escalonada sólo si la
  cobertura directa ≥95,5 %, solapamiento entre alturas ≤0,3 % y
  triangulación válida. Se descartan 2 candidatos a las particiones en
  ejecución, porque sus volúmenes bajos quedaban atravesados por el
  terreno; se conservan sus huecos y volumen simplificado.
- IGN PNOA, WMS OI.OrthoimageCoverage (EPSG:25830) a 4 px/m. Marcos
  en `inventario/PATIOS-MARCOS-v153.json`; `PATIOS-REVISION-v153.json`
  contiene únicamente las ocho geometrías aceptadas. Se revisó cada
  anillo visualmente. Las imágenes y XML consultados no se distribuyen.
- Se mantienen los contornos exteriores y los obstáculos originales, por
  lo que un patio visible no habilita acceso privado, rutas nuevas, puertas
  ni interiores. Las alturas físicas exactas no se han medido. Las
  tres manzanas con cuerpos escalonados tienen 44 cuerpos en conjunto;
  las otras cinco usan una altura de representación simplificada
  (tres con número de plantas OSM explícito y dos aproximadas por altura
  dominante DGC). Cada altura se calcula como 2,95m/planta +0,31m.
- Los tonos de cubierta son interpretaciones de la imagen, no una
  identificación de material ni afirmación de pendiente. Los colores de
  tres zonas de agua y plazas/jardines comunitarios visibles son
  aproximados, con 12 copas de árboles representativas repartidas en dos
  jardines. No son un inventario de cada árbol o instalación privada.

## Dónde verlo

- La Luna: calle del Ecosistema / Océano Atlántico, Agatha Christie /
  Débora Arango y Paseo de las Provincias.
- Santa Marta: manzana al lado de las dos pistas, entre Sierra Nevada y
  Aigües Tortes (Mapa → SANTA MARTA).
- Las Canteras: avenida de Pilar Miró, calle Pilar Bardem.
- Centro: calle Eduardo López Hernando / José Manuel Caballero Bonald.

## Verificación

8 huellas y 49 cuerpos, con las 20 cavidades recuperadas y 3.346
comprobaciones de geometría: 2.742/2.742 rayos de techo (sin ocultamiento,
color erróneo o enterramiento) y 604/604 rayos por los patios sin cubrimiento
en altura de edificio. Las mismas 604 ubicaciones continúan bloqueadas en
la física original para no habilitar acceso. 12/12 muestras de acabados
y 12/12 árboles representativos situados dentro de sus parterres.
Hash de colisiones originales idéntico:
cc9df887f88854d26827aceb7fc6b229ebed5cea9707778c5f5c81654ef30bab.
Escritorio y móvil emulado, Chromium, los resultados sólo difieren en la
etiqueta de edición. QA `pruebas/patios-dgc-v153.cjs`. No se ha medido
rendimiento en el Vector ni se ha probado un teléfono real.

Regeneración: `/usr/bin/python3 tools/cartografia/patios_masa_153.py BU.zip inventario/PATIOS-REVISION-v153.json inventario/PATIOS-MARCOS-v153.json 9300568 14562202` reproduce byte a byte la capa de datos.
Las regresiones de las capas de Santa Marta (0.152) y alturas residenciales
sur (0.146) son idénticas byte por byte a sus resultados de referencia.
