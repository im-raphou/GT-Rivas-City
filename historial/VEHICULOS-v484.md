# v0.484 — flota, conducción y descarga

- 404 vehículos seleccionables: 398 modelos externos adaptados y seis originales. Variantes separadas de PC y móvil de los modelos externos, con autorización de licencia recogida en `assets/vehicles/ATTRIBUTION.md`.
- 85 modelos de circulación, divididos en cinco grupos de geometría descargables según necesidad. Las dimensiones de colisión, aceleración y distancia de seguimiento cambian según el vehículo.
- Corrección de 87 perfiles declarados de tracción delantera o integral cuyo reparto de tracción anterior era incorrecto.
- 18 eléctricos con una única relación y posición D; 19 pesados con ocho relaciones (incluido Scania R); cuatro máquinas industriales con una sola relación de trabajo.
- Camiones, utilitarios, motos, clásicos, coches de carreras, deportivos, pickups, quad, vehículos de servicios y camper con equipo articulado cuando la geometría de origen lo permite. Personalización guardada por modelo.
- 68 variantes móviles optimizadas sin cambiar posiciones ni índices; posteriormente 15 mallas grandes con posiciones cuantizadas con error medido inferior a 0,083 mm, y 87 variantes con imágenes difusas WebP seleccionadas con PSNR ≥42 dB y conservación exacta del alfa y dimensiones.
- En la edición web de prueba, 36 modelos disponen del LOD de escritorio completo y el resto emplean el LOD móvil también en PC; el proyecto fuente mantiene todos los LOD de escritorio.
- La carga de sectores del mapa conserva su geometría anterior. La prueba del iPhone físico sigue pendiente: una prueba en WebKit emulado no equivale a hacerlo en ese dispositivo.

Todos los nombres de fabricantes identifican modelos de referencia; no implican patrocinio oficial.
