# Bordes residenciales · Castaños, Catalpas y Azahar (0.108)

Se trazaron las bandas claras visibles junto a la calzada y sus ensanches puntuales.
La geometría visual sigue los triángulos del terreno y respeta el perfil de
bordillo que ya usa el juego. No se prolongan las bandas a los cruces ni se
cambia la altura del terreno, la navegación, las colisiones o la red de calles.

Las líneas verdes continuas inspiraron tramos de seto recortado y los grupos
aislados, arbustos. Su tamaño y especie son aproximados; no representan una
medición de alturas ni un inventario botánico. Una línea de parcela no
justifica inferir una valla: los cierres sin referencia a pie de calle quedan
sin modelar. Tampoco se añaden puertas, permisos, accesos operativos o
identificadores de la propiedad.

**Fuente:** Ortoimagen del Plan Nacional de Ortofotografía Aérea, Instituto
Geográfico Nacional de España, [servicio WMS PNOA máxima actualidad](https://www.ign.es/wms-inspire/pnoa-ma?SERVICE=WMS&REQUEST=GetCapabilities).
Recorte EPSG:25830 (454190, 4467840, 454575, 4468290), 3 px/m. La
imagen de referencia no se distribuye con el juego. La transcripción de
líneas y superficies vive en `src/places/pareados_street_edges.js`.

`pruebas/bordes-pareados-v108.cjs` prueba las superficies nuevas en
Chromium de escritorio y móvil emulado, comprueba los ejes transitables y
mantiene las pruebas de tejados, pistas y carga de 0.107.

Resultado: **373,06 m²** de bandas y **140,97 m²** de ensanches, **165,58 m**
de setos y **25** grupos de arbustos. 787 comprobaciones de superficie y
706 en ejes transitables sin interferencias en cada perfil. Arranque hasta
escena lista: 19,33 s escritorio y 19,67 s móvil emulado, medidos en el
equipo de pruebas (no en el Vector ni Safari físico).
