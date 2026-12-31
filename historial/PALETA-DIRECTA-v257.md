# 0.257 · Generación directa de la paleta
Los triángulos escriben su código de paleta Uint8 directamente, en
vez de acumular tres colores Float32 por vértice, convertirlos al
buffer e indexar antes de reemplazarlos. Se elimina una gran
asignación temporal. Las referencias de color se asocian al primer
RGB Float32 exacto de la paleta, sin cuantizar. Se indexa cuando
la cantidad real de bytes de la nueva representación disminuye;
el criterio del 2 % de la versión con RGB se conserva para ese
formato. Se descarta el primer intento (2 % también en Uint8)
porque aumentaba los bytes retenidos.

Prueba de HTML móvil A-B-B-A en Chromium/iPhone 13 emulado:
carga completa 53,04 / 48,78 s (0.256) y 46,62 / 47,44 s
(0.257); media 50,91→47,03 s (−7,63 %). Preparación de
parcelas 10,67→9,04 s (−15,27 %), jardines 2,34→1,91 s.
Heap JS tras GC 1.429.817.050→1.224.902.024 bytes (−204.915.026
bytes, −14,33 %). Es la memoria JS medida en ese navegador,
no RAM/VRAM total ni FPS físicos. Ambas muestras de arranque
de la versión nueva son más rápidas que ambas de la anterior,
sin concurrencia intensa.

1.305 lotes, 2.778.464 triángulos; los atributos de posición,
normal y RGB reexpandidos coincidieron byte por byte en todos.
El índice únicamente cambia almacenamiento: 697→694 lotes
indexados, 7.723.093→7.725.118 vértices almacenados; 198.489.505→
198.487.156 bytes de atributos/índices (2.349 menos). Las llamadas
y triángulos enviados en 8 cámaras son idénticos. Control de
WebGL mismo material/cámara: 1.943.000 píxeles RGBA leídos,
ninguna diferencia. Las cuatro capas de vegetación y los
colisionadores permanecen idénticos. Móvil 5.048.189 B.
Resultado probado en emulación, no generalizado a FPS físicos.
