# Avenida de Aurelio Álvarez: empalmes del viaducto de Rivas Futura

- Los avisos anteriores de 36,79% y 35,50% muestreaban el terreno bajo los ejes laterales. El ajuste de la prueba asigna explícitamente las dos geometrías reconocidas a metroBridgeFutura; los mismos puntos dan 6,39% en la superficie jugable, no una cota real verificada.
- Antes, las cuatro transiciones cambiaban la altura 7,2–8,5 cm entre puntos separados 0,35 m. Después, el mayor de los cuatro cambios es 1,39 cm y ninguno registró contacto. La navegación elimina progresivamente la separación visual de 7,3 cm en los siete metros de cada extremo y conserva el relieve y la geometría del tablero. Los carriles se siguen verificando en ambos sentidos, con datos de control en AURELIO-v072-ANTES.json.
- El asfalto del tablero y el de las calles usan el mismo shader de grano y color base. Aceras, mediana, carril bici, marcas, barandilla y metro no cambian.
- Referencia de trazado y geometría (no de cotas): [Ayuntamiento de Rivas](https://www.rivasciudad.es/noticias/sin-categoria/2011/08/31/se-abre-el-nuevo-vial-sobre-metro-rivas-futura/862600122451/). Sigue sin medirse el tablero real con LiDAR.

Prueba: AURELIO-v073.json y AURELIO-v073-MOVIL.json. Navegación muestreada a 0,35 m y dos recorridos con carStep, uno desde el botón VIAL FUTURA y otro inicializado en el carril contrario. El servidor online conserva su código y protocolo; npm test comprueba dos clientes, validación de origen y aforo.
La regresión con dos navegadores comprobó además desplazamiento, faros, peatón, salida y modo individual. Ver ONLINE-REGRESION-v073.json.
