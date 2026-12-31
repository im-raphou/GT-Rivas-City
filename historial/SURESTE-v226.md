# 0.226 · Polideportivo Parque del Sureste

Reemplazo exterior de las ocho piezas genéricas del recinto deportivo
municipal, pertenecientes a dos identificadores del modelo. El pabellón
rojo de 12 m, cubiertas claras, volúmenes bajos y ocho bancos visuales
de paneles/franjas oscuras se ajustan a las huellas existentes y la
ortofoto. Se sustituyen las fachadas genéricas de pisos por una
caracterización beige y acristalamiento modular representativo de
la foto municipal. No es un levantamiento exacto de ventanas ni de
interiores o accesos.

Alturas: MDSn de edificación IGN, primera cobertura, malla 2,5 m.
Se aceptan 7 medianas de 4–12 m en 518 muestras interiores válidas;
el cuerpo bajo conserva 3,6 m porque presentaba cobertura insuficiente.
El recinto original data de 2002, compatible con la cobertura
histórica. Las alturas resultantes son aproximaciones; la geometría
de colisión, huellas existentes, red viaria y terreno se conservan.

Seis pistas de tenis azules, seis de pádel verdes y una pista
polideportiva azul sin asignar las líneas de pickleball recientes.
Redes y cerramientos visuales representativos, sin nuevas colisiones.
Tres sectores de parking trazados en PNOA, 4.012 m² de firme; total
11.449,33 m² de superficies nuevas, y 112,92 m² de marcas de suelo.
El punto del menú PARQUE SURESTE visita una acera cartografiada en
Calle del Mirador, no una puerta o acceso privado.

Fuentes: [Ayuntamiento de Rivas](https://www.rivasciudad.es/equipamiento/polideportivo-parque-del-sureste/),
[reportaje municipal de 2022](https://www.rivasciudad.es/noticias/deporte/2022/05/25/20-anos-tonificando-el-cuerpo-en-el-polideportivo-parque-del-sureste/862600182462/),
[foto exterior municipal](https://sede-electronica.rivasciudad.es/wp-content/uploads/sites/6/2018/06/POLIDEPORTIVO-PARQUE-DEL-SURESTE.jpg),
[IGN PNOA](https://www.ign.es/wms-inspire/pnoa-ma) y
[IGN MDS](https://wcs-mds.idee.es/mds), huellas OSM. No se incluyen
fotos ni rásteres originales. Generador tools/cartografia/sureste_226.py.

QA real de escritorio y móvil: 101/101 muestras de cubierta, 103/103
de paneles, 56/56 fachadas, 26.022/26.022 muestras de suelo y
7.327/7.327 marcas sobre firme, 60/60 anclajes visuales de las
12 redes y 6 cerramientos. Sin superposición de edificios, parcelas,
paisajes anteriores ni calzada; 2.288 ejes y 1.610 triángulos de
calzada verificados. El punto de visita llega a suelo libre. Hash
de colisiones idéntico. En la primera prueba seis triángulos de
marca extremadamente finos no se representaban correctamente;
se corrige en coordenadas float32 reales sin rebajar el test.

Móvil 5.110.273 bytes, 132.607 de margen hasta 5 MiB. Avance:
8.921/15.493 estructuras con ajustes estructurales específicos
(57,58%), dos identificadores del mismo recinto; no es la beta.
