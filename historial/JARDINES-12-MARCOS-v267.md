# 0.267 — Follaje residencial en 12 marcos

Se muestrea vegetación oscura visible en PNOA, únicamente sobre
piezas de suelo exterior de parcelas ya verificadas (hasta 0.263).
Las copas, alturas y formas son representativas y no corresponden a
un censo botánico, ni se afirma especie. No se incluyen las ortofotos
originales, datos de titulares, accesos o interiores.

1.253 candidatos iniciales: se excluyen 619 por radio/seguridad,
superposición entre plantas o proximidad a una división. El resultado
real es **634 formas** (401 arbustos y 233 árboles representativos:
165 copas redondas y 68 erguidas) en 12 grupos de ortofotos.
La vegetación usa tres geometrías instanciadas con 40 mosaicos
y 114 mallas. No se añaden colisionadores.

PC y móvil emulado: los resultados de la auditoría nueva son
exactamente iguales, 634 raíces y muestras de suelo, 8.242 muestras
de radio y 1.501 componentes de follaje sin fallo ni conflicto con
calzadas, edificios, divisiones o plantas anteriores. Las cuatro
capas previas (3.876 formas) conservan sus hashes íntegros.
No se modifica el contador de ajustes estructurales 9.708/15.520.

Regresión de parcelas 0.266 y de cubiertas 0.265: salidas reales
idénticas PC y móvil, incluidos 64.765 rayos de parcelas nuevas,
357.720 rayos previos de cubierta, 20.824 modernos, 8.839 bordes,
y 1.344 colores. HTML móvil 5.028.290 B.

12 flujos exactos en nativo, WASM y fallback JS; ocho malformados
rechazados. Prueba móvil normal en horizontal y vertical: mapa,
teletransporte y conducción táctil (2,700 m, giro 0,103 rad),
sin fallos ni red externa.
