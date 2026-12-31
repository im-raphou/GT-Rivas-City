# 0.163 · Parcelas de las nuevas viviendas

68 de las 74 viviendas acabadas en 0.162 se han podido asociar con
confianza a parcelas de Catastro INSPIRE CP. Se incorporan los contornos
de separación, con las construcciones, carreteras y zonas comunes
anteriores protegidas. Se dejan seis viviendas pendientes, y no se
dibujan divisiones por aproximación cuando falta una asociación fiable.

- Superficie catastral de las nuevas parcelas: 27.933,45 m².
- 93 piezas de suelo y 351 segmentos de separación, con 866,84 m de
  lindes interiores y 2.712,93 m de lindes exteriores.
- 24 en Álamos–Olmos–Sauces, 24 en Sampedro–José Hierro–Ana María
  Matute, 8 en Malva/Hierbabuena, 7 en Aloe/Fresno, 5 en Nibelungos.
- De las 93 piezas, 28 verdes, 27 mixtas, 26 cálidas, 2 claras
  y 10 conservan el color anterior. Son tonos representativos del
  terreno observados en la ortofoto, no texturas copiadas.

Se mantienen exactamente las primeras 1.313 piezas y 4.409 segmentos
del registro de parcelas anterior. Se usan divisiones visuales genéricas;
la altura, material, arizónicas y demás vegetación individual todavía
requieren evidencia. No se asignan dueños, accesos ni otros datos privados.

## Reproducción

`tools/cartografia/parcelas_almendros.py CP.zip --zona
tools/cartografia/zonas/oeste-v163.json --base BASE162 --salida NUEVO
--mascara-pueblo --inventario AUDIT` y
`tools/cartografia/parcelas_color_oeste_163.py BASE162 NUEVO REF162`.
Los tres ficheros de salida se regeneran exactamente. 

## Comprobaciones

Las dos ediciones verifican 39.930 muestras de suelo (17.085,96 m²
renderizados), 1.613 divisiones y 36.443 comprobaciones de ejes viarios,
sin conflictos de edificios, carreteras, cotas o zonas comunes. Los
271 azulejos anteriores de suelo/divisiones y sus muestras conservan
los hashes exactos; firma de colisiones idéntica. La regresión de
viviendas e industria 0.162 conserva su resultado bit a bit.
