# Mapa ampliado, seguimiento y reloj adaptativo · v0.512

Base privada v0.510. La v0.511 fue una candidata de zoom (nunca publicada), integrada en esta versión.

## Mapa
- Mapa ampliado con zoom anclado al cursor por rueda, botones +/−, arrastre de ratón o toque, pellizco móvil, centrar en jugador y regresar a vista general. Rango vista general a 45 m. Umbral de arrastre 5 píxeles, supresión de clic derivado de gestos, transformación exacta para seleccionar puntos; la función de ruta, búsqueda e información del mapa se conserva.
- El mapa ampliado muestra geometría vectorial a escala detallada, caché limitada a una tesela. El mapa municipal de relieve mantiene su propia vista general.
- Causa del minimapa congelado: la edición de streaming de ordenador también tiene mobileLite=true, pero no es un teléfono; el renderizado del mini canvas se saltaba excepto al teletransportarse o mostrar mapa. Se comprueba dispositivo real y visibilidad, con intervalo mínimo 80 ms, conservando ahorro cuando el mapa móvil no se ve. El mapa sigue jugador/coche y centra el marcador; reaprovecha tesela hasta 45 m.
- Diagnóstico de solo lectura rivasMapStatus() con id de repintado, centro, jugador, marcador y revisión de caché.

## Reloj
- Pasos de físicas idénticos a 120 Hz, se amplía recuperación de tiempo hasta 750 ms si hay presupuesto CPU medido. Máximo 75 ms de CPU por frame y 91 pasos (presupuesto proporcional al tiempo de frame, mínimo 11 ms); no se acumula deuda sin límite. Pausas >1 s u ocultación siguen descartándose. No se toca el velocímetro. Diagnóstico rivasCarClock.
- Pruebas sobre trazado A3 OSM 464199781 en mundo cargado, Brava 2.0, inicialmente 130 km/h con aceleración. Sin contactos y error distancia/integral de velocidad <0,02%.
  - Objetivo 2,5 FPS, logrado fijo 2,494: 6,0141 s pared / 3,750 sim, 143,029 m, media indicada 137,288 km/h vs efectiva 85,616. Adaptativo logrado 2,482 FPS: 6,0442 s pared / 6,04167 sim, 239,890 m, indicada 142,923 vs efectiva 142,881. Cobertura 62,35% a 99,96%, comparables dentro de esta prueba; no son tiempos verificados en el ordenador del usuario.
  - Objetivo 5 FPS: adaptativo logró 3,983 FPS, 5,94167 sim / 6,0252 pared, 98,61% cobertura; fijo en otra ejecución 2,303 FPS, 42,78%. No se comparan como rendimiento a FPS idénticos.
  - Objetivo 30 FPS no alcanzado por GPU de software, se observaron paradas largas que aún se descartan; cobertura no siempre completa. Las pruebas corresponden al modelo del juego y GPU de software.
  - CPU media de subpaso medida 0,185–0,315 ms en las pruebas adaptativas; casos caros respetan presupuesto salvo un paso indivisible. No se cambian físicas del neumático ni las geometrías de la v0.510.

## Verificación mapa
- Chrome escritorio y Chrome móvil emulado, candidata previa de zoom con la misma lógica, rueda y pellizco real por CDP, botón, arrastre sin teletransporte, centro y restablecer. Clics finales a 1,27 m / 1,12 m del objetivo, con ajuste a suelo libre. No son pruebas en iPhone físico.
- En la versión final combinada, Chrome desktop normal (touch=false, data-edicion=movil), coche real recorrió 31,22377 m antes de la finalización limitada por renderizado de software; centro minimapa se desplazó exactamente 31,22377 m, 6 IDs de repintado distintos y error 0 entre centro y jugador, 0 de marcador, sin contactos ni teletransporte durante conducción. El caso solicitaba 50 m y no los alcanzó por severas pausas de GPU, así que se prueba aparte en modo ligero. Canvas real-data de unidad: movimiento 20 m usando misma tesela, a 50 m reconstruye; pie y mapa ampliado también probados.
- Candidata: pruebas finales se incorporarán antes de publicación.

- Segunda ejecución de escritorio en modo ligero (misma condición de mapa PC): 44,666 m de coche y exactamente 44,666 m de centro minimapa, 6 IDs de repintado distintos y error 0; sin contacto. No alcanzó el umbral de 50 m por pausas del renderizador de software. Ambos casos confirman seguimiento de jugador real, mientras la reconstrucción de tesela a >45 m se prueba con geometría cartográfica en unidad.

- Chrome normal emulado: controles en 63,5 s; WebKit ligero: 86,6 s; ambos pasan regresión completa sin errores ni peticiones externas. iPhone físico pendiente. Despliegue privado confirmado 12:32 UTC.
