# Tráfico local de Fundición

Circuito de unos 642 m en calles públicas, de sentido compatible con OSM:
[Madera](https://www.openstreetmap.org/way/32683576),
[Electrodo](https://www.openstreetmap.org/way/195443018),
[Carretilla](https://www.openstreetmap.org/way/30111486) y
[Fundición](https://www.openstreetmap.org/way/894686340).
Datos © OpenStreetMap contributors (ODbL).
El diseño simulado no añade circulación al aparcamiento ni pretende
reproducir su volumen real. Si cambian las calles, revisa los sentidos y los
giros antes de regenerar la ruta.

Las comprobaciones de estación muestrean la calzada y las barreras; el motor
frena ante un jugador en el mismo nivel. No se asigna interacción de
colisión a un coche a distinta altura y el vehículo reanuda tras despejarse.
El escenario de proximidad es deliberado y no garantiza que el encuentro
ocurra en cada partida.

Prueba de integración: `node pruebas/ruta-bambu-trafico.cjs` después de
`python build_html.py`. Ejecuta el motor de conducción y los pasos de tráfico
con un reloj controlado. La parte de a pie prueba colisiones y acceso a
Bambú; no avanza tráfico durante esa segunda fase.
