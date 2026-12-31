# 0.276 — Consultas espaciales equivalentes durante el arranque

El perfil diagnóstico de 0.274 encuentra los entornos verdes previos
y las parcelas como fases principales de creación de escena. Se
eliminan consultas redundantes de calzada y bordillo; los índices de
calzada y colisión usan claves numéricas inyectivas en celdas acotadas
y conservan el método de texto fuera de ese rango. La distancia al
segmento usa comparación cuadrática únicamente cuando su diferencia
es suficientemente amplia; el caso cercano al umbral, no finito o
diminuto conserva la comparación original Math.hypot. Se elimina
desestructuración innecesaria en la prueba de punto en polígono.
No se cambian geometría, clasificación, tolerancias de contacto ni
física de vehículos.

1.620.000 comparaciones de distancia booleanas iguales a la función
original, 900.000 cercanas al umbral. La geometría y los materiales
renderizados en Chromium móvil emulado conservan exactamente todos
los hashes, 10.857 objetos, 9.773 geometrías, matrices de instancias,
atlas, relieve, contacto, colisiones y carreteras. Se compara el
estado normal sin activar las muestras diagnósticas.

## Medición controlada A–B–B–A
Chromium, emulación iPhone 13, pantalla 844×390, mismo equipo y
archivo local, sin trabajos de cálculo/construcción simultáneos
durante las cuatro cargas. El primer A terminó y registró su prueba
completa; se corrigió una aserción antigua del arnés que esperaba
muestras diagnósticas en modo normal antes de continuar B–B–A.
No se repite selectivamente un tiempo ni se elimina una carga.

| Fase | A (0.274) media | B (0.276) media | Variación |
|---|---:|---:|---:|
| Mundo preparado | 56,246 s | 51,014 s | −9,30 % |
| Entornos verdes previos | 12,922 s | 8,459 s | −34,54 % |
| Parcelas | 12,007 s | 10,923 s | −9,03 % |
| Jardines residenciales | 2,596 s | 3,298 s | +27,04 % |

A: 54,693/57,800 s; B: 50,068/51,960 s. La mejora total se
reproduce en las dos cargas B pese a la regresión local de la
fase de jardines. No es una medición de FPS ni una garantía
para un móvil físico o el Vector. Memoria JS retenida comparable;
no se afirma una reducción importante. El piloto 0.272 no se
incorpora.

La escena en modo móvil tiene hash
48924214b1c1e13d45b13b3ea2ad496dc7b81aaa05c22f59b39fdc58dfff1108,
y colisionadores
75ec9affd16fb00963fc8bfab866b5ebcd1d2fc73bbf3510da777c7c1ce5d545.
La base 0.274 tiene los mismos valores. Se mantienen los
9.743 de 15.520 elementos con ajustes específicos.

Escritorio: comparación completa exactamente igual (10.858 objetos,
9.774 geometrías). Hash de escena
27373a69e891388f341f46fbb92e04138e3eee97c7eb93f57cc1dc382e414863.
Además se contrastaron 257.484 puntos reales de ejes viales, bordes y
esquinas de colisionadores con respuestas de calzada direccional,
bordillo, altura de rueda, bloqueo y colisión de caminante/coche
idénticas a 0.274, y lista de aceras idéntica (SHA-256 de respuestas
97eff213cad38c5f8f0fa00356929e7343b26f2fbfbc26d243f3c55eaf563e76).
Los tiempos PC no se reportan porque coincidió una compilación de
otro candidato durante la prueba de equivalencia.
Codec nativo, WASM y fallback JS comprueban los 12 flujos exactos,
con ocho entradas inválidas rechazadas en navegador. Móvil normal:
horizontal/vertical, mapa ampliado, teletransporte y conducción táctil
2,700 m con giro 0,103 rad; sin errores ni peticiones externas.
HTML móvil 5.054.773 B, escritorio 17.510.260 B.
