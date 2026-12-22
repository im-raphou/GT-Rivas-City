# Calibración del vuelco sobre el relieve jugable (0.115)

El truco no es bajar el umbral hasta que sirva cualquier bordillo.
Ahora se diferencia el peralte continuo de una pérdida local de apoyo:
se contrasta la caída al lado de la rueda con la pendiente bajo el coche
y con los apoyos de los dos ejes. Una pendiente uniforme moderada y el
cambio de cota de un bordillo no disparan el vuelco. Sí puede hacerlo
una caída lateral fuerte con suficiente velocidad de deriva.

No se añadieron rampas ni se cambió una calle para pasar las pruebas.
`pruebas/vuelco-relieve-v115.cjs` inspecciona el terreno del juego en los
márgenes de las trazas. Los puntos de revisión se conservan en
`pruebas/VUELCO-PUNTOS-v115.json`. Las repeticiones dan al coche
una velocidad de entrada inicial y aplican sólo las entradas habituales
de aceleración, giro y freno de mano; no invocan el vuelco ni inyectan
una velocidad lateral a mitad de la prueba. El paralelo a 20 km/h
sirve como control. Son pruebas de un juego, no indicaciones de
conducción ni validación de un vehículo real.

Sin cambios en los recursos del mapa, el modo online o GitHub Pages.

**Resultado:** sondeo de 1.106.795 muestras para seleccionar 13 puntos de
revisión. En ambos perfiles Chromium: 277 conducciones reproducidas, cuatro
casos de vuelco reproducibles en tres trazas, con recuperación de la pose
de apoyo sobre el talud. En el caso de control de 20 km/h no volcó.
Cuarenta combinaciones analíticas de bordillo/peralte sin activaciones falsas;
la regresión de aceras, arranque preparado, vuelco controlado y reset pasó.
