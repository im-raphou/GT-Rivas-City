# 0.206 · Transporte móvil compacto, sin pérdidas
Se ordenan los puntos del diccionario CAD3 por coordenada Z y luego X dentro de la misma celda de 32 m; se mantienen todos los enteros, índices originales al decodificar y metadatos. El HTML autónomo utiliza transporte basE91 opcional sobre los mismos 12 flujos gzip. No cambia ni la geometría ni los datos.
- 0.205: 5.143.184 bytes; 0.206: 5.042.462 bytes. Ahorro de 100.722 bytes; margen bajo 5 MiB: 200.418 bytes.
- CAD3: comparación íntegra de datos descomprimidos con la 0.205. Parcelas y demás flujos idénticos. 297 pruebas del decodificador JavaScript y cuatro entradas inválidas rechazadas.
- La escena, sus geometrías, materiales de cobertura, relieve, texturas, colisiones y estadísticas de parcela coinciden exactamente en la prueba de navegador.
- No se cambia la versión web publicada.
Regeneración: `python build_html.py --movil`, `/usr/bin/python3 tools/compactar_movil.py Rivas_Sector01_v36_Movil.html`, `python tools/transport91.py Rivas_Sector01_v36_Movil.html`. La opción `--unpack` restaura el HTML Base64 previo.

Cuatro arranques alternados en Chromium móvil emulado: lectura media 518.7 → 655.8 ms; escena 45.86 → 48.04 s. No se acredita una mejora de velocidad; se conserva el cambio por el margen de tamaño.
