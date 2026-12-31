# 0.231 · Liberación de memoria de construcción

Se mantiene íntegra toda la escena de 0.230. En modo normal no se
acumulan las muestras diagnósticas de suelo y bordillos de los entornos
ajardinados; las referencias a los grafos de triángulos temporales se
liberan una vez construida la escena. Los materiales conservan su clave
de compilación, pero su pequeña función no retiene el contexto completo
de construcción. Solo los dos constructores de mobiliario de Santa
Marta y Sureste conservan temporalmente los métodos de apoyo que
necesitan, que se liberan inmediatamente tras generar el mobiliario.
En modo de diagnóstico las muestras, funciones y objetos de auditoría
se conservan íntegramente.

## Pruebas normales (Chromium, emulación iPhone 13)

A–B–B–A en serie: 971.599 muestras de suelo, 6.426 de bordillo y
65 referencias a funciones de terreno en 0.230, ninguna retenida en
modo normal en 0.231. Memoria JS retenida tras GC: medias
1.485.282.726 → 1.205.630.556 bytes, ahorro 279.652.170 B (18,83%).
La memoria de navegador completa, GPU y dispositivos físicos no se
miden aquí. Tiempo medio hasta mundo preparado 60,46→56,65 s,
con dispersión importante entre repeticiones; no se atribuye una
mejora de carga ni FPS a este cambio.

Hash exacto de escena 1b86051005aac429ea053f04c6584f6e508b702bb78a2d7760908d54f4375cd4:
10.110 objetos y 9.404 geometrías, atributos, instancias, colores,
claves de material, matrices, relieve y texturas de terreno idénticos.
Colisiones y carreteras exactas. Tres capturas con la misma cámara en
modo QA idénticas byte por byte; no se sacrifica detalle gráfico.

QA escritorio/móvil mantiene las 971.599/6.426 muestras y 65
funciones en diagnóstico, y las verificaciones anteriores de
Almendros (62 árboles, 6.039 puntos de suelo) y de las 2.845 plantas
residenciales. El total de estructuras sigue en 8.977/15.493.
Archivo móvil 5.150.300 bytes, margen 92.580 bytes hasta 5 MiB.

Prueba normal móvil (sin activar diagnóstico): modo horizontal/vertical, mapa ampliado, teletransporte, conducción y giro táctiles comprobados; sin errores JS ni peticiones externas.
