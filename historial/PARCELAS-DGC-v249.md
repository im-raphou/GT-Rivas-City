# 0.249 — Seis parcelas dispersas
Seis coincidencias CP únicas (≥99,9893%) correspondientes a las
seis construcciones de 0.248. Patios recortados por edificios,
vías y aceras, parcelas y superficies previas: 6 piezas (1.816,327 m²
candidatos), cuatro segmentos de separación común (37,223 m).
Se omiten bordes exteriores sin evidencia de cierre; no se inventan
accesos, fachadas de seguridad ni datos privados. Acabados de patios
representativos de ortofoto PNOA, muros visuales genéricos sin nuevos
colisionadores. Los patios y divisiones anteriores se conservan.
7.948→7.954 patios/piezas; 26.646→26.650 segmentos.

Fuente [Catastro CP](https://www.catastro.hacienda.gob.es/webinspire/)
y [IGN PNOA](https://www.ign.es/wms-inspire/pnoa-ma), zonas de
Pilar Bardem, Ángel González, avenida de las Naciones y Abedul.
No se incluyen archivos originales ni atributos identificativos.

## Comprobaciones
1.264/1.264 rayos de patio, 1.816,153 m² visibles; 16/16 rayos
de división común, 37,223 m visibles. 4.128 vértices sin solape con
edificios, vías/aceras ni superficies anteriores. 1.302 puntos de
ejes viales, cero intrusiones. Los 1.258 buffers de parcelas
anteriores y 1.841.044 muestras de suelo +105.555 de divisiones
anteriores idénticos. Colisionadores idénticos a .248 (SHA-256
b02598f4efef768bc9e28b8ca0a85ce938a8b86a8775ec1e3d40c3edd8c16882).
PC y móvil emulado: JSON idénticos, sin errores ni peticiones externas.
10/12 flujos brutos de 0.247 idénticos; solo cambian juego y CP.

Tanda 0.248–.249: 6 estructuras nuevas y 23 cuerpos, 6 patios,
1.816,15 m² de suelo y 37,22 m de separaciones comunes.
9.638/15.520 estructuras ajustadas (62,10 %; no porcentaje de beta).
Móvil final 4.952.995 bytes, 289.885 bytes de margen hasta 5 MiB.
Decodificación final de 12/12 flujos brutos exactos en nativo,
WASM y fallback JS; ocho tramas incorrectas rechazadas.
Juego móvil final sin instrumentación: menús, mapa expandido/cerrado,
teletransporte y conducción táctil en horizontal/vertical,
2,265 m rectos y 0,1029 rad de giro, sin errores ni peticiones externas.
Regresión final PC de estructuras previas: 357.264/357.264 rayos
de los registros anteriores, pruebas de fachadas, cubiertas y masas
LiDAR sin regresiones. El conjunto original de colisiones se mantiene
bit a bit al excluir las 27 nuevas huellas DGC.
