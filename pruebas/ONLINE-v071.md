# 0.71: sala de conducción compartida

- El servidor empaquetado sirve ambas ediciones y comparte coches y avatares exteriores por WebSocket. Aforo de 16, una sala, sin chat/cuentas. Sin colisiones remotas ni sincronización de IA, metro e interiores.
- Node: pruebas del paquete extraído con `npm ci` y `npm test --prefix servidor`, aforo/rechazo de conexión 17, origen no permitido, incompatibilidad de protocolo, posición fuera de límites, coche y avatar distintos, ocultación en interiores y baja.
- Chromium: escritorio 920×545 + iPhone 13 horizontal emulado 844×390. Dos conexiones por la interfaz, movimiento superior a 8 m y cambio de luces vistos en el segundo navegador, salida del coche reflejada como peatón, salida de la sala y modo individual sin abrir otra conexión. Cero errores JS. En software WebGL se marcó el ritmo de simulación para las dos instancias y se renderizó la escena real al capturar (QA_SOFTWARE=1). No se probó en iPhone físico ni con un servidor público.
- Comparación con 0.70: datos, terreno, fachadas de Zarzuela, física del coche y trazado/servicio del metro no se han modificado.
