# Covibar · 0.49 privada

No es una réplica completa del barrio. Se separan las características cartográficas reproducidas de detalles de representación aproximados. No se cambiaron colisiones de edificio, trazados de coches ni la ortofoto.

- [Torres](COVIBAR-TOWERS.md): la misma familia de ladrillo, vanos y remates se aplica a dos bloques que coinciden en huella, escala y niveles cartográficos. El código aplica el patrón en el eje local de cada arista y conserva las diferencias de perímetro, orientación y apoyo en el terreno. No se ha levantado cada ventana ni la ubicación de portales. La torre próxima con planta distinta conserva su modelo anterior.
- Bicicleta: 109,20 m continuos del tramo arbolado segregado de la avenida de Covibar, según el eje ciclista del modelo y la foto 5 del [diagnóstico de movilidad municipal, página 28](https://www.rivasciudad.es/portal/RecursosWeb/DOCUMENTOS/1/0_20212_1.pdf#page=28). No se añadieron cruces, direcciones, efectos de tráfico ni tramos donde no estuviera confirmada la continuidad. Ancho de dibujo y acabado aproximados; no es una medición de campo.

Véase también la [memoria municipal de tipologías de Covibar](https://sede-electronica.rivasciudad.es/wp-content/uploads/sites/6/2020/01/2020.01.27-arru-covibar.pdf#page=5), y las huellas [OSM 465777450](https://www.openstreetmap.org/way/465777450) y [OSM 465777451](https://www.openstreetmap.org/way/465777451). La consulta posterior sobre colores de rehabilitación no confirma por sí sola el acabado de cada torre.

## Reproducción
```sh
python build_html.py
python build_html.py --movil
python build_html.py --web
node --check docs/assets/juego.js
node pruebas/covibar-cycle.cjs
node pruebas/covibar-towers.cjs
node pruebas/ruta-bambu-trafico.cjs
node pruebas/render-piloto.cjs
node pruebas/foto-minimapa-movil.cjs
```

La comparación de peso y geometría mide el HTML compilado y un render con navegador emulado, no FPS en un iPhone real.

## Resultado de la tanda

- 2 de 3 candidatas entraron automáticamente en la familia. Una se dejó sin cambios por su perímetro distinto. Cada fachada conserva los 21 vértices y la colisión original, con cota de base propia. La clasificación tardó 6,9 ms en escritorio y 4,1 ms en móvil emulado en esta ejecución; no mide el tiempo total de diseño ni un ahorro frente a modelado manual.
- Carril segregado: 169 muestras consecutivas comprobadas, sin discontinuidades entre ellas, sin pisar calzada ni bordillo y transitables en la navegación del juego. No se extendió el firme a las conexiones donde la cartografía o el modelo resultaban ambiguos.
- El HTML móvil integrado pesa 5.225.361 B, 17.519 por debajo de 5 MiB; no se redujo la foto. El selector de material redondea su identificador antes de separar familias, lo que elimina la mezcla visible entre variantes en la captura de las torres.

La ruta desde Futura hasta Bambú pasando por el parking volvió a completarse dos veces sin choques. La foto del minimapa alterna correctamente en el perfil táctil emulado.
