# 0.274 — Jardines, paseos y medianas en cinco zonas

Calle de la Vid / Pensamiento, Encina Verde / Torcada, dos paseos de
avenida Ramón y Cajal y mediana de Margarita Xirgu. Se han contrastado
sus límites ya cartografiados en el modelo con ortofotos PNOA. Se
dibujan las áreas verdes y superficies compactas visibles; se respetan
las calzadas, viales ciclistas, caminos, edificios, parcelas y
paisaje anterior. Árboles representativos de la vegetación visible,
no inventario de especies ni censo exacto. No se infieren nuevos
accesos, ni interiores, ni límites de propiedad.

La sexta zona candidata, María Moliner, se excluye por solapar 11.010
muestras de la superficie previa de La Luna en el navegador. No se
reduce la prueba. Se mantiene la capa anterior.

El nuevo juego construye las cinco áreas después de las capas de
jardines y setos existentes para no modificar sus filtros ni
instancias. No hay cambio de trazado o de colisión.
Fuente: IGN PNOA (CC BY 4.0) y geometría cartográfica previa de
OpenStreetMap (ODbL). No se distribuyen ortofotos brutas.

Verificación real PC: 31.594,729 m² de nuevo terreno visible y 143
árboles representativos, todos anclados al suelo; 715 copas.
52.305 muestras de superficie y 5.754 de ejes viales, sin huecos,
solapes con calzadas, edificios, parcelas ni paisaje previo, ni
árboles intrusivos. Se mantienen exactamente los 73 grupos previos
(570 hashes de mallas/matrices/colores, 2.805 árboles), y todas las
colisiones de 0.271. Los resultados de las cinco zonas coinciden
con el primer ensayo en que todavía estaba la sexta zona rechazada.
La auditoría específica de las cinco zonas, sus 73 grupos previos y
colisiones coincide exactamente en escritorio y móvil emulado.
Pruebas de regresión de jardines, setos y parcelas en ambas ediciones:
resultados exactamente iguales a 0.271, incluidas las cinco capas
de instancias vegetales, 191 piezas de setos y las parcelas de los
lotes previos. Los 12 flujos de datos pasan el decodificador nativo
y reconstrucción WASM/fallback JS, solo cambia el JS del juego.
Codec en navegador: ocho flujos LZMA y cuatro Zstd reconstruidos
exactamente, ocho entradas inválidas rechazadas. La prueba normal
móvil sin instrumentación permite mapa, teletransporte, conducción
con dos pulgares y modos horizontal/vertical; recorrido 2,342 m
y giro 0,0433 rad, sin errores ni peticiones externas.
HTML móvil 5.054.587 B. No se afirma mejora de tiempos/FPS.
