# 0.192 · Compresión CAD3

Optimización exclusivamente de transporte para móvil. El diccionario
de puntos conserva las coordenadas de cinco decimales originales. Los
cocientes y restos enteros a escala 1.000 se almacenan en flujos separados
para reducir la dispersión de los dígitos de baja precisión. El decodificador
acepta CAD1, CAD2 y CAD3, preserva el orden de los cuerpos y reproduce
exactamente cada punto, sin pérdida ni simplificación. Ningún edificio,
calle, parcela, textura o colisión se vuelve a modelar.

El bloque gzip catastral baja de 1.132.897 a 1.027.515 bytes (-105.382 B).
HTML móvil final: 5.077.207 → 4.946.114 bytes (-131.093 B; -2,58%);
296.766 B de margen respecto a 5 MiB. No se afirma una mejora de
FPS ni una reducción de carga total sin medirla repetidamente.
La edición escritorio es byte por byte idéntica a 0.191 salvo los
dos textos de versión. Las URLs de Pages siguen en 0.150+menú;
este lanzamiento no se ha publicado.

`pruebas/compresion-cad3-v192.cjs` verifica igualdad exacta de todo CAD2
decodificado, compatibilidad del lector con el formato anterior, y
rechazo de cinco casos de entrada malformada. Todos los otros
datasets son exactos. El transporte Base85 conserva sus 12 flujos
gzip byte a byte; 117 pruebas de navegador y 3 entradas inválidas.

Dos escenas móviles ejecutadas en Chromium, con instrumentación de prueba:
9.295 nodos de escena, 8.935 geometrías, matrices, atributos, atlas,
textura de calzada, relieve y colisiones con hashes idénticos.
Hash de geometría: 0b59e5a34fe56732cdfa0bb86cbaee9eeb4a135519451963c3f0f59b105e0453.
