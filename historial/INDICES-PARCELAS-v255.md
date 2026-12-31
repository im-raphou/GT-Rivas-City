# 0.255 · Índices de vértices exactamente iguales
Se conserva cada lote de 100 m para no incrementar la geometría
enviada al render en vistas parciales. Se comparten únicamente
vértices con sus nueve valores Float32 de posición, normal y RGB
bit a bit idénticos. Caché directa acotada de 256 entradas, sin
mapa global ni soldadura con tolerancia. Se elige índice de 16
o 32 bits según el número de vértices; si el ahorro es inferior
al 2 % se conserva la geometría no indexada. No se altera el
orden de triángulos. La consulta de suelo de los jardines sabe
leer el atributo indexado o no indexado.

Comprobación real en móvil emulado: los 1.305 lotes, 2.778.464
triángulos y sus atributos reexpandidos mantienen sus hashes
SHA-256 exactos; 697 lotes admiten índice de 16 bits. 8.335.392 →
7.723.093 vértices almacenados. Los bytes de atributos e índices
pasan de 300.074.112 a 283.443.528: ahorro 16.630.584 B (5,54 %).
No es una medición de memoria VRAM física. Las llamadas de dibujo
y triángulos enviados en ocho cámaras fijas son idénticos.
Árboles y arbustos: los cuatro registros y matrices/colores
reales de sus instancias idénticos. Colisionadores intactos.
Prueba unitaria: índices de 16 y 32 bits, caso sin ahorro,
incluido cero con signo; reexpansión exacta.

La prueba anterior de lotes de 200/300 m se descarta por las
subidas de triángulos enviados (véase PRUEBA-MALLAS-PARCELAS-v255.md).

Perfil secuencial A-B-B-A en Chromium/iPhone 13 emulado: tiempo
de arranque medio 48,45→49,15 s; preparación de parcelas
10,03→9,91 s y jardines 2,28→2,35 s. No demuestra una mejora
de arranque ni FPS; el beneficio medido es la reducción exacta
de buffers sin aumentar detalle enviado. El móvil .255 pesa
5.047.650 B, quedan 195.230 hasta 5 MiB. 11/12 flujos brutos
idénticos a .254; solo cambia el código de juego.
