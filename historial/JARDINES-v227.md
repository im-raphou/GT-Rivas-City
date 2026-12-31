# 0.227 · Vegetación en jardines residenciales

Ortofotografía PNOA de 13 marcos de 660 × 660 m, 2 px/m. Se analizan
componentes de color verde oscuro sobre las piezas de terreno de
parcelas residenciales ya modeladas, evitando césped claro, agua,
cubiertas y franjas ambiguas. Se conserva solo vegetación compacta y
se distinguen tres formas representativas: arbusto bajo, copa redondeada
y copa más vertical. No se afirman especies ni un censo de ejemplares;
no se incluyen direcciones, propietarios ni información de acceso.
Las alturas y formas son artísticas.

3.066 candidatos iniciales: 1.828 arbustos bajos, 904 copas redondeadas,
334 verticales. Se comprueba cada base contra los triángulos float32
del suelo de parcelas ya renderizado y se omiten los puntos sin soporte,
en calzadas, senderos, fachadas, setos anteriores o límites parcelarios.
En la primera ejecución se detectaron 43 candidatos sobre un lindero;
se introduce un guard específico de divisiones antes de colocar para
preservar las paredes y accesos existentes.

Calle Ana María Matute, Tulipán, Zarzuela, Río Tajuña, Jazmín, Ronda de
Gijón, Irlanda, Gaviota, España, Pilar Bardem, El Jabato, Tablas de Daimiel,
Picos de Europa, Endrino, Eucaliptos, Nogales, Naranjos, Fresno, Álamos,
Lago Como, Salvador Allende y Abedul son vías cercanas a los marcos
trabajados. No son direcciones personales.

Se usan lotes instanciados espacialmente de 144 m, reutilizando tres
geometrías y dos materiales. Arbustos sin sombra proyectada adicional;
copas de árbol proyectan sombra en escritorio, no en móvil. El juego
conserva las colisiones y los límites previos; la vegetación es
exterior, visual y no crea nuevas barreras físicas.

Las opciones PARQUE SURESTE y CERRO TELÉGRAFO quedan en las secciones
Lugares (escritorio) y Explorar (móvil), no en el grupo de opciones extra.

Fuente: [IGN PNOA](https://www.ign.es/wms-inspire/pnoa-ma) y parcelario
anonimizado DGC INSPIRE CP previamente modelado. Generador
tools/cartografia/jardines_227.py, con datos de src/game/jardines227_data.js.
No se incluyen ortofotos originales.

QA final de escritorio y móvil: 2.845 formas colocadas (1.661 arbustos,
867 copas redondeadas, 317 copas verticales); 97 descartes por protección
de suelo/vial, 123 por lindero, 1 por falta de soporte. 2.845/2.845 raíces
ancladas a triángulos reales, 6.874/6.874 copas y formas bajas verificadas,
239.372 triángulos de suelo y 2.252 de calzada comprobados. Error numérico
máximo de anclaje menor de 0,001 m. Sin solapes de edificios, límites o
calzadas, sin cambios de colisiones ni errores JS/red. Botón de visita
Parque Sureste comprobado en ambos menús.

Móvil 5.145.068 bytes, margen 97.812 bytes hasta 5 MiB. El avance
estructural se mantiene en 8.921/15.493 (57,58% de estructuras con
ajustes específicos). La vegetación no aumenta el recuento de edificios.

**Coste medido (Chromium, emulación iPhone, serie A-B-B-A normal
sin muestras diagnósticas).** Preparación inicial media de 53.96 s
en 0.226 a 55.60 s en 0.227 (3.04% más).
Creación de vegetación 444 ms
de media. Heap retenido tras GC: 1476.8 → 1480.2 MB.
Las llamadas de dibujo aumentan en las tres vistas: plaza 2.152→2.316,
zona central 1.041→1.247, Pueblo 540→607. No se afirma una tasa FPS física
ni una mejora de rendimiento: la siguiente prueba debe reducir llamadas
manteniendo intactas las transformaciones y el detalle visual.
