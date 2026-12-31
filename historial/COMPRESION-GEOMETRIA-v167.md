# 0.167 · Compresión reversible GEO1 de geometría móvil

El HTML autónomo de móvil pesa 3.987.507 B frente a 4.850.994 B de
la 0.166: ahorro 863.487 B (17,8%). Margen bajo 5 MiB: 1.255.373 B.
Se conservan los 522.828 valores RLF1 del relieve y el resto de datos.

GEO1 separa el JSON de metadatos de los puntos de los caminos,
edificios y superficies de sector/expansion, y codifica diferencias
enteras de centímetros con zigzag/varints, después gzip.
No se redondean los datos originales: se comprueba que cada
coordenada sea representable exactamente antes de codificarla.
No cambian orden, IDs, propiedades ni las referencias construidas
por el juego. No se modifican los formatos de escritorio o web.

- Sector: 107.653 puntos, 13.060 filas; gzip 887.749 → 585.073 B.
- Expansion: 115.503 puntos, 11.618 filas; gzip 755.598 → 409.152 B.
- 223.156 puntos totales, 24.678 filas; los JSON reconstruidos
  coinciden byte a byte tras JSON.stringify con los originales.
- Los otros datasets, el componente Three.js, ortofoto y JS
  empaquetado del juego mantienen sus bytes. Escritorio idéntico
  salvo el rótulo de versión; JS web idéntico.
- 10 entradas dañadas rechazadas por el decodificador.

## Prueba de escena

Comparación de la propia edición móvil cargada (Chromium móvil emulado).
Los hashes del mundo renderizado, mallas, instancias, atlas, contactos
y colisiones coinciden con 0.166. 8.411 objetos y 8.090 geometrías;
hash de mallas a0e6bf4744bb4934c8c9338034bf83c32a26e596631c041e7af6d60fef678b59.
Las cuatro mediciones de carga resultaron variables: 402,9/355,0 ms
de lectura anterior, 350,5/757,5 ms nueva; preparación completa
25,8/29,7 s frente a 30,2/35,5 s en el entorno de prueba compartido.
No se afirma una mejora del tiempo de inicio, ni de FPS. El ahorro
demostrado es de bytes de descarga, con toda la geometría intacta.

Regeneración: `python build_html.py --movil`. Código del formato
`build_html.py` y `src/app/carga-geometria-movil.js`; pruebas
`pruebas/compresion-geometria-v167.cjs` y
`pruebas/perfil-geometria-v167.cjs`.
