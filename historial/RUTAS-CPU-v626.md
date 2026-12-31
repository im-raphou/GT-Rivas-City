# v0.626 · Cálculo de rutas estáticas

- Caché de 7 valores Float64 por segmento en las rutas de túneles, pasos y puentes creadas por makeRoute. Se conservan las coordenadas, longitudes, orden de evaluación, interpolación y perfiles dinámicos.
- Se mantiene la búsqueda convencional de planAt; una primera propuesta binaria se descartó por peor rendimiento WebKit.
- 13 rutas, 10.400 consultas de cercanía y 10.739 de plan comprobadas con igualdad exacta en cada navegador.
- Mediana del microbenchmark de 124.800 consultas de cercanía: Chrome 127,4 → 21,9 ms; WebKit 74 → 39 ms. Son tiempos aislados de función, no FPS ni carga total.
- 16.050 colisiones, huella exacta dentro de cada motor.
