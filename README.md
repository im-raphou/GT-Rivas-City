# GT: Rivas City

Prototipo web de exploración y conducción por Rivas-Vaciamadrid. Es una alfa en desarrollo: las formas y ubicaciones proceden de datos y referencias públicas, pero muchas fachadas y detalles son representativos, no una copia exacta.

**Jugar:** [Ordenador](https://im-raphou.github.io/GT-Rivas-City/) · [Modo ligero para móvil](https://im-raphou.github.io/GT-Rivas-City/?modo=ligero).

## v0.815 · Alfa de desarrollo (31/12/2026)

- Catálogo de 420 opciones seleccionables (414 registros de modelo y 421 claves en el registro interno); taller, tuning, luces, sonido y vehículos con equipos articulados.
- Carreteras y terreno sectorizados, carga progresiva, texturas bajo demanda y modo ligero.
- Minimap vectorial con seguimiento continuo, zoom y búsqueda de calles.
- Física de conducción con adherencia por firme, derrape, rasantes y control aéreo; impactos entre vehículos según masa y velocidad relativa.
- Parcelas, vegetación, carreteras y edificios cargados por proximidad; en la fuente se conservan las geometrías originales.
- La ciudad todavía tiene modelos y elementos pendientes de comprobar o perfeccionar; la cobertura de huellas no equivale a fachadas terminadas.
- Nuevos rótulos orientativos de comercios y mejoras de geometría y cálculo de fachadas; ver [v0.814](historial/v0.814.md) y [v0.815](historial/v0.815.md).
- Los cambios se mantienen en el historial. Las pruebas automatizadas de escritorio se ejecutaron en Brave en el Vector; Chrome y WebKit verifican modos ligeros emulados, pero no sustituyen una prueba en un iPhone físico.

Controles: WASD para conducir/caminar, Espacio freno de mano/salto, M mapa; el menú móvil incluye controles táctiles. El modo ligero prioriza memoria; el iPhone físico todavía debe verificarse.

### Desarrollo
- `src/`: módulos de código fuente por función.
- `data/`: geometría y datos cartográficos públicos procesados.
- `assets/`: modelos, texturas y créditos.
- `docs/`: compilación estática probada; sirve desde GitHub Pages sin servidor. Los paquetes binarios y sus fuentes/atribuciones están en `docs/assets/`; no hay que regenerarlos para jugar.
- `build_html.py` conserva la compilación de desarrollo; la versión sectorizada publicada usa los paquetes precompilados del manifiesto de `docs/`.
- `historial/`: notas de cambios y pruebas; `pruebas/`: comprobaciones.

### Créditos y licencias
Mapa: IGN / PNOA, Dirección General del Catastro, colaboradores de OpenStreetMap (ODbL) y datos abiertos municipales de Rivas-Vaciamadrid. Consulta los créditos en la aplicación y las notas de las fuentes.
Los modelos de terceros mantienen sus propias licencias, autores y avisos, documentados en [atribución de vehículos](assets/vehicles/ATTRIBUTION.md). No existe afiliación con los fabricantes ni Rockstar Games. No se debe redistribuir un modelo sin respetar su licencia específica, incluyendo CC BY-SA y Free Art License cuando corresponda.

[Contribuir](CONTRIBUTING.md) · [Cambios de adherencia y minimapa](historial/v0515-minimapa-adherencia.md) · [Cambios de contactos NPC](historial/v0516-choques-trafico.md).

Contribución de **atunfrito** al menú de escritorio integrada y conservada ([PR #1](https://github.com/im-raphou/GT-Rivas-City/pull/1)). [Historial de la publicación anterior](historial/README-publico-v0150.md).
