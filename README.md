# GT: Rivas City

Prototipo jugable en navegador de exploración y conducción por Rivas-Vaciamadrid. No es un juego terminado ni una reproducción exacta de cada edificio.

## Jugar

- [Jugar en GitHub Pages](https://im-raphou.github.io/GT-Rivas-City/)
- [Jugar en móvil, versión ligera](https://im-raphou.github.io/GT-Rivas-City/movil.html)

En GitHub Pages, la versión para ordenador se abre en la raíz y la ligera en `movil.html`. Desde GitHub, descarga el HTML en vez de abrir la vista de código.
Descarga y abre el HTML de la versión con un navegador que permita WebGL. El mundo y el código se cargan sin red. La variante móvil conserva las mismas calles y edificios y usa una ortofoto del minimapa más ligera.

- **WASD / flechas:** mover o conducir.
- **C:** subir o salir del coche. **Espacio:** freno de mano.
- **M:** ampliar el mapa. **G:** activar/desactivar teletransporte. **T:** cambiar luz.
- **BARRIOS:** La Luna, Urbanizaciones, Pueblo y Miguel Ríos.
- **RUTA BAMBÚ:** referencia de calles, no navegación real.
- **VIAL FUTURA:** viaducto de la estación, distinto de la salida de la A-3.
- **17 · DESDE MADRID / DESDE VALENCIA** y **SALIDA 19**: comienzos en las dos calzadas de la A-3, antes de tomar el ramal.
- **ENTRADA CRISTO**: conduce desde la M-823, por la ermita, hacia Paseo de las Provincias.

## Código y archivos

| Carpeta | Qué se cambia ahí |
| --- | --- |
| `src/app/` | Plantilla HTML y arranque: web y archivo autónomo |
| `src/game/` | Arranque 3D, jugador, cámara, mapa, colisiones y bucle de juego |
| `src/terrain/`, `src/roads/`, `src/places/` | Relieve, calles y edificios |
| `src/driving/`, `src/ui/`, `src/styles/` | Conducción, menús y estilos |
| `data/`, `assets/`, `vendor/` | Datos, ortofotos y Three.js |
| `pruebas/`, `tools/cartografia/`, `historial/` | Pruebas, herramientas de datos y notas anteriores |
| `docs/` | Sitio generado que publica GitHub Pages; no editar a mano |

En la web, escritorio y móvil comparten JS, CSS base y cartografía. Los dos
HTML son solo la interfaz y sus enlaces a archivos. Consulta
[la arquitectura y el orden de arranque](src/README.md) antes de añadir
componentes.

## Construir y jugar en local

Desde la raíz, con Python 3 (sin paquetes adicionales):

```sh
python build_html.py --web
python -m http.server 8765 --directory docs
```

Abre `http://localhost:8765/` (escritorio) o
`http://localhost:8765/movil.html` (móvil). Los archivos de `docs/` se deben
servir por HTTP; si quieres abrir el juego con doble clic y sin conexión,
genera los HTML autónomos:

```sh
python build_html.py
python build_html.py --movil
```

## Pruebas

Con Node.js y Playwright instalados, desde la raíz y con el servidor anterior
en marcha:

```sh
node pruebas/web.cjs
MOVIL_URL=http://127.0.0.1:8765/movil.html node pruebas/movil.cjs
```

Las pruebas de entradas y pendientes usan el HTML autónomo de escritorio:

```sh
node pruebas/entradas.cjs
node pruebas/pendiente.cjs
```

## Cartografía y dependencias

- Datos viarios y huellas: © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright/es), ODbL 1.0. Los JSON geográficos procesados se incluyen en el proyecto con el crédito de sus fuentes.
- Terreno y ortofoto: © [IGN España](https://pnoa.ign.es/) · PNOA, MDT05 y MDT25.
- Alturas derivadas del núcleo: © [Dirección General del Catastro](https://www.catastro.hacienda.gob.es/webinspire/).
- Three.js: licencia en `THREE-LICENSE.txt`. Consultar las notas de versión para las fuentes de edificios e infraestructuras.

No se atribuyen derechos sobre materiales de terceros ni se declara una licencia para el código propio en este documento.

## v0.36: relieve de la entrada del Cristo

Se sustituye el relieve de 25 m junto a la ermita por una tesela del [MDT05 del IGN](https://www.idee.es/csw-codsi-idee/srv/api/records/spaignMDT05) y se ajusta la rasante de la M-823. La navegación del vehículo y la malla usan la misma altura. El trazado se mantiene; el perfil de carretera es una aproximación suavizada, no una medición topográfica de la rasante real.

En el recorrido desde **ENTRADA CRISTO** hacia Provincias, la pendiente máxima simulada en el eje (ventanas de 1 m, excluida la unión de los últimos 23 m con la red existente) pasa del 35,7 % al 8,5 %. En los dos centros de carril no supera el 11,1 %. El cambio no toca las salidas 17 o 19.

```sh
node pruebas/pendiente.cjs
```

La tesela ya viene en `cristo_mdt05.json`. `pack_cristo.py` documenta cómo regenerarla desde el GeoTIFF público del IGN.
