GT Rivas City v0.516 | Delta privado de v0.515.
- Contactos entre vehículos: velocidad relativa, masas, ángulo de contacto e impulso sin rebote de pared; NPC limitado por trayectoria.
- Huella de contacto acorde al tamaño del vehículo y recuperación acotada de solapes sin atravesar obstáculos.
- Los cambios estáticos, estacionamientos y el minimapa quedan intactos; no se modifican los 420 vehículos ni los 85 de tráfico.
- Prueba controlada en la Calle del Martillo (Brava 2.0 de 1350,84 kg y C3 de 1200 kg): alcance 72/36 km/h -> 55,06 km/h ambos, antes 0/8,64 km/h; misma velocidad conserva 43,2 km/h ambos; frontal limita el retroceso a 4,21 km/h en este caso; parado 43,2/0 -> 22,88 ambos. No queda solape nuevo y se conserva la capa ground.
- Solape estacionario: antes no existía salida; ahora disminución de 0,08937 a 0,07687 m en un paso de 0,01250 m, sin cambiar capa.
- 5.000 pruebas unitarias deterministas de conservación de energía y pruebas de choque frontal, alcance, roce, muro, parking.
- Regresión completa Chrome móvil emulado: sectores, mapa y zoom, conducción 22,19 m, giro, controles en ambas orientaciones; cero errores o peticiones externas. Los valores son de pruebas de laboratorio, no medidas de un iPhone físico.
- Aplicar archivos GT-Rivas-City sobre v0.515; sustituir Pipeline/host-delta y eliminar archivos listados en Pipeline/host-remove.json.

- WebKit (Safari emulado), modo ligero: prueba completa de arranque, vehículo, Cristo, A-3, Pueblo y La Luna sin errores ni peticiones externas.

Despliegue privado verificado 26/12/2026; commit d7eddd0d67e4890f0918d36d1bb8f80c84d27c3d.
