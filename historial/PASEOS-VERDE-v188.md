# 0.188 · Paseos y vegetación

Cuatro nuevos entornos contrastados con ortofoto IGN PNOA:
- Calle del Tejo / Calle del Trébol: paseo central, arbolado y franjas
  ajardinadas, 43 copas.
- Avenida del Cerro del Telégrafo: franja verde lateral, 34 copas.
- José Saramago, junto al entorno de Camelia y Lirio: paseo, parterres,
  8 copas.
- Avenida del Ocho de Marzo, María Moliner / María Teresa León: corredor
  ajardinado y caminos, 39 copas.

124 árboles representativos (9 candidatos descartados) y 51.761,06 m²
de suelo visual: 121.001/121.001 muestras reales de geometría, 6.673
puntos de ejes viales, cero conflictos de calzada, parcelas, edificios,
terreno, paisaje anterior o duplicados. Se contrastan también los
corredores previos de La Luna. Los árboles y superficies son
interpretaciones visuales de los grupos de vegetación, no censo de
especies ni copia exacta árbol por árbol.

Fuente: [IGN PNOA](https://www.ign.es/wms-inspire/pnoa-ma), cuatro cuadros
660×660m a 2 px/m listados en `inventario/PNOA-MARCOS-VERDE-v188.json`.
Respeta máscaras OSM, Catastro CP y superficies/árboles previos, sin
alterar accesos, calzadas, colisiones ni edificios. Los registros de
vegetación previos son exactos, el resto de datos CAD2 y parcelas también.
Móvil final 4.965.791 B. Porcentaje de edificios 6.775/15.493 (43,73%).

Reproducir: `tools/cartografia/verde_paseos_188.py BASE187/src/game/oeste_verde_data.js ORTOS`.

QA en las dos ediciones, sin errores JavaScript ni red exterior.
