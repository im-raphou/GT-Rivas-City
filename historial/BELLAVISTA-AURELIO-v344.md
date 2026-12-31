# v0.344 — Bellavista y conexión central de Aurelio Álvarez

## Bellavista
- Sustituido el volumen genérico por cinco cuerpos exteriores de altura diferenciada, aproximadamente 2.190 m² en planta. Las 18 partes catastrales se agrupan por nivel de cubierta. Alturas representativas de 4,5 a 14 m; acabado de cubierta aproximado a la ortofoto.
- El contorno de colisión usa la envolvente revisada del edificio. No se añadieron interiores ni accesos privados. La representación exterior no equivale a una reproducción exacta ventana por ventana.
- Fuentes: Catastro INSPIRE BU, municipio 28123; PNOA/IGN y MDSn histórico (CC BY 4.0). Fuente y muestras en inventario/CONTORNOS-MASA-BELLAVISTA-v344.json. No se redistribuyen fotografías originales.

## Aurelio Álvarez
- Conexión de las dos secciones anteriormente revisadas, con cinco bandas, calzada y mediana plana sin obstáculo físico.
- 3.043 triángulos horneados y 173 caras antiguas recortadas dentro de un ámbito aproximado de 240,44 m². No se alteró el grafo de circulación ni la topografía exterior.
- En los empalmes, una banda de respaldo de 6 mm bajo las superficies evita microfisuras por el redondeo de coordenadas Float32. No modifica la superficie de rodadura ni sus colisiones.
- Los pasos transversales de las calles laterales son un trabajo independiente pendiente de cotejo. No se han inventado pasos ni accesos.

## Comprobaciones
Los resultados de las pruebas se guardan en inventario al validar la versión. No se afirma una mejora de FPS ni de tiempo de carga sin una medición comparable.

Validación final: PC y móvil, 8.091 puntos de consulta de calzada, 141 juntas sin huecos, 3.043 triángulos de superficie y 588 de respaldo. Cuatro recorridos cruzando las secciones sin bloqueos ni vuelcos. Regresión completa de cubiertas, parcelas, jardines, Boras, pistas, aceras, rótulos y conducción anterior superada. El navegador móvil emulado también abrió menú y mapa, se teletransportó, aceleró y giró con controles táctiles; rotación de pantalla verificada. La emulación software tardó más de lo normal y fue necesario ampliar el tiempo de espera del test. No se afirma una mejora de rendimiento.
