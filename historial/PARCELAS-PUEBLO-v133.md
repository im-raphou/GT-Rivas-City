# Parcelas de Suiza y Noruega (0.133)

Se añade una selección de 18 contornos de Catastro INSPIRE CP, diez en
Suiza y ocho en Noruega, identificados como conjunto de adosados en la
ortofoto PNOA del entorno de Casa Grande. El área total de los contornos
es 5.777,29 m². El generador conserva los 207 contornos antes incorporados
en Los Almendros/Gavilanes/Bohemios, no añade identificadores de parcela,
propietarios ni datos de ocupación.

Para evitar paredes en medio de las casas, se combinan ambas referencias
de huella: las 18 originales del OSM y las 74 partes DGC que las
reemplazaron visualmente en 0.132. Se recortan también los viales y
senderos. El resultado previo al recorte de bordillos en tiempo de
ejecución consta de 33 zonas de suelo y 90 segmentos de borde, 322,08 m
entre parcelas y 317,12 m exteriores. Las paredes de separación son
una interpretación visual de los límites, no una copia de alturas,
muros, accesos, jardines o vegetación privada observada. No se crean
colisiones ni nuevas entradas.

Fuentes: [Catastro INSPIRE CP 28123](https://www.catastro.hacienda.gob.es/INSPIRE/CadastralParcels/28/28123-RIVAS%20VACIAMADRID/A.ES.SDGC.CP.28123.zip),
[IGN PNOA](https://pnoa.ign.es/) EPSG:25830 BBOX 455775,4464280,456155,4464580
(4 px/m); OSM y las plantas DGC de 0.132. No se distribuye el fichero
original ni la ortofoto. Reproducción:
```sh
/usr/bin/python3 tools/cartografia/parcelas_almendros.py CP.zip \
    --zona tools/cartografia/zonas/suiza-noruega.json \
    --mascara-pueblo --base BASE.json --salida NUEVA.json \
    --inventario inventario/PARCELAS-PUEBLO-v133.json
```
BASE corresponde a data/urban_plots.json de 0.132. La salida debe ser
distinta y se comprueba que no haya zonas repetidas.

## Preparación por zonas, en vez de un único rectángulo de ciudad

Los dos conjuntos distan kilómetros; utilizar una sola consulta de
terreno para ambos agregaba miles de triángulos intermedios que las
parcelas nunca necesitaban. Los grupos de contornos a menos de 180 m
en ambas dimensiones comparten un índice. Se forma cada agrupación
antes de dibujar; se conserva el orden original de la consulta y las
triangulaciones. No se toca el motor de colisiones ni el terreno.

Prueba serial de carga (Chromium SwiftShader en la nube, sin bucle de
render, orden global/local y local/global). Comparación de la misma
0.133 con los dos algoritmos: 1.387,0 y 1.213,1 ms para preparar
parcelas con el rectángulo global, 528,8 y 631,7 ms por grupos.
Medianas 1.300,05 → 580,25 ms (−55,4%). Arranque hasta escena lista
16,063 → 15,255 s y 16,550 → 15,778 s. Se trata de un perfil de
construcción de escena, no de FPS ni una medición en el Vector.
Comparados hashes SHA-256 de posición, normal y color de las 62 mallas
(resultados idénticos); las 54 mallas antiguas coinciden también con
0.132. No pierde ni mueve un contorno. Los tiempos dependen de la
máquina. Evidencia: pruebas/perfil-parcelas-v133.cjs y
PERFIL-PARCELAS-v133.jsonl.

## Comprobación integrada
En las dos ediciones: 2.910/2.910 muestras de suelo visual
(3.354,56 m² finalmente dibujados), 304/304 muestras de paredes
(162 internas y 142 exteriores), cero intrusiones en edificios,
calzadas y 2.448 muestras de ejes viales, senderos y carriles bici.
Conservadas las 74 partes DGC, 1.528/1.528 muestras de techo/colisión,
2.571 muestras de carretera, 4 porterías, 11 árboles deportivos y
aceras del Metro Pueblo. Prueba desde Explorar a pie → Metro Pueblo
con escritorio y móvil horizontal emulado; véase
parcelas-pueblo-v133.cjs y los dos RESULTADO-PARCELAS-v133.
