# 0.157 · Aliviar el archivo autónomo móvil sin reducir detalle

La versión 0.156 quedaba a 72.974 bytes del presupuesto de 5 MiB.
El archivo incluye una gran cuadrícula de 618 × 846 con 522.828
muestras enteras de elevación. Comprimir la representación decimal
JSON era ineficiente, aunque las muestras vecinas son muy correlacionadas.

Nuevo formato interno móvil RLF1: la cabecera contiene la metadata
JSON original (incluye data=null para conservar el orden de las claves).
Cada altura entera se codifica como diferencia respecto a
izquierda + arriba − arriba-izquierda, con zigzag y varint; después
se aplica gzip estándar. Los extremos de filas/columnas se tratan sin
consultar datos fuera de la cuadrícula. El navegador reconstruye
un Array ordinario con los mismos valores y metadatos exactos.
El decodificador rechaza cabecera desconocida, longitudes incorrectas,
dimensiones inválidas, alturas fuera de rango y truncamientos.
El formato no reduce la resolución, ni redondea una sola muestra.

- Bloque de relieve comprimido: 898.536 → 315.755 B.
- HTML autónomo móvil: 5.169.906 → 4.394.446 B (−775.460 B, −15,00%).
- Margen bajo 5 MiB: 848.434 B (antes 72.974 B).
- El ejecutable del juego, los demás datos, la ortofoto y Three.js
  son exactamente los mismos. Escritorio y distribución web idénticos
  salvo el número de versión.
- El payload real se decodificó con el propio JS distribuido; las
  522.828 muestras y metadata tuvieron el mismo SHA-256. Se comprobaron
  cinco casos de entrada dañada. Ver pruebas/COMPRESION-RELIEVE-v157.json.

No requiere módulos de Python externos. Mantiene el mismo uso de gzip
y DecompressionStream que la versión anterior; no introduce recursos
remotos ni dependencias runtime nuevas. Esto es una optimización de
peso sin pérdida; no implica por sí sola más FPS.

## Prueba real en Chromium móvil emulado
Cuatro arranques alternando base/final/final/base, sin otras pruebas
concurrentes. Mediana desde navegación hasta todos los datos decodificados:
444,6 → 327,7 ms. La mediana hasta escena preparada fue 24,151 → 25,825 s;
no se acredita una reducción del arranque total. La fase de generación
del mundo sigue dominando. No extrapolar esto a un iPhone o Vector reales.

La prueba de la escena completa conserva exactamente el hash de
posiciones/normales/atributos/índices, instancias y matrices del mundo
(8.110 objetos directos, 7.781 geometrías), las tres texturas de lienzo,
contactos de neumáticos, carreteras (763.403 triángulos, 1.348 buffers),
estadísticas de parcelas y colisiones. El relieve completo después del
arranque también tiene el mismo hash. Ver PERFIL-RELIEVE-v157.jsonl.
La regresión de las parcelas, incluidos los 106.580 rayos de suelo,
4.534 divisiones y 24.064 puntos en vías, coincide byte a byte con
0.156. Arranque del HTML móvil sin instrumentación: mapa, acceso a
Cristo, aceleración, giro táctil, menús en horizontal y vertical.
Sin errores de JavaScript ni peticiones de red externas.
