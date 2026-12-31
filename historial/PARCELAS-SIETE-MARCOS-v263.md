# 0.263 — Parcelas de siete sectores y tonos de cubiertas

Se revisaron 645 parcelas candidatas de Catastro INSPIRE CP con
ortofotos IGN PNOA de siete marcos; una se aplazó por incertidumbre
en una esquina próxima a obra, diez se excluyeron al intersectar
paisaje anterior. Se recalculó la topología de 634 parcelas,
887 piezas y 895 segmentos compartidos (9.574,573 m); se dejan los
bordes exteriores sin cierre inventado. Áreas públicas aproximadas:
Haya, Petunia, Hierbabuena, Primavera; Ópera, Chopera, Naranjos;
Océano Atlántico, Índico, Antártico y Ártico; Azalea, Jara, Lavanda;
Guadalajara, Ávila, Cañadas; Zarzuela, Jazmín, Partija; Acacias,
Fresno y César Manrique. No se atribuye acceso ni dirección de
viviendas individuales.

PC corregido: 161.737,717 m² visibles, 127.034/127.034 muestras de
suelo, 4.281/4.281 muestras de división, 159.129 puntos de eje vial
y 468.900 vértices sin conflicto. Se mantienen exactamente los
buffers anteriores, 2.141.008 muestras de suelo y 114.289 de
división y el hash de colisionadores. Un candidato de jardín
previamente descartado habría pasado a ser elegible tras ampliar
parcelas: se fija el límite del ámbito de parcela anteriormente
verificado para las tres capas existentes de jardín; nueva
vegetación deberá añadirse como nueva capa. Las cuatro capas
anteriores y sus 3.876 formas vuelven a coincidir bit a bit.
No se alteran calzadas, terreno o colisiones.

Se revisaron cubiertas oscuras del grupo moderno de Provincias /
Arco Iris (marco 454800-4469400), con máscara interior erosionada y
dominancia de píxeles oscuros neutros de al menos 80%. Se excluyen
sombras, teja marrón, placas solares y materiales ambiguos tras
revisión visual. Una de 32 superficies preseleccionadas resultó
oculta bajo otro tejado en el raycast de la edición anterior;
se conserva sin alterar el tono. Las 31 superficies restantes
reciben tono grafito orientativo (no textura ni medición exacta).
486/486 muestras de cubierta válidas antes y después en PC; los
hashes de 150 mallas de tejado y pared (atributos de forma y
colores de pared, excluido solo el color de tejado intencional)
son idénticos. No cambia la geometría ni el recuento estructural.

Fuentes: [Catastro INSPIRE](https://www.catastro.hacienda.gob.es/webinspire/)
y [IGN PNOA](https://www.ign.es/wms-inspire/pnoa-ma). Sin datos
de titulares, referencias catastrales identificativas, ortofotos
originales, accesos, seguridad ni interiores.
Cifra de estructuras específicas continúa en 9.667 / 15.520
(62,29 %, no porcentaje total de beta).

PC y móvil emulado coinciden exactamente en la auditoría de
parcelas, 486/486 muestras de tono, 357.720/357.720 rayos anteriores,
20.824/20.824 rayos de techo moderno y 8.839/8.839 de bordes; los
1.344 tonos de cubierta anteriores se conservan. Transporte: 12
flujos exactos nativo, WASM y fallback JS, ocho tramas inválidas
rechazadas. Juego móvil sin instrumentar: paisaje 844×390 y vertical
390×844, apertura/cierre/ampliación de mapa, teletransporte y
conducción táctil (2,30 m y giro 0,082 rad), sin errores ni red
externa. HTML móvil 5.219.284 B, margen 23.596 B frente a 5 MiB.
