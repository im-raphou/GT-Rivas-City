# Campos de fútbol Santa Ana: dos pistas, graderío y pabellón exterior

Avda. de la Técnica. Se trazan ambos rectángulos de césped artificial,
sus líneas de juego y un tramo de cubierta del graderío central a partir
de IGN PNOA, fotograma WMS BBOX 453200,4466600,453860,4467260.
El municipio confirma dos campos de fútbol 11 y tres filas de graderío.
Se representa el aspecto exterior: medidas y detalles aproximados,
no una reconstrucción exacta de instalaciones, alturas, interiores o accesos.

El pabellón meridional de OSM 670604751 tiene cubierta clara visible
en la ortofoto y una planta en el modelo. Catastro lo vincula con
un edificio de servicios públicos que agrupa varias partes: cobertura
del perímetro previo del 99,02 % y una parte superpuesta de una planta.
Se conserva la geometría y altura actual y se sustituye el aspecto
residencial genérico por una fachada neutral. No se afirma color
real o número/posición de ventanas. No se modelan espacios interiores.

Fuentes: [Ayuntamiento de Rivas](https://www.rivasciudad.es/equipamiento/campo-de-futbol-santa-ana/),
[descripción municipal de campos públicos](https://sede-electronica.rivasciudad.es/wp-content/uploads/sites/6/2025/06/BASES-REGULADORAS-CESION-DE-INSTALACIONES-DEPORTIVAS.pdf#page=4),
IGN PNOA (CC BY 4.0), Catastro INSPIRE BU, OSM (ODbL).

## Comprobación real de las dos ediciones

Dos rectángulos de juego aproximados de 87,83 × 55,58 m y 85,78 × 55,50 m.
Las mallas finales suman 11.405,520 m² de césped y 152,751 m² de líneas.
Las 25.993 muestras de césped y pintura coinciden con la geometría emitida,
sin falta de soporte, superposición con superficies previas, parcelas,
edificios, calzadas o terreno incorrecto. Se comprueban 128 puntos viales
y las cuatro porterías (12 barras, ocho raíces).

La cubierta central, de 331,30 m² en planta según el trazado de ortofoto,
incluye 32 triángulos de tejado, 28 de juntas y 192 de los escalones visuales.
18 soportes anclados al suelo y en contacto con el techo, 1.026 muestras
de la estructura, sin solapes ni elementos flotantes. La representación
es visual y no añade colisiones, interacción ni accesos.

Las mallas paisajísticas previas y las matrices y raíces de las porterías
anteriores permanecen idénticas (SHA-256
1b008ee9ae0f15b33a8c9d5f1391bacb46ed28eaf8efba74f5d229cd78acc08e).
El pabellón conserva los mismos 24 vértices de pared y 6 de cubierta;
los buffers de posición, color y atributos de fachada de todas las
otras construcciones son idénticos (SHA-256
a469e786db68878f621ca8ffb57c73549df7cca201ffbafd47956cd0958414a2).
Colisiones exactas anteriores
(75ec9affd16fb00963fc8bfab866b5ebcd1d2fc73bbf3510da777c7c1ce5d545).
Resultados PC y móvil emulado idénticos.

## Regresión completa
Contornos, cubiertas anteriores (357.720 muestras históricas), jardines,
setos y todas las parcelas vuelven a superar la prueba, con resultados
PC y móvil iguales. El codec nativo y en navegador conserva los 12
flujos originales y rechaza las ocho tramas inválidas de prueba.
La edición móvil normal supera menú, mapa, teletransporte, conducción
táctil, giro y orientación vertical/horizontal, sin error ni petición
externa. No se afirma una medida de FPS en teléfonos físicos.
