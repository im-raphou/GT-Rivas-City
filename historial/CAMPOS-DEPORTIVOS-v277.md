# Campos de fútbol de El Vivero y Supera La Luna

Reconstrucción visual exterior de dos campos de El Vivero y dos de
Supera Rivas La Luna (11 y 7 en cada centro). Se trazan el contorno
de césped y el de juego de las ortofotos IGN PNOA (EPSG:25830,
marcos 453000-4467600 y 454200-4469400). Las líneas blancas, círculo
central, áreas y porterías se representan con proporciones
observables aproximadas, no un levantamiento homologado.

Medidas aproximadas de los rectángulos de juego: El Vivero 11
96 × 58 m y 7 51 × 42 m; Supera 11 91 × 57 m y 7 62 × 48 m.
Los cuadros siguen la malla de terreno existente, sin variar
trazados, relieve, accesos, seguridad ni colisiones.

Referencias públicas: [Campo de fútbol El Vivero](https://www.rivasciudad.es/equipamiento/campo-de-futbol-el-vivero/)
y [Centro deportivo Supera Rivas La Luna](https://www.rivasciudad.es/equipamiento/centro-deportivo-supera-rivas-la-luna/).
IGN PNOA (CC BY 4.0), sin distribución del raster original.

## Comprobación en navegador
Superficie de césped medida en la malla, 20.921,057 m²,
con 245,061 m² de pintura de juego sobre ella. Las 71.190 muestras
de césped y líneas coinciden con la geometría emitida; toda la pintura
se apoya en el césped. Ocho porterías visuales (24 barras y 16 raíces
comprobadas), sin nuevas colisiones. No se detectan solapes con
edificios, parcelas, viales ni paisajes anteriores.
Los 78 grupos de paisaje previos se conservan exactamente
(SHA-256 c54c82492138f40c41b1c3fdebc06ed9aa718fa7a1e8c5ba0031b2a2eda26bc9).
Resultados PC y móvil emulado idénticos, con las colisiones de 0.276.
Regresión de jardines (cinco capas) y setos (191 piezas) y parcelas
en ambas ediciones: resultados exactamente iguales a 0.271/0.276,
incluido el hash de colisiones. Los 12 flujos de datos reconstruyen
sus bytes en nativo y navegador (WASM y fallback JS), ocho tramas
inválidas rechazadas; archivo móvil 5.056.290 B.
Prueba móvil normal superada: horizontal/vertical, menú, mapa,
teletransporte y conducción táctil (2,342 m y 0,103 rad), sin
errores ni peticiones externas.
