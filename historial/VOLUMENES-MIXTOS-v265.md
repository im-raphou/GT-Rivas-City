# 0.265 — Volúmenes residenciales a distintas alturas

Cruce directo de partes de edificios DGC INSPIRE BU, con ortofotos
IGN/PNOA. Se respeta la huella ya existente, sin alterar calle ni
colisionador. Los niveles no equivalen a alturas medidas en metros:
se aplica la altura representativa por planta del perfil existente.
No se reconstruyen ventanas, materiales ni accesos a partir de
información no visible.

Del conjunto inicial de 64 candidatos se conservaron 42 compatibles
con evidencia aérea y un cuerpo superior adicional de 58,173 m²
verificado previamente. Dos se descartaron tras la primera prueba
real: una comprobación de pared falló y dos muestras de eje viario
intersectaban otra huella ya existente. Los 41 restantes, 33 del
sector central y 8 de la expansión, comprenden 152 cuerpos y
conservan 15 colores de cubierta anteriormente verificados.

Entornos: calles de la Azalea, Lirio, Camelia, Plaza del Arándano,
Olmos, Sauces, Manuel de Falla, Enrique Granados, Rosa Chacel,
Francisco Ayala, Luis Mateo Díez, Manuel Vázquez Montalbán,
Valladolid, La Coruña, Ópera, Jilgueros y Picos de Europa.
Las calles son referencias de ubicación próximas, no direcciones
de las viviendas. No se distribuye cartografía original.

Pruebas reales de PC: 2.188 rayos de techo.
2.926 de pared. 1.027 de saltos de altura.
sin fallos; cero conflictos de eje viario y colisionador.
357.720 rayos de cubierta anteriores. 20.824 de cubiertas modernas.
8.839 de bordes y 1.344 colores previos conservados.

La cifra de estructuras con algún ajuste específico asciende a
9.708 / 15.520 (62,55%), no porcentaje total de beta ni de exactitud
visual.

PC y móvil emulado: las tres pruebas completas de volúmenes generan
exactamente la misma salida. 1.398 buffers de parcelas, 2.268.042
muestras de terreno, 118.570 divisiones, cuatro capas de vegetación
y colisiones iguales bit a bit a 0.264.

12 flujos reconstruidos byte a byte; nativo, WASM y fallback JS;
ocho entradas malformadas rechazadas. HTML móvil 4.973.597 B.
Prueba sin instrumentar: paisaje y vertical, mapa/teletransporte/
conducción táctil (2,700 m, giro 0,126 rad); sin errores ni red externa.
