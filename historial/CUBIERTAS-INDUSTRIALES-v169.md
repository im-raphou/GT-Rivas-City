# 0.169 · Acabado de cubiertas industriales

Se añade un acabado de panel metálico a las **313 huellas industriales** identificadas en las ortofotos PNOA de 0.162 y 0.165. El contraste y la orientación de las juntas se adaptan automáticamente al eje del borde más largo de la huella. Las juntas de 1,65 m y transversales de 7,5 m son representativas, no un levantamiento de la posición, separación o material exactos de las chapas reales. No se modifican cotas, formas, lucernarios, puertas ni colisiones.

Las juntas se dibujan en el material de las cubiertas existentes, con antialias dependiente de la escala y sin mallas adicionales. Un atributo escalar distingue los 3.414 vértices industriales de los 228.708 restantes, que conservan el acabado original (232.122 vértices en 80 mallas; 928.488 B de atributos). No se afirma una mejora de FPS.

## Validación

- El registro y las 313 cubiertas coinciden en ambas ediciones. No se detectaron atribuciones fuera del registro.
- Posiciones, normales y colores base conservan el hash 09df6c107ba0c9cddc1a853eb75f13581d9cb11209277b9544349705e04fa882, idéntico a 0.168. Colisiones: cc9df887f88854d26827aceb7fc6b229ebed5cea9707778c5f5c81654ef30bab.
- Comparación renderizada con y sin acabado desde dos puntos del polígono en Chromium: cambio visible en las cubiertas, tanto en escritorio como en móvil emulado. Sin errores JS ni de red.
- Fuente de clasificación y referencia visual: [PNOA, IGN](https://www.ign.es/wms-inspire/pnoa-ma). Los datos usados para seleccionar las huellas son los registros de 0.162–0.165; no se distribuyen ortofotos originales.
- Código: `src/places/cubiertas-industriales.js` y `src/places/facades.js`. Prueba: `pruebas/cubiertas-industriales-v169.cjs`. Resultados: `pruebas/CUBIERTAS-INDUSTRIALES-v169-{BASE,ESCRITORIO,MOVIL}.json`.
- Regresión móvil completa: 43.864 rayos residenciales, 1.135 rayos de cubiertas industriales y 1.763 de muros, todos correctos; resultado idéntico byte a byte a 0.166. Véase `pruebas/REGRESION-VIVIENDAS-v169-MOVIL.json`.
