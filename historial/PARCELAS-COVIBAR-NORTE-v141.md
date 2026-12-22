# Covibar norte: parcelas residenciales, 0.141

Se prolonga la revisión de las hileras de la 0.139. Las referencias son los
contornos anónimos de Catastro INSPIRE CP, las huellas OSM y la ortofoto IGN
PNOA a 3 píxeles/m (EPSG:25830, 453380,4468630,453860,4469570). No se incluyen
fotografías, identificadores catastrales ni datos de ocupantes.

## Selección

- 224 parcelas candidatas en el ámbito de las hileras revisadas.
- 170 parcelas con asociación uno-a-uno a 170 huellas de la revisión
  0.139. Umbral superior al 92% de la huella OSM dentro de CP; superficie
  de parcela ≥108% de huella modelada. Solo IDs previamente comprobados
  como viviendas bajas, independientemente de etiqueta OSM genérica.
- Revisión superpuesta sobre PNOA, recorte de huellas próximas (incluidas las
  inmediatamente fuera del ámbito), rechazo si hay solape significativo con
  otra casa del conjunto, y máscara de viales/aceras/caminos/carril bici.
- Cinco grupos con 33, 44, 48, 38 y 7 parcelas. Las restantes se dejan sin
  cercados inventados, especialmente donde la huella incluye patios o donde
  no hay coincidencia individual suficiente.
- 38.910,11 m² de superficie catastral de las 170 parcelas, no superficie
  renderizada de patios; 293 espacios de suelo después de los recortes,
  674 segmentos de borde, 2.858,69 m interiores y 2.557,14 m exteriores
  antes de las máscaras adicionales de juego.

Las separaciones siguen los límites geométricos de CP, con tratamientos
visuales aproximados de murete bajo. No representan un levantamiento de
vallas, cancelas, especies vegetales o permisos de acceso. Sin cambios en
las colisiones, circulación, ni volúmenes de edificios. Los patios se
muestran en tonalidades dominantes: 70 verdes, 55 mixtos, 57 neutro claro,
23 cálidos/pavimentados aproximadamente y 88 sin clasificación segura,
que conservan la paleta previa. Es una interpretación estadística de
superficies y no una copia de texturas ni un inventario de materiales.

## Reproducción

```sh
/usr/bin/python3 tools/cartografia/parcelas_almendros.py CP.zip \
 --zona tools/cartografia/zonas/covibar-norte.json \
 --base ../base140/data/urban_plots.json --salida /tmp/plots141.json
/usr/bin/python3 tools/cartografia/parcelas_color_norte_141.py \
 ../base140/data/urban_plots.json /tmp/plots141.json covibar-all.jpg
```

La serie de colores comienza en el índice 343 (293 nuevos polígonos).
Los 343 polígonos y 1281 segmentos anteriores son el prefijo exacto del
archivo resultante. La edición móvil conserva la compresión de la 0.140.

## Resultado de pruebas

Las geometrías de los 62 tiles anteriores de parcelas (posición, normales
y colores) tienen hashes idénticos a la 0.140, y todos los colisionadores
del mundo mantienen SHA256
cc9df887f88854d26827aceb7fc6b229ebed5cea9707778c5f5c81654ef30bab.

En Chromium de escritorio y móvil emulado, exactamente los mismos resultados:
22.380,34 m² de patios renderizados; 18.816/18.816 rayos de suelo y
2.550/2.550 de muros, ningún punto enterrado ni conflicto detectado con
huellas de edificios/calzada. 5.382 muestras centrales de viales y caminos,
ninguna intrusión. 2.858,69 m de muretes interiores y 2.557,14 exteriores.
Regresión de las cubiertas 0.139: 5.628 + 766 rayos correctos, sin huecos.
El generador CP y la clasificación de tonos se reprodujeron byte a byte.
Resultados en pruebas/PARCELAS-NORTE-v14*.json y REGRESION-COVIBAR-NORTE-v141.json.
HTML móvil: 4.734.541 B; 508.339 B de margen respecto de 5 MiB.
