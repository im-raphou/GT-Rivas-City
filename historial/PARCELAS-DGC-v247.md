# 0.247 — Parcelas de Amapola, Manrique y José Hierro
El segundo lote de ocho construcciones residenciales de 0.246
presenta ocho coincidencias únicas en CP (≥99,9712% de la huella).
Se recortan los patios contra edificios cartografiados, ocho huellas
DGC nuevas, vias/acerado, parcelas anteriores y superficies públicas
previas. Resultado candidato: 15 piezas de suelo repartidas en ocho
parcelas, 1.214,862 m²; tres segmentos de división común de 21,95 m.
39 bordes exteriores se dejan abiertos, sin inventar cierres de acceso
ni reproducir detalles privados. Los acabados y colores de patios
son representativos de la PNOA, con separaciones internas genéricas.
No se añaden colisionadores para los muros visuales de jardín.
No se reproducen piscinas exactas, accesos, direcciones privadas
ni otros atributos identificativos.

Con 0.245, 20 parcelas distintas, 27 piezas de suelo y
17 segmentos de separación común añadidos en dos zonas.
El registro anterior se conserva entero (7.921→7.948 piezas,
26.629→26.646 segmentos). Fuente: [Catastro CP](https://www.catastro.hacienda.gob.es/webinspire/)
y [IGN PNOA](https://www.ign.es/wms-inspire/pnoa-ma).

## Comprobación en PC y móvil
1.494/1.494 rayos de suelo, 1.214,768 m² visibles. 10/10
muestras de muro, 21,954 m de separación visible. 4.698 vértices
de toda geometría nueva, sin intrusiones en edificaciones, vías/aceras
ni superficies anteriores; 2.418 puntos de ejes viales, cero conflictos.
Los 1.254 buffers previos, posiciones/normales/colores, 1.839.550
muestras de suelo y 105.545 de divisiones previas son exactos.
Colisiones idénticas a 0.246 (SHA-256
ec2100559aac9cc5efc05439ef9528cbf7c62a3d8a4912e3de184d4284d987d2).
Resultados de ambas ediciones idénticos, sin errores ni red externa.

Tanda 0.245–.247: 8 estructuras nuevas (42 cuerpos); 20 parcelas,
27 patios/piezas, 3.469,119 m² de suelo visible y 185,737 m de
separación común visual. 4.760 rayos de suelo, 87 rayos de muros,
16.050 vértices y 4.641 puntos de ejes viales verificados.
Recuento estructural 9.632/15.514 (62,09 %), no porcentaje total de beta.
Móvil final 4.950.148 bytes, 292.732 bytes de margen hasta 5 MiB.
10/12 flujos brutos de 0.244 idénticos; solo cambian juego y CP.
Regresión PC final de estructuras antiguas: 357.264/357.264 rayos
previos; fachadas, cubiertas, masas LiDAR anteriores, material y
colisionadores previos idénticos tras excluir las 21 huellas DGC.
Decodificación final de 12/12 flujos exactos con nativo, WASM y
fallback JS; ocho tramas incorrectas rechazadas. Juego móvil sin
instrumentación: 844×390 horizontal y 390×844 vertical, menú/mapa
extendido y cerrado, teletransporte, conducción táctil 2,70 m rectos
y giro 0,1032 rad, sin errores ni peticiones externas.
