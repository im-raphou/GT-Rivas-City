# Datos estáticos comprimidos en la edición móvil autónoma

La edición móvil tiene un tope de entrega de 5 MiB. Se compactan
16 tablas JSON de geometría, alturas, cubiertas, corredores y metro
que anteriormente estaban escritas como literales de JavaScript
en el HTML. El constructor verifica cada declaración (nombre único,
JSON puro y sin semántica especial de prototipo), conserva el orden
de claves y los mismos valores, comprime el diccionario con gzip y
lo carga junto con los demás datos por DecompressionStream. No usa
eval ni necesita red. El código ejecutable y sus controles siguen
legibles/instrumentables; los archivos fuente de cada tabla siguen
siendo los mismos. No se toca el motor gráfico, las texturas,
los modelos, la navegación ni la física.

Tamaño previo: 5.221.069 bytes. Nuevo: 5.153.629 bytes, ahorro 67.440
bytes y margen de 89.251 bytes hasta 5 MiB. El literal acumulado de las
16 tablas era 112.303 caracteres; la carga base64 comprimida mide
44.296 caracteres. Escritorio y sitio web equivalentes byte a byte
(salvo etiqueta de versión). Verificación de ida/vuelta:
pruebas/compresion-movil-v135.py y ROUNDTRIP-MOVIL-v135.json.

## Prueba del motor
Se compara la misma escena con ambas variantes en Chromium móvil
emulado, perfil serial AB/BA y render loop suspendido para medir el
arranque. Los SHA-256 de geometrías, matrices de instancia, colisiones,
atlas y datos de contacto son idénticos, con 1.348 buffers viales y
7.633 objetos directos de escena. No se afirma una mejora de FPS ni
se extrapolan estos tiempos al ordenador MSI Vector o iPhone físico.

Mediciones hasta escena lista (ms, cuatro arranques de cada versión
en dos órdenes alternantes):
- Sin compresión extra: 13872, 15606, 15019, 15553; mediana 15286.
- Con compresión extra: 15109, 15512, 16203, 15137; mediana 15324,5.
Diferencia de mediana +38,5 ms (~0,25%), no concluyente ni material en
esta prueba. La fase anterior a construir escena tuvo mediana 426,6 ms
sin compresión y 395,75 ms con compresión. No hay ahorro de FPS
demostrado; el beneficio es capacidad de entrega y mantenimiento.
Las dos comparaciones de hashes completas pasaron exactamente.
Evidencia: PERFIL-MOVIL-v135.jsonl y PERFIL-MOVIL-v135-REPETICION.jsonl.

## Regresión de uso
HTML autónomo final, en navegador emulado: pantalla horizontal
844×390 y vertical 390×844, apertura y expansión de mapa, entrada a
Cristo, aceleración y giro simultáneos con dos toques reales.
2,27 m en recta y 0,045 rad de giro al mantener acelerador, sin errores
o peticiones externas. Se verifican también las mismas pruebas de
Suiza (aceras, parcelas, partes DGC, coches, portería y estación)
de 0.134 con el nuevo HTML móvil. No equivale a probar un iPhone físico.
Resultados: ARRANQUE-TACTIL-v135.txt y REGRESION-SUIZA-MOVIL-v135.json.
