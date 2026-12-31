# v0.345 — Optimización de recortes y comprobación de caminos

Se conserva la geometría, los materiales, las matrices de instancia, las colisiones y las rutas de la v0.344. El recorte de los cruces descarta triángulos claramente fuera de la zona y copia tramos Float32 sin reconstruir cada vértice. No se suprimen las comprobaciones exactas de las caras recortadas.

En la vegetación del entorno de Miguel Ríos, una cuadrícula conservadora de proyecciones de triángulos de los caminos existentes evita raycasts cuando un rayo vertical no puede intersectar ninguna superficie. Las consultas potencialmente cercanas conservan el raycast original. Se verifican todos los puntos de prueba de las 132 ubicaciones de origen contra el método original en modo diagnóstico. No se cambia el criterio de aceptación de vegetación ni se añaden o eliminan árboles.

Las mediciones de tiempos se guardan en inventario. Los tiempos dependen del equipo y de la emulación WebGL; no se garantiza una mejora general de FPS.

## Validación final

- Escena WebGL completa idéntica en ambas ediciones, incluyendo geometría, materiales, matrices, relieve y colisiones.
- Regresiones previas de cubiertas, jardines, parcelas, pistas, cruces, rótulos y aceras con conducción conservadas. Las 1.188 sondas de vegetación coinciden con el método anterior en PC y móvil.
- Los doce flujos comprimidos conservan todos sus bytes; pruebas de navegador WASM y fallback JS correctas.
- En una medición comparable de PC, fase de comprobación de caminos de 15,386 a 5,339 segundos; en dos mediciones de móvil la fase de tres recortes mejoró entre un 5,0 % y un 29,5 %. No es una medición de mejora total de arranque ni de FPS.
- Prueba de juego móvil: menú, mapa, teletransporte, conducción táctil y rotación de pantalla.
