# Localizar las parcelas de Los Almendros (0.110)

Abre la versión privada y entra en el juego. En escritorio, pulsa **M** y
elige **Chalés · Castaños**. En móvil, abre **Menú → Mapa** y pulsa el mismo
botón. Con Godmode activo el destino es un punto sobre la calzada pública,
entre Los Álamos y Las Acacias. Si Godmode está desactivado o tienes la
herramienta de rutas activa, se marca el destino sin mover al jugador.
El mapa ampliado también muestra **Castaños · chalés** con un marcador.

No se añadieron parcelas a este corte. Se conservan las 155 parcelas de 0.109
y el punto nuevo comparte el mecanismo de navegación y aterrizaje del mapa.
No hay coordenadas de propiedad en el menú, nuevas colisiones ni cambios en
la publicación.

El bloque de geometría CP pasa de coordenadas repetidas en JSON a una tabla
de vértices en milímetros, índices por recorrido y deltas de longitud
variable. La prueba `pruebas/parcelas-codec-v110.cjs` compara todas las
coordenadas y sus órdenes con el dataset de edición original. No se simplifican
ni se redondean más los contornos: 883 tramos y 208 piezas de suelo coinciden
punto por punto. El JSON servido pasa de 360.308 a 91.618 bytes; el
autónomo móvil completo de 5.194.515 a 5.116.074 bytes incluyendo el acceso.
