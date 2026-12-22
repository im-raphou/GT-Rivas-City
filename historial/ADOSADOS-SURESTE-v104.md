# Álamos, Azahar y Fresno (alfa 0.104)

Se contrastaron 53 huellas residenciales originales con los cuerpos y plantas
del Catastro y con la agrupación visible en IGN PNOA. Se cambiaron 31 adosados:
13 de Álamos, nueve de Azahar y nueve de Fresno. Las 22 huellas restantes no
cumplían todos los filtros. No se asignó una altura por vecindad.

- 16 huellas muestran cuerpos de una, dos y tres plantas; 11 de una y tres;
  cuatro de una y dos. Las 107 piezas renderizadas no son 107 viviendas.
- Las partes más altas se recortan conservando la forma, incluso cuando hay
  salientes y cambios escalonados; el resto de la huella conserva el cuerpo
  bajo. Se descartan huecos, piezas aisladas pequeñas y resultados dudosos.
  El ajuste de niveles a la geometría fuente quedó entre 91,59 % y 97,66 %
  en los modelos incluidos, contando también los recortes rectos previos.
- El frente sigue el tramo de la calle al que pertenece la hilera, con tonos
  sobrios por familia y variación por huella. Los colores, ventanas y la
  altura en metros aproximan la apariencia; no son un levantamiento de fachadas.
- Se conserva una colisión por huella original. No se añaden entradas,
  interiores, ni cambian el suelo, las calzadas o el corredor ciclista.
- Fuentes: huellas de OpenStreetMap; Catastro INSPIRE Buildings/BuildingPart de
  Rivas-Vaciamadrid; PNOA IGN, EPSG:25830, 454190,4467840,454575,4468290,
  3 px/m. Los originales de referencia no se incluyen en el ZIP.
- Pruebas: `pruebas/geometria-adosados-v104.py` para la partición publicada en
  los datos; `pruebas/adosados-sureste-v104.cjs` para la verificación visual
  con rayos y las regresiones de La Higuera, Gavilanes y Bohemios.
