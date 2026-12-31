# 0.260 · Ampliación de parcelas y cuerpos superiores
Fuentes IGN PNOA, Catastro CP y BU. Marcos 454800-4467600,
454800-4468800, 454800-4469400 y 455400-4466400 (Eucaliptos,
Encina Verde, Almendros, Tablas de Daimiel, Paseo de las
Provincias, Picos de Urbión/Agatha Christie, avenidas de
Pilar Miró, Ángel Saavedra y Pablo Iglesias). Los nombres
indican zonas públicas, no viviendas individuales.
Tras revisar 556 candidatos CP, se excluyeron los conflictos
con el paisaje anterior y 14 parcelas de una zona en obras
visible en la ortofoto. Recalcular tras exclusiones y
unificar guardas de los cuatro marcos: 493 parcelas, 696
piezas, 90.533,998 m² candidatos. 527 segmentos de división
común (5.193,175 m); se dejan sin cierre 1.637 segmentos de
borde exterior. No se inventan accesos, cierres privados
ni instalaciones. Colores representativos de la ortofoto.

PC: 67.538/67.538 muestras de patio y 90.531,275 m² visibles,
2.357/2.357 muestras de divisiones comunes; 251.364 vértices
y 86.841 puntos de ejes viales, cero conflictos de edificios,
vías, paisaje, olivar o terreno. Todos los buffers previos,
2.073.470 muestras de suelo y 111.932 de lindes, cuatro capas
de jardín (3.876 formas) y colisionadores idénticos.

Se amplía el método de cuerpos superiores de 0.259:
311 huellas candidatas de una planta, 40 padres DGC únicos,
14 candidatas geométricas. Se excluyeron tres de ellas por
incertidumbre visual, y una adicional durante regresión
real: su cuerpo nuevo reemplazaba el tono de cubierta
previo explícitamente validado. Se conserva ese edificio
exactamente como estaba, en vez de eliminar la prueba.
10 cuerpos superiores restantes (1 sector, 9 expansión),
20 piezas, 336,764 m² de planta superior contrastada,
huellas antiguas intactas. En las zonas no verificadas
se mantiene el perfil de planta baja. Áreas públicas:
Saja, Garajonay, Enebro, Tablas de Daimiel, avenida de los
Almendros, Eucaliptos y Gredos. Alturas estimadas mediante
plantas, no medición exacta ni reconstrucción de interiores.
Prueba PC corregida: 450/450 rayos de techo y 183/183 de
paredes superiores (10 edificios), 662/662 paredes de
anillos anteriores, y 357.720/357.720 rayos de estructuras
previas. Todos los tonos de cubierta anteriores (1.344)
observados, cero colisiones distintas.
La regresión estructural móvil emulada coincide exactamente
con escritorio: 450/450 rayos de techo y 183/183 de paredes
superiores, 10/10 edificios, 357.720/357.720 rayos previos.
No se modifica el tono anteriormente confirmado que había
producido la primera discrepancia.
La auditoría móvil emulada de parcelas coincide byte a byte
con escritorio: 67.538/67.538 muestras de patio y 2.357/2.357
muestras de divisiones comunes; todas las guardas previas y
matrices/colores de jardín conservadas. Nueva cuenta de
estructuras específicas: 9.657/15.520 (62,22 %), no es
el porcentaje de beta acabada. Fuentes [DGC INSPIRE](https://www.catastro.hacienda.gob.es/webinspire/)
y [IGN PNOA](https://www.ign.es/wms-inspire/pnoa-ma). Sin
datos originales de propietarios, referencias identificativas,
ortofotos ni información de acceso.

### Prueba final del HTML móvil sin instrumentar

- Navegación en 844×390 y 390×844, apertura/cierre y ampliación del mapa, teletransporte, conducción táctil 2,34 m y giro 0,1028 rad; cero errores o peticiones externas.
- Transporte: 12 flujos decodificados byte a byte (8 LZMA, 4 Zstd), nativo, WASM y fallback JS; 8 flujos malformados rechazados. HTML móvil 5.140.872 B, margen 102.008 B respecto de 5 MiB.
