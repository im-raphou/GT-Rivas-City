# 0.184 · Más capacidad de mapa en el HTML móvil

Capa de transporte ASCII85 restringida a caracteres seguros de cadena
JavaScript, aplicada exclusivamente a los doce flujos gzip de distribución.
Los flujos comprimidos son byte por byte idénticos y el HTML original se
recupera exactamente. La ortofoto JPEG no se modifica. Sin dependencia
externa, sin eval y sin solicitudes de red.

`python build_html.py --movil` genera la edición normal;
`/usr/bin/python3 tools/compactar_movil.py Rivas_Sector01_v36_Movil.html`
optimiza DEFLATE, y después
`python tools/transport85.py Rivas_Sector01_v36_Movil.html`
genera la distribución móvil reducida. Para pruebas antiguas que
inspeccionan literalmente Base64, usa la copia previa o
`python tools/transport85.py COPIA.html --unpack`. El instrumento de
pruebas admite ambos transportes.

5.022.172 → 4.717.491 B: ahorro de 304.681 B (6,07%), margen de
525.389 B bajo 5 MiB. Se verifican los 12 flujos comprimidos, 117 casos
adicionales de decodificación y tres entradas inválidas. El hash completo
de escena (24159dbbbaa1615d166b0239c972f5c309b79a4febb7b50d45dc6c201feeb4c5)
coincide en ambas variantes; 9.031 objetos, 8.669 geometrías, mismos
atlas, datos de contacto, colisiones y parcelas. La prueba táctil
abre y cierra mapa, teletransporta, conduce y cambia entre orientación
horizontal y vertical, sin errores ni red externa.

No es una garantía de mayor FPS ni menor tiempo de arranque. En el ensayo
emulado la etapa de carga/decodificación pasó de 526 a 611 ms, y el
tiempo total estuvo afectado por otras pruebas concurrentes. El objetivo
del cambio es conservar margen para más geometría en el móvil.
