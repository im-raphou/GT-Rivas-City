# v0.499 · Reparar discontinuidad de la vía de servicio A-3

- Referencia: OSM (© OpenStreetMap contributors, ODbL) vías públicas 246343657/480076347 e IGN/CNIG PNOA CC BY 4.0, comprobación aérea de asfaltado existente.
- La franja asfaltada se omitía por un límite fijo x<-460 del constructor Rivas Oeste, pese a estar cartografiada. Restaurados 127,88 m (139 secciones originales) y unión progresiva de los primeros 12 m hacia calzada adyacente. El resto de rutas, terreno y física no cambia.
- Auditoría de 42.947 muestras centrales sobre 1.289 vías con nombre: 42.598 en malla ordinaria, 129 en mallas especiales precalculadas y 220 en mallas dinámicas finales (195 previamente cubiertas, 25 restauradas). No equivale a todas las vías, ni a exactitud de bordes.
- En el empalme 150 puntos (tres posiciones laterales cada 0,5 m de ambas aproximaciones) cubiertos; diferencia de altura en solape central ~1,4 mm.
- 265 muestras de navegación, prueba real de conducción por el empalme 13,28m, sin colisión. 16.025 colisionadores con hash idéntico.
- Pruebas reales completas de Chrome y WebKit ligero en partida, sin errores ni solicitudes externas. iPhone físico pendiente. Publicación privada verificada.
