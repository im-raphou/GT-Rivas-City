# Campo de fútbol El Vivero: pabellón y vegetación

La ortofoto PNOA del entorno de la calle Pablo Lima Pro muestra una banda
arbolada densa alrededor de los dos campos, y una cubierta blanca con una
franja longitudinal de módulos oscuros en el pabellón central. El diseño
representa el aspecto exterior de ambos elementos; no reproduce la foto.

El edificio OSM 1409742668 coincide con la huella de Catastro INSPIRE BU:
99,86 % de cobertura de la huella previa, 99,72 % de la huella catastral.
Catastro lo clasifica como servicio público de una planta, no como bloque
residencial. El modelo ya empleaba una planta aparente de 3,46 m; se mantiene
su altura, huella y colisión. La fachada neutra elimina las ventanas
residenciales repetidas; su color exacto y los huecos no se han confirmado.
La franja de cubierta se representa con hasta 48 módulos, no es un recuento
de paneles ni se afirma su tipo exacto. No se modifican accesos o interiores.

Se trazan zonas de arbolado visible en el exterior junto a ambos campos
y se conservan los viales, senderos, parcelas, edificios y zonas ya
desarrolladas. Las copas son ejemplares representativos de la cobertura
observada; no se atribuye especie, ni se promete un censo ejemplar por ejemplar.

Fuentes: [Ayuntamiento de Rivas](https://www.rivasciudad.es/equipamiento/campo-de-futbol-el-vivero/),
IGN PNOA (CC BY 4.0), fotograma 453000-4467600 y Catastro INSPIRE BU.

## Comprobación real de las dos ediciones
La malla de vegetación mide 3.602,237 m²; 32 árboles representativos
(160 matrices de copa), todos anclados al suelo. Se excluyó una copa
candidata por proximidad a un árbol que ya existía. Las 2.286 muestras
de superficie y 367 comprobaciones de ejes viales son correctas;
sin superposición ni invasión de parcelas, edificios o viales.
Los 84 grupos paisajísticos anteriores tienen exactamente el mismo
SHA-256 e5745710eb8c1beda77478c750438d77dea3a235002c0853a3497b91021579b8.

La geometría anterior del pabellón conserva los mismos 24 vértices
de pared y 6 de cubierta. Los 96 triángulos de 48 módulos están
dentro de la cubierta y a 35 mm de la superficie previa. El resto de
los buffers de posición, color y atributos de fachada es idéntico
(SHA-256 3f391d3f03ad1b58ca33f2f667a13f4c891d35c0dc10541627bd8658e041bd3b).
No cambia la huella de colisiones (75ec9affd16fb00963fc8bfab866b5ebcd1d2fc73bbf3510da777c7c1ce5d545).
Resultados PC y móvil emulado idénticos.

## Regresión completa
Las auditorías anteriores de contornos y cubiertas (incluidas las 357.720
muestras históricas), jardines, setos y parcelas pasan de nuevo en PC y
móvil con resultados idénticos entre ambas ediciones. El codec nativo y
en navegador conserva exactamente los 12 flujos y rechaza las ocho tramas
inválidas de prueba.
Prueba normal móvil superada: apertura, menús, mapa ampliado,
teletransporte y conducción multitáctil, giro y orientación vertical,
sin errores ni peticiones externas. No se afirma una medida de FPS
o rendimiento en teléfonos físicos.
