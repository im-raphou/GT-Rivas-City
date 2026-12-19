# Herramientas de cartografía

Scripts de preparación y auditoría de datos. No se ejecutan al compilar ni
al jugar: el proyecto usa los resultados ya preparados en `data/`.

`python tools/cartografia/pack_cristo.py RUTA/AL/MDT05.tif` actualiza
`data/cristo_mdt05.json`. Requiere NumPy, SciPy y Pillow; la cabecera del
script identifica la cobertura del IGN.

Los demás scripts son herramientas históricas de distintas versiones, no
un proceso de construcción automatizado. Algunos esperan un directorio de
trabajo plano o entradas originales de OSM, IGN o Catastro que no se
distribuyen. Lee cada script antes de ejecutarlo y trabaja sobre copias de
los datos. No los ejecutes sobre `docs/`.
