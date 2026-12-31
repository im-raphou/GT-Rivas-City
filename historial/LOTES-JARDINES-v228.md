# 0.228 · Agrupación gráfica de jardines

Mismo mundo que 0.227: se cambian únicamente las celdas espaciales
de instanciación de 144 a 240 m para la vegetación residencial nueva.
186→88 lotes y 521→259 mallas (−50,3%). Las 2.845 plantas,
transformaciones GPU, colores y colisiones tienen exactamente los
mismos hashes; no se cambia ninguna parcela, posición ni material.

Prueba normal Chromium (iPhone 13 emulado), A–B–B–A en serie, tres
cámaras fijas. Llamadas de dibujo totales:

| Vista | 0.227 | 0.228 | Diferencia |
|---|---:|---:|---:|
| Plaza | 2316 | 2250 | −2,85% |
| Ana María Matute | 1247 | 1150 | −7,78% |
| Pueblo | 607 | 576 | −5,11% |

El frustum de cada lote abarca más superficie: se envían entre 0,36 y
0,37% más triángulos en esas tres vistas. Es un intercambio reducido
a favor de menos llamadas de dibujo; no se afirma una mejora FPS
en dispositivos físicos. El arranque 58,34→55,44 s tiene variabilidad
suficiente como para no atribuirlo a este cambio. No se elimina detalle.
El archivo móvil conserva 5.145.068 bytes.

Prueba exacta: pruebas/jardines-instancing-v228.cjs. Mediciones
y hashes en inventario/QA-PERFIL-INSTANCIAS-v228.json.

QA final: 2.845/2.845 raíces, 6.874/6.874 formas, cero interferencias
y mismo hash de colisiones en escritorio y móvil. Cuatro capturas
de escritorio, tomadas con exactamente la misma cámara que 0.227,
son idénticas byte por byte (JPEG). No se altera el aspecto.
