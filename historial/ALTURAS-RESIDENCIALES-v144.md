# Volúmenes residenciales de La Luna, La Partija y Las Canteras (0.144)

Fuentes: Catastro [INSPIRE Buildings/BuildingPart](https://www.catastro.hacienda.gob.es/INSPIRE/Buildings/28/28123-RIVAS%20VACIAMADRID/A.ES.SDGC.BU.28123.zip), municipio 28123, GML agosto 2026; [IGN PNOA WMS](https://www.ign.es/wms-inspire/pnoa-ma), CRS EPSG:25830, 2 px/m; huellas OSM del mapa. Datos derivados anónimos, no fotografías ni referencias catastrales identificativas.

## Procedimiento

Se amplía el ajuste a 3 sectores sin cambiar huellas, ejes viales ni
colisionadores. Los candidatos tienen superficie de huella >=180 m²,
perfil de vivienda o apartamento y no utilizan otro módulo específico
de cubierta/masa existente. Índice espacial DGC de 45 m. Se exige
cobertura directa >=95,5%, solape entre niveles <=0,3%, dos niveles
significativos de área >=12 m² y >=3,5% de la huella, y altura máxima
significativa >=3 plantas. Las pequeñas diferencias de borde se
asignan al nivel vecino de borde compartido más largo, conservando
la huella original. Se rechazan geometrías que no sobreviven la
serialización dentro de la tolerancia de superficie o que resultan
demasiado complejas. Altura nominal 2,95 m por planta + 0,31 m:
no son alturas medidas ni un levantamiento arquitectónico.

- Resultado: **60 edificios, 758 cuerpos**, huella conjunta 60.065,201 m²,
  niveles 1–9, cobertura directa mínima 95,5269% y media ponderada
  97,1424%. 22 huellas La Luna, 12 La Partija–Santa Marta, 26 Las
  Canteras–Los Montecillos. 43 clasificaciones cromáticas visuales
  tras revisar los recortes de ortofoto, 11 estadísticamente apoyadas,
  6 conservadas por incertidumbre. 12 piezas tienen tono diferenciado.
  Las fachadas siguen siendo aproximadas; no se han confirmado ventanas.
- Tres huellas de fila (1384965057/58/59) superponen 28 adosados
  separados que ya existen: unión de sus huellas cubre respectivamente
  99,0700%, 99,1213% y 98,4750% del contorno genérico. El contorno
  repetido deja de dibujarse; las 28 cubiertas quedan visibles de forma
  individual, gris grafito por ortofoto. Los colisionadores originales
  de la fila y de cada vivienda se conservan; no se crean entradas.
- Tras las pruebas de la primera candidata se dejaron tres edificios
  en su versión previa (502200810, 669559328 por ocultamientos de
  cubierta; 1491307864 por contacto de un cuerpo bajo con el terreno).
  No se consideran completados. Patios, jardines, piscinas, caminos
  y fachadas de las zonas restantes están pendientes.

PNOA utilizada únicamente para revisión visual local: recortes
04 (453590,4469490,455050,4470660) de 2920x2340;
05 (454350,4468790,455310,4469390) de 1920x1200;
07 (455860,4466390,456490,4467520) de 1260x2260.
Los archivos de referencia se llaman 04.jpg, 05.jpg, 07.jpg en la
carpeta elegida, no se distribuyen.

Reproducción de los datos derivados:

```sh
/usr/bin/python3 tools/cartografia/alturas_residenciales_144.py BU.zip
/usr/bin/python3 tools/cartografia/tonos_residenciales_144.py carpeta_ortofotos
python build_html.py
python build_html.py --movil
python build_html.py --web
node --check docs/assets/juego.js
```

## Validación final

Se verificó en los dos HTML empaquetados con Chromium/Playwright:
20.218/20.218 rayos sobre los nuevos volúmenes, 572/572 sobre los
28 tejados separados, alturas, materiales, ausencia de cubiertas
superpuestas y suelo. SHA-256 de los colisionadores, idéntico a 0.143:
`cc9df887f88854d26827aceb7fc6b229ebed5cea9707778c5f5c81654ef30bab`.
0 errores de JavaScript y 0 peticiones HTTP externas. Edición móvil
final 4.866.074 bytes. El móvil es una emulación de Chromium, no un
iPhone/Safari físico. Calles para localizar el cambio: Isadora Duncan /
Mary Shelley / Océanos; Cazorla / Doñana / Timanfaya; José Isbert /
Immanuel Kant / Pilar Miró, respectivamente. Sigue sin publicarse.

Medición local de coste gráfico: los lotes de edificios de expansión
mantienen 75 mallas de paredes y 75 de cubiertas. Pasan de 236.159 a
255.162 triángulos (+19.003, +8,05% solo en esta categoría). Cuatro
arranques de CPU en Chromium, orden AB/BA: 0.143 21,058 s y 19,835 s;
0.144 20,932 s y 20,247 s. Mediana 20,446 -> 20,590 s, variación
pequeña y no concluyente. La fase de generación de edificios pasa
de 592/480 ms a 642/709 ms; no se presenta como optimización.
No se midieron FPS ni latencia en el Vector.

Regresiones 0.139 (6.394 rayos de tejado) y 0.143 (2.660 rayos de
cubierta, 3.279 de superficies, acceso directo y colisionadores)
idénticas byte por byte al resultado de la versión anterior.
Los dos archivos derivados se reconstruyeron byte por byte.
