# Vicente Aleixandre junto al cruce de Casas Romanas (Zarzuela)

Se ajustan 17 volúmenes OSM ya existentes: viviendas y anexos de una a tres plantas, con cuatro volúmenes escalonados. No son 17 viviendas nuevas. Los edificios mantienen su huella, cota de apoyo dentro de la huella y un único collider con la forma OSM original. La ortofoto se usó para distinguir cubiertas bajas y tipos de superficie; acabados, alturas por planta y vanos siguen siendo aproximaciones. Se preservaron tres huellas dudosas sin sobrescribir su modelo porque su partición simple no cubre el 80% de la superficie.

Fuentes: [Catastro INSPIRE Buildings, municipio 28123](https://www.catastro.hacienda.gob.es/webinspire/) y [PNOA Máxima Actualidad](https://pnoa.ign.es/pnoa-imagen/ortofotos-pnoa-maxima-actualidad). La imagen de trabajo se obtiene en EPSG:25830, BBOX 454025,4468355,454245,4468575. No se incluyen fotos, parcelas, identificadores catastrales ni GML originales. El JSON de Catastro conserva únicamente cobertura y concordancia aproximada por huella OSM. El script reproducible recorta todo a las huellas existentes.

Pruebas de escritorio y móvil emulado: volumen renderizado, área de unión de las bandas y colisión original, comprobadas en WebGL. El motor de conducción, los trazados, el metro y el servidor online no cambiaron.
