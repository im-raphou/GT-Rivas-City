# Comercios públicos: Lidl, Action, Popeyes y floristería Santa Mónica

Asociaciones unívocas entre partes catastrales y contornos OSM existentes,
con coincidencia mutua superior al 94 %, sin vecinos relevantes superpuestos.
El uso de la agrupación catastral no se presupone para una vivienda o una
cubierta: de ocho candidatos, se excluyen dos partes ambiguas sobre
cubiertas, un lavadero posiblemente cubierto por marquesina y una vivienda
donde el uso agregado industrial contradice OSM. Se conservan cuatro locales
públicamente identificados en el mapa. No se recrean rótulos ni accesos nuevos.

- [Lidl](https://www.openstreetmap.org/way/960679385), cerca de calle Marie Curie:
  silueta de la agrupación de módulos de cubierta trazada a partir de PNOA,
  con 131 paneles representativos sobre 473,077 m². El número y disposición
  fina de módulos son ilustrativos, no recuento exacto.
- [Action](https://www.openstreetmap.org/way/100391838), cerca de calle María
  Montessori: cubierta de altura aproximada 9 m (frente a antigua 6,7 m),
  mediana de 265 muestras interiores del MDS normalizado IGN E2,5: p10 8 m,
  p90 9 m, 97,7% de muestras elevadas. La rasterización es histórica, gruesa
  y entera, no un levantamiento actual exacto. El comercio público OSM no
  se confunde con el uso de oficinas de su agrupación catastral.
- [Popeyes](https://www.openstreetmap.org/way/1514035533), cerca de calle
  Parque Rivas, y [Santa Mónica Floristas](https://www.openstreetmap.org/way/661052352),
  cerca de calle del Aloe: apariencia comercial de una planta, conservando
  alturas métricas previas porque no hay medición suficientemente fiable.

Tonos de las cubiertas representativos del IGN PNOA; se evita copiar la
imagen o inferir huecos exactos. El MDS devuelve 503 en tres fotogramas y
valores históricos nulos o muestras insuficientes para otros comercios:
no se convierten en medidas actuales. Fuentes: Catastro INSPIRE BU, IGN
PNOA/MDS normalizado E2,5 (CC BY 4.0), OSM (ODbL).

## Comprobación real PC y móvil

Ambas ediciones proporcionan resultados idénticos: las 393 muestras de
los paneles coinciden con la geometría emitida y su cubierta de apoyo;
ningún panel se sale del contorno ni solapa otro. Tres edificios conservan
los vértices de fachada y cubierta base (Lidl añade únicamente los módulos
visuales), Action cambia la elevación de cubierta 2,3 m. Las colisiones
completas permanecen exactas, SHA-256
967bfb546a1ffc9e16180f7e36e3767ee5b79f8d9475a0bbae6b50144480f4d2;
los buffers ajenos se conservan exactos
c8a6e3baef176a043ba5a7155a400fab28de567f68cc48c547cbd0ccd11c7810.
Sin errores ni solicitudes externas en las pruebas específicas.

El piloto 0.285 de optimización de consultas no se incorpora: la fase de
parcelas mejora pero el arranque total no lo hace de forma suficientemente
repetible. Se mantiene la base 0.284.

Regresión de cubiertas 284 y anteriores, jardines, setos y parcelas superada
en PC y móvil, resultados iguales. Códec nativo y navegador conserva los
12 flujos originales y rechaza ocho tramas incorrectas. Tamaño móvil
5.062.046 bytes. La prueba móvil normal recorre 2.342 m, giro 0.103 rad, con menú, mapa, teletransporte y ambas orientaciones; sin errores ni peticiones externas.
