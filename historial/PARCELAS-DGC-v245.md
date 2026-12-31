# 0.245 — Doce parcelas alrededor de las viviendas añadidas
Las 12 huellas residenciales recuperadas en 0.244 se vincularon por
superposición geométrica al CP del Catastro del municipio 28123.
Cada una tiene una única coincidencia ≥99,9717% y una superficie
catastral aproximada de 300 m². No se exportan identificadores de
Catastro, titulares, direcciones personales ni accesos.

Se recortan las parcelas contra todos los edificios cartografiados,
las nuevas huellas DGC, las vías con margen de acera, parcelas
previas y superficies públicas ya modeladas. Dos linderos requerían
recorte junto a vía pública; no hay solape con parcelas anteriores.
Se añaden 12 piezas de patio (2.254,705 m² de superficie candidata,
no toda necesariamente visible), con colores de terreno representativos
clasificados en las imágenes PNOA de 455400-4467000 y 455400-4467600.
No se extraen texturas de la imagen ni se reproducen elementos
privados concretos. Los acabados no son una recreación exacta.

14 segmentos de límites comunes (163,78 m candidatos) ilustran las
separaciones reales entre parcelas. Los otros 33 segmentos de
perímetro se dejan sin cerramientos nuevos; no se ha inferido ni
cerrado ningún acceso, ni se afirma conocer la naturaleza o altura
exacta del límite. Muros de separación visuales de 0,98 m (representativos,
no medición real), sin crear colisionadores nuevos. 7.921→7.933 piezas
de patio, 26.629→26.643 segmentos candidatos. Los registros anteriores
se conservan íntegramente.

Fuente: [DGC INSPIRE CP](https://www.catastro.hacienda.gob.es/webinspire/)
y [IGN PNOA](https://www.ign.es/wms-inspire/pnoa-ma). Sin distribución
de archivos fuente originales. Zonas de Calle del Cerezo, Tejo y Abedul.

## Comprobación en las dos ediciones
3.266/3.266 rayos sobre patios (2.254,351 m² visibles), 77/77
muestras de muro (163,783 m de separación), 11.352 vértices sin
solape con edificios, vías/aceras ni superficies anteriores. 2.223
puntos de ejes viales, cero intrusiones. Los 1.254 buffers previos
y hashes de posición, normal/color, 1.836.284 muestras de suelo y
105.468 de divisiones previas son exactos, al igual que colisiones
SHA-256 0294bf5649f0f7106b5ca71f1510bb7cbc81eb755eaac034674cc2894216c8b4.
PC y móvil emulado: JSON de resultados idénticos, sin errores ni red.
10/12 flujos comprimidos son idénticos: solo cambian juego y CP.
