# Calle de Suiza: bordillo y superficie pública (0.134)

Referencia: ortofoto [IGN PNOA](https://pnoa.ign.es/) EPSG:25830,
BBOX 455775,4464280,456155,4464580, 4px/m, reconstrucción
de la franja pública del lado de las viviendas, entre la calzada
y el frente de las parcelas. Se conserva el eje OSM de Calle de
Suiza y las 18 parcelas CP dibujadas en 0.133.

Acerado de 1,6 m de ancho, con el perfil mountable del juego
(altura aproximada 15,2 cm, no levantamiento). El trazado deja
libres los pasos de los extremos. Se proyecta el pavimento sobre
los triángulos reales del terreno, con canto de bordillo;
curbGrid registra la misma trayectoria que la malla. El margen
pavimentado entre acera y calzada se dibuja continuo: se evita
inventar plazas de estacionamiento, accesos a garajes ni marcas.
La junta solapa deliberadamente solo unos centímetros sobre la
orilla del asfalto de Suiza, no se añade carril navegable.

El sendero claro entre Suiza y Noruega es el path OSM 3568 ya
existente, con acabado granular aproximado (no se añade cruce
nuevo). Se recortan las superficies contra calles, vías ciclistas,
zonas de parcela, paredes visuales, edificios y obstáculos del juego.
No se incluyen fotos originales, datos privados ni entradas inferidas.

La calzada y sus colisiones se conservan. Se prueban las superficies
por rayos, subida al bordillo y el recorrido de Calle de Suiza con
carStep (tráfico artificial desactivado para aislar el terreno).

## Resultado integrado
- 113,12 m de acera (180,99 m²), 237,46 m² de franja asfaltada y 74,95 m² de senda granular.
- 3 copas interpretadas de PNOA al norte de las viviendas, troncos probados en suelo; especies y tamaño estimados. Dos lotes de instancias.
- 1.759/1.759 rayos acerado, 1.128/1.128 margen, 428/428 sendero, 618/618 continuidad de junta, 206/206 centros de acera con subida física y paso; 92/92 centros de senda elegibles. Cero intrusiones ajenas a la junta intencionada de Suiza y cero sobre parcelas/edificios.
- El terreno visible y heightAt no son el mismo interpolante; se observa hasta 17,5 cm de diferencia visual/física en puntos de la acera, también presente en el terreno de la zona. La altura del bordillo respecto al terreno es aproximada, su subida física se conserva a 0,152 m.
- Regresiones del resto de parcelas, casas, Casa Grande, Metro Pueblo y las pruebas de calzada de 0.132. Escritorio y móvil horizontal emulado.
