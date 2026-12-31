# 0.311 – Matrices estáticas en renderizado

Se conservan los valores de 3.976 matrices de hijos directos e inmóviles de la escena (terreno, superficies A-3, vías, detalles de fachadas y parcelas). La raíz permanece identidad y los hijos dinámicos conservan sus banderas. No hay recortes de geometría, texturas, colisiones, calidad ni cambios de navegación. La raíz debe permanecer fija y se comprueba antes de habilitar la optimización.

La prueba ABBA mide únicamente el tiempo de CPU de scene.updateMatrixWorld(), 80 llamadas por bloque, cinco bloques y mediana; Chromium headless en este equipo, no FPS en el Vector ni tiempo de carga. El piloto instrumentado y el código efectivamente integrado se verificaron por separado.

| Edición | Piloto A→B | Producción A→B |
|---|---:|---:|
| pc | 5.70→3.46 ms (−39.3 %) | 7.25→4.70 ms (−35.3 %) |
| mobile | 8.08→5.04 ms (−37.6 %) | 8.15→5.54 ms (−32.1 %) |

Las tres vistas de Plaza, Partija y Levante conservan los píxeles, recuento de drawcalls/triángulos y matrices exactos, tanto interno A/B como entre piloto y producción. Los 10.924 triángulos de las pistas 0.310, escenas ajenas, suelo, cubiertas, parcelas, aceras, pasos y colisiones conservan pruebas exactas. Controles táctiles y conducción móvil, transporte y WASM/fallback verificados.
