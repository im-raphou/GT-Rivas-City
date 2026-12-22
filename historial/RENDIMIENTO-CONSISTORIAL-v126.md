# Carga inicial · pavimento Casa Consistorial / San Marcos

Agrupado con la optimización de Zarzuela. Un índice de solo 1,5 m por celda reduce las búsquedas de puntos próximos al pavimento existente de San Marcos. Solo se acota la búsqueda: conserva el radio de 0,31 m, el orden de los polígonos, las posiciones y las condiciones de exclusión originales. No modifica la fachada, el suelo de la plaza, la navegación ni los vehículos.

- `pruebas/PERFIL-v126-final.jsonl`: comparación alternada con la 0.125 en Chromium de escritorio, motor de dibujo desactivado; huellas de mallas, instancias, atlas y colisiones comprobadas fuera del cronómetro.
- `pruebas/RESULTADO-CONSISTORIAL-v126-ESCRITORIO.json` y `pruebas/RESULTADO-CONSISTORIAL-v126-MOVIL.json`: comprobación de plaza, tejado y colisiones en escritorio y móvil emulado.

| CPU durante la carga | Base 0.125 (dos pasadas) | 0.126 (dos pasadas) |
|---|---:|---:|
| Zarzuela | 1,474 / 1,819 s | 0,695 / 0,792 s |
| Casa Consistorial | 1,083 / 1,402 s | 0,333 / 0,355 s |
| Hasta escena preparada | 16,745 / 19,983 s | 16,792 / 18,235 s |

Las medianas de ambas fases juntas pasan de ~2,89 a ~1,09 s (−1,80 s). El tiempo total varió entre pasadas: mediana 18,364→17,514 s; una pareja quedó prácticamente empatada, por lo que no se promete una mejora global constante. No se han medido FPS ni tiempos en el portátil Vector. Coinciden huellas de mallas e instancias, tres atlas y colisiones con 0.125.
