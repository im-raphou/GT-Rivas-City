# 0.164 · Más vegetación y zonas comunes en cinco áreas

Se conserva íntegramente el inventario verde anterior (0.158) y el
parcelario de 0.163. Cinco marcos ortofotográficos PNOA referenciados en
`inventario/PNOA-MARCOS-v162.json` permiten distinguir islas ajardinadas,
senderos y manchas de bosque. La geometría está recortada contra las
huellas de edificios, parcelas, calzadas, caminos y acabados existentes.
Las copas son representativas, no un censo: se trazaron centros visibles
en zonas de parque, y en la ladera densa se muestrearon celdas dentro del
contorno forestal con color compatible con vegetación. No se afirma la
especie ni la ubicación individual exacta. No se crean accesos a
parcelas privadas, ni se cambian calzadas, colisiones o transporte.

## Localización (coordenadas aproximadas del juego, x,z)

- Avenida de José Hierro / Calle de Ángel González (1015,455).
- Entorno Avenida de la Integración / Calle de la Pluma (289,-662).
- Parque Bellavista, cerca de Ronda del Parque Bellavista (1746,-65).
- Ladera junto a Calle del Rododendro (1759,-1252).
- Jardines cerca de Calle de Ricardo Zamora (180,-1084).

No reproduce aún los bancos o detalles de cada parque ni las fachadas
de las viviendas que lo rodean. No se sustituyen patios privados con
vegetación genérica. La textura del terreno base todavía puede mostrar
transiciones de color con las nuevas superficies.

Referencia: [IGN PNOA WMS](https://www.ign.es/wms-inspire/pnoa-ma).
Marcos EPSG:25830, 2 px/m; no se distribuyen las imágenes de referencia.
Reproducir con `/usr/bin/python3 tools/cartografia/verde_oeste_164.py <oeste_verde_data.js de 0.163> <carpeta de JPG PNOA v162>`.

## Comprobaciones

323 árboles representativos (95 copas redondeadas, 228 pinoides);
47 candidatos descartados por las máscaras y proximidad. 62.245,86 m²
de suelo modelado. 71.146 muestras de superficie contra la malla real
y 11.056 puntos de ejes viales, todos correctos, sin solapes muestrales
con parcelas o áreas anteriores, huellas de edificio, ni troncos en
la calzada. Todos los árboles aceptados tienen apoyo en terreno.
Escritorio y móvil emulado coinciden, hash de colisiones idéntico.
Los datos v158 quedan íntegros, y la regresión de parcelas v163
coincide byte a byte; los cambios de densidad forestal posteriores
a esa prueba solo añaden copas, no modifican las superficies.
Regeneración reproducible byte a byte. HTML móvil 4.640.831 B,
margen 602.049 B bajo 5 MiB. No se afirma una mejora de FPS.
