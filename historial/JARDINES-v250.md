# 0.250 — Vegetación de patios: primer lote
PNOA actual, cinco marcos de patios previamente no procesados y
los patios nuevos del marco 455400-4467600. Misma segmentación
conservadora de copas verdes compactas de 0.227; no identificación
de especies, usuarios, datos de vivienda, accesos o vegetación exacta.
523 candidatos; el juego acepta 251 formas (159 arbustos,61 copas
redondeadas y31 erguidas), y descarta 272 por guardas reales
(254 espacio insuficiente,17 lindero,1 duplicidad).

Se conserva literalmente el lote antiguo de 2.845 plantas y sus
259 mallas; la instancia nueva reutiliza el generador con separación
del lote antiguo y criterios de radio de copa más estrictos en nuevos
puntos. 13 comprobaciones por planta separan copa de edificios reales,
patios, aceras, vías, caminos y linderos; la raíz se ancla al triángulo
float32 de suelo emitido. Nuevo lote 28 celdas espaciales de 240 m,
68 mallas; sin cambios de colisiones ni red.

PC y móvil emulado: JSON de datos idénticos; 251/251 raíces ancladas,
594/594 hojas/copas, 3.263 comprobaciones de radio, cero interferencias
con viviendas, bordes, vial y plantas antiguas/nuevas. Árboles antiguos
2.845: digest GPU SHA-256 7a4b7ef3adb9ef40ba89ac39ed389c3d069d67c55e3b05f4f9cca573c34bac21
exacto; colisiones b02598f4efef768bc9e28b8ca0a85ce938a8b86a8775ec1e3d40c3edd8c16882 exactas.
En la ejecución PC la comprobación de la escena y capturas pasaron;
se corrigió una referencia obsoleta al hash al final del arnés de prueba.
No se promete incremento FPS. No cambia el recuento estructural.
Fuente [IGN PNOA](https://www.ign.es/wms-inspire/pnoa-ma).
Los marcos originales se usan solo como referencia y no se distribuyen.
