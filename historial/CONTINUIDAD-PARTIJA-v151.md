# Continuidad del firme junto a los aparcamientos · 0.151

En la revisión de la 0.148/0.150 se veía una franja de terreno claro entre
la calzada y las superficies asfaltadas de aparcamiento. Se corrigió el
trazado del borde interior de las bandas de Doñana, Cazorla y Ordesa a
partir de la misma ortofoto IGN PNOA documentada en
[0.145](ENTORNO-PARTIJA-v145.md). Se mantiene el límite exterior anterior,
se rellena únicamente hacia la calzada donde las imagenes permiten ver
superficie continua y se conservan las zonas arboladas ambiguas de
Timanfaya. No se asignan plazas individuales ni derechos de uso.

El generador `tools/cartografia/partija_151.py` conserva la geometría
original de las huellas, ejes viales, rutas peatonales y parcelas.
La capa de aparcamiento solapa el borde del asfalto unos centímetros
para cubrir las juntas; usa el mismo color y shader de asfalto, con
subdivisión local más fina. Se respeta el perfil de bordillo y no se
amplia la red de circulación ni se alteran las colisiones.

Acceso: Mapa → PARTIJA · CAZORLA (Godmode para teletransporte).
La nueva prueba `pruebas/partija-continuidad-v151.cjs` mide cortes
transversales de la malla visible donde hay asfalto de aparcamiento a
4,6m del eje. El propio dominio de muestras cambia al ampliar las
bandas, por lo que los recuentos brutos no son un A/B de puntos idénticos.

## Comprobaciones

- Se dibujan 4.734,53 m² de superficie de parking/asfalto frente a
  3.674,38 m² anteriormente (+1.060,15 m²).
- Coinciden los 98 árboles, el terreno de estancia, las zonas verdes y
  las aceras previamente revisadas. 2.822 muestras de superficie pasan.
- Cortes transversales: 601/606 son continuos en toda la anchura
  muestreada; 12.107/12.120 puntos con asfalto (99,89 %). Restan trece
  muestras de borde sin cubrimiento; no se afirma una continuidad
  matemática completa. La geometría física es libre en los 606 cortes.
- 3.603 comprobaciones de calzada sin enterramientos, 1.702 puntos del
  eje sin intrusión, 464 rayos de tejado correctos. Recorrido de Cazorla
  de 177,40 m, hasta 27,86 km/h, sin contactos ni saltos.
- El hash de colisiones se conserva. Comparación de ambas ediciones
  Chromium escritorio y móvil emulado, no dispositivo móvil real.
- Se emplea un pequeño desplazamiento de profundidad del material
  solamente en el parking de Partija para reducir las interferencias
  visuales en vistas aéreas, manteniendo las alturas físicas.
- Regresión del cruce de Clarín 0.150 en escritorio: comprobación
  completa satisfactoria, incluidas marcas, desembarcos y hash de
  la pintura almacenada.
