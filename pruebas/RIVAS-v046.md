# Comprobación reproducible · 0.46 privada

Partir de la raíz del proyecto. Requiere Chromium/Playwright para las pruebas de navegación y Python 3 para compilar. Con Chromium fuera de la ruta habitual, definir `CHROMIUM` con la ruta al ejecutable.

```sh
python build_html.py
python build_html.py --movil
python build_html.py --web
node --check docs/assets/juego.js
node pruebas/pablo-adyacente.cjs
node pruebas/pablo-red.cjs
node pruebas/ruta-bambu-trafico.cjs
node pruebas/render-presupuesto.cjs
node pruebas/pablo-adyacente-ui.cjs
```

Las huellas se comparan con los objetos de colisión originales, no sólo con una captura. Los cuatro centros de sendero se muestrean cada dos metros o menos y el tapizado recorta calzada, huellas, huecos y aceras ya elevadas. Los datos no certifican que cada junta o material corresponda a la calle real.

La prueba de render fija tres cámaras, la luz y el perfil móvil. Las llamadas y triángulos resultantes incluyen lo cargado en escena y no reemplazan una prueba de velocidad y temperatura en un iPhone o Android real.

Resultado: cinco bloques, 20 módulos ajustados y 15 puntos exteriores libres; 145 muestras transitables en las nuevas sendas. Dos pruebas de Futura a Bambú por el parking sin contactos. El mapa y Godmode se probaron en escritorio y en emulación del iPhone 13 en horizontal sobre la copia de PI-02 antes de integrar la capa visual de losas. No se probó en teléfono físico.

Sobre la base 0.45, los tres encuadres emulados del juego final aumentan las llamadas de dibujo entre 0,9 % y 2,1 %, y los triángulos entre 0,6 % y 0,8 %; las cifras no equivalen a pérdida o mejora de FPS. El HTML móvil ocupa 5.229.737 bytes.
