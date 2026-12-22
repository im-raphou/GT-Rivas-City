# 0.137 — Cuatro manzanas de Covibar, Toledo / Provincias

Continuación del ajuste de 47 volúmenes de 0.136. El ámbito se encuentra entre Paseo de las Provincias, Calle de Toledo, Calle de Logroño, Calle de Cáceres, Calle de Cuenca y Calle de Pamplona. Se toma como referencia IGN PNOA, GetMap EPSG:25830 bbox 453390,4468665,453710,4468985 (1280×1280 px), visualización de trabajo reducida a 960×960 px. Las superficies se dibujan con geometría y materiales originales, sin imagen fotográfica incluida. Los espacios compartidos se representan como exteriores visibles, sin declarar acceso público a propiedad privada.

Fuente de ejes: calles y caminos OSM ya integrados (OpenStreetMap contributors, ODbL). Cuatro circuitos perimetrales y cuatro enlaces interiores de la manzana sur: sector 761, 769, 770, 771, 773, 774, 1072, expansión 1003. La anchura nominal de las vías peatonales es la de la fuente de mapa; los bordillos usan el perfil existente de 0,152 m, altura modelada no medición. Los cuatro trazados perimetrales reciben 12 cadenas recortadas por máscara de construcción/vial, con bordillos superables. La rampa de un paso peatonal existente se conserva mediante la función de altura de cruce. No se crean pasos de peatones nuevos ni se altera la red de circulación.

`tools/cartografia/covibar_entorno_137.py` reproduce la selección, disuelve los buffers de los senderos, recorta por calzadas, senderos de pasos, partes construidas; los contornos de las cuatro áreas y 13 zonas ajardinadas son una interpretación visual de la ortofoto. Separación de unos centímetros en juntas entre materiales para evitar superposición de mallas tras redondeo y simplificación. `src/game/covibar_entorno_data.js` contiene solo geometrías derivadas de pavimento y vegetación; la versión móvil comprime este literal JSON con el mismo mecanismo que 0.135. Los planos y el terreno no contienen datos de domicilio o identificación personal.

Las partes ajardinadas representan terreno plantado y arbustos de verano (no césped artificialmente saturado). Las copas estimadas se colocan en su espacio visible, descartando posiciones que coincidan con senderos, calzadas, bordillos, edificios, otras copas y obstáculos. No se infiere especie o altura real, no se cambian colliders de viviendas ni se introducen colliders nuevos de árboles.

En Catastro CP del entorno hay recintos colectivos grandes. La selección de parcelas individuales con la herramienta anterior no devolvió coincidencias fiables; por tanto la 0.137 NO atribuye parcelas individuales ni dibuja límites de propiedad inventados. Las divisiones y cierres visuales de los patios son un siguiente trabajo si queda evidencia clara.

Pruebas: `pruebas/covibar-entorno-v137.cjs` en Chromium escritorio y móvil emulado, arranque real, muestras de superficies de cada tipo a distancia positiva del terreno, altura de bordillo y paso de coche, comprobación de ejes peatonales y de calzada, árboles y huellas. Conducción real por Calle de Logroño con carStep, entrada, acelerador, freno, giro, sin tráfico para aislar colisiones. Las vistas son capturas de la compilación, no fotos de Rivas.

La corrección cambia el perfil de bordillo solo en estas aceras, no modifica las alturas físicas del terreno ni reabre el online. No se ha hecho una medición de FPS en el Vector.

## Resultado final validado

- 2.523,30 m² pavimento de senderos, 3.335,21 m² suelo compacto, 1.619,34 m² plantaciones y 111,52 m² sendero granular: 7.589,37 m² de tratamiento modelado en total.
- 1.177,27 m de ejes perimetrales con perfil de bordillo, 4.021 segmentos verticales visuales en bordes apoyados.
- 40 de 49 copas seleccionadas, 9 rechazadas por coincidencia con máscaras; 40 troncos distintos sobre el terreno.
- 2.662 muestras de superficie aprobadas; 2.246/2.246 muestras elegibles de ejes peatonales con pavimento y paso libre; 1.787 con altura de bordillo >10 cm. Tres muestras de eje excluidas por máscara de unión. 1.792 muestras de eje de calzada sin superposición de pavimento nuevo.
- Conducción: 187,16 m recorridos por Calle de Logroño; 27,86 km/h, desviación máxima 0,185 m, cero colisiones, sin vuelo. Tres subidas reales de bordillo 0,152 m, sin atasco ni vuelco, en ambas ediciones. La prueba desactiva tráfico para aislar el contacto.
- Geometría asentada en el terreno renderizado (3–18,2 cm por encima para superficies peatonales, incluyendo aproximadamente 15 cm de bordillo); no se confunde con cotas reales de levantamiento.
- JS de datos regenerado byte a byte; los dos resultados JSON coinciden salvo la bandera móvil.

Próximos: firme de calzada y aparcamientos en todo el barrio (en particular el cruce al oeste, donde el render previo muestra tierra), y divisiones/elementos visuales en los recintos residenciales cuando foto/ortofoto los respalden. No se toca todavía la calzada existente.
