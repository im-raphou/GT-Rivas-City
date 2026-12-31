# 0.316 — Buscador de calles y lugares en el mapa

- Abre el mapa ampliado, pulsa **BUSCAR**, escribe una calle o comercio. El mapa se centra en un marcador aproximado con una vista vectorial local de 850 m, sin mover al jugador, sin activar Godmode ni alterar un destino existente. **VISTA GENERAL** restaura el mapa completo. La interacción ya existente con el mapa sigue funcionando.
- El índice se construye perezosamente a partir de las calles y lugares públicos ya incluidos en el juego. No consulta servicios externos, ni contiene números de portal añadidos. Los puntos son referencias de mapas, no puertas ni ubicaciones certificadas.
- Boras y Boros son calles distintas; también se comprobó Mimosa, Ahorramás de Gabriela Mistral y Mercadona de La Luna. La ruta real preexistente y el jugador permanecieron intactos en PC/móvil. Se verificó el teletransporte normal al pulsar el mapa enfocado (solo si Godmode está activo), Escape y borrado del marcador.
- Se añadió un diseño móvil de mapa enfocado con controles a un lado en horizontal, y se ocultaron los atajos antiguos durante la vista local para no taparla.
- Sin cambios en geometría, datos originales ni colisiones: regresión integral idéntica (Boras y su horneado, pistas, cubiertas, jardines, parcelas, aceras, rótulos, conducción). El último ajuste visual es solo CSS; código ejecutable y 12 streams brutos son idénticos al candidato probado.
- Se evaluó el congelado de otras 1.096 mallas estáticas. No se incorpora: aunque la prueba aislada fue 16,8% más rápida en PC y 30,4% en móvil, la ganancia PC quedó bajo el umbral preestablecido del 20%. Se mantiene la optimización anterior aceptada de 3.976 mallas. No es una medición de FPS.

Cartografía: fuentes OSM, IGN y DGC ya acreditadas en el juego.
