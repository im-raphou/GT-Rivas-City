# Arbolado alrededor de Monte Ciruelo

Los centros se interpretan a partir de copas discernibles al norte, junto al
paseo oeste, alrededor del aparcamiento este y al otro lado de Pablo Lima Pro.
Referencia: IGN PNOA, WMS OI.OrthoimageCoverage en EPSG:25830, bbox
453443,4467947,453587,4468131 a 6 px/m. La ortofoto no se distribuye.
La altura, el radio, la silueta y el centro del tronco son estimaciones visuales,
no inventario de especies ni levantamiento individual.

Se filtra por distancia a ejes de coche, paseo y carril bici, huellas,
bordillos, recintos pavimentados y vegetación preexistente. Se descartan
candidatos dudosos o demasiado cercanos entre sí. Las copas y troncos se
añaden a la capa de árboles instanciados al final, preservando el orden de
los anteriores, sin crear colliders ni tocar alturas o caminos. Las
copas pueden prolongarse sobre aceras, pero no se colocan troncos en ellas.

Resultado: 20 de 29 copas candidatas conservadas. Para las 20 se comprobó
terreno bajo el tronco, posición de la base, ausencia de obstáculo de juego
y una única instancia de tronco en su coordenada. Las pruebas conservan
los resultados de cubierta, pavimento, calles y destino Mosaico.
