# 0.256 · Paleta de vértices sin cuantización
Las superficies de parcelas solo usan diez colores RGB Float32 por
material (suelo y divisiones). En lugar de repetir tres Float32 por
vértice, se emite un índice Uint8 a la paleta exacta de ese material.
El shader de vértices restaura los tres valores Float32 originales
antes de interpolación. Conserva el acabado granular, el sesgo de
profundidad, rugosidad y sombreado del material. No se reducen tonos,
normales ni vértices efectivos. La selección de paleta valida siempre
los tres componentes y falla ante un color ajeno (sin cuantización).

Comparación del HTML móvil real entre 0.255 (RGB Float32) y 0.256
(paleta): 1.305 lotes, 2.778.464 triángulos, 7.723.093 vértices
almacenados. Los 1.305 buffers se reconstruyen y sus hashes SHA-256
de posición, normal y RGB coinciden exactamente, así como índices
efectivos de triángulos, registros y matrices/colores de las cuatro
capas de jardín y colisionadores. Los atributos de color pasan de
92.677.116 a 7.723.093 bytes. Datos completos de atributos/índices:
300.074.112 B en 0.254, 283.443.528 B en 0.255, 198.489.505 B
en 0.256. Ahorro acumulado de 101.584.607 B (33,85 %) en la
geometría de parcelas, sin descartar triángulos. Es el tamaño real
de buffers que representan los datos gráficos, no una medición de
VRAM física o FPS.

Prueba de render en Chromium/iPhone 13 emulado: en la misma escena
y cámaras se compara la paleta con atributos RGB Float32 restaurados
directamente en los mismos materiales. Ocho vistas, 1.943.000
píxeles RGBA leídos de WebGL; cero píxeles distintos, diferencia
máxima cero. Las llamadas/triángulos de dibujo permanecen idénticas.
No se afirma que cualquier dispositivo físico tenga el mismo FPS.

Perfil A-B-B-A serie real de HTML móvil, promedios de dos muestras
por tratamiento: carga completa 53.63→51.37 s, preparación de
parcelas 11.07→11.14 s y jardines 2.21→2.04 s. No demuestra
una mejora de arranque; el objetivo probado es memoria gráfica.

PC y móvil final: todas las 60.778 muestras de patio y 1.355
divisiones de Abedul, buffers anteriores reexpandidos, 23.067
ejes viales, 209.352 vértices y matrices/colores de las 3.876
plantas anteriores exactamente iguales a 0.254. Sin errores
ni peticiones externas. Colisiones intactas. Versión móvil
5.048.010 bytes, 194.870 de margen hasta 5 MiB. 11 de 12
flujos descomprimidos frente a 0.255 idénticos; solo código
del juego cambia. 12/12 flujos decodificados exactamente con
decodificador nativo, navegador, WASM y fallback JS;
ocho tramas malformadas rechazadas.
Las dos capturas aéreas de escritorio Norte/Sur de la nueva zona
Abedul son además byte a byte idénticas a las de 0.254
(SHA-256 comprobado). La vista de calle es una captura real de
0.256; la fachada sigue siendo representativa, no exacta.
Regresión integral final de escritorio: 357.264/357.264 rayos
de estructuras anteriores, 514/514 de fachadas, 20.048/20.048
de cubiertas precedentes, 21.130/21.130 de tonos de cubierta,
519/519 masas LiDAR y 42/42 cumbreras, sin oclusiones ni
errores. Hash normalizado de colisiones originales idéntico
excluidas las 27 huellas DGC añadidas en versiones anteriores.
Móvil final sin instrumentación: menú, mapa, teletransporte,
conducción táctil y rotación de pantalla 844×390 y 390×844.
2,825 m rectos y 0,04421 rad de giro, códec WASM liberado,
cero errores y peticiones externas. La beta sigue con
9.638 de 15.520 estructuras ajustadas (62,10 % de estructuras,
no porcentaje total de beta); las parcelas no aumentan el recuento.
