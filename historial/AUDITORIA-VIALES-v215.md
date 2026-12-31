# 0.215 · Auditoría y corrección de asfalto del mapa

Auditoría de 344.824 puntos únicos en ejes y bordes de la calzada
DRIVABLE genérica realmente emitida, sobre el terreno CORE/EXPANDED
realmente emitido. Índices espaciales y coordenadas Float64 en la prueba
permiten comprobar la altura de intersección vertical; 220 comparaciones
contra Raycaster por edición sin discrepancia, error numérico insignificante.
La auditoría inicial de objetos JS de todo el mapa agotó la memoria V8; la
versión de comprobación utiliza tablas tipadas y un heap mayor SOLO en el
proceso de diagnóstico, no modifica los límites del juego.

Resultado: 5.947 puntos enterrados en 0.214, 1 restante en 0.215
(5.946 corregidos, 99,98%). 1.329 puntos con más de 5 cm de enterramiento
eliminados; máxima interferencia previa 67,9 cm. Se conserva un punto
del ramal de servicio en el límite del mapa (x ≈ -2649,70; 1,20 cm de
interferencia) porque resolverlo exigiría extrapolar terreno fuera del
contorno. No se toca la cobertura del mapa. Las 8.240 muestras sin malla
DRIVABLE genérica y 26 sin terreno se conservan exactamente: pueden
corresponder a glorietas, puentes, túneles, otras superficies especiales
o borde, no se confunden con nuevos huecos. Ningún punto nuevo enterrado
ni sin malla; las coordenadas exactas de ausencia de calzada no cambian.

Máscara de 1.815 celdas de 30 m derivadas de la auditoría inicial;
margen de 6 m, sin ampliación del ámbito jugable. Se conserva el método de
proyección previo en sus doce rectángulos. La malla nueva se divide
exactamente en las intersecciones con caras del terreno, corrigiendo solo
los triángulos con separación visual fuera de 6–80 mm; resto de geometría
anterior se conserva. Ajuste conservador submilimétrico (0,65 mm) únicamente
en vértices de intersección de perímetro para evitar discontinuidades al
redondear Float32; se mantienen los ejes, anchuras físicas, geometría de
colisión, trayectos y reglas de circulación. Los primeros ensayos corrigen
las interferencias pero dejan pequeños puntos numéricos sin superficie;
el cierre submilimétrico conserva el conjunto exacto previo de ausencias.

La proyección inicial generaba 1.064.112 triángulos de calzada; la selectiva
final genera 882.358 (181.754 menos que el primer ensayo), frente a 785.670
de 0.214. No cambia el número de lotes de carretera (1.348).
El aumento neto es 96.688 triángulos (+12,31%). No se afirma una mejora
de FPS: es una corrección visual comprobada, no un motor físico nuevo.
Prueba alterna A-B-B-A en Chromium emulando móvil, con heap normal: preparación
media 47,67 s (0.214) y 46,57 s (0.215), tramo de calzadas 2,49 s y 3,57 s.
El coste de calzada sube unos 1,08 s; no se atribuye la pequeña variación de
la preparación total a una optimización ni se extrapola a dispositivos reales.

Pruebas escritorio y móvil: 344.824 muestras exactamente repetidas,
5.946 puntos corregidos, hash de colisiones idéntico, 220 rayos de contraste
sin discrepancia por edición, datos CAD3 y ficheros estáticos previos
idénticos. Compresión Base91 de 12 flujos binarios exactos. Móvil 5.086.386
bytes (156.494 bytes de margen hasta 5 MiB).

Ejemplos visibles: Calle de Juan Gris, Manuel Vázquez Montalbán,
Avenida Aurelio Álvarez, y Calle del Río Jarama. La auditoría incluye
todo el entramado del modelo, no constituye un inventario oficial de
viales municipales. No hay nuevas estructuras edificatorias:
8.289/15.493 estructuras ajustadas sigue siendo el indicador del modelo.

Generador: tools/cartografia/viales_celdas_215.py.
Pruebas: auditoria-viales-v215.cjs, comparar-auditoria-viales-v215.py,
perfil-viales-v215.cjs y compresion-viales-v215.cjs.
Se mantienen las fuentes y créditos OSM/IGN/DGC.
Regresión adicional: 6.848/6.848 muestras de carriles bici de 0.212 idénticas, sin enterramiento ni solapamiento.
