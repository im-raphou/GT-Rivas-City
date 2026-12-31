# 0.179 · Transporte móvil PLT3

El archivo de parcelas compacto v2 encerraba bytes binarios codificados
en Base64 dentro de JSON, antes de comprimirlo y volver a codificarlo.
PLT3 elimina ese envoltorio intermedio en la edición móvil y codifica
las referencias a los comienzos de arista como diferencias. Se mantiene
la trama de puntos original a precisión milimétrica y el orden exacto
de parcelas y aristas. La edición de escritorio y el sitio web mantienen
el contenedor v2, compatible con el nuevo lector.

- 440.373 puntos únicos, 5.508 parcelas y 18.183 aristas.
- Tamaño móvil: 5.064.908 → 4.862.965 B (−201.943 B, −3,99%).
- Bloque de transporte de parcelas: 1.029.604 → 826.980 caracteres.
- Margen bajo 5 MiB: 379.915 B.
- Igualdad exacta de parcelas y aristas: SHA-256
  f0a872d79b7d447e4ae5928ffe505d314484fa6e8b1e982bb32be73c17daef06.
- Se rechazan cuatro casos de transporte malformado; los demás datos
  comprimidos y la escena completa coinciden. En la prueba de Chromium
  móvil emulado, firma de mallas dc0334851b8b4ff3e9f112d4acff69d7ae7305c62aa85ed23caad91fbaa724f4,
  8.974 objetos y 8.608 geometrías, mismos atlas, terreno, carreteras,
  colisiones, estadísticas de parcelas y materiales por vértice.

No se atribuye una mejora garantizada de FPS o arranque total; se ha
ganado espacio para futuros datos. No hay cambio cartográfico ni visual.
