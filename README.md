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

## Construir

Con Python 3, desde el directorio del proyecto:

```sh
python build_html.py
python build_html.py --movil
```

`shell.html`, los módulos JavaScript y los JSON son los archivos de trabajo. Los HTML finales son resultados reproducibles, no los archivos que hay que editar para mantener el juego. Para una publicación web estática se puede usar el HTML normal como index.html; no hace falta levantar un servidor de aplicación. Las fotos externas consultadas se usaron solo como referencia y no forman parte del repo.

## Comprobar las entradas

Prueba opcional de Chromium con Playwright desde la raíz del proyecto. Sigue
los trazados de referencia con el motor de conducción del juego, sin saltar
entre puntos. Requiere tener Playwright y su Chromium instalados.

```sh
node pruebas/entradas.cjs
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
