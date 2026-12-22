# Dos residenciales en calle Victoria Kent, Covibar (0.143)

Referencias: Catastro INSPIRE Buildings/BuildingPart, municipio 28123, GML
agosto 2026 ([descarga INSPIRE](https://www.catastro.hacienda.gob.es/INSPIRE/Buildings/28/28123-RIVAS%20VACIAMADRID/A.ES.SDGC.BU.28123.zip)); IGN [PNOA WMS](https://www.ign.es/wms-inspire/pnoa-ma), recorte EPSG:25830 453380,4468630,453860,4469570,
1440 × 2820; OSM de base. Extracción local de geometrías anónimas. No
distribuir los datos catastrales identificativos ni la imagen original.

- Ocho huellas, 8.224,984 m² de planta en el modelo, 138 cuerpos
  según plantas sobre rasante, de 1 a 8. Se conservan las huellas OSM y
  colisionadores originales: intersección por nivel, eliminación de solapamientos,
  unión del margen a la pieza contigua con mayor borde común. Cobertura
  directa DGC 90,289% en la gran manzana occidental; 97,760–99,961%
  en las otras siete. Media ponderada 93,029%. Los márgenes no son una
  medición catastral; altura aproximada 2,85 m por planta + 0,31 m.
  No se reconstruyen puertas ni distribución interior. Los patios centrales
  que ya quedaban fuera de la huella no se cierran con cubiertas.
- Cubiertas gris grafito salvo bloque occidental del conjunto oriental
  y cuerpos bajos claros (aproximación por tonos de ortofoto), fachadas de
  trama genérica. No se afirma ubicación exacta de cada ventana.
- Tres láminas de piscina visuales (440,793 m²), 132,705 m² de bordes
  claros, 2.775,342 m² de superficies verdes y 6.856,831 m² de patios,
  senderos y pavimento: 10.205,671 m². Siete copas de árboles aproximadas
  conservadas de nueve candidatas. Las piscinas se dibujan sobre el terreno
  existente, sin simular agua ni afirmar cotas/privilegios de acceso.
  No se añade ruta pública por los recintos ni se cambia la colisión.
- Los acabados se recortan contra bloques y superficies públicas ya
  trazadas; no se alteran vial, perfiles de bordillo ni reglas de tráfico.
- Mapa > COVIBAR · V. KENT: punto sobre el eje real de Victoria Kent
  entre Hatshepsut y Simone de Beauvoir (x=70,01 z=-1982,17). Godmode
  activo teletransporta; apagado utiliza la mecánica existente de destino.

Reproducción (archivos originales locales no incluidos):

```sh
/usr/bin/python3 tools/cartografia/covibar_complejos_143.py BU.zip ortofoto.jpg
python build_html.py
python build_html.py --movil
python build_html.py --web
node --check docs/assets/juego.js
```

Prueba de geometría en los dos HTML finales con Chromium/Playwright:
`pruebas/covibar-complejos-v143.cjs`. 2.660/2.660 rayos de tejado,
3.279/3.279 muestras de superficies correctas y claras, 390 centros de
viales sin superficie superpuesta, 7 árboles admisibles. SHA-256 de los
colisionadores igual a la 0.142:
`cc9df887f88854d26827aceb7fc6b229ebed5cea9707778c5f5c81654ef30bab`.
Prueba del acceso directo en escritorio y toque emulado en móvil.
Sin verificación en el Vector ni Safari real. Las alturas muy pequeñas
y el detalle de balcones/fachadas quedan pendientes de fotos fiables.

Regresiones adicionales de escritorio: las 6.394 comprobaciones de
cubiertas de la 0.139 y las métricas de la 0.142 (superficies, calzada,
rotonda, 334 m de conducción y tres subidas de bordillo) se mantienen.
El generador produce exactamente los mismos dos archivos derivados
al reconstruirlos. Edición móvil final: 4.766.402 bytes.
