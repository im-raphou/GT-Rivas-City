# 0.148 · Lotes espaciales de fachadas

## Problema y solución

En 0.147 el grupo de color 5198676 tenía 49.704 instancias y el de
11643035 8.284. Los dos usaban una caja de 1 m transformada por
instancia, cada uno con esfera de unos 4,725 km de diámetro.
Se enviaban al renderizador incluso cuando todos sus detalles estaban
fuera de cámara.

`src/places/facades.js`: solo los grupos de al menos 4096 instancias
con extensión de más de 500 m se dividen en celdas planas de 240 m,
manteniendo los datos originales de cada caja y la geometría compartida.
Cada uno de los dos grupos resulta en 111 lotes. La esfera se calcula
a partir de todos los cuerpos transformados (no del centro de la
celda); el mayor diámetro es ~355 m. El frustum de Three.js decide
la visibilidad normal de los lotes y de sus sombras. No se elimina
ninguna instancia ni se limita la distancia de visión. El resto de los
grupos sigue sin partirse.

## Resultados (triángulos enviados, no FPS)

| Vista | Escritorio antes | Después | Móvil emulado antes | Después |
|---|---:|---:|---:|---:|
| Plaza | 3.225.771 | 2.787.363 | 3.371.631 | 2.949.183 |
| Partija | 1.253.721 | 557.865 | 1.284.354 | 588.498 |
| Levante | 1.949.519 | 1.339.595 | 2.247.654 | 1.671.966 |
| Aérea | 2.248.506 | 1.603.866 | 2.292.132 | 1.678.164 |
| Lateral | 1.969.418 | 1.290.482 | 2.071.813 | 1.393.801 |

Contados por onBeforeRender para mallas, sin líneas. En la sombra de
Partija, 916.611 → 223.947 triángulos (−75,6%); también hay reducción
en las otras cuatro vistas. Las llamadas de dibujo pueden aumentar:
en Plaza, mallas 1241 → 1305 (escritorio). El render real en hardware
depende del balance de CPU/GPU, no se afirma un aumento determinado
de FPS.

## Validación reproducible

`pruebas/culling-v148.cjs` instrumenta la edición entregada (también
la comprimida), identifica las instancias de detalle, conserva
colisiones y verifica el multiconjunto exacto de matrices por material,
los demás objetos y sus geometrías, atlas y datos de contacto.
Comprueba las ocho esquinas transformadas de cada caja frente a su
esfera. Captura cinco poses bajo idéntica cámara y luz.

`pruebas/comparar-culling-v148.py` compara los resultados y las capturas
PNG. Las diez comparaciones (cinco por edición, Chromium móvil emulado
y escritorio) devuelven cero píxeles RGB diferentes; 57.988 matrices
de los grupos divididos idénticas. Hash de colisiones
cc9df887f88854d26827aceb7fc6b229ebed5cea9707778c5f5c81654ef30bab.
Sin peticiones externas ni errores JS.

Las capturas son del prototipo y no validan por sí solas la exactitud
de fachadas reales, ni demuestran FPS en un dispositivo de Raphael.

La regresión `partija-v145.cjs` tiene resultado idéntico byte por byte
al de 0.147: 177,403 m por Cazorla a 27,86 km/h, cero contactos, sin
salto; se mantiene el menú, calzada, pavimento, arbolado y volúmenes.
Prueba táctil con el HTML sin instrumentación: mapa normal y ampliado,
traslado a Cristo, avance 2,303 m, giro 0,104 rad y menú tanto en
horizontal como vertical. Sin errores ni recursos externos.
Los resultados y hashes PNG constan en `pruebas/`.

## Arranque CPU, comprobación de regresión

ESCRITORIO: .147 22.978/19.784s; .148 22.294/22.004s (medianas 21.381 → 22.149s).
MOVIL: .147 20.787/19.468s; .148 21.137/20.707s (medianas 20.128 → 20.922s).
Cuatro arranques independientes seriales por edición, orden AB/BA; no se atribuye mejora de carga a este cambio.
