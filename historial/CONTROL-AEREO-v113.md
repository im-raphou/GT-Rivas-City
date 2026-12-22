# Control aéreo y contacto con el tráfico (0.113)

Tras despegar por una rasante, **A/D** o izquierda/derecha giran la carrocería
hasta unos 28° a cada lado de la dirección de salida. **W/S** o
acelerador/freno orientan el morro abajo/arriba. El mando y los controles
móviles reutilizan las mismas entradas. La dirección del movimiento y el
tiempo de vuelo no reciben empuje artificial: al tocar suelo vuelven las
fuerzas de los neumáticos. Los obstáculos fijos conservan su prueba anterior.

El contacto con vehículos de tráfico se mide a la altura real del coche
jugador, no a la cota del asfalto cuando vuela. Si un avance encuentra el
vehículo delante, se busca el último punto libre y se quita la velocidad
hacia su superficie sin invertirla. El roce conserva parte de la velocidad
tangencial. El NPC reduce la velocidad tras un impacto y reanuda el mismo
recorrido al quedar libre. Esto no es un sistema de daños ni de deformación.
Aún no cambia de itinerario, y sus distintos modelos siguen pendientes.

El mapa, el garaje, los accesos, el online cerrado y la versión pública se
mantienen. No se incorpora aún un personaje separado, peatones interactivos
ni armas. 

**Pruebas reproducibles:** rasante de la Vía de Servicio a 100 km/h de
entrada, 112 pasos (0,93 s) en el aire y 1,88 m de separación máxima de la
calzada; dirección y cabeceo a ambos lados con el mismo punto de aterrizaje.
A 30 km/h en el mismo sitio sigue en el suelo. Contacto frontal controlado en
Fundición: sin movimiento hacia atrás ni solapamiento, el coche de tráfico
reduce su velocidad y después vuelve a rodar en su carril. Se verificó
también el bucle de ocho NPC y el aislamiento por altura.
Chromium de escritorio y móvil emulado, no una prueba en iPhone físico.
