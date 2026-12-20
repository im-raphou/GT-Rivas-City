# Auditoría estática de vías · 0.58

Ejecutar desde el proyecto: `python pruebas/audit_red_v058.py . -o pruebas/RED-v058.json`. Usa sólo la biblioteca estándar de Python y los cuatro archivos del prototipo.

- Red motorizada: **391,223 km de ejes**, 320,924 km locales y 70,298 km principales, 17.139 segmentos no duplicados en 2.956 filas. No es kilometraje oficial municipal: es toda la extensión cargada y cuenta por separado calzadas distintas, incluidas las de borde de mapa.
- Otras trazas cartográficas: 386,680 km peatonales o ciclistas y 86,574 km de pistas; no se suman a la red motorizada ni demuestran que se hayan pavimentado.
- Revisión automatizada: 41.317 muestras de pendiente sobre la cartografía de elevación base. 68 filas candidatas con pendientes del MDE ≥18% en al menos un subtramo (1,134 km combinados, ~0,29% de los ejes motorizados). Intervalo hasta 12 m; se saltan intervalos menores de 2 m por sensibilidad al ruido. 18% sólo es umbral de triaje para esta simulación.
- Prioridad para comprobar al volante y separar falsos positivos: avenida David Gistau (41,15%, x −2311,81 / z −1829,52); calle José Saramago (36,88%, 702,32 / 369,68); avenida Francisco de Quevedo (35,50%, 1527,33 / 993,26). También figuran vías de borde y pasos potencialmente a distinto nivel: el perfil de terreno no es el de la calzada. No suavizar estos puntos sin mirar primero su geometría de carretera y colisión en juego.
- Esto no afirma que todas las calles sean transitables ni comprueba dibujo de asfalto, cruces, señales, dirección, volúmenes o física. Las pruebas de conducción y capturas se documentan aparte.
