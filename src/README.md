# Arquitectura de GT: Rivas City

**Entrada:** `app/pagina.html` es la plantilla de HTML. `app/carga-web.js`
lee los JSON del sitio; `app/carga-local.js` descomprime el paquete equivalente
dentro del HTML autónomo. Los dos cargadores entregan los mismos datos al juego.

**Arranque:** `game/orden.txt` fija el orden de los fragmentos. Se compilan en
un ámbito compartido: escena → mundo → colisiones → controles → dibujo. No
son módulos ES independientes. `componentes.json` enlaza los puntos de
inserción de ese código con los archivos de terreno, lugares, calles, UI y
conducción. El compilador rechaza dependencias circulares, marcadores no
resueltos y entradas que han quedado sin usar.

**Estilos:** `styles/orden.txt` fija el orden de la cascada. `movil.css`
solo se carga en la edición de móvil; usa la misma lógica de conducción.

**Publicación:** `python build_html.py --web` genera `docs/`. No se
necesita npm para compilar ni para jugar. Los JSON y las imágenes que ves bajo
`docs/` se copian de la fuente para poder publicarlos en GitHub Pages.
Los cambios deben hacerse en `src/`, `data/` o `assets/`.

**Para empezar:** si vas a corregir una cota, mira `terrain/` y las pruebas
de `pendiente.cjs`; para un acceso, `roads/`; para una fachada, `places/`;
para un control, `game/jugador-y-controles.js`, `ui/` o `driving/`.
