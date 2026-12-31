# 0.218 · Distribución móvil híbrida Zstandard/gzip

Optimización exclusivamente de transporte. La edición autónoma móvil
usa el formato Base91 ya existente y selecciona por flujo la menor
compresión de gzip/Zopfli o Zstandard nivel 19. Se incluyen nueve
tramas Zstandard y tres gzip. Se preservan exactamente los doce
flujos descomprimidos, código ejecutable y datos. No hay peticiones
de red ni dependencia CDN, ni se cambian las ediciones de escritorio
o web salvo la etiqueta de versión visible.

Decodificador puro JavaScript fzstd 0.1.1, MIT, incluido con su
licencia y referencia de distribución en `vendor/fzstd/`. Se
comprueba la integridad del paquete oficial al incorporarlo, los
tamaños y la cabecera de los flujos, y se verifica su equivalencia
con el decodificador Zstandard nativo. Las tramas son de un solo
segmento, diccionario vacío, con tamaño conocido y comprobación
de longitud. El compilador estándar sigue usando solo biblioteca
estándar Python y produce gzip. La etapa híbrida es opcional; requiere
el ejecutable `zstd` al construir, no al jugar.

Reproducción:
`python build_html.py --movil`;
`/usr/bin/python3 tools/compactar_movil.py Rivas_Sector01_v36_Movil.html`;
guardar una copia Base64 pre91; después
`python tools/transport91z.py Rivas_Sector01_v36_Movil.html`.
La alternativa estándar `tools/transport91.py` conserva la entrega
gzip/91 anterior. No se convierte una entrega ya codificada.

Tamaño móvil 5.162.385 → 4.974.996 bytes (187.389 B menos, 3,63%,
267.884 B de margen bajo 5 MiB). La comparación de codecs y ordenación
de vértices se guarda como diagnóstico; no se modifican las
coordenadas ni se introducen nuevos modelos en esta entrega.

Comparación de los doce flujos: SHA-256 idénticas byte a byte tanto
en Node como en Chromium móvil emulado, incluso el código de carga
y Three.js. Cuatro entradas malformadas rechazadas. La prueba de
escena completa devuelve el mismo hash de malla
b0e78afa1d8f6be57336e62b4dcb9aa21374bcbea7d2ca3294372eec73330aa7,
9.702 nodos y 9.288 geometrías, mismos atlas, relieve, estadísticas
de vías y parcelas, colisiones y matrices. Sin errores ni peticiones
de red; el juego no necesita zstd nativo del navegador.

Arranque real con código comprimido sin modificar, heap normal, Chromium
móvil emulado, alternancia A-B-B-A. Escena disponible A: 48,79 y
47,24 s; B: 46,66 y 47,94 s. Medias 48,01 y 47,30 s; decodificación
media 596,85 frente a 591 ms. Variación pequeña, no se afirma una
mejora repetible de velocidad ni FPS. Se mantiene la entrega por
ahorro de bytes y compatibilidad demostrada.
