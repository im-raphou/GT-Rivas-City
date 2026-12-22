# Flota de tráfico (0.116)

Cinco carrocerías procedurales originales: compacto, berlina, SUV,
furgoneta y coupé. No son el mismo coche con un color distinto. Cambian
batalla visual, altura, largo, línea del capó, caída trasera y bastante
cristal y chapa. No hay marcas ni modelos externos. Las carrocerías y sus
accesorios se reutilizan por familia; cada NPC tiene 11 mallas ligeras
incluida la sombra. No se ponen los modelos de jugador de alta carga
en el tráfico.

La envolvente del contacto cambia según la longitud y anchura de la
familia. El largo también influye en la distancia hasta el coche de
delante. Los compactos y los coupés aceleran más que las furgonetas;
la berlina, el SUV y la furgoneta guardan más espacio. Las luces de
freno se encienden al frenar, de día y de noche. Se conserva el contacto
frontal sin rebote de 0.113; sigue separado por altura.

Los cinco circuitos anteriores y las calzadas de la A-3 siguen siendo
los mismos. Se comprobó que los circuitos urbanos incluidos no comparten
vértices exactos entre sí; no se fabricó un enlace artificial para
prometer reruteo. Cambia cómo aceleran, guardan distancias y frenan, no
aún qué itinerario eligen. Entrar y salir del coche persistente sigue
pendiente en esta tanda. Nada se publica ni se abre online.

**Pruebas reproducidas:** 34 NPC urbanos y 102 en la A-3, cinco familias
presentes en ambos conjuntos y al menos cuatro por circuito urbano. Una
única malla de carrocería compartida por familia. Contacto comprobado
dentro y fuera de la envolvente para las cinco; ninguna detección a otro
nivel. En el replay de Fundición frenó con luz, no invadió al coche parado
y reanudó a 6,73 m/s. La regresión de choque frontal no produjo rebote;
el despegue, el control en el aire y el aterrizaje de 0.113 se mantuvieron.
Escritorio y móvil emulado, paquete móvil 5.142.026 B.
