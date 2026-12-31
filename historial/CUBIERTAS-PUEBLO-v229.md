# 0.229 · Familias de cubiertas en Pueblo, Levante, Matute y Naranjos

40 nuevas cubiertas a dos aguas (38 teja, 2 arena) en grupos de
adosados de Calle del Cisne, Ruiseñor, Colibrí, Marcial Lalanda,
España, Plaza de Europa, Lago Como, Lago Salado y Avenida Campillo
de San Isidro. Las direcciones de las cumbreras siguen las filas
visibles en ortofoto. Se verifican dos planos de material cálido
y contraste continuo en las dos mitades longitudinales. Se preserva
la huella original; altura de cumbrera representativa.

16 azoteas nuevas en Ana María Matute y Calle de los Naranjos (ocho
en cada grupo), con pretil bajo de 0,28 m representativo. Las 7
uniones entre adosados se resuelven sin pretiles de separación
inventados, 14 unidades con borde exterior compartido. No se
interpretan manchas oscuras de cubierta como elementos elevados,
instalaciones o accesos por falta de confirmación. Se mantienen los
huecos ya presentes en las huellas originales.

Fuentes: [IGN PNOA](https://www.ign.es/wms-inspire/pnoa-ma), cuatro
marcos de 660 × 660 m, 2 px/m; huellas OSM existentes. Regiones
seleccionadas visualmente y pruebas por huella. No se incorporan
ortofotos originales ni información de propietarios. Exteriores
aproximados: no se afirma exactitud ladrillo por ladrillo.

Se retiran 41 entradas de la paleta genérica 0.221 que son sustituidas
por geometrías, no cambios añadidos de color. Quedan 1.400 entradas.
Compresión CAD3: las dos nuevas colecciones y la eliminación de
esos 41 tonos son los únicos cambios; los otros once flujos
exactamente iguales, colisiones y red vial intactas.

QA en dos ediciones: 1.142/1.142 muestras de los 40 nuevos faldones,
17.610/17.610 anteriores, 1.890/1.890 de 92 cubiertas del núcleo
y 590/590 cierres. 338 azoteas totales: 19.246/19.246 alturas y
colores, 8.203/8.203 cantos. Paleta 21.654/21.654 rayos. Cero
ocultaciones o errores de colisión, JavaScript o red.
Archivo móvil 5.146.894 bytes, 95.986 de margen hasta 5 MiB.
Recuento específico de estructuras: 8.977/15.493 (57,94%),
no progreso total de beta.

Generadores: tools/cartografia/cumbreras_pueblo_229.py y
azoteas_pueblo_229.py. Manifiestos CUMBRERAS-PUEBLO-v229.json y
AZOTEAS-PUEBLO-v229.json. Test pruebas/cubiertas-mixtas-v229.cjs
y compresion-cubiertas-mixtas-v229.cjs.

Aplicar los resultados sobre una copia de BASE228 con
`tools/cartografia/aplicar_cubiertas_229.py BASE228 RIDGES.json TERRACES.json COPIA229`.
