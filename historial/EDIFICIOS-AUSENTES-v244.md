# 0.244 — Huellas de edificios que faltaban
El contraste entre Catastro INSPIRE BU del municipio 28123, OSM,
ortofotos PNOA y la escena 0.243 encontró 45 candidatos ausentes.
No se añadieron automáticamente: se descartaron los casos con geometría o
partes dudosas. Primera tanda: 12 viviendas de baja altura y una nave,
con 102 cuerpos de 1–3 niveles sobre rasante, 3.315,81 m² de huellas
catastrales. Las formas y niveles se derivan de Catastro; las alturas en
metros (2,78 m/planta residencial y 3,45 m/planta industrial +0,31 m)
y los acabados exteriores son representativos, no mediciones LiDAR
ni reproducciones de ventanas o cubiertas exactas. No se crean espacios
interiores, accesos, direcciones personales ni vínculos a propietarios.

Se añade un registro independiente `dgcMissing244` con identificadores
locales explícitos, no atribuidos a OSM. Las partes están recortadas a la
huella oficial, con error máximo de diferencia de 0,00422 m² según el
proceso de serialización. Los polígonos contiguos comparten límites; el
mayor contacto por redondeo entre dos huellas es 0,004405 m².
Se mantiene la geometría anterior y se añaden colisiones únicamente por
los nuevos perímetros. No se altera el trazado ni las parcelas previas.
No se han reconstruido todavía las parcelas de estas viviendas.

Fuentes: [Catastro INSPIRE BU](https://www.catastro.hacienda.gob.es/webinspire/)
y [IGN PNOA](https://www.ign.es/wms-inspire/pnoa-ma). No se reparten
rasters ni los archivos fuente con atributos identificativos.

## Comprobación real de ambos juegos
En 0.243: 3.000 puntos de cubierta potenciales analizados, sin colisión o
malla previa detectada en los puntos, y comprobación de todo el perímetro
en pasos de 0,35 m sin invadir calzada o bordillo. Los tres colisionadores
previos cercanos quedaron a más de 5,91 m de los nuevos perímetros,
sin intersección; sin conflicto con el buffer ferroviario de 5 m ni linderos
ya modelados. En 0.244: 3.000/3.000 rayos de techo y 658/658 de muro
correctos, sin cubiertas ocultas, sin puntos enterrados ni intrusiones
en calzada o acera. Colliders 15.997 → 16.010; el conjunto anterior
queda idéntico tras excluir los 13 perímetros nuevos (SHA-256
c2229c0c24557b0988322924f977cf33f7a3985770c5dd496effcb7d4673a431).
Resultados PC y móvil emulado idénticos; ausencia de errores JS/red.
El registro estructural anterior de 9.611/15.493 no se reinterpreta:
se añaden 13 a numerador y denominador (9.624/15.506, 62,07 %).
No equivale al progreso total de la beta. Móvil 4.943.815 bytes,
299.065 bytes de margen hasta 5 MiB. 11 de 12 flujos de cartografía
y código idénticos; solo cambia el flujo de código del juego.

Zonas para comprobar la navegación: entorno de las calles del Cerezo,
del Tejo y del Abedul (viviendas) y cerca de la calle de Margarita Salas
(nave). Las calles se han obtenido del eje público más cercano del
mapa; no se atribuyen direcciones o entradas concretas.

Regresión PC: 357.264/357.264 rayos de estructuras anteriores, más
pruebas de fachadas, cubiertas, masas LiDAR y colisionadores anteriores,
sin regresiones. Transporte: 12/12 flujos exactos en decodificadores
nativos, WASM y fallback JS, ocho tramas incorrectas rechazadas.
Prueba sin instrumentación del juego móvil final: pantalla horizontal
844×390 y vertical 390×844, apertura/expansión/cierre de mapa,
teletransporte y conducción táctil; 2,38 m de marcha recta y
giro de 0,0578 rad, sin errores ni peticiones externas. La memoria del
decodificador WASM se libera tras cargar.
