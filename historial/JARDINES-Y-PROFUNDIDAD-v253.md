# 0.253 — Jardines de las parcelas del Cerezo y corrección de profundidad
306 candidatos de vegetación representativa derivados de PNOA,
exclusivamente sobre las 342 piezas de patio nuevas de 0.252.
156 formas aceptadas (103 arbustos,39 copas redondeadas,14 erguidas);
150 descartes por espacio, duplicidad o lindero. 4 lotes de
instancias de 360 m y 12 mallas. No es un censo real ni se afirman
especies, direcciones privadas, acceso o altura exacta.

PC/móvil: 156/156 raíces ancladas, 365/365 grupos de hojas,
2.028 comprobaciones de radio, cero interferencias de edificios,
vías, lindero, plantas antiguas y nuevas. Digest de las 3.720
formas anteriores (2.845,251,624) y colisiones inalterados.
JSON de geometría idénticos en ambas ediciones. Móvil confirma
además la activación del sesgo de profundidad.

## Mejora del acabado aéreo
Se detectó parpadeo/punteado del suelo de parcelas lejanas por
competencia de profundidad con el terreno (z-fighting).
Prueba controlada a partir de 0.252: misma cámara, posición,
iluminación y escena WebGL. Se alterna exclusivamente la propiedad
polygonOffset del material de suelo de patios con factor -1, unidades -2.
45.570 de 1.075.200 píxeles cambian; el recorte de comparación muestra
que desaparece el punteado de las superficies de patio en esa vista.
No se modifica ningún vértice, relieve, elevación física o colisión
ni se afirma que todas las otras superficies queden corregidas.
En 0.253 se aplica solo al material del suelo de parcelas.
No se afirma una mejora FPS causada por el sesgo.

Tanda 0.250–0.253: 1.031 formas nuevas (657 arbustos,261 copas
redondeadas,113 erguidas), 2.436/2.436 grupos de hojas y 13.403
comprobaciones de radio. 316 nuevas parcelas, 342 piezas,
80.437,424 m² de patios visibles y 8.014,213 m de divisiones
comunes. Las estructuras ajustadas se mantienen en
9.638/15.520 (62,10%, no porcentaje de beta).
[IGN PNOA](https://www.ign.es/wms-inspire/pnoa-ma) y
[Catastro CP](https://www.catastro.hacienda.gob.es/webinspire/).
Las imágenes originales y datos catastrales identificativos no se
distribuyen.

## Coste observado en juego móvil emulado
Una ejecución 0.249 y otra 0.253, Chromium/iPhone 13 emulado,
cuatro cámaras fijas, sin bucle de animación, GC antes de medir heap.
Llamadas de dibujo: Plaza 2.259→2.321 (+2,74 %), Cerezo 565→622
(+10,09 %), 454200-4467600 1.068→1.096 (+2,62 %),
456600-4464000 223→233 (+4,48 %). Triángulos: 5.326.052→5.393.096,
2.193.254→2.295.550,3.404.061→3.438.913,907.090→916.070.
Heap retenido 1.269→1.293 MB (aprox. 24 MB adicionales).
Arranque observado 50,32→48,83 s, una sola medición por edición:
no se atribuye mejora de velocidad. Las capas de jardín se prepararon
en 574→2.482 ms; se añade geometría y aumenta el coste de dibujo.
La siguiente prueba debe comparar agrupación de lotes de patios
sin perder triángulos ni detalle. No se afirma un FPS físico.

5.020.358 B en móvil; quedan 222.522 B de margen hasta 5 MiB.
10/12 flujos brutos de 0.249 exactos; solo cambian juego y CP.
Decodificación 12/12 exacta con nativo, WASM y fallback JS;
ocho tramas incorrectas rechazadas. Juego móvil sin instrumentación:
menú/mapa/teletransporte y conducción táctil en horizontal/vertical,
2,70 m rectos y 0,0434 rad de giro, sin errores ni peticiones externas.
Regresión final PC: 357.264/357.264 rayos de estructuras antiguas,
fachadas/cubiertas/masas LiDAR anteriores, colores y colisionadores
sin regresiones; SHA original de colisiones exacto excluidas las
27 huellas DGC añadidas en las tandas precedentes.
