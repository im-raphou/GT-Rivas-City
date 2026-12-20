# Rivas 0.41: comprobaciones de la versión privada

- `python build_html.py` genera el HTML autónomo para ordenador.
- `python build_html.py --movil` genera el autónomo móvil.
- `python build_html.py --web` regenera `docs`. No lo publica.
- `node pruebas/mando.cjs` prueba en Chromium, con un mando estándar simulado por Gamepad API, la zona muerta, movimiento, mirada, cambio a conducción, acelerador progresivo, dirección, freno de mano, desconexión y continuidad del teclado. No sustituye una prueba con mando físico.
- `node pruebas/plaza-pavimento.cjs` prueba la geometría del pavimento, sus recortes, el mobiliario con huella sólida y la salida a pie del parking hasta Bambú.
- `python pruebas/metro-pueblo.py` prueba ambos recorridos de acceso a los andenes, frenado, parada, visibilidad y salida de los trenes en ambas vías. No simula billetes, embarque ni horarios reales.
- `node pruebas/ruta-bambu-trafico.cjs` repite en Chromium la ruta guiada hacia Bambú con tráfico.
- `node pruebas/movil.cjs` verifica el menú táctil, mapa y conducción multitáctil con un móvil emulado.

Las pruebas web requieren Playwright y Chromium instalado. Se puede pasar `CHROMIUM` para usar un ejecutable concreto. Para pruebas de Node, configura `NODE_PATH` si Playwright está instalado fuera del proyecto.
