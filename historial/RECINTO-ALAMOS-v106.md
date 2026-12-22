# Pistas y piscinas entre Álamos y Azahar (alfa 0.106)

Reconstrucción visual sobre suelo existente a partir de la ortofoto PNOA del
IGN (EPSG:25830, 454190, 4467840, 454575, 4468290; 3 px/m). Se dibujan
una pista ocre, la superficie verde contigua, la pista azul con sus líneas,
ambos vasos de piscina (rectangular y curvo), el borde claro y la explanada.
Los materiales y marcas son propios y aproximados; no se incluye la imagen
de referencia. No se afirma el nombre del recinto, su horario ni si es público.

Se sigue el relieve de la malla renderizada. Las líneas van en capas muy
próximas sobre sus superficies; los vasos son superficies visuales horizontales, al ras de un borde interpolado, no hay una
mecánica nueva de natación. Se aprovechan las trazas peatonales del mapa
(2425, 2429 y 2430 en el conjunto base), sin cambiar sus ejes, las colisiones,
las calzadas ni las alturas. Las copas estimadas se recortan para no tapar
los caminos ni las pistas. No se añadieron vallas no verificadas ni puertas.

`pruebas/recinto-alamos-v106.cjs` prueba superficies, caminos, exclusión de
tráfico y regresión de arranque, adosados y carril bici. HTML offline de
escritorio y móvil y distribución estática sin publicar.
