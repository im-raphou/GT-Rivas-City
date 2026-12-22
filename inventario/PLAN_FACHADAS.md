# GT: Rivas City · inventario y ruta de trabajo

- `Sectores.csv` resume la división de producción. No es el mapa administrativo del Ayuntamiento.
- `Inventario_edificios_modelo.csv` tiene una fila por identificador OSM, coordenadas dentro del juego y sector; las piezas de una misma huella no se cuentan dos veces. Las cubiertas se separan. Los registros no equivalen a fachadas acabadas, viviendas ni al total municipal de Catastro.
- `Mapa_sectores.svg` localiza los bloques con el color de su sector. Los nombres indican su ámbito aproximado; los límites de trabajo no son oficiales.
- Las fuentes de los datos se indican junto al elemento: [PGOU, alturas](https://www.rivasciudad.es/wp-content/uploads/2025/06/I.10_Alturas-de-edificios.pdf), [Catastro INSPIRE](https://www.catastro.hacienda.gob.es/webinspire/), [Todo en Rivas, comercio local](https://todoenrivas.rivasciudad.es/es), ortofoto PNOA del IGN y © OpenStreetMap contributors (ODbL).
- Primera prioridad: **01 Plaza / Ayuntamiento / Lorca**. Después **02 Los Artos / Cerro** (la fachada del Mercadona de César Manrique está iniciada). Seguir oeste, centro y este por la numeración del inventario y dividir las zonas densas en manzanas.

## Qué se valida por manzana
1. Huella, retranqueos, alturas y accesos. Cruzar Catastro, PNOA y el plano municipal.
2. Fotos de calle: orientación, plantas, huecos, anchura de ejes, color, materiales y juntas. Anotar por fachada qué pudo contarse, qué se estimó y qué no es visible.
3. Bajos: confirmar nombre, dirección, local y posición del rótulo. No confundir un punto del directorio con una fachada identificada. Rehacer rótulos y materiales como geometría propia, sin incrustar fotos de terceros.
4. Vegetación y mobiliario: usar posición y tipo mapeados cuando estén identificados; distinguir detección de copa, especie por verificar y ambientación ficticia. Probar aceras, pasos y colisiones. No simular accesos privados ni afirmar equivalencia ladrillo a ladrillo donde faltan medidas.
5. Conservar evidencia antes/después, accesos sin bloqueos y listado de pendientes. Un sector con geometría genérica no se marca como terminado.

Catastro publica una ficha municipal en su [feed de Madrid](https://www.catastro.hacienda.gob.es/INSPIRE/buildings/28/ES.SDGC.bu.atom_28.xml). El recuento del modelo y el oficial se conservan como columnas diferentes.

En esta entrega pude localizar la descarga oficial 28123, pero no descargar el GML: el servicio caducó sin devolver el ZIP. Por eso la columna de Catastro sigue vacía. El recuento del modelo sí es completo para los datos incluidos en esta versión y se puede regenerar con `python tools/cartografia/inventario_fachadas.py`.
