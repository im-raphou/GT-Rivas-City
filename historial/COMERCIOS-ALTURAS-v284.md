# Centro Comercial Plaza Mayor y Avenida de Levante 124

Se corrigen los volúmenes del Centro Comercial Plaza Mayor (Avenida de la
Técnica, 6) y del edificio comercial de Avenida de Levante, 124. Dos
asociaciones unívocas entre el contorno previo OSM, Catastro INSPIRE BU y
las cubiertas observadas en IGN PNOA. Se representan los 17 cuerpos del
Plaza Mayor con 1, 2, 3 y 4 plantas catastrales; y los dos de Levante con
1 y 2 plantas. Alturas métricas aproximadas, no medición de fachada o
accesos, ni interiores. La huella principal y los cuerpos proceden de
Catastro; la envolvente principal se redondea al centímetro por transporte
GEO1. Diferencias de área de contorno inferiores a 0,001 del total.
Tres asociaciones iniciales: Burger King queda excluido por posible
interferencia de la huella nueva con un vial de servicio y porque la
altura anterior ya correspondía a una planta.

La cubierta se diferencia con tonos representativos del ortofoto: solo
se emplean medianas de muestras suficientes y bien iluminadas diluidas
con tono neutro, sin copiar ortofoto ni bakear sus sombras. Los materiales
de Plaza Mayor conservan la identidad de la tanda 0.283 y el número de
bandas se ajusta al nuevo cuerpo; no se modelan ventanas o puertas exactas.

Referencias: Catastro INSPIRE BU; IGN PNOA (CC BY 4.0); OSM (ODbL);
[descripción y fotos de promotor](https://larvin.es/locales/rivas-vaciamadrid/locales-rivas-vaciamadrid-centro-comercial-plaza-mayor/),
[directorio municipal Levante](https://todoenrivas.rivasciudad.es/es/shops/el-capricho).

## Comprobación en PC y móvil

Los 19 cuerpos de dos edificios superan 324 muestras de cubierta, 365 de
pared y 108 de escalones superiores, sin defectos identificados ni cruces
con calzada. Se conservan las comprobaciones de 357.720 muestras anteriores
más las de las tandas 265 y 271. La única modificación intencional de las
colisiones afecta a las dos huellas; cada una aparece una única vez, y
el resto de colisiones permanece exacto (SHA-256 normalizado
 e978cf1723c88d7c9fdf68627ba46090fc497f5c4cceafcf1cc9505fdc9ed81b).
El hash completo cambia a 967bfb546a1ffc9e16180f7e36e3767ee5b79f8d9475a0bbae6b50144480f4d2.
PC y móvil devuelven exactamente los mismos resultados. Regresión completa de jardines, setos y parcelas superada en ambas ediciones. El decodificador nativo y el del navegador reconstruyen exactamente los 12 flujos y rechazan ocho tramas incorrectas. Tamaño del HTML móvil: 5.061.435 bytes. La prueba móvil normal recorre 2.458 m, giro 0.053 rad, con orientación horizontal/vertical, sin errores ni peticiones externas.
