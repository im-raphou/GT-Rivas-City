# 0.255 · Comparación de lotes de render de parcelas
Piloto sin cambios de geometría: 100, 200 y 300 m. 1.305 lotes
de 100 m reconstruidos desde las posiciones, normales y colores
GPU emitidos por cada alternativa. Los hashes SHA-256 de los
1.305 lotes antiguos y los 2.778.464 triángulos exactos coinciden,
igual que materiales, área y colisionadores. Los lotes de 200/300 m
preservan triángulos y su orden dentro del lote antiguo.

24 cámaras fijas en Chromium/iPhone 13 emulado, 12 puntos
en vista carretera y aérea (sin bucle de animación). La suma de
llamadas de dibujo es 17.747 (100 m), 16.128 (200 m), 15.752 (300 m).
La suma de triángulos enviados al render en esas cámaras es
42.014.036, 43.393.064 y 45.103.936 respectivamente. La cantidad
de mallas de parcelas baja de 1.305 a 433 o 230, pero también se
reducen las posibilidades de descarte espacial. En el peor caso
de la prueba, 200 m aumenta en 6,58 % los triángulos de escena
enviados; 300 m aumenta en 14,83 %. El presupuesto de memoria de
atributos de parcelas es idéntico: 300.074.112 bytes. No hay
mediciones físicas de FPS ni una mejora inequívoca en móvil.
Por ello se conservan los lotes de 100 m mientras se prueba una
optimización que no aumente triángulos enviados ni pierda detalle.
