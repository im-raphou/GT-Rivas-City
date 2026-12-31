# 0.174 · Paisaje oriental y vegetación urbana

Cuatro ámbitos contrastados con ortofotos PNOA: zonas verdes en La
Partija y corredor urbano arbolado, y dos áreas de bosque de la ladera
oriental de Las Canteras. De 982 posiciones candidatas se incorporan
902 árboles representativos. Las copas visibles orientan la distribución
y el estilo; no se trata de un inventario de individuos o especies exactas.

| Ámbito | Árboles | Suelo nuevo renderizado (m²) |
|---|---:|---:|
| La Partija | 10 | 2.175,12 |
| Corredor urbano | 35 | 5.910,61 |
| Ladera este sur | 218 | 45.883,48 |
| Ladera este norte | 639 | 128.308,35 |

Las franjas forestales siguen los polígonos trazados de vegetación,
evitando los caminos cartografiados. El aspecto y densidad son
aproximados: todavía no se reproducen todos los ejemplares ni arbustos.
Se conservan los patios y límites anteriores; no se crean accesos.
Las nuevas superficies forestales se ajustan a las caras de terreno y
utilizan una longitud de subdivisión de hasta 8,5 m para no sobrecargar
el render (guardas multi-punto conservadas).

Fuentes: [IGN PNOA](https://www.ign.es/wms-inspire/pnoa-ma), cuadros
de 660 × 660 m a 2 px/m listados en `inventario/PNOA-MARCOS-VERDE-v174.json`.
Código `tools/cartografia/verde_ladera_174.py BASE173/src/game/oeste_verde_data.js ORTOFOTOS`;
solo se distribuyen polígonos y posiciones derivados.

## Pruebas

Escritorio y móvil: 78.182 muestras de las nuevas superficies,
182.277,56 m² (18,23 ha) de suelo real, 10.373 puntos de caminos/ejes
motorizados contrastados y 902 árboles anclados al suelo. Cero
intersecciones con carreteras, edificaciones, patios y superficies
previas en las pruebas; ninguna muestra enterrada ni ausente;
80 posiciones rechazadas por guardas. Misma firma de colisiones.
El registro de edificios y datos/lógica de parcelas conserva los
archivos exactos de 0.173. No se afirma una mejora de FPS.
HTML móvil 4.806.440 B.
