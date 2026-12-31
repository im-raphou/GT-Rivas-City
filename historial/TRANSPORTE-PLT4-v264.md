# 0.264 — Transporte móvil sin pérdida: PLT4

La tabla de vértices compartidos se ordena según su primera aparición
en los anillos y aristas originales, y el índice inicial de cada
anillo se predice desde el índice inicial del anterior. El orden
real de cada parcela, anillo, arista, punto y triángulo no se modifica.
PLT4 sigue usando coordenadas enteras en milímetros; el lector
mantiene compatibilidad con PLT3 y versión de escritorio 2.

Se ensayaron 14 ordenaciones espaciales, predicción de inicio,
separación por ejes y residuos, y cuatro ordenaciones de primer uso.
La tabla de primer uso con predicción de inicio fue la más pequeña.
La tabla exacta contiene 726.746 vértices, 10.177 piezas de parcelas
y 29.295 aristas. La prueba independiente y el decodificador JavaScript
real reconstruyen íntegramente PLT3 y el JSON cuantizado de partida;
SHA-256 del JSON reconstruido:
85e00cc6d4744f6329558562bd71fc701f7676d4b2b2d5943f175f73f3389cee.
Se rechazaron cuatro entradas PLT4 malformadas.

La trama PLT3 ocupaba 2.734.526 B sin comprimir; PLT4 2.627.889 B.
LZMA1 conserva límite de diccionario 4 MiB, salida máxima 16 MiB,
CRC32 y longitud conocida. Se mide ahora también el perfil de
propiedad 2 (lc2, lp0, pb0) junto al 93 existente. La trama de
parcelas comprimida baja de 997.252 a 805.249 B. La última prueba
nativa / VM WASM y fallback JS reproduce los 12 flujos exactos.
El diagnóstico HTML acepta únicamente esas mismas dos propiedades.

HTML móvil 0.263: 5.219.284 B. HTML móvil 0.264: 4.966.200 B.
Ahorro 253.084 B (4,85%); margen 276.680 B frente a 5 MiB.
De los doce flujos, diez son idénticos byte a byte; únicamente
PLT3→PLT4 y el código del juego cambian de forma deliberada.
No se afirma una mejora de FPS o tiempo de carga.

Verificación real: los 1.398 buffers de parcelas, 2.268.042
muestras de suelo, 118.570 muestras de divisiones comunes,
cuatro capas vegetales (3.876 formas) y el hash de colisionadores
son idénticos en PC 0.263, PC 0.264 y móvil 0.264.
Regresión completa de cubiertas PC/móvil exactamente igual:
357.720 rayos anteriores, 20.824 de cubiertas modernas,
8.839 de bordes y 1.344 tonos previos, todos correctos.
Se conserva toda la geometría, sin descargar piezas o texturas
externas. Recuento de estructuras específico 9.667 / 15.520.

Navegación móvil real sin instrumentar: paisaje 844×390 y vertical
390×844, mapa abierto/ampliado/cerrado, teletransporte y conducción
táctil 2,265 m, giro 0,103 rad; WASM activo y memoria liberada,
sin errores JavaScript ni peticiones externas.
