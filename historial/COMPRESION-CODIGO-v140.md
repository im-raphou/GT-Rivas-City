# 0.140: margen para seguir desarrollando la edición móvil autónoma

Se conserva todo el contenido de la 0.139. La distribución pasa de 5.218.093 a
4.698.461 bytes (519.632 bytes menos, aproximadamente un 10%). Espacio restante
respecto de 5 MiB: 544.419 bytes, frente a los 24.787 anteriores.

No se reduce resolución, distancia de visión, número de objetos, modelos,
precisión de cartografía ni física. La edición de escritorio y el sitio web
son idénticos salvo las etiquetas de versión.

## Implementación

El código modular permanece tal cual; al compilar móvil se empaqueta el mismo
bloque JS de 1.043.033 bytes, ya transformado para el HUD móvil, en gzip/base64
de 523.008 caracteres. El diccionario de datos anterior se mantiene separado.
El cargador usa DecompressionStream y Response.text(), igual que el motor
Three.js, y un script clásico local con textContent. No añade solicitudes de
red ni usa eval o Function. Los scripts comparten los datos de mapa y el
cargador espera tanto el motor como loadGame antes de iniciar la escena.
Necesita un navegador actualizado con WebGL y DecompressionStream.

## Reproducción

```sh
python build_html.py --movil
python build_html.py --movil --qa-expandido --salida /tmp/rivas-qa.html
python pruebas/compresion-codigo-v140.py ../rivas-v139-norte /tmp/rivas-qa.html
```

La ruta QA expandida es idéntica a la 0.139 salvo etiqueta de versión. Las
pruebas que usan `instrumentar-html.cjs` descomprimen el bloque, insertan sus
hooks y vuelven a comprimirlo en memoria, conservando el cargador real.
Las pruebas históricas inline pueden ejecutarse sobre el build expandido.
El archivo distribuido debe regenerarse sin --qa-expandido.

No se publica esta versión en GitHub ni se levanta el servidor online.

## Comprobaciones

- Roundtrip byte a byte (`pruebas/ROUNDTRIP-v140.json`): el build expandido
 coincide exactamente con la edición anterior salvo las dos etiquetas de
 versión. Se comprueba también escritorio, JS y páginas web.
- Prueba del HTML compacto real, sin instrumentar: emulación de iPhone
 13 en Chromium, horizontal 844×390 y vertical 390×844, mapa/módulos de
 navegación, desplazamiento de 2,31 m y giro de 0,0453 rad mientras se
 acelera. Sin errores ni solicitudes HTTP externas. No se ha probado
 Safari ni un iPhone físico.
- Comparación serial AB/BA CPU hasta escena lista (no mide FPS):
   - 0.139 16,104 s vs 0.140 16,874 s.
   - 0.140 17,095 s vs 0.139 18,070 s.
   - Mediana 17,087 s antes frente a 16,985 s después. Efecto pequeño e
     inconsistente, no se declara una mejora de tiempo de carga.
   - 1348 buffers de calzada, 7641 objetos directos de escena; geometría,
     transformaciones, instancias, atlas, mapa de contacto y colisiones con
     SHA256 idénticos en el par instrumentado.
- Regresión de 0.139 sobre 0.140 compacta: 5628/5628 puntos de cubierta
 con volumen y 766/766 de tono, 6394 en colisión original, sin fallos
 de material ni huecos. Hash de colisiones
 cc9df887f88854d26827aceb7fc6b229ebed5cea9707778c5f5c81654ef30bab.
- Regresión vial 0.138 sobre el compacto: asfalto sin rayos enterrados,
  aparcamientos y aceras conservados, vuelta de Logroño y tres subidas
  de bordillo sin bloqueos. Resultados completos en
  `pruebas/REGRESION-VIALES-v140.json`.
