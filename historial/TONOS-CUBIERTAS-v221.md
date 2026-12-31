# 0.221 · Tonos de cubiertas residenciales

1.445 cubiertas antes genéricas, diferenciadas por material exterior
visible en las ortofotos IGN PNOA (37 marcos consultados; 36 con
selecciones finales). 1.127 teja, 172 claro, 102 arena y 44 grafito.
485 en el sector central, 960 en expansión. Son colores representativos
tomados de una clasificación de píxeles internos, no fotos ni texturas
reutilizadas. No se afirma un levantamiento exacto del material.

Se exige fuerte predominio de material en una máscara interior
erosionada, cobertura mínima y exclusión de vegetación/sombras
dudosas. Se filtra por término municipal y uso OSM; se aplazan
cubiertas del marco industrial. Trece cubiertas ocultas por geometría
anterior fueron descartadas tras la primera prueba real. Los tonos
de registros específicos anteriores tienen prioridad, y solo se
modifican cubiertas genéricas, sin cambiar alzados, huellas,
ventanas, geometrías, circulación o colisiones.

Ámbitos con más actuaciones: Plaza de Europa / Ruiseñor / Cisne /
Levante; Alicante / San Sebastián / Bilbao; Manuel Vázquez Montalbán /
Caballero Bonald / Luis Mateo Díez; La Partija / Ronda de Gijón.

Fuentes: [IGN PNOA](https://www.ign.es/wms-inspire/pnoa-ma),
marcos de 660×660 m a 2 px/m listados en el inventario final,
y huellas/tipos cartográficos OSM. Scripts:
`tools/cartografia/tonos_cubiertas_221.py`,
`tools/cartografia/filtrar_tonos_cubiertas_221.py`. No se
distribuyen imágenes originales ni datos identificativos de Catastro.

Pruebas reales de ambas ediciones: 1.445/1.445 cubiertas genéricas
emitidas, 22.148/22.148 comprobaciones de altura y color, cero
ocultaciones, sobrescrituras de registros previos, colisiones distintas,
errores de JS o de red. CAD3 anterior íntegro, únicamente se añade
la tabla de tonos; los otros conjuntos de datos son idénticos.
Tamaño móvil 4.981.863 bytes.

El registro de estructuras con volumen/cubierta geométrica específica
permanece 8.878 / 15.493 (57,3%). Este lote de material **no aumenta
el numerador estructural**.

Comparación de la escena completa en Chromium móvil: mismo hash
ace3bedddd5b8e18e608c8edfb662584f2ae98cb43df6ddbd2108ad75b561c84
para posiciones, normales, matrices, atributos de mallas y colores
no pertenecientes a cubiertas, 9.702 nodos y 9.288 geometrías,
mismos atlas, relieve y colisiones. Las posiciones y colores de
cubierta del núcleo comparten un búfer intercalado: se han separado
los atributos lógicos para comprobar exactamente la posición,
sin incluir accidentalmente los colores modificados.
