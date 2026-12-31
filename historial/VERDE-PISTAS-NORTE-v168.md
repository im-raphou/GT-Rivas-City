# 0.168 · Zonas verdes del norte y pistas de la Chopera

Se conservan los ocho grupos de zonas verdes de versiones anteriores.
Los marcos PNOA de 0.166 permiten localizar manchas de arbolado y
pavimentos que rodean las viviendas recientemente diferenciadas.
Se trazan zonas comunes, corredores de vegetación y bosque; los
centros de copa son representativos, no inventario de árboles exactos.
En masas densas, se muestreó la tonalidad compatible con vegetación
dentro de contornos revisados visualmente, sin atribuir especies.
No se añaden accesos, viviendas, interiores ni propietarios.

Tres ámbitos, coordenadas aproximadas (x,z del juego):
- Paseo de Cantabria / Ricardo Zamora (238,-942).
- Paseo de la Chopera / Jilgueros / Jazmín (935,-1312).
- Ladera junto a Eucaliptos / Rododendro (1851,-902).

Se recorta el terreno nuevo contra calzadas, caminos, huellas,
parcelas y todas las zonas comunes previas. En el acercamiento de
la Chopera se observa que parte de la copa y su sombra estaban sobre
una pista verde, no sobre terreno plantado. Se reserva por tanto todo
el contorno deportivo antes de generar la vegetación.

## Tres superficies deportivas exteriores junto a la Chopera

En (943,-1293) se modelan el pavimento de dos pistas azul grisáceo
y una verde, borde rojizo y zonas amarillas, según la ortofoto de
720x720 a 6px/m (EPSG:25830, 454380,4468580,454500,4468700).
Se añaden las líneas principales visibles y arcos aproximados,
no una certificación de las dimensiones reglamentarias. La cubierta
vegetal se aparta de las pistas; no se inventan entradas, vallados,
porterías o equipamiento. La pintura se recorta contra las mallas
emitidas realmente en el motor, para no quedar flotando sobre
triángulos diminutos omitidos en la teselación. Las pistas no
modifican la circulación ni las colisiones.

Fuente: © IGN España [PNOA ortofoto WMS](https://www.ign.es/wms-inspire/pnoa-ma),
marcos de inventario/PNOA-MARCOS-v166.json. No se distribuye
la imagen de referencia. Se conservan las fuentes y licencias previas.

Reproducción:
- `/usr/bin/python3 tools/cartografia/verde_norte_168.py BASE_VERDE167 REF166`
- `/usr/bin/python3 tools/cartografia/pistas_chopera_168.py`
- Compilar ambas ediciones. Contiguo a las pistas queda aún pendiente
  el mobiliario y el acabado de los caminos.

## Comprobaciones

310 árboles representativos (26 Cantabria, 47 Chopera, 237 ladera),
97 candidatos rechazados por las máscaras, proximidad u otros
controles. 34.977,20 m² de suelo ajardinado, bosque y pavimentos
realmente emitido. 38.485 muestras de superficie y 16.849 puntos de
ejes viales, todos válidos en las dos ediciones; sin invasiones de
calzada, edificios, parcelas ni zonas verdes anteriores, y todos
los árboles apoyados en suelo.

Pistas: 2.463,06 m² de superficies de color y 37,63 m² de pintura
blanca. 5.587 muestras de superficie, incluidas 1.289 de marcas
sobre base, todas válidas. Las dos ediciones coinciden; 81 puntos
de ejes viales sin invasiones. No se modifican las colisiones.
La firma de colisiones permanece idéntica en ambas pruebas.

Las separaciones de parcelas también se enmascaran con un margen
de 0,18 m, además de los polígonos, para conservar los 6.875
muros y 186.069 muestras del parcelario de 0.166. La prueba final
del parcelario coincide byte a byte con la anterior. Los datos
de pistas no cambiaron tras esta corrección (SHA256 comprobado).
La prueba de arranque táctil sin instrumentación pasó en móvil
emulado, con menús, mapa, teletransporte y conducción (2,70 m
de desplazamiento y 0,0452 rad de giro), sin errores ni red,
antes del último ajuste de márgenes vegetales; no se ha cambiado
la lógica de controles.
La edición móvil queda en 4.018.395 B (1.224.485 B de margen bajo
5 MiB). Regeneración del suelo y pistas byte a byte; los ocho
grupos verdes originales permanecen exactos.
