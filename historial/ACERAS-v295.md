# Aceras de continuidad 0.295

Se revisaron 155 tramos públicos explícitamente cartografiados `footway=sidewalk` (9.422,93 m candidatos) con geometría próxima y paralela a una carretera pública, dentro del término municipal, evitando accesos privados, puentes/túneles y entornos institucionales. Se descartaron duplicados respecto a las aceras existentes y tramos que intersectaran calzadas, parcelas, obstáculos o guardas de jardines/entradas, empleando las huellas poligonales de parcela reales del modelo además de sus guardas. De 6.453 segmentos comprobados en navegador, quedaron 25 tramos continuos candidatos; se contrastaron ortofotos y capturas reales del modelo y se seleccionaron siete tramos donde faltaba pavimento.

- Paseo de las Provincias, 3 tramos (OSM 1152770651, 1104033363, 1276522482), 116,928 m.
- Calle de San Sebastián, 2 tramos (1414906067, 1395669951), 78,194 m.
- Ronda de Oviedo (1347308299), 38,534 m.
- Calle de Toledo (1104033364), 18,977 m.

Total 252,633 m, 416,846 m². Ancho de 1,65 m representativo (la fuente no especifica anchura), altura de bordillo de 0,152 m representativa del perfil previo, no levantamiento topográfico. Extremos discretamente retraídos para no inventar conexiones. No se modifica la calzada, navegación, relieve ni colisiones de edificios; se añade altura local de contacto mediante el perfil de bordillo existente, sin crear una barrera rígida. La superficie sigue los triángulos del terreno, con paredes laterales de bordillo y el mismo material de adoquín procedural de las aceras existentes (sin salto de textura ni textura aérea copiada). No se añade textura aérea ni se supone ningún acceso privado.

La primera triangulación de validación necesitaba 20.178 triángulos; la optimizada por bandas consecutivas recortadas contra la malla del terreno necesita 2.026 triángulos (-89,96%), manteniendo la superficie geométrica y los límites, con comprobación del error de contacto, drapeado y seguridad. La malla llega precalculada a ambas ediciones, sin repetir clipping en cada carga. Fuentes: [OpenStreetMap](https://www.openstreetmap.org/copyright) ODbL 1.0, [PNOA IGN](https://pnoa.ign.es/) CC BY 4.0, consulta de ortofoto 24/12/2026.

Pruebas integrales PC y móvil superadas: geometría previa exacta por edición, colisiones/relieve/contacto idénticos, reconstrucción independiente exacta desde terreno. 1557/1557 rayos y comprobaciones de altura/contacto/ navegación, 1038/1038 puntos fuera de los nuevos tramos sin cambios de perfil en cada edición; 3 pruebas físicas de subida al bordillo en PC y 3 en móvil sin bloqueo ni vuelco. Pasos de cebra anteriores exactos. Regresión 7+2+1 exacta, 12 flujos LZMA exactos, 8 entradas corruptas rechazadas, menú, mapa, teletransporte y conducción táctil en emulación móvil.
