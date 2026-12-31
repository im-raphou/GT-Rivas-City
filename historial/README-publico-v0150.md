# GT: Rivas City

Prototipo jugable en navegador de exploración y conducción por Rivas-Vaciamadrid. No es un juego terminado ni una reproducción exacta de cada edificio.

**Jugar:** [ordenador](https://im-raphou.github.io/GT-Rivas-City/) · [móvil](https://im-raphou.github.io/GT-Rivas-City/movil.html).

## Versión 0.150 · Revisión de los pasos de Clarín

Actualización acumulada desde 0.67: mapa urbano completo aún en fase
alfa, caras y parcelas diferenciadas, patios, arbolado, ampliación de
viales y carriles bici; vehículos y físicas mejoradas (aire, derrape,
vuelco, quemar rueda), jugador separado del coche, peatones piloto,
prototipo de sala online local y optimizaciones de carga y render.
Los dos pasos de Clarín se ajustan a los anchos de calzada y se
conectan con cuatro pequeños desembarcos de acera. La marca triangular
de la bifurcación es un cebreado vial, no un paso de peatones.
[Detalle técnico](historial/CRUCE-CLARIN-v150.md).

## Versión intermedia 0.149 · Entorno urbano de Clarín

Revisión de los jardines, aparcamientos y pasos peatonales entre la
avenida de Dolores Ibárruri, Clarín y Joan Miró según IGN/OSM. Firme
proyectado sobre el terreno, vegetación ornamental, marcas visibles
en el cruce y acceso directo desde el mapa. [Método y comprobaciones](historial/ENTORNO-CLARIN-v149.md).
No publicada por separado en su momento.

## Versión intermedia 0.148 · Menor carga geométrica durante la partida

57.988 detalles de fachada, antes agrupados en dos lotes globales, se
organizan en 222 lotes espaciales. Frustum culling normal del motor,
sin variar geometría, materiales, sombras ni colisiones. Cinco vistas
por edición comparadas píxel a píxel. [Método y comprobaciones](historial/CULLING-FACHADAS-v148.md).
No publicada por separado en su momento.

## Versión intermedia 0.147 · Arranque

Se reutilizan valores exactos en la subdivisión de los pavimentos sin
cambiar triángulos ni colisiones. [Método y comprobaciones](historial/RENDIMIENTO-ENTORNOS-v147.md).

## Versión intermedia 0.146 · Alturas residenciales

27 huellas escalonadas y 30 cubiertas con tonos revisados en sectores
sur y oeste. [Método y comprobaciones](historial/ALTURAS-SUR-v146.md).

## Versión intermedia 0.145 · La Partija

Jardines, aceras, aparcamiento y arbolado; reparación de tramos de
calzada. [Método y comprobaciones](historial/ENTORNO-PARTIJA-v145.md).

## Versión intermedia 0.144 · Volúmenes residenciales en tres sectores

60 huellas con 758 cuerpos de distintas alturas en La Luna, La Partija
y Las Canteras–Los Montecillos. En La Luna se eliminan tres cubiertas
duplicadas sobre 28 adosados cartografiados individualmente.
[Método y comprobaciones](historial/ALTURAS-RESIDENCIALES-v144.md).
No publicada por separado en su momento.

## Versión intermedia 0.143 · Residenciales de Victoria Kent

Dos conjuntos de Covibar con 138 cuerpos de alturas diferenciadas en ocho
huellas de edificio, cubiertas grafito y claras, tres piscinas visuales,
patios ajardinados y acceso directo desde el mapa. [Método y comprobaciones](historial/COMPLEJOS-COVIBAR-v143.md).
No publicada por separado en su momento.

## Versión intermedia 0.142 · Entorno público de Covibar norte

Acabados de manzanas, aceras, aparcamiento y la glorieta de Juana Doña;
reparación de calzada y reducción de densidad geométrica. [Método y comprobaciones](historial/ENTORNO-COVIBAR-NORTE-v142.md).
No publicada por separado en su momento.

## Versión intermedia 0.141 · Parcelas de Covibar norte

170 parcelas residenciales con patios diferenciados y límites de referencia
del Catastro; 293 piezas de suelo con acabados aproximados. Sin cambios de
circulación ni colisiones. [Método y comprobaciones](historial/PARCELAS-COVIBAR-NORTE-v141.md).
No publicada por separado en su momento.

## Versión intermedia 0.140 · Distribución móvil compacta

Mismo mundo que la 0.139, con el código de juego comprimido al generar el HTML
móvil autónomo. Se libera espacio para seguir añadiendo detalle sin recortar el
mapa ni cambiar sus físicas. [Método y comprobaciones](historial/COMPRESION-CODIGO-v140.md).
No publicada por separado en su momento.

## Versión intermedia 0.70 · Alturas y jardines de Zarzuela

- Se refinaron 35 viviendas en tres hileras: 12 incorporadas a la familia norte y las 23 de la 0.68 revisadas. 14 reproducen el retranqueo parcial de la tercera planta. Huellas y colisiones en planta conservadas.
- Al este de Juan Ramón Jiménez se pavimentaron más de 450 m de recorrido peatonal cartografiado. Al oeste se separan el claro de césped y dos parterres de grava.
- [Método y comprobaciones](pruebas/ZARZUELA-v070.md). El servicio de metro y el repositorio público se quedan como estaban.

## Versión intermedia 0.69 · Servicio de metro desde Futura

- Seis composiciones escalonadas, tres por sentido. Se mantienen los trazados, las aceleraciones, las zonas cubiertas y la parada en Pueblo.
- El horario se reparte en el tiempo, no por metros: las paradas no hacen que se junten los tres trenes del mismo sentido.
- El paso se comprueba en ambos tramos a cielo abierto, no dentro de Futura. [Pruebas del servicio](pruebas/SERVICIO-FUTURA-v069.md).

## Versión intermedia 0.68 · Adosados y paseo de Zarzuela

- 23 viviendas de dos plantas reinterpretadas en dos hileras: se conservan huellas, desniveles, alturas de alero y colisiones. Cubiertas inclinadas ajustadas al giro de cada hilera; huecos ilustrativos solo en caras expuestas.
- Cuatro caminos públicos del jardín entre Avenida de la Zarzuela y Juan Ramón Jiménez, con 415 m tratados y 16 árboles a partir de copas visibles en la ortofoto. Sin añadir carriles ni puertas privadas.
- Pruebas y procedencia: [Zarzuela 0.68](pruebas/ZARZUELA-v068.md). La edición pública no se actualiza con esta copia privada.

## Versión intermedia 0.67 · Personalización y goma
Kumo R y Regente V8, faldones, alerones y neones guardados por coche, y huellas con anchura al derrapar. [Alcance, referencias y pruebas](pruebas/COCHES-TALLER-v067.md). No publicada por separado en su momento.

## Versión intermedia 0.66 · Calles y fachadas
Bloques lineales de Covibar con fachada de ladrillo, ventanas moduladas y vierteaguas adaptados a cada huella. [Familia y pruebas](pruebas/COVIBAR-LINEAL-v066.md). Se añaden dos tramos de carril bici segregado en la mediana de la avenida de Levante, sin inventar los cruces. [Alcance y pruebas](pruebas/LEVANTE-v066.md). No publicada por separado en su momento.

## Versión intermedia 0.65 · Cambios de rasante
Sin pista especial. El coche se separa de la calzada si pierde apoyo al coronar un cambio de rasante del mapa, según su perfil y la velocidad. [Cómo se prueba](pruebas/RASANTES-v065.md). No publicada por separado en su momento.

## Versión intermedia 0.64 · Salto de coche jugable
La pista de pruebas ficticia trae al juego una rampa de 35° con entrada progresiva y un acceso para probarla acelerando sin teletransportes intermedios. [Controles y pruebas](pruebas/SALTO-JUGABLE-v064.md). No publicada por separado en su momento.

## Versión intermedia 0.63 · Grimey desde Cincel
Muro de contención con mural y barandilla azul; murete bajo, malla verde y portón corredero abierto hacia el aparcamiento. [Alcance y pruebas](pruebas/GRIMEY-FRENTE-v063.md). No publicada por separado en su momento.

## Versión intermedia 0.62 · Patio de Grimey corregido
El grafiti pasa al cierre lateral; la canasta se recoloca con la vista oblicua aportada y se añade el murete con malla. [Referencias y pruebas](pruebas/GRIMEY-TRAZADO-v062.md). [Auditoría de 40 avisos de pendiente](pruebas/AUDITORIA-RED-CONTEXTO-v062.md), sin cambios en las carreteras.

## Versión intermedia 0.61 · Grimey Block Party
Fachada ajustada con vídeo oficial, mural con malla superior y montaje temporal abierto con cabina, altavoces e iluminación de fachada. [Referencias, alcance y pruebas](pruebas/GRIMEY-v061.md). No publicada por separado en su momento.

## Versión intermedia 0.60 · Cámara baja y patio de Grimey
Tres cámaras de conducción, el ambiente Luz dorada y nueva zaga del Brava. En Grimey se puede visitar el patio con canasta y mural, ver la cubierta posterior y alternar una tarima ficticia. [Alcance y pruebas](pruebas/RIVAS-v060.md). No publicada por separado en su momento.

## Versión intermedia 0.59 · Carrocerías, Grimey y salto
Rediseño de carrocerías y materiales del garaje, nueva pasada de la fachada de Grimey Factory y salto real a pie o al coronar una rampa con el coche. Espacio salta sólo andando; sigue siendo freno de mano al volante. [Pruebas, controles y límites](pruebas/RIVAS-v059.md). No publicada por separado en su momento.

## Versión intermedia 0.58 · Rivas al volante
Cuatro vehículos de diseño original, física y puesta a punto diferenciadas, taller con ajustes por coche, luces, puertas articuladas y humo. Pulsa **Conducir** para empezar cerca del aparcamiento. Grimey Factory (Cincel 2) se añade como punto del mapa y fachada exterior aproximada. [Pruebas, controles y límites](pruebas/RIVAS-v058.md) · [Auditoría cartográfica de carreteras](pruebas/AUDITORIA-RED-v058.md). No publicada por separado en su momento.

## Versiones privadas 0.55 y 0.56 · Firme, Covibar y Los Almendros
Correcciones de asfalto, espacio peatonal en Covibar, arbolado público y acabado de la entrada oeste del parking. [0.55](pruebas/RIVAS-v055.md) · [0.56](pruebas/RIVAS-v056.md). No publicadas por separado en su momento.

## Versión intermedia 0.54 · Accesos de Clarín
Nuevos acabados peatonales al pie y arriba de la escalera, y reparación local de asfalto. [Alcance y pruebas](pruebas/RIVAS-v054.md). No publicada por separado en su momento.

## Versión intermedia 0.53 · Clarín y Naranjo de Bulnes
Escalinata transitable de cinco tramos y primer tratamiento de dos bloques próximos de Covibar. [Alcance y pruebas](pruebas/RIVAS-v053.md). No publicada por separado en su momento.

## Versión intermedia 0.52 · Fachadas de la Regenta
Se elimina una malla duplicada que provocaba parpadeos y se añade una segunda familia residencial. [Pruebas y alcance](pruebas/RIVAS-v052.md). No publicada por separado en su momento.

## Versión intermedia 0.51 · Asfalto en la Regenta y carril bici de Junkal
Corrección de firme local sin alterar colisiones y 134,46 m de vía ciclista en el centro de Junkal. [Método y límites](pruebas/RIVAS-v051.md). No publicada por separado en su momento.

## Versión intermedia 0.50 · Plaza de la Regenta y avenida de los Almendros
Primera familia de bloques bajos en Covibar, un tramo ciclista segregado adicional y los tramos modelados señalados en el minimapa. [Fuentes y pruebas](pruebas/RIVAS-v050.md). No publicada por separado en su momento.

## Versión intermedia 0.49 · Covibar
Primer piloto de fachadas por familias en Covibar y primer tramo segregado de la avenida. Se mantienen huellas, alturas y circulación del prototipo. [Fuentes, pruebas y límites](pruebas/RIVAS-v049.md). No publicada por separado en su momento.

## Versión intermedia 0.48 · Tercera manzana de Pablo Iglesias
Seis bloques preliminares adicionales con huellas originales y niveles de cartografía. La ampliación mantiene el tramo de Zeus y sus acabados de la 0.47. La [ficha de prueba](pruebas/RIVAS-v048.md) deja constancia de qué es aproximado. No publicada por separado en su momento.

## Versión intermedia 0.47 · Piloto de acabados
Una pasada limitada al entorno de la segunda manzana de Pablo Iglesias. Se prueban materiales de fachada y un mejor encuentro del pavimento, sin modificar la circulación ni extender este acabado al resto de Rivas. [Método de comparación y límites](pruebas/RIVAS-v047.md). No publicada por separado en su momento.

## Versión intermedia 0.46 · Pablo Iglesias, segunda manzana
Cinco bloques nuevos con galerías retranqueadas y cubiertas escalonadas, todavía sin cotejo individual de ventanas o materiales. Se amplía la capa peatonal en cuatro trazas cartográficas (264 m representados) y se añade un punto de reciclaje mapeado. [Inventario, referencias y límites](inventario/SECTOR-01-RESIDENCIAL.md). No publicada por separado en su momento.

## Versión intermedia 0.45 · Manzana piloto de Pablo Iglesias
Minerva 1 se incorpora al recorrido de fachadas; otro grupo de cuatro edificios tiene silueta y retranqueos preliminares sin alterar las huellas. Dos conexiones de Venus se representan con pavimento propio. [Fichas y plan de calidad](inventario/SECTOR-01-RESIDENCIAL.md).

## Versión intermedia 0.44 · Pablo Iglesias
Reconstruidos los frentes visibles de Venus 3 y Apolo 3. Se respetan las huellas existentes; las dimensiones de fachada son estimadas y los lados ocultos no están acabados. El recorrido de fachadas incluye ambos bloques (Godmode desactivado: marca el destino). Véanse las [fichas residenciales](inventario/SECTOR-01-RESIDENCIAL.md) y el [registro del sector 01](inventario/Fichas_edificios_Sector_01.csv).

## Versión intermedia 0.43 · Entorno de la plaza
Primera tanda detallada del sector 01: Ayuntamiento de la plaza (dos edificios, acabado ajustado al terreno en la rampa; pasos sin modificar), taquilla del Pilar Bardem y mobiliario colocado a partir de los nodos públicos de BicinRivas y de residuos. Consulta las [fichas de la manzana](inventario/SECTOR-01-PLAZA.md) para fuentes y límites de observación. Interior no modificado.

## Versión intermedia 0.42 · Inventario urbano y Rivas Futura
- El inventario reproducible divide el mapa en 11 sectores jugables y agrupa la periferia aparte; incluye las referencias de cada edificio del modelo y marca las cubiertas por separado. Véase [plan de fachadas](inventario/PLAN_FACHADAS.md).
- Centro Comercial Los Artos: nueva fachada beige y dos accesos diferenciados, con el rótulo de Mercadona en su local de César Manrique. La huella original se conserva. Los detalles no medidos son aproximaciones.
- Plaza: cuatro peatones de ambientación en trayectos sobre acera y fuera de la ruta probada a Bambú. Los árboles mapeados de la plaza ganan volumen en tronco y copa sin mover sus coordenadas; especie y porte siguen siendo aproximaciones.
- Rivas Futura: vestíbulo jugable y dos andenes de longitud nominal 115 m, conectados por escaleras. Distribución aproximada. No hay parada en Futura ni embarque.
- Brújula de ruta con distancia aproximada en pantalla, también en móvil, sin tener que abrir el mapa.

## Versión intermedia 0.41 · Plaza y Metro
- Los trenes frenan, esperan 11 segundos y arrancan suavemente en ambos sentidos en Rivas Vaciamadrid (Pueblo). Es una parada del juego, no un horario de la L9. Todavía no se puede subir al tren.
- La plaza tiene aparcabicis, papeleras y un banco. Su colocación es de diseño, sin presentarlos como inventario del mobiliario real; quedan fuera del carril rodado y del camino probado hacia Bambú.
- Mando con mapeo estándar: stick izquierdo para moverte o girar, derecho para mirar a pie; RT/LT gas y freno/marcha atrás, X freno de mano, Y coche. Teclado, ratón y controles táctiles siguen funcionando.

## Versión intermedia 0.40 · Rivas Centro
- Federico García Lorca: ladrillo, marquesina de hormigón, pilastras, vidrio de entrada y antepecho de la galería. Referencia visual: [portada municipal de la Universidad Popular 2024–2025](https://www.rivasciudad.es/wp-content/uploads/2020/01/FOLLETO-2024-2025-1er-TRIMESTRE.pdf#page=1).
- Plaza de la Constitución: losas continuas en el extremo oeste de la plaza, con recortes para la calzada, jardineras, edificios y huecos. La ortofoto PNOA sirve de referencia de emplazamiento; no se usa como nueva textura.
- Parking oeste: retirada la losa superpuesta a la avenida. La bajada empieza después del empalme, y el paso de peatones se sitúa en la aproximación modelada sobre el eje del cruce de OSM. Entrada de coches y conexión peatonal conservadas; el conector del parking en el juego no representa un plano real medido.
- Móvil: menús separados de Rivas Centro y Metro. La fachada del Lorca tiene acceso directo: con Godmode desactivado se marca el destino; con Godmode activado se visita la fachada.

Las fachadas y pavimentos son un modelo, no una réplica exacta. La versión privada no está publicada.

## Versión intermedia 0.39
La escalinata de Fundición ahora distingue el adoquín de la explanada, las losas de las huellas y el encuentro con la acera. La geometría del rellano de pie de escalera es la misma que se usa al caminar; sus medidas son interpretaciones del modelo y no un levantamiento de la calle real. Se conservan la rotonda corregida, la salida a pie del parking y el acceso a Bambú.

## Versión intermedia 0.38
El acceso oriental del parking pasa de 7,70 m a 6,42 m de anchura modelada. Los últimos 6,90 m hacia la isleta ya son calzada compartida: el asfalto del anillo continúa sin una segunda losa encima, y las paredes y las marcas de la rampa terminan en la parte del centro comercial. La anchura no es una medición de la calle real.

No se mueve el anillo ni sus accesos. Conserva el circuito local de tráfico, la guía a Bambú, el parking jugable y ambos andenes de Metro de Pueblo. El interior del parking sigue siendo un modelo aproximado. La edición privada no está publicada en Pages; los enlaces de abajo abren la última versión pública.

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

El HTML móvil autónomo está comprimido desde la 0.140. Las pruebas nuevas de
instrumentación (perfil-carga-v127, covibar-norte-v139 y
covibar-viales-aparcamientos-v138) usan `pruebas/instrumentar-html.cjs` para
instrumentar el código dentro del archivo y recomprimirlo, manteniendo el
cargador real. Para pruebas antiguas que editan directamente el script inline,
genera temporalmente el HTML expandido con
`python build_html.py --movil --qa-expandido`; vuelve a generar con
`python build_html.py --movil` antes de distribuir. También puedes usar
`--salida ruta.html` para conservar ambos archivos.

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
- Linderos de parcelas de la zona de Los Almendros: © [Dirección General del Catastro](https://www.catastro.hacienda.gob.es/webinspire/), INSPIRE CP. Muros y jardines son aproximaciones visuales.
- Three.js: licencia en `THREE-LICENSE.txt`. Consultar las notas de versión para las fuentes de edificios e infraestructuras.

No se atribuyen derechos sobre materiales de terceros ni se declara una licencia para el código propio en este documento.

## v0.36: relieve de la entrada del Cristo

Se sustituye el relieve de 25 m junto a la ermita por una tesela del [MDT05 del IGN](https://www.idee.es/csw-codsi-idee/srv/api/records/spaignMDT05) y se ajusta la rasante de la M-823. La navegación del vehículo y la malla usan la misma altura. El trazado se mantiene; el perfil de carretera es una aproximación suavizada, no una medición topográfica de la rasante real.

En el recorrido desde **ENTRADA CRISTO** hacia Provincias, la pendiente máxima simulada en el eje (ventanas de 1 m, excluida la unión de los últimos 23 m con la red existente) pasa del 35,7 % al 8,5 %. En los dos centros de carril no supera el 11,1 %. El cambio no toca las salidas 17 o 19.

```sh
node pruebas/pendiente.cjs
```

La tesela ya viene en `cristo_mdt05.json`. `pack_cristo.py` documenta cómo regenerarla desde el GeoTIFF público del IGN.

## Multijugador (0.71 alfa)

Para una sala compartida de conducción y paseo, arrancar el [servidor de juego](servidor/README.md) y pulsar **Jugar online**. GitHub Pages y los HTML descargables mantienen el modo individual sin servidor.

### Vista previa de desarrollo

Ejecuta `python tools/vista_previa.py` y abre
`http://127.0.0.1:8090/` (o `/movil.html`) en tu navegador. Guarda y
se actualizará la vista: el CSS se aplica sin reiniciar la partida;
los cambios de lógica o de datos recargan la página. Solo escucha en tu
equipo y no cambia `docs/` ni publica nada.

`/usr/bin/python3 tools/cartografia/parcelas_almendros.py CP.zip --zona tools/cartografia/zonas/gavilanes-bohemios.json`
acepta un manifiesto de barrio y un ZIP CP municipal como primer argumento.
Sin `--salida` solo hace el recuento. Con `--base` y una salida aparte
se puede probar una zona nueva sin tocar el mapa o volver a introducir
parcelas ya modeladas.
