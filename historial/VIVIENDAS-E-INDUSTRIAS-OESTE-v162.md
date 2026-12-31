# 0.162 · Viviendas e industria del oeste

Revisión de los 94 candidatos geométricos de Catastro que quedaron fuera
de los marcos utilizados en 0.160. Nueve ortofotos del IGN (PNOA
OI.OrthoimageCoverage, EPSG:25830, dos píxeles por metro) cubren sus
huellas. Los marcos quedan inventariados en PNOA-MARCOS-v162.json.

## Viviendas

74 huellas residenciales diferenciadas en 232 volúmenes según los cuerpos
catastrales: 9.641,529 m². Cobertura de coincidencia directa mínima de
95,5638 %; ponderada por superficie de 97,7576 %. Se recortan las piezas a
la huella original y se conservan los contornos de colisión preexistentes.
23 reciben un tono de teja, 4 claros y 2 grafito; 45 conservan su tono
cuando no hay evidencia suficientemente fuerte. Se mantienen los 516
registros de la versión anterior exactamente.

Calles: Álamos, Olmos y Sauces (25), José Luis Sampedro, José Hierro,
Ana María Matute y entorno (24), Nibelungos y Casas Romanas (9), plaza
de la Malva, Hierbabuena y Eucaliptos (8), Aloe/Fresno/Rododendro (7)
y paseo de la Capa Negra (1). Los cuerpos son aproximaciones derivadas
de plantas, no alturas LiDAR ni geometrías exactas de cada ventana.

## Naves industriales

20 candidatos coinciden visualmente con naves, no chalets. Diez de ellos
se solapan con otra huella del modelo y quedan pendientes de reconciliación.
Los 10 restantes, principalmente Joaquín Sorolla, Cincel y Fragua, cambian
de patrón de vivienda a chapa/paramento industrial, 8 tonos gris azulado
y 2 claros. No se asignan empresas a partir de la ortofoto ni se inventan
puertas, accesos o interiores. Mantienen su masa y contorno anterior; la
geometría específica de cubiertas queda pendiente.

## Reproducción

El script `tools/cartografia/tonos_oeste_162.py REFERENCIAS BASE_JS AUDIT
421427613 1388383808` reutiliza las candidaturas conservadoras de 0.160,
selecciona los marcos, filtra solapes con otras huellas, genera cuerpos
residenciales y un registro visual industrial independiente. Los originales
de ortofoto y Catastro no se incorporan a la entrega. Véanse
`inventario/ALTURAS-RESIDENCIALES-v162.json`,
`inventario/INDUSTRIAS-OESTE-v162.json` y los hashes de reproducción.

## Comprobaciones de ejecución

Ambas ediciones procesaron 590 viviendas y 2.150 cuerpos del registro
oeste (28.588 muestras de cubierta correctas), diez naves (28 rayos de
cubierta y 48 de fachada con perfil industrial correctos), sin error
de red o JS. La firma de colisiones de 0.161 es idéntica. La regresión
móvil de parcelas de 0.161 es bit a bit idéntica, incluidas las muestras
de terreno, paredes y comprobaciones de carretera.

Recuento coherente con 0.160: 1.896/15.493 IDs de huella con ajuste
específico (12,24 %). No equivale a porcentaje de beta acabada ni a
réplica exacta. La versión pública no se modifica.
