# v0.594 — Optimización de comprobaciones de viales

- Evaluación rápida de la distancia al cuadrado con tolerancia numérica conservadora; se utiliza el cálculo Math.hypot previo al acercarse al límite o con valores no finitos. Se conserva el orden de segmentos y el camino Math.sqrt original para las variantes que lo utilizan.
- Prueba en Chrome: 787.897 consultas reales en 34 grupos, 0 diferencias; 44.272 positivas. 60.000 muestras reales repetidas tres veces por ronda, seis rondas alternadas. Mediana 33,5 ms frente a 17,9 ms, 46,6% menos tiempo en esta rutina, no en la carga general del juego.
- 1.500.343 pruebas adicionales de límites/extremos sin diferencias. Sectores geométricos, inventario de vehículos y colisiones no cambiados.
