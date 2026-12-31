# Piloto de descarte espacial de consultas de calzada (0.285, no publicado)

Filtro AABB conservador antes de distancia exacta. La prueba diferencial
comprueba 8.320 segmentos de carretera, 758.800 consultas, 124.800 puntos
limítrofes y 47.783 descartes conservadores sin diferencia.

Cuatro arranques aislados ABBA: 59,675 y 65,248 s en la versión anterior;
58,067 y 60,727 s en la experimental. La fase de parcelas reduce de media
14,25% y ambas fases experimentales son más rápidas que ambas originales.
Sin embargo, uno de los arranques experimentales es más lento que un
arranque original; el descenso medio de arranque total (-4,91%) no es
suficientemente repetible en esta prueba, y la fase de verdes tardíos aumenta
3,64%. Las cuatro escenas son idénticas: hash de malla
15c4c6af348c7b37a34119818e55d2cbd21e2c09ab8b143072b606bb887ded64,
relieve, colisiones, imágenes de texturas y muestras de parcela iguales.
No se publica ni se incorpora el código de este piloto. Se conserva la
versión 0.284 y se documenta el posible candidato a optimización de fase.
