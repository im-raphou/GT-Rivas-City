# 0.187 · Cubiertas con anillos interiores

145 huellas del lote residencial antes excluido por tener anillos
interiores en sus partes catastrales. 714 cuerpos, 166 anillos interiores,
126 casas, 19 bloques. Se conserva la huella de colisión, se reconstruye
la topografía visible de sus cubiertas. Un anillo interior no implica
necesariamente patio abierto: puede estar ocupado por un cuerpo a otro
nivel o por una isla separada. No se crean accesos ni interiores jugables.

Se triangula cada cubierta con sus anillos, se separan los tramos de
pared compartidos en los vértices de las partes adyacentes y se deja el
tramo de pared que sobresale de la altura de su vecino. No se proyectan
puertas ni ventanas en los tramos interiores. Los registros anteriores
siguen usando su propia geometría. El Catastro proporciona los niveles,
no la metrología exacta de cada fachada. Se contrasta el uso residencial
con 15 ortofotos; no se distribuyen identificadores catastrales,
datos personales ni archivos de ortofoto. 

Fuente: [Catastro INSPIRE BU, 28123](https://www.catastro.hacienda.gob.es/INSPIRE/Buildings/28/28123-RIVAS%20VACIAMADRID/A.ES.SDGC.BU.28123.zip);
[IGN PNOA](https://www.ign.es/wms-inspire/pnoa-ma), cuadros de
660 × 660m a 2 px/m en `inventario/PNOA-MARCOS-v187.json`.

Reproducción desde 0.186:
`tools/cartografia/alturas_patios_187.py BASE186 BU.zip RAW`;
`tools/cartografia/tonos_patios_187.py ORTOS RAW BASE186/src/places/alturas_este_norte_data.js BASE186/src/places/alturas_bordes_data.js`.

Pruebas reales de ambas ediciones: 12.780/12.780 rayos de cubierta nuevos
y 291.248/291.248 anteriores. 564/564 muestras de anillos con resultado
esperado (558 sin techo al mismo nivel y 6 ocupadas por isla distinta),
513/513 muestras horizontales de paredes internas. Cero huecos
incorrectos, ocultaciones, errores JS/red, colisiones nuevas. 
CAD2 conserva registros anteriores y parcelas exactos, y los 12 flujos
Base85 son idénticos al empaquetado normal. Móvil 4.948.843 B.
Registro específico 6.775/15.493 (43,73%), no porcentaje de beta.
