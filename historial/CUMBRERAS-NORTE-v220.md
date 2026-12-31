# 0.220 · Cubiertas de la zona de Pilar Miró

71 estructuras residenciales con cubiertas a dos aguas diferenciadas
en el marco IGN PNOA 456000-4467600. Familias visualmente coherentes
de casas y adosados, con cumbrera orientada según el alzado visible
desde la ortofoto. Se exige contorno suficientemente rectangular,
orientación observada y contraste fotométrico entre dos mitades de
material cálido; las pendientes y los colores son representativos.
66 tonos teja y 5 arena. Dos candidatos ocultos por geometría anterior
en la prueba inicial se descartaron; se preservan los modelos previos.

Calles cercanas: Mortadelo y Filemón, Pilar Bardem, Albert Boadella,
Fernando Fernán Gómez, Avenida de Pilar Miró y Carmen Maura. No se
identifican direcciones privadas, propietarios, accesos ni interiores.

Fuente: IGN PNOA [ortofoto pública WMS](https://www.ign.es/wms-inspire/pnoa-ma),
marco de 660 × 660 m, 2 px/m; huellas OSM existentes. No se
redistribuyen imágenes originales. Regenerar desde BASE219:
`tools/cartografia/cumbreras_norte_220.py BASE219 ORTO.jpg SALIDA 1040740927 1040740935`.
Las huellas exteriores, colisiones y vías se conservan.

La etapa de compilación permite reutilizar once flujos gzip compactados
de la versión anterior cuando el contenido descomprimido coincide
byte por byte. Zopfli se aplica únicamente al bloque que cambia.
`tools/compactar_reutilizar_220.py NUEVO_BASE64 ANTERIOR_BASE64`;
después compresión híbrida `tools/transport91z.py`. No es un cambio
de ejecución del juego, sino una forma de acelerar nuevas entregas
sin volver a comprimir recursos idénticos.

Ambas ediciones: 1.316/1.316 muestras de altura y color de los 71
tejados nuevos; 16.294/16.294 muestras de los 585 faldones anteriores,
1.890/1.890 muestras de las 92 cubiertas del núcleo, 590/590 cierres
de faldones anteriores. Cero cubiertas ocultas, errores de color,
invasiones bajo terreno ni colisiones distintas. Los dos conflictos
de ocultación iniciales fueron excluidos: el recuento final es 71,
no los 73 candidatos. CAD3 conserva el registro previo y añade
únicamente las 71 cubiertas; geometrías, relieve y parcelas exactos.
Compilación reutiliza 11 de 12 flujos gzip, recalcula solo CAD3;
móvil 4.977.152 bytes (265.728 de margen hasta 5 MiB).

Prueba de conducción móvil normal de 0.219 completada: 844×390 y
390×844, mapa abierto/ampliado/cerrado, teletransporte a Cristo,
conducción de 2,70 m con giro de 0,1204 rad y velocidad 9,62;
sin errores ni red. Se incluye el registro original.

Avance de estructuras del modelo que ya tienen ajustes específicos:
8.878 / 15.493 = 57,3%. No es porcentaje de beta acabada.
