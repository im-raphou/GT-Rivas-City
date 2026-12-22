# Iterar barrios más rápido (0.112)

- Los recortes para parcelas pasan a un manifiesto con límites, escala y filas
  observadas. Se puede medir una zona en seco, regenerarla a un archivo de
  prueba, revisar coincidencias y mezclar una base en una salida nueva. El
  generador filtra por extensión antes de crear geometrías y detiene una
  ampliación si pisa parcelas generadas.
- La vista previa local en `tools/vista_previa.py` actualiza CSS sin
  reiniciar el juego ni perder el punto de prueba. Los cambios de lógica o
  datos recargan la página. No necesita dependencias de servidor, no toca
  los HTML de entrega y no escucha en la red externa.
- Al construir calzadas se deciden una sola vez por tramo las rotondas
  cercanas a sus extremos. Las caras lejos de sus cuatro zonas de ajuste no
  construyen la lista de puntos usada para proyectar sobre el terreno.
  Límites, cantidades, vértices y normales se verifican contra 0.111.

Esta tanda no cambia las 207 parcelas ni añade un sector nuevo. El perfil
`pruebas/perfil-carga-v112.cjs` mide el arranque en un Chromium de pruebas,
en orden alternado y sin bucle de render. No da FPS ni simula el Vector. 

**Pruebas:** dos pasadas de escritorio alternadas, coste mediano de preparar
calzadas **2.373 → 1.784 ms** (aprox. −25%). El arranque total quedó al
mismo nivel (**20,68 s frente a 20,77 s**), por lo que no se anuncia una
mejora global. 1.348 mallas viales quedaron bit a bit idénticas en posiciones
y normales, y sus contadores no cambiaron. El test móvil emulado conservó
rutas y accesos. En la vista previa, un cambio CSS se vio tras **716 ms**
sin recargar ni cambiar de posición; la lógica se recompiló aparte.
El generador regeneró Gavilanes–Bohemios byte por byte y rechazó una
ampliación que repetía esa zona sin modificar el fichero original.
