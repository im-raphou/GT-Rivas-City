# 0.222 · Olivar de La Partija

1.064 copas bajas de olivo representativas, a ambos lados del Paseo
de las Provincias. 349 en la parcela norte y 715 en la sur.
Se derivan de centros de copas oscuros y verdes realmente visibles
en el marco IGN PNOA 453600-4468800, no de una rejilla inventada.
El procedimiento detectó 1.073 centros; nueve se descartaron por
margen peatonal, calzada o protección de circulación. Se respetan
las copas ya incorporadas, el terreno y las geometrías anteriores.
Las alturas, troncos ramificados, tonos verde grisáceo y coronas son
representativos: no equivalen a inventario exacto, especie de cada
ejemplar ni levantamiento métrico.

El Ayuntamiento describió el enclave público de La Partija con
1.211 olivos en diciembre de 2025 y comunicó la apertura del nuevo
olivar en noviembre de 2026. La ortofoto consultada muestra las
alineaciones históricas, no garantiza el estado final de cada
itinerario tras las obras. No se inventan los nuevos caminos,
zonas de acceso, gradas ni charcas; se mantienen únicamente los
viales/senderos ya cartografiados. Fuentes: [Ayuntamiento, proyecto
diciembre 2025](https://www.rivasciudad.es/noticias/transicion-ecologica/2025/12/28/el-nuevo-olivar-de-la-partija-mas-arboles-y-mas-agua/862600264871/),
[apertura noviembre 2026](https://www.rivasciudad.es/noticias/transicion-ecologica/2026/11/01/una-fiesta-para-descubrir-el-nuevo-olivar-de-la-partija-y-el-parque-del-recuerdo/862600287779/),
[IGN PNOA](https://www.ign.es/wms-inspire/pnoa-ma).

Las copas de cuatro volúmenes y los troncos de tres segmentos se
instancian en 22 mosaicos de 96 m, permitiendo recortar la
visualización fuera de cuadro. No se añaden colisiones ni se
cambian los límites o la circulación. Regeneración:
`tools/cartografia/olivar_partija_222.py BASE221 ORTO.jpg SALIDA`;
datos anónimos en `inventario/OLIVAR-PARTIJA-v222.json`.
No se redistribuye la ortofoto original.

Ambas ediciones: 1.064/1.064 raíces insertadas en terreno real,
4.256/4.256 copas correctamente posicionadas, 4.662 triángulos
viales examinados en el índice local, cero invasiones, 1.064/1.064
puntos seguros y visibles. Error máximo de raíz 1,91 × 10⁻⁶ m;
hash de colisiones idéntico. CAD3 y otros conjuntos de datos
anteriores exactos, se añaden únicamente los 1.073 candidatos
anónimos y el código de representación. Móvil 4.994.534 bytes
(248.346 bytes de margen hasta 5 MiB). La cuenta estructural
queda en 8.878 / 15.493 (57,3%), no porcentaje de beta acabada.
