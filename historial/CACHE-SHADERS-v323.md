# 0.323 — Reutilización de programas gráficos

Reutilización de dos claves de caché para las variantes de acabado de suelo con el mismo código shader. Uniformes y materiales intactos; no se reduce geometría ni calidad.

| Edición | Programas compilados antes → después | Mediana de compilación antes → después |
|---|---:|---:|
| PC | 617 → 147 | 5709.9 → 768.9 ms |
| Móvil emulado | 617 → 147 | 7096.1 → 825.2 ms |

Cuatro ejecuciones ABBA por edición en WebGL por software. Las cifras no son FPS ni una predicción para el hardware del usuario. Cinco vistas por edición idénticas byte a byte; mismas llamadas, triángulos, colisiones y relieve. Empaquetado real, regresiones previas, 12 flujos de datos exactos y conducción comprobados.
