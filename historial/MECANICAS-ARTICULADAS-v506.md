# Mecánicas articuladas · v0.506

Nuevo botón **AJUSTAR** visible al cargar un vehículo que tiene un rig de trabajo. **EQUIPO** sigue desplegando y recogiendo todo. Puede operarse con el vehículo parado sobre superficie terrestre; no limitado al antiguo taller exterior. Los controles de equipo no se propagan a los controles de conducción. Si se intenta conducir con el equipo desplegado, motor de tracción inhibido y freno de estacionamiento. Si el vehículo cambia de estado, el equipo se recoge.

- Bomberos Vinis Fire Engine: estabilizadores, elevación, extensión en dos tramos, giro ±90°. El sistema exige estabilizadores desplegados y elevación suficiente para extender y girar; cierre inverso antes de recoger estabilizadores.
- Mástil y horquillas independientes, pluma, plataforma/volquete y grúa de asistencia, elevador de contenedor, plataforma trasera, persiana, techo camper, puertas correderas/traseras e independiente giro/paro/inversión del tambor de hormigonera. Doce rigs existentes; otros modelos que no tienen geometría separada aún no ofrecen todos esos mecanismos.
- No simula cargas externas, estabilidad estructural, fuerzas hidráulicas ni colisiones de la extensión. Movimiento geométrico real de los nodos y bloqueos del juego.
- Ensayo Node sobre Three y nodos de los GLB: 12 rigs, despliegue, recogida, bloqueo al desplazarse, giro de escalera. Ensayo Chrome real por interfaz: Vinis Fire Engine, entrada Cristo fuera del taller, extensión automática de prerrequisitos, elevación y giro manual, freno, recogida inversa, despliegue automático, sin errores ni peticiones externas.

Pruebas generales: Chrome móvil emulado, controles disponibles 45.5 s; WebKit móvil emulado 53.0 s; sin errores ni peticiones externas. Son mediciones de laboratorio; prueba en iPhone físico pendiente. Los demás 11 registros binarios, geometrías, colisiones y archivos de modelos son idénticos. Publicación privada confirmada.
