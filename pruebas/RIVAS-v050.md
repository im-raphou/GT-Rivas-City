# Covibar y avenida de los Almendros · 0.50 privada

El [tratamiento de familia](COVIBAR-REGENTA.md) se limita a módulos rectangulares verificados en la plaza de la Regenta. No representa una réplica fotográfica de las ventanas. Se conserva la geometría y colisión de cada módulo; el volumen irregular y el remate de la manzana conservan sus distintos perfiles.

El segundo tramo de vía segregada de la avenida de los Almendros se dibuja sobre el eje ciclista OSM ya presente en el modelo, junto al parque tras la avenida de la Integración. Se contrastó la posición y separación respecto a la calzada con el [diagnóstico de movilidad, páginas 28–29](https://www.rivasciudad.es/portal/RecursosWeb/DOCUMENTOS/1/0_20212_1.pdf#page=28) y la [confirmación municipal de actividad del tramo de Almendros](https://www.rivasciudad.es/noticias/transporte-y-movilidad/2026/03/24/un-85-de-las-personas-usuarias-de-bicinrivas-recomendarian-el-servicio-que-supera-el-millon-de-viajes-desde-su-puesta-en-marcha/862600272216/). La anchura gráfica, marcas y material son una aproximación. No se conectaron extremos o intersecciones por suposición, ni se cambió el ancho de la calzada o la navegación.

El minimapa muestra en turquesa sólo el firme ciclista contrastado y dibujado en el prototipo. No pretende ser la red ciclista municipal ni una guía de navegación. La capa se mantiene con foto aérea y sobre el fondo vectorial; no altera el modo de mapa municipal.

## Reproducción

```sh
python build_html.py
python build_html.py --movil
python build_html.py --web
node --check docs/assets/juego.js
node pruebas/almendros-cycle.cjs
node pruebas/covibar-regenta.cjs
node pruebas/foto-minimapa-movil.cjs
node pruebas/ruta-bambu-trafico.cjs
```

## Resultado

- Plaza de la Regenta: 3 de 5 módulos de una misma manzana. Dos piezas se excluyeron porque el giro y el testero no tienen la misma forma. Se cuentan como módulos conectados, no como tres edificios independientes.
- Los Almendros: 262,53 m seguidos en el modelo, 406 muestras transitables, sin invadir calzada ni bordillo preexistente. Se preserva el primer tramo de Covibar de 109,20 m y sus 169 comprobaciones. No se simulan ciclistas.
- HTML autónomo móvil: 5.228.248 B (14.632 B por debajo de 5 MiB). La ortofoto y el mundo se mantienen a la resolución anterior. Las pruebas de móvil son emuladas, no mediciones de rendimiento en hardware físico.
- La vista de la Regenta todavía deja ver cortes del firme genérico preexistente. No forman parte de la mejora de fachadas; conviene auditar el encuentro entre capas de terreno y carretera en esa zona antes de ampliar el acabado.
- En móvil emulado, los dos tramos se ven tanto en mapa vectorial como con la foto del IGN. Los rótulos del mapa dejan sitio a los carriles; el mapa se vuelve a dibujar al cambiar de escala o fondo.
- La ruta Futura → parking → Bambú se completó dos veces sin choques en la compilación final.
