# 0.239 — Transporte móvil sin pérdida

La versión móvil anterior ocupa 5.189.138 bytes. Esta revisión ocupa 4.914.665 bytes: 274.473 bytes menos (5,29%), dejando 328.215 bytes hasta el límite de 5 MiB. No se elimina ninguna pieza del mundo ni se simplifica la geometría. La edición de escritorio es idéntica a 0.238 salvo el identificador de versión.

Los doce flujos originales conservan exactamente sus SHA-256. El empaquetador `tools/transport91lz_239.py` compara gzip, Zstandard y LZMA1 por flujo y usa LZMA1 solo cuando ahorra al menos 4.096 bytes frente al mejor de los otros dos. Ocho flujos usan LZMA1 y cuatro Zstandard. El transporte LZM1 incorpora longitud y CRC32, límite de salida de 16 MiB y diccionario de 4 MiB. Se rechazan tramas inválidas.

El decodificador LZMA-WASM 1.0.7 está integrado, comprimido sin pérdida con Zstandard y sin solicitudes de red; dispone de alternativa LZMA-JS 2.3.2 para navegadores sin WebAssembly. Se descartan las referencias a ambos decodificadores al terminar la carga. Los originales, adaptaciones, versiones fijadas y licencias acompañan el código. No se altera la licencia de las fuentes cartográficas.

El ahorro es de transferencia y margen de entrega, no un aumento demostrado de FPS. Las pruebas comparativas son emulación Chromium en el mismo entorno, no mediciones de un dispositivo físico.

## Reproducción
Construir con `build_html.py --movil`, aplicar `tools/compactar_reutilizar_220.py` y luego `tools/transport91lz_239.py`. El estado intermedio previo al último paso es el recomendado para reutilizar bloques; nunca utilizar el HTML híbrido final como ese estado intermedio.

## Perfil final A/B/B/A
Edición 0.238: 45,026 y 44,856 segundos hasta "ready", 713 y 479 ms para decodificar. Edición 0.239: 45,323 y 46,130 segundos hasta "ready", 941 y 1.123 ms para decodificar. Se verificó WASM activo y referencias liberadas en ambas ejecuciones candidatas. Heap JS posterior a GC: aproximadamente 1,255 GB en ambas versiones. No se observa una mejora de carga inicial en este entorno; el beneficio es reducir el tamaño sin sacrificar detalle.

## Comprobación cartográfica adicional
En tres ortofotos de los últimos cambios de terreno se revisaron las
pendientes más pronunciadas. No se identificaron con certeza muros que
puedan recrearse de forma fiel, y OSM no proporciona elementos
retaining_wall en esas ventanas. No se añadieron muros hipotéticos.

## Pruebas finales de decodificación e interfaz
Los 12 flujos se decodificaron con éxito mediante comparación con
decodificador nativo y Chromium, incluidas las dos rutas LZMA (WASM y
alternativa JS), y se rechazaron ocho tramas alteradas. Los datos
extraídos son idénticos a los originales. No se registraron errores JS
ni solicitudes de red.
Prueba interactiva móvil emulada: paisaje 844×390 y vertical 390×844,
menú, mapa expandido, cierre, teletransporte a Cristo de Rivas,
aceleración y giro táctiles. WASM activo y referencias liberadas.

## Igualdad de escena real
Se comparó también la escena construida en Chromium: 10.110 objetos
directos, 9.404 geometrías y todos los atributos de vértices, índices,
matrices mundiales y de instancias, colores, materiales y tres canvases
produjeron exactamente los mismos hashes. Son idénticos el relieve
(522.828 muestras), las estadísticas de carreteras y parcelas, el
contacto y las colisiones. Sin errores de JavaScript ni red exterior.
`inventario/QA-ESCENA-TRANSPORTE-v239.jsonl` conserva la comparación.
