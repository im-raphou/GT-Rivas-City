# v0.602 — Optimización de rectángulos de búsqueda

- Recorrido indexado de coordenadas en surveyBounds, conservando operaciones numéricas Math.min/Math.max y orden. No se añade memoria persistente ni se cambia el espacio de búsqueda.
- En Chromium se compararon las 236.842 invocaciones reales durante carga y preparación, sin discrepancias; mediana aislada de 33.834 muestras por cinco pasadas de consulta en cada ronda: 202,2→92,85 ms (54,1% menos en esta rutina, no en la carga completa).
- Conservación byte a byte del índice combinado y los paquetes de geometría, texturas, vehículos y colisiones.
- WebKit emulado: las mismas 236.842 invocaciones, sin discrepancias; mediana 91,5→93,5 ms (91→91 ms sin la primera ronda). No se acredita una mejora en WebKit ni en la carga total.
