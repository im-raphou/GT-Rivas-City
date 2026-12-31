# 0.262 — Árboles representativos y revisión de vías

Cinco tramos de los parterres públicos al sur de avenida de Ángel
Saavedra (entre Jovellanos y Pilar Miró), contrastados con la ortofoto
IGN PNOA 455400-4466400. Las dos zonas próximas a Miguel Gila se
descartan al parecer jardines privados; otro tramo sin copas claras
se descarta por posible sendero. No se inventan accesos, especies,
inventarios exactos ni nuevos viales.

27/27 árboles visibles, 135/135 grupos de copa y raíces válidas,
2.694,513 m² de suelo representativo (1.937/1.937 muestras), 782
comprobaciones de ejes viales, cero conflictos de calzada, parcela,
edificio, arbolado anterior y terreno. PC/móvil emulado idénticos.

Se han auditado las cuatro áreas de 0.260: 22.632 puntos de calzada
genérica, eje y bordes, cero sin carretera, enterrados o sin terreno;
18 comparaciones de raycast con cero diferencias. En PC la geometría
y los resultados de 0.260 y 0.262 coinciden exactamente (excluido
tiempo de ejecución). Las vías privadas o sin evidencia pública no
se añaden. Referencias: IGN PNOA, OSM, callejero cartográfico
[Comunidad de Madrid](https://gestiona.comunidad.madrid/iestadis/fijas/estructu/general/territorio/descarga/planocalle1230.pdf#page=56).

La auditoría anterior de parcelas se conserva exactamente en PC:
todos los buffers, colores efectivos, muestras previas y cuatro capas
de jardín; el hash completo de colisionadores es el mismo.
Recuento específico de estructuras: 9.667 / 15.520 (62,29 %);
los árboles no se cuentan. No es el porcentaje de beta acabada.

PC y móvil emulado: los resultados de carretera y parcelas son
idénticos a la edición 0.260; la auditoría omite solo el tiempo de
cómputo. El transporte verifica los 12 flujos originales, WASM y
fallback JS y rechaza ocho inválidos.

Prueba final móvil sin instrumentar: paisaje 844×390 y vertical
390×844, apertura/cierre/ampliación de mapa, teletransporte y
conducción táctil (2,70 m, giro 0,113 rad), sin errores ni red
externa. HTML móvil 5.142.258 B, 100.622 B de margen.
