# 0.194 · Grupos de viviendas según Catastro y PNOA

181 edificios (141 de tipo casa, 40 bloques) y 697 cuerpos. 122 casas
que tenían el tipo visual genérico apartamento. 116 de estas correcciones
proceden del reconocimiento visual de pequeñas huellas y cubiertas
individualizadas en seis zonas PNOA; se cambia la apariencia arquitectónica,
no se infiere quién vive allí ni cuántas viviendas reales contiene el edificio.
Se mantienen las 181 huellas del modelo y todos los datos de colisión.
El registro acumulado es 7.181/15.493 (46,35%), no porcentaje beta.

Método: varios edificios del modelo encajan en el mismo padre catastral.
Correspondencia única, ≥93% de coincidencia individual y ≥87% de cobertura
conjunta. Se ajustan los cuerpos únicamente a la huella de cada objeto
del modelo a partir de las piezas catastrales coincidentes. 20 cuadros PNOA
contrastados. Se excluyeron tres alturas ambiguas que visualmente eran casas
y otros dos edificios en el ensayo real por solapamiento de cubierta.
No se incluyen referencias catastrales, direcciones particulares, personas
ni datos originales del Catastro.

Fuentes: [Catastro INSPIRE BU](https://www.catastro.hacienda.gob.es/webinspire/)
y [IGN PNOA](https://www.ign.es/wms-inspire/pnoa-ma). Para reproducir:
`tools/cartografia/alturas_grupos_194.py BASE192 BU.zip RAW`;
`tools/cartografia/revisar_grupos_194.py RAW FILTRADO`;
`tools/cartografia/tonos_grupos_194.py ORTOS FILTRADO BASE193/src/places/alturas_este_norte_data.js BASE193/src/places/alturas_bordes_data.js 1341094240 502200810`.

QA real ambas ediciones: 14.578/14.578 rayos nuevos y 316.434/316.434
de regresión, 586 rayos a anillos interiores (74 anillos) y 662 muros
correctos; cero cubiertas ocultas, errores de color y colisiones nuevas.
CAD3 previo y todos los demás datos exactos; Base85 12 flujos exactos.
Móvil 5.007.877 bytes, margen 235.003 bytes.
