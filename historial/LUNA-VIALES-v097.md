# La Luna · calzadas y carril bici (0.97 privada)

Acabado del eje de las Madres de la Plaza de Mayo y Manuela Malasaña y sus conexiones inmediatas junto a las cuatro islas del ecobulevar. Las 11 vías ya estaban en el mapa: se sustituye el aspecto borroso del suelo por una superficie geométrica continua, sin cambiar las rasantes ni la conducción. El itinerario ciclista ya cartografiado recibe superficie propia en sus tramos segregados; no se pintan prioridades, pasos ni cruces nuevos.

Origen: ejes ya integrados de [OpenStreetMap](https://www.openstreetmap.org/copyright/es) y comprobación visual con [IGN · PNOA](https://pnoa.ign.es/) (EPSG:25830, 453360,4468760,454650,4470150). El [Ayuntamiento de Rivas](https://www.rivasciudad.es/noticias/urbanismo-y-vivienda/2016/12/07/229-nuevas-viviendas-de-proteccion-publica/862600043448/) documenta el corredor ciclista del ecobulevar. Anchuras del modelo, no certificado de obra ni comprobación de señalización actual.

Derivación reproducible con Shapely 2.x: `tools/cartografia/luna_viales.py`. El acabado usa las caras del terreno visible y no añade colisiones. Pruebas: `pruebas/luna-v097.cjs`. No se distribuye la ortofoto.

Comprobadas 1.725 muestras axiales de calzada y 532 ciclistas, sin interrupciones en los tramos tratados. Las superficies se muestrearon en 2.033 puntos; cuatro corresponden a fragmentos inferiores a 0,35 cm² que quedan por debajo de la resolución de vértices del render. Se registran por separado; el límite de área del ensayo es 0,60 cm², no se aplica a los ejes. No se detectaron invasiones de calzada por la malla ciclista ni del jardín sobre la malla vial.
