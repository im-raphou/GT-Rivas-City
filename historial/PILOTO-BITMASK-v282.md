# Piloto 0.282 descartado

Se evaluó sustituir las matrices temporales de predicados espaciales
de las superficies verdes por máscaras de siete bits. Las 128
combinaciones posibles (768 comprobaciones) y las cuatro escenas
reales preservan exactamente la geometría, los materiales, las
texturas, los datos de contacto y los colisionadores anteriores.

Ensayo ABBA aislado (Chromium, iPhone 13 emulado, 844×390):
mundo preparado A 54,192/60,578 s; B 56,738/55,894 s. Media A
57,385 s y B 56,316 s (−1,86 %), pero ambos B son más lentos que
el primer A: no hay mejora reproducible frente a la variabilidad
de la prueba. Además, la fase verde tardía sube de 1,968 a 2,117 s.
Se descarta el código del piloto y se mantiene la implementación
probada de 0.281; no se atribuye mejora de FPS o arranque.

Las cuatro escenas tienen 10.960 objetos / 9.876 geometrías e
idéntico hash d3932498601ee904036192a40a5e4ebab2212661b475ec4f53f701d9c3f621cf.
Colisiones 75ec9affd16fb00963fc8bfab866b5ebcd1d2fc73bbf3510da777c7c1ce5d545.
