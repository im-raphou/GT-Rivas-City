# Ruta Futura → Bambú y Metro de Pueblo

Esta revisión privada añade dos cambios al prototipo 0.36. No se ha publicado.

## Cómo probar el recorrido

Coloca el coche en la calle de servicio de Rivas Futura y pulsa **Ruta Bambú**.
La guía no teletransporta. Conduce hasta el parking de Rivas Centro, aparca,
sal a pie siguiendo la guía del juego y usa **Entrar** en la puerta de Bambú.
La salida a pie se modela para el prototipo: no se presenta como un plano
del parking real. Las cifras de la traza proceden de una prueba de Chromium
con el tráfico desactivado; incluye el contacto de la glorieta de Fundición.

## Metro de Pueblo

El botón **Metro Pueblo** muestra el acceso; con Godmode activo sirve de
atajo. Desde la calle Wenceslao García se pueden alcanzar los andenes de ambos
sentidos. Los trenes existentes pasan por ellos, sin mecánica de parada o
embarque. La distribución interior se ha simplificado.

Referencias: [ficha de la estación del CRTM](https://www.crtm.es/tu-transporte-publico/metro/estaciones/4_184),
[ponencia técnica y dimensiones de los andenes](https://www.crtm.es/media/mydj3r4q/intatme_julio_2003.pdf#page=29),
[estación en el Ayuntamiento](https://sede-electronica.rivasciudad.es/equipamiento/estacion-de-metro-de-rivas-vaciamadrid/)
y huellas OSM (© OpenStreetMap contributors). Las fotografías de referencia
no están incluidas como texturas.

## Repetir las pruebas

Genera el HTML autónomo con `python build_html.py`. Ejecuta
`node pruebas/ruta-bambu.cjs` con Node y Playwright, y
`python pruebas/metro-pueblo.py` con Playwright para Python. En los dos
casos se puede indicar un Chromium alternativo con la variable `CHROMIUM`.
Las pruebas no necesitan abrir GitHub ni conexión después de cargar el HTML.
