# 0.271 — Huellas y volúmenes residenciales a partir de Catastro

Se revisan nueve marcos de ortofoto PNOA, incluidos Guillermina Medrano /
Rosario Sánchez Mora, Salamanca, Catalpas / Boros, Jara / Lavanda,
Hierbabuena / Primavera / Petunia, Musgo / Tomillo / Tulipán,
Miguel Gila / Camilo José Cela / Fernando Trueba / Panoramix / Obélix,
Pilar Miró / Astérix y Lago Garda / Miralrío.

35 huellas residenciales de Catastro INSPIRE (BU), con 167 cuerpos
diferenciados por partes del edificio; 12 elementos antes clasificados
como bloques pasan a representarse como viviendas de tipo casa.
Se conservan los colores específicos de 10 estructuras.
La huella del edificio se sustituye por su contorno cartográfico,
no solamente por una intersección con el contorno anterior. Se cuantiza
al centímetro por el formato actual del juego: diferencia máxima
0,427 m² por huella y no superior al 0,2 %. Alturas representativas
basadas en plantas de Catastro; las imágenes contrastan las formas,
no certifican cada altura, textura o fachada.

El filtro exige correspondencia unívoca, solape bilateral de al menos
85 %, cobertura de las partes de al menos 98,5 % y ausencia de conflicto
con otros edificios y vías. De los 46 candidatos seleccionados inicialmente,
11 se retiraron al detectar una regresión de cubiertas vecinas en
la prueba real. Se mantiene la misma prueba, sin relajarla.

Auditoría real en escritorio y móvil emulado: los 35 edificios tienen
exactamente un contorno de colisión, y los 15.989 restantes conservan
su huella y orden normalizados. 1.816/1.816 rayos de nueva cubierta,
2.859/2.859 de pared y 884/884 de pared superior coinciden con la geometría
esperada; sin invasiones de calzada. Se conservan las 357.720 pruebas de
cubierta previa, 20.824 de azoteas modernas, 8.839 de pretiles y la
paleta de 1.344 cuerpos contrastados. Cinco capas vegetales anteriores
y 191 piezas de setos mantienen sus matrices y colores exactos.

Fuente: Dirección General del Catastro, INSPIRE BU; IGN PNOA (CC BY 4.0).
No incluye ortofotos brutas ni datos de titulares o accesos privados.

Contador de ajustes estructurales del modelo: 9.743 de 15.520 (62,78 %).
No equivale a porcentaje de copia exacta ni a porcentaje de finalización
de la beta.

Regresión completa de parcelas: resultados idénticos entre PC y móvil,
64.765 muestras de suelo y 2.177 divisiones previas visibles;
239.433 comprobaciones de vértices sin cruces de edificios,
vías o paisaje previo. No se modifican las parcelas anteriores.
Compresión: 12 flujos reconstruidos byte a byte por el decodificador
nativo y por navegador (8 LZMA y 4 Zstd, WASM y fallback JS),
ocho tramas inválidas rechazadas. HTML móvil 5.042.365 B.
Prueba móvil normal (sin instrumentación): modos horizontal/vertical,
menú, mapa, teletransporte y conducción táctil; recorrido 2,380 m,
giro 0,104 rad, sin errores ni peticiones externas.
