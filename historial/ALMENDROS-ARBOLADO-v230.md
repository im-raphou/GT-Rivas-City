# 0.230 · Arbolado de la Avenida de los Almendros

Tres franjas verdes exteriores identificadas en dos marcos públicos IGN
PNOA: entre Calle de los Naranjos y Avenida de los Almendros, y los
tramos próximos al Cerro del Telégrafo a ambos lados de la glorieta.
Los contornos son conservadores, no límites de propiedad ni trazado de
accesos. No se incluyen las ortofotos originales.

Se usan máximos locales del campo de distancia sobre color verde oscuro
de la ortofoto para elegir centros y tamaños de copas representativas.
No es un inventario oficial de árboles, ni se afirman especies o alturas
exactas. Se excluyen calzadas, senderos, parcelas, linderos, edificios,
superficies anteriores y vegetación ya modelada. 187 candidatos iniciales,
62 aceptados después de los filtros de fuente y del guard de estimaciones
preexistentes del juego. En la primera prueba se detectó una nueva copa
a 0,75 m de una estimación anterior; se añadió el guard de centros
reales del juego anterior y se regeneraron las tres zonas.

Fuente: [IGN PNOA](https://www.ign.es/wms-inspire/pnoa-ma),
marcos 454200-4468200 y 453600-4467600 (2 px/m), huellas y ejes
existentes del modelo OSM, parcelario previamente modelado. No se
modifican las colisiones ni el tráfico. Se generan zonas de suelo
continuas apoyadas en triángulos del relieve real del juego.

Reproducir: copiar BASE229 a COPIA230. En orden Naranjos, Cerro,
Cerro Norte, ejecutar:
`/usr/bin/python3 tools/cartografia/arbolado_almendros_230.py BASE229 ORTO.jpg REGION-v230.json COPIA230 CORE-ARBOLADO-BASE-v230.json`.
Las tres regiones y la lista de centros de vegetación previa (extraída
del juego 0.229) están en inventario. No hay imágenes originales en ZIP.

QA final en escritorio y móvil: 62/62 árboles anclados al suelo forestal
real, 310/310 copas, 6.039/6.039 muestras de las nuevas superficies,
2.917 puntos de ejes viales, cero superposición con anteriores,
parcelas, edificios, carreteras o raíces duplicadas. 9.601,37 m² de
suelo forestal renderizado. Las 2.845 plantas de jardines anteriores
mantienen exactamente su hash de matrices y color. Mobiliario conservado
(157 bancos, 27 farolas, 22 árboles mapeados) y mismo hash de colisiones.
Sin errores JS/red. Móvil 5.149.978 bytes (92.902 de margen a 5 MiB).
El recuento estructural permanece 8.977/15.493; este trabajo es paisajístico.
