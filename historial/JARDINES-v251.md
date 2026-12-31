# 0.251 — Vegetación de patios: segundo lote
Seis marcos PNOA nuevos (453600-4468200,453600-4469400,
454200-4467000,454200-4467600,454800-4468200,456600-4464000).
1.316 formas candidatas, generadas con segmentación conservadora
de vegetación compacta y protección de jardines anteriores.
624 formas aceptadas tras comprobar la escena (395 arbustos,
161 copas redondeadas,68 erguidas); 692 descartes (644 espacio,
8 duplicidad,1 soporte de suelo,39 lindero). No es un censo
exacto de árboles ni especies, no hay atributos personales o accesos.
Celdas de 360 m para esta nueva capa: 30 lotes,84 mallas, reutilización
de geometría instanciada. El número de draw calls depende de visibilidad;
no se afirma una mejora FPS.

PC y móvil emulado: JSON idénticos, 624/624 raíces ancladas,
1.477/1.477 grupos de hojas, 8.112 comprobaciones de radio, cero
conflictos con casas, vías, patios, bordes y vegetación previa.
La capa original conserva los 2.845 elementos con digest GPU idéntico
a 0.249; la capa 0.250 conserva sus 251 plantas y digest
14301f0a7418c2a81a192f754c687bbd1462bd6c6cfbc49de15a2dfb058a430b
exacto. Colisionadores idénticos. Sin errores JS ni red.

Tanda .250–.251: 875 nuevas formas (554 arbustos,222 árboles
redondeados,99 erguidos), 1.839 candidatos de fuente. 875/875 raíces,
2.071/2.071 hojas y 11.375 comprobaciones de radio; 152 mallas de
instancias añadidas en 58 lotes. La vegetación no altera el recuento
de estructuras ajustadas. Fuente [IGN PNOA](https://www.ign.es/wms-inspire/pnoa-ma),
imágenes de referencia no distribuidas.
