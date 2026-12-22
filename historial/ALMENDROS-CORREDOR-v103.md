# La Higuera · corredor de Los Almendros (alfa 0.103)

Acabado del carril bici existente por el lado norte de la franja, paseo terrizo
y veredas paralelas. El color del carril es una aproximación y su anchura de
2,10 m procede del mapa base. En pasos que cruzan el eje se interrumpe el acabado
del carril y queda un tramo neutro: no se añaden prioridades, pintura vial,
accesos, tráfico, cambios de relieve, ni modificación física o de navegación.

- Trazas del mapa base (OpenStreetMap) y revisión visual en ortofoto PNOA, IGN.
  Recorte en EPSG:25830: 454190, 4467840, 454575, 4468290; 3 píxeles por metro.
  No se redistribuye este recorte. Consultar atribuciones generales del proyecto.
- OGR recorta geometrías a la zona comprobada y les quita márgenes de calzadas,
  huellas existentes y bandas contiguas. Las superficies se ajustan a la malla
  con el mismo procedimiento que el Ecobulevar. Área previa al render:
  596,82 m² de carril, 1.120,16 m² de paseo y conexiones, 424,61 m² de veredas.
  Son 284,64 m visibles sobre el eje ciclista y 212,62 m sobre el eje principal
  peatonal; no cuentan los conectores ni atribuyen la longitud a un vial oficial.
- Se estiman posiciones de copas visibles en la franja pública; no son un
  inventario exacto de troncos, altura o especie. Se excluyen puntos que
  comprometerían calzadas, senderos, fachadas o arbolado ya representado.
- Reproducir con `/usr/bin/python3 tools/cartografia/higuera_corredor.py` (GDAL/OGR).
  Prueba de superficies y regresión de casas de la Higuera, calzadas de Bohemios
  y senderos previos en `pruebas/higuera-corredor-v103.cjs`.
