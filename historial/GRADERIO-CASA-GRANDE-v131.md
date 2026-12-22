# Casa Grande: plataforma y graderío bajo (0.131)

Continúa el equipamiento 0.130. Los polígonos de pavimento derivan de la franja clara entre ambos campos y el borde occidental en la ortofoto PNOA (EPSG:25830, 455775,4464280,456155,4464580 a 4 px/m); se proyectan sobre los triángulos del terreno. Se dejan márgenes respecto a césped, calzada y vías. No se distribuye la imagen.

La foto de [Rivas al Día, mayo 2025, p. 31](https://www.rivasciudad.es/wp-content/uploads/2025/04/RDRC-Mayo-2025.pdf#page=31) respalda la grada cubierta y su base gris. El punteado de módulos y las tres alturas se modelan como aproximación visual: no se han medido peldaños, aforo ni accesos. Las geometrías son decorativas; no se cambian navegación, colisiones ni el recorrido del metro.

Prueba: graderio-casa-grande-v131.cjs (ediciones de escritorio y móvil horizontal emulado). Inspecciona la plataforma, el asiento de los módulos y regresiones de porterías, cubierta, campos y acceso de Metro Pueblo.

## Integración final
Se interpreta el arbolado visible en el margen este de los campos y junto a la alineación sur. Los candidatos se filtran contra calles, caminos, vías, superficies deportivas y pavimento nuevo, con holgura en los troncos y distancia mínima respecto a los árboles anteriores. Las copas del IGN sirven para estimar cada posición y tamaño, no para identificar la especie. No se inventan entradas ni se bloquea el paso. Se amplían los dos lotes de instancias de vegetación existentes; no hay un objeto ni un material nuevo por árbol.

Resultado: 11 de 21 candidatos de la ortofoto aceptados; los 19 árboles previos de la estación se conservan. Se comprueban 11 troncos únicos con apoyo y separación, 7.011 muestras del pavimento y 18 de los módulos del graderío. La prueba se inicia desde Explorar a pie → Metro Pueblo y conserva los dos peatones y las cuatro porterías.
