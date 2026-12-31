# 0.172 · Compresión CAD1 de cuerpos de edificios para móvil

El transporte de las coordenadas de siete registros de volúmenes
(1.945 entradas, 78.168 puntos) usa un diccionario de posiciones
exactas a cinco decimales, índices delta y varints zigzag. La
verificación exige divisibilidad exacta: no se redondean los datos.
Al reconstruir cada vértice se replica su array, evitando introducir
alias entre polígonos.

CAD1 se usa solo en la edición autónoma móvil. El JS de escritorio
y Pages mantienen sus datos anteriores; no cambia el motor de juego.
El archivo móvil pasa de 4.623.823 a 4.422.092 bytes, 201.731 B menos
(-4,36%), con 820.788 B de margen bajo 5 MiB. Se incluye el registro
residencial este en el bloque comprimido. No se pierde precisión.

## Pruebas

- `pruebas/compresion-cadastre-v172.cjs`: todos los registros se
  reconstruyen idénticos a JSON.stringify; el JS tras extraer el
  registro y los demás conjuntos de datos son idénticos. Cinco
  paquetes inválidos rechazados.
- `pruebas/perfil-cadastre-v172.cjs`: la escena real tiene exactamente
  el mismo SHA256 de geometría, materiales codificados en color,
  atributos y matrices (52e1ed8e949fc60e3dffe2cfb10a4941dae97dbb70b090230e49345cb5a86eba),
  8.672 objetos, 8.351 geometrías, relieve, atlas, contacto, colisiones,
  estadísticas viales y de parcelas idénticos.
- Dos mediciones alternadas por versión en Chromium con móvil
  emulado: lectura de datos mediana 353,6 → 320,9 ms; arranque de
  escena 29,94 → 28,36 s. Son mediciones orientativas de esta máquina,
  no una garantía de mejora en móviles reales.
- Prueba táctil con el HTML sin instrumentación: apertura y cierre de menú/mapa,
  teletransporte a la entrada Cristo, aceleración 2,54 m, giro 0,045 rad,
  7,93 de velocidad interna, orientación vertical y horizontal, cero errores.

Código `build_html.py` y `src/app/carga-cadastre-movil.js`.
