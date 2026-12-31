# Piloto de subdivisión de edificios, descartado

440→240 m en los dos agrupadores de fachadas/cubiertas de la expansión.
Las 433.497 caras (277.960 muros y 155.537 cubiertas) con todos sus
atributos float32, las demás geometrías y las colisiones son idénticas.
Se pasa de 150 a 372 mallas de edificios de expansión. En emulación
móvil serial A-B-B-A, las llamadas totales aumentaron 1,16–7,99% y
los triángulos se redujeron solo 0,20–0,70%. Arranque medio
55,90→54,24s (A60,50/51,31 y B54,14/54,33), no repetible como mejora
atribuible al cambio. No se integra; se conservan los lotes de 440 m
de 0.229: no hay beneficio gráfico claro. Sin afirmación FPS.
