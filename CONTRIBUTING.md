# Contribuir a Rivas desde la plaza

¿Conoces el sitio y ves algo raro? Abre un issue con el nombre de la zona,
las coordenadas que salen en pantalla, una captura del juego y qué esperabas ver.
Para problemas de conducción indica también el punto de partida y el sentido.

Para aportar cambios:

1. Haz un fork y trabaja en una rama.
2. Cambia el JS o JSON de origen, no el HTML generado.
3. Ejecuta `python build_html.py` y `python build_html.py --movil`.
4. Prueba en el navegador el punto exacto que has cambiado. Incluye el resultado
   en la pull request y actualiza `docs/index.html` y `docs/movil.html` si procede.

Indica la fuente y su licencia si incorporas cartografía o imágenes nuevas.
No subas fotos, interiores no públicos ni datos personales de terceros sin permiso.
Consulta los créditos y las condiciones de cada fuente en el README.
