# 0.238 · La Luna, Almendros y Pueblo

Tres mallas locales de 5 m, 324.375 m² (32,4 ha), 13.373 nodos.
Los valores de la caché 0.236/0.237 coinciden exactamente, centímetro
por centímetro, con las dos hojas oficiales recuperadas (0559-8-7 y
0583-1-1). Se mantiene la transición de 35 m al terreno anterior y
se proyectan las calzadas sobre los mismos triángulos. Compresión
predictiva sin pérdidas, 44–47 % menos bytes base64 que enteros
de 16 bits sin predictor. No se distribuye el raster original.

Se contrastaron 153 IDs de vías con OSM (etiquetas originales
24 diciembre 2026); ninguna vía con bridge/tunnel/layer distinto de
nivel superficial dentro del conjunto. No hay solapamiento con
metro, A-3, Cristo, pasos ya modelados, zonas deportivas ni mallas
LiDAR anteriores. Se comprobaron los corredores en código y el
inventario de vías. No se cambian trazados ni colisiones.

Resultados sobre puntos independientes del raster de 0,5 m dentro
del centro de las zonas (no equivalen a precisión topográfica de toda la ciudad):

* Hatshepsut/Juana Doña: 237 puntos, MAE 0,61549 → 0,02221 m.
* Aigües Tortes/Picos de Urbión: 211 puntos, 0,36629 → 0,02204 m.
* España/Plaza de Europa: 644 puntos, 0,43546 → 0,02939 m.
* Conjunto: 1.092 puntos, 0,46117 → 0,02641 m, -94,27%.

PC y móvil emulado: métricas de terreno y circulación idénticas.
5.762 muestras viales nuevas sin enterramientos, huecos ni ausencia
de terreno; 55.108 comprobaciones de superficie y 167,12 m conducidos
en tres recorridos moderados sin contacto, salto espontáneo o desvío.
Las tres zonas anteriores conservan todas las métricas y recorridos
numéricamente idénticos a 0.237. Cero errores JS/peticiones de red;
hash de colisiones idéntico. Móvil completo 5.189.138 bytes.

Se reproduce la altitud medida con una triangulación de 5 m.
Los cortes acusados fuera de calzada (p. ej. algunos patios de
La Luna) aún necesitan geometría específica y contraste visual para
representar correctamente sus muros/límites; no se consideran exactos.

Fuente: Obra derivada de MDT50cm-cob3 2022-2025 CC-BY 4.0 scne.es,
2024 NPC01 provisional. © OpenStreetMap contributors ODbL.
Inventario de OSM y QA adjuntos; pruebas rasantes-lidar-v238.cjs,
decodificar-terreno-v238.cjs y compresion-terreno-v238.cjs.
