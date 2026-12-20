# 0.48 privada · manzana adicional y entorno peatonal

Ampliación de la fase inicial de Pablo Iglesias. Las nuevas viviendas deben conservar los contornos y niveles cartográficos, no interpretarse como fachadas medidas puerta a puerta. La calle de Zeus y su piloto de acabados permanecen como en la 0.47.

## Presupuesto del HTML de móvil

La ortofoto `pnoa-mobile.jpg`, exclusiva del modo FOTO del minimapa móvil, se vuelve a derivar de la misma ortofoto IGN completa. Tiene 486 × 648 px frente a los 540 × 720 anteriores, JPEG progresivo de 76.633 bytes, sin recorte y con igual proporción. No cambia la ortofoto de escritorio ni los modelos de terreno, texturas, calles, mallas, colisiones o precisión del mapa. El render del mapa usa las dimensiones reales de la imagen para ajustar su extensión cartográfica.

Reproducción desde la raíz con Pillow: abrir `assets/ortofoto/pnoa.jpg` en RGB; reducir con Lanczos a (486,648); escribir JPEG con `quality=62, optimize=True, progressive=True`. Esta reducción no se aplica al render de la ciudad.

## Tridente de alcance

- [Ficha de PI-03](PABLO-PI03.md): seis edificios por huella y nivel de base, galerías, ventanas esquemáticas y veinte remates contenidos en la huella, sin nuevas colisiones.
- Enlaces peatonales basados en [w1495605441](https://www.openstreetmap.org/way/1495605441) y [w669089582](https://www.openstreetmap.org/way/669089582), con acabados no medidos y recortes conservadores para no pisar la calzada, bordillos preexistentes, huellas, vallados o cortes del terreno. Vinculan zonas del entorno de Zeus y Selene/Orfeo; no habilitan un nuevo cruce de vía ni una entrada privada.
- Franja verde mapeada [w1559317283](https://www.openstreetmap.org/way/1559317283), frente al ámbito de Rivas Centro. Es una representación aproximada de la superficie etiquetada como césped, no un levantamiento de especies. No se duplican los árboles o los caminos del parque ya modelado.

## Pruebas

```sh
python build_html.py
python build_html.py --movil
python build_html.py --web
node --check docs/assets/juego.js
node pruebas/pablo-pi03.cjs
node pruebas/pi-public-ground.cjs
node pruebas/ruta-bambu-trafico.cjs
node pruebas/render-piloto.cjs
node pruebas/foto-minimapa-movil.cjs
```

Las medidas de áreas describen cobertura de materiales en el juego, no cambios a los recorridos o medidas de obra. Las pruebas táctiles se hacen con un perfil simulado; no se han medido FPS ni temperatura en un iPhone real.

Los recortes representan 256,78 m² de acabados de camino (168,14 m² en el enlace oeste, 88,64 m² en el enlace este) y 89,56 m² de franja verde. Se verificaron 5.203 centros de triángulos sin solapamiento con la calzada o el bordillo existente. El sombreado y las cotas físicas de la 0.47 no se recalculan aquí.

La ruta Futura → parking → Bambú se completó dos veces sin choques. Las 18 muestras exteriores de PI-03 son transitables y los 20 casetones quedan dentro de las huellas. El minimapa móvil emulado alternó la foto y el mapa sin errores, y el HTML final pesa 5.219.997 bytes (22.883 bajo 5 MiB). La aplicación de este límite no equivale a una medición de rendimiento.
