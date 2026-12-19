# Contribuir a Rivas desde la plaza

¿Conoces el sitio y ves algo raro? Abre un issue con el nombre de la zona,
las coordenadas que salen en pantalla, una captura del juego y qué esperabas ver.
Para problemas de conducción indica también el punto de partida y el sentido.

Para aportar cambios:

1. Haz un fork y trabaja en una rama.
2. Edita `src/` o `data/`, no el resultado generado de `docs/`.
3. Ejecuta `python build_html.py --web` y levanta el servidor local del README.
4. Prueba el punto exacto que cambiaste en escritorio y, si afecta al HUD o a
   la conducción, también en móvil. Incluye el resultado en la pull request y
   los cambios de `docs/` generados por el compilador.

Indica la fuente y su licencia si incorporas cartografía o imágenes nuevas.
No subas fotos, interiores no públicos ni datos personales de terceros sin permiso.
Consulta los créditos y las condiciones de cada fuente en el README.
