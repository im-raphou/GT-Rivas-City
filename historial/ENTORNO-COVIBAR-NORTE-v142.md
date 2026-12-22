# Covibar norte: entorno de las manzanas residenciales (0.142)

Fuente: IGN PNOA, recorte EPSG:25830 453380,4468630,453860,4469570, 3 px/m;
ejes OSM incluidos en el mapa y geometrías individuales CP de la 0.141. Las
coordenadas y anchuras son aproximadas a partir de la ortofoto, no un
levantamiento de obra civil. Las imágenes de referencia y datos identificativos
no se redistribuyen.

- Se trazan bandas de acera junto a los ejes existentes de Hatshepsut,
  Rosario Sánchez Mora, Guillermina Medrano, Mariana Pineda, Juana Doña
  y Beguinas; también las vías peatonales cartografiadas frente a los bloques
  de Simone de Beauvoir y Victoria Kent.
- Se diferencian asfalto de los márgenes de aparcamiento y aceras. No hay
  un recuento nuevo de plazas, señalización normativa ni nuevos giros.
  Las curvas y los cruces conservan su topología.
- Zona arenosa pública del extremo nororiental diferenciada de los parterres;
  vegetación estimada solo donde es visible y no invadiendo calzada, edificios,
  parcelas ni los caminos.
- La glorieta Hatshepsut/Las Beguinas–Juana Doña permanece sobre su eje
  circular existente: isla de tonos concéntricos a partir de ortofoto,
  sin cambiar anchos, altura, accesibilidad ni colisionadores.
- La calzada del norte se ajusta a los triángulos reales del terreno
  para evitar que asfalto y tierra se atraviesen. No cambia la elevación física.
- Los nuevos perfiles de bordillo se aplican solo a trazas donde la anchura
  de 1,64 m está contenida en la acera, y no crear rutas o colisiones de muro.

El código de superficies reutiliza exactamente el motor de la 0.137 con
parámetros independientes y material específico de aparcamiento.
El generador local necesita el GeoJSON de revisión anónima (de CP) obtenido
en la fase anterior. Para reconstruirlo:

```sh
/usr/bin/python3 tools/cartografia/parcelas_almendros.py CP.zip \
 --zona tools/cartografia/zonas/covibar-norte.json --revision /tmp/norte-cp.json
/usr/bin/python3 tools/cartografia/covibar_entorno_norte_142.py /tmp/norte-cp.json
```

No se incluyen entradas particulares ni accesos a patios comunitarios.

## Resultado final verificado

- 6.546,56 m² aceras, 4.807,39 m² hombros de aparcamiento asfalto,
  1.938,19 m² plaza arenosa compactada y 737,94 m² parterres;
  total 14.030,08 m² de acabados. 6 de 17 copas candidatas se conservaron
  tras los filtros; arbusto bajo aproximado en el centro de la isla.
- 45 cadenas de acera, longitud agregada 2.861,67 m de ejes con perfil
  de bordillo (no doble borde), 2055 faldones de conexión al terreno.
  4.344 de 4.348 comprobaciones centrales cubiertas, 4.348 libres y
  elevadas; no se afirma cobertura perfecta de las juntas pequeñas.
- 3.215/3.215 rayos de superficies correctos; 3.137 centros de vía sin
  superposición nueva; 7.008 pruebas de incompatibilidad con patios previos,
  cero conflictos. La malla de colisiones mundial conserva el hash
  cc9df887f88854d26827aceb7fc6b229ebed5cea9707778c5f5c81654ef30bab.
- En la zona de calzada, 7.756 comprobaciones centro/bordes: 171 puntos
  previamente enterrados (hasta 14,89 cm), ninguno después, margen mínimo
  2,60 cm. Se excluye la glorieta de este muestreo pues usa su propia malla
  con centro, radio 13,293 m de eje y anchura 6 m sin modificar.
- Recorrido de coche en Rosario Sánchez Mora: 334,17 m, 27,86 km/h,
  desviación lateral máxima 0,222 m, cero contactos, tráfico desactivado.
  Tres subidas de bordillo de 15,2 cm sin bloqueos ni vuelco.
- Se descarta primera versión más densa, de 360.542 triángulos de acabados.
  La malla final usa 81.901 (-77,3 %) y conserva 99,78 % de la superficie
  de aquella: variación de microcuñas en bordes y juntas. Misma cobertura
  central comprobada (incluso recupera un punto), y mismas pruebas viales.
  No se ha medido FPS ni tiempo de carga en el Vector.
- Todos estos resultados son idénticos en Chromium escritorio y móvil emulado.
  Los datos derivados se regeneraron byte a byte.

Los JSON de pruebas distinguen la referencia 0.141, el candidato denso no
distribuido y el candidato LITE (final).
- Regresión de parcelas 0.141: 18.816 muestras de suelo y 1.340
  separaciones internas intactas; se recortan 137 tramos visuales de los
  bordes exteriores (296,49 m) donde el nuevo perfil de acera los alcanzaba.
  Los 2.413 muros restantes pasan todas las comprobaciones; la geometría
  de los 62 tiles previos a 0.141 tiene hashes idénticos.
  Regresión de 0.138 al sur de Covibar: mismas métricas de paisaje,
  aparcamientos y conducción, incluida la prueba de tres bordillos.
