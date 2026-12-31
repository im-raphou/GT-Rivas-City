# 0.181 · Compresión CAD2 y DEFLATE de distribución

Dos capas de optimización exacta de la edición móvil:

1. CAD2 aprovecha secuencias de pares de coordenadas existentes también
   fuera de los registros verticales, utiliza malla de ordenación de
   32 m, diferencias por eje y predice el inicio de anillo desde el
   anterior. El lector conserva compatibilidad CAD1. Se valida cada
   coordenada a cinco decimales antes de la transformación; ninguna
   coordenada ni registro cambia. El marcador dedicado se reconstruye
   en orden de claves JavaScript. Ahorro de 73.285 B.
2. El script opcional `tools/compactar_movil.py` utiliza Zopfli para
   mejorar DEFLATE estándar en las doce cadenas gzip sin modificar
   ni una sola de las secuencias descomprimidas, ni el HTML exterior.
   Ahorro adicional de 174.360 B. El compilador normal sigue
   funcionando con la biblioteca estándar de Python.

Versión móvil: 5.106.409 → 4.858.764 B (−247.645 B; −4,85%).
Margen bajo 5 MiB: 384.116 B. Estructura estática decodificada idéntica
(SHA-256 d313b9c7a8f602d2905dc4062c85d2ad2f85b20343d02db6f50bdbea6291d01f).
Cinco casos de entradas malformadas rechazados. El resto de los
conjuntos de datos también idénticos; las ediciones de escritorio y
web son byte a byte iguales salvo etiqueta visible de versión.

Reproducir: `python build_html.py --movil`, seguido de
`/usr/bin/python3 tools/compactar_movil.py Rivas_Sector01_v36_Movil.html`
(si está instalado el módulo zopfli). El archivo sin la segunda
optimización es plenamente funcional, solo de mayor tamaño.
No se promete una mejora de FPS ni de arranque total.

Comparación en Chromium móvil emulado: firmas completas de malla
iguales (5bbce19bae8521d3f8468bd5f32500dd44bbd98bd5d05a3cedfff27ed02bda54),
8.974 objetos, 8.608 geometrías, mismos atlas, colisiones y estadísticas.
Sin errores de JavaScript ni peticiones de red. La prueba de
descompresión de la segunda capa verifica los doce flujos completos,
no solo los tamaños. Registro estructural de edificios: 5.836/15.493,
sin cambio respecto a 0.180.
