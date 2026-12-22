# 0.136 — Volúmenes residenciales y cubiertas de Covibar

La huella original se conserva; la nueva división de alturas se ajusta a las partes catastrales publicadas. Catastro INSPIRE BU 28123, GML BuildingPart de 21/08/2026, 232.756.109 bytes descomprimido:
https://www.catastro.hacienda.gob.es/INSPIRE/Buildings/28/28123-RIVAS%20VACIAMADRID/A.ES.SDGC.BU.28123.zip

Regeneración con GDAL: `/usr/bin/python3 tools/cartografia/volumenes_escalonados_136.py /ruta/BU.zip`. Conserva los 77 ajustes previos de 0.82. Rechaza huellas duplicadas, clases no residenciales, modelos con otras correcciones explícitas, desajustes con el número de plantas OSM declarado, solapes ambiguos entre alturas y partes demasiado pequeñas. Cobertura mínima de fuente 95%, ajuste geométrico por plantas 93%, precisión mínima por pieza 88%. Los 47 nuevos ajustes alcanzan mínimo 95,04% de cobertura y 94,38% de ajuste. 3.700,30 m² de huella de modelo. Alturas visuales estimadas de 2,85 m por planta más coronación, no medidas de fachada. 46 combinaciones uno/dos pisos y una dos/tres. El perímetro de cada collider sigue siendo el original.

- Sector de trabajo 03 Covibar/Urbanizaciones: 34 (12 Calle de Toledo, 10 Paseo de las Provincias, 9 Ronda de Gijón, 2 Calle de Rosario Sánchez Mora, 1 Calle de Guillermina Medrano, etiquetas de eje más próximo).
- Sector 11 Miguel Ríos/Levante: 10.
- Sector 10 Pueblo: 2.
- Sector 05 Partija/Santa Marta: 1.

Revisión visual IGN PNOA (WMS, EPSG:25830, 453390,4468665,453710,4468985 a 4px/m y vista 453380,4468630,453860,4469570 a 3px/m). Sin texturas de ortofoto en el juego. Tonos de cubierta aproximados: 62 huellas de grupos de techo arena (22 nuevas +40 colindantes), tres nuevos de tonos gris pizarra y nueve nuevos con terracota conservada. No se afirma material, inclinación exacta ni coincidencia de ventanas. Las otras 13 viviendas conservan paleta provisional.

Prueba de Chromium en escritorio y móvil emulado: los 47 nuevos tienen 320 rayos de techo correctos, dos alturas y exactamente un collider por huella. Los 25 nuevos tonos se comprueban por atributo de color (161/161), y los 40 vecinos por 160/160 rayos de techo y color. La prueba anterior de plano horizontal no representa 10 rayos de cinco cubiertas inclinadas del Enebro; se contrasta con 0.135 para comprobar que son exactamente los mismos puntos, no una regresión. Las parcelas de los adosados aún se deben revisar aparte: en la prueba de selección CP en Toledo/Provincias no hubo parcelas individuales que cumplieran el umbral; el fichero CP muestra recintos grandes en el entorno. No procede inventar límites legales: distinguir contorno colectivo y divisiones visuales solo con referencia clara.

Inventario: `inventario/Ajustes_escalonados_136.csv` y `inventario/COVIBAR-CUBIERTAS-v136.json`. No incluye referencias catastrales privadas ni fotos fuente. No se cambia navegación de carreteras, tráfico, tren ni modo online. No publicación en GitHub.
Regeneración posterior con el mismo ZIP: hashes de JS y CSV coinciden byte a byte.
