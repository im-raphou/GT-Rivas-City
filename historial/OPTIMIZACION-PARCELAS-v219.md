# 0.219 · Construcción y memoria de las parcelas

Tres optimizaciones sin modificar datos cartográficos, geometrías,
texturas, física, colisiones ni red de circulación.

- Claves numéricas inyectivas de celda dentro de los límites seguros
  de la cuadrícula espacial; consulta de una única celda sin formar
  cadenas. La API de cadena se conserva y fuera de rango se usa la
  representación original. Orden de inserción y consultas idénticos.
- Recorte de triángulos por semiplanos con asignación perezosa de
  arrays, conservando el orden de vértices y el cálculo original de
  intersecciones. Reutilización del último mosaico de parcela y
  escritura directa de atributos.
- En la entrega normal no se conservan las 1.494.920 muestras
  diagnósticas de suelo ni las 95.507 de límites. No intervienen
  en la partida. El modo de prueba explícito `__RIVAS_QA` sigue
  registrando cada muestra, con el cálculo y orden originales.
  `pruebas/instrumentar-html.cjs` activa este modo por defecto;
  `{qa:false}` mide comportamiento normal. Las antiguas pruebas
  que instrumentaban texto directamente deben usar este ayudante
  para medir muestras de la versión nueva.

Prueba determinista de 20.004 casos de recorte y 20.000 consultas
espaciales (47.493 celdas): resultados exactamente iguales.

Los once flujos de datos y del renderizador (todo salvo código
del juego) siguen byte a byte idénticos. Compresión híbrida de
0.218 conservada, móvil 4.975.134 bytes.

## Resultado medido

Chromium móvil emulado, heap V8 normal, alternancia A-B-B-A serial,
sin otras pruebas simultáneas. Mismas escenas y matrices completas;
sin bucle de render durante medición (no es prueba de FPS reales).
Carga: 53,07 y 51,41 s → 46,48 y 45,54 s; media 52,24 → 46,01 s
(-11,9%). Construcción de parcelas: 12,27 y 10,00 s → 8,11 y 7,96 s;
media 11,13 → 8,04 s (-27,8%). Dos pares reproducen la mejora.
Memoria JS viva después de GC solicitado solo en prueba mediante
CDP: 1.529.880.692 → 1.421.112.088 B de media (108.768.604 bytes
menos, -7,1%). Memoria de GPU y dispositivo real no estimadas.

Hash de escena igual a 0.218, 9.702 nodos y 9.288 geometrías,
idénticos atlas, relieve y colisiones. Prueba de muestras con
diagnóstico activado en escritorio y móvil: salida JSON exactamente
igual a 0.217, incluyendo todos los mosaicos previos, hashes de
muestras y 339.102 ejes viales, sin conflictos. Sin errores JS ni
peticiones de red. Las muestras se siguen generando en modo QA
sin cambiar una sola coordenada. Avance estructural permanece
8.807/15.493 (56,8%).
