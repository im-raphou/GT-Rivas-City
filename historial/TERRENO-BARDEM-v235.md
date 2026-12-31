# 0.235 · Relieve real en Pilar Bardem

Piloto de 9,625 hectáreas (275 × 350 m) sobre MDT50cm-cob3 de IGN/CNIG,
2024 NPC01 provisional. Se remuestrean 3.976 nodos del terreno a 5 m,
con transición de 35 m al terreno anterior de 25 m. La malla visual
y la función física de altura comparten la misma interpolación.
Se adapta el agarre de la geometría del asfalto a los triángulos del
terreno dentro de la zona; fuera se conservan las mallas y el relieve.
No se actúa sobre puentes/túneles ni el Cristo/estadio/entradas especiales.

La exploración estática detectó 19 tramos potenciales en 17 calles.
Solo se actúa aquí sobre Pilar Bardem y las calles de José Isbert,
Vicente Aranda y las conexiones locales. Comparación de la rasante de
197 m con el MDT de referencia: MAE 2,07775 → 0,061702 m (−97,0%),
máximo nuevo 0,18694 m en 44 puntos de prueba; no equivale a precisión
topográfica garantizada. En escritorio: 16.416/16.416 comprobaciones
de terreno; 660/660 muestras de calzada, sin enterramientos o huecos;
conducción simulada 48,04 m a velocidad moderada sin contacto, sin
salto espontáneo y desviación lateral prácticamente cero. Colisiones
de huellas preservadas. Prueba móvil: mismas cifras de terreno, carretera, perfil y conducción, sin errores ni peticiones externas.

**Aclaración v0.236:** el inventario EXPANSION.rTags contiene sentido único (oneway), no tunnel. El filtro original excluía calles de sentido único; por tanto la selección de 19 tramos no era un inventario de túneles. No cambia la comprobación física de Pilar Bardem. Las nuevas zonas se validan con etiquetas OSM originales.
