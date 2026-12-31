# 0.197 · Arranque más eficiente

Optimización sin modificar datos, mallas, colisiones, materiales ni
niveles de detalle. Consulta de terreno que ocupa una sola celda:
usa la lista ordenada de triángulos de esa celda directamente, sin
crear un Set ni ordenar de nuevo. Consultas de vías y huellas con
bucles de salida temprana; mismo cálculo de distancia. Cálculo de
presencia en bordillo sin resolver una altura que no se usa y caché
de coordenadas exactas limitada a cada parcela.

En Chromium móvil emulado, dos pruebas por versión (orden A-B-B-A):
carga total de 46,77 y 49,12 s frente a 45,68 y 44,53 s; media
47,94 → 45,11 s (-5,9%). Construcción de parcelas 12,05 y 12,56 s
frente a 11,04 y 10,04 s; media 12,31 → 10,54 s (-14,3%).
La primera pareja convivió con tareas breves de archivado; no es una
garantía de FPS ni de tiempos en otro equipo. La segunda pareja
invertida reproduce la dirección de la mejora. Una prueba de
escritorio pasó 46,28 → 41,25 s (-10,9%, una sola pareja).

Prueba de escena completa en ambas ediciones: hashes idénticos de
todos los atributos de mallas, matrices, colores, atlas, calzada,
relieve y colisiones. Móvil 9.362 nodos y 9.012 geometrías; escritorio
9.363 y 9.013. Todas las geometrías y bloques CAD3, GEO1, PLT3 y
relieve idénticos; transporte Base85 12 flujos exactos.
