# Carga inicial · consultas de caminos de Zarzuela

La comprobación de margen al preparar jardines y arbolado ya no recorre todos los segmentos de los paseos para cada muestra. Usa una cuadrícula local de 12 m y prueba la misma distancia punto-segmento, con cobertura para ambos márgenes anteriores (.20 y .53 m). No se cambia el material, la posición, el recorrido peatonal ni la geometría física.

La prueba alterna compilaciones (base/candidata, candidata/base) en Chromium nuevo y mide hasta que la escena está preparada, sin motor de dibujo activo. Verifica huellas de mallas, normales, instancias, atlas y obstáculos de colisión, fuera del cronómetro. Los tiempos no representan FPS ni rendimiento en el Vector.

| CPU hasta escena preparada | 0.125 | Candidata |
|---|---:|---:|
| Total, mediana de 2 | 18,857 s | 17,898 s |
| Zarzuela, mediana de 2 | 1,524 s | 0,785 s |

La reducción local es de 0,739 s (~48%); en el tiempo total de estas cuatro pasadas es de 0,959 s (~5%). Coinciden la geometría y normales de 1348 teselas de conducción, el resumen de 7598 objetos directos de escena, la huella de las mallas/instancias/transformaciones, el registro de colisiones y las huellas de los tres atlas examinados. No se afirma un aumento de FPS.
