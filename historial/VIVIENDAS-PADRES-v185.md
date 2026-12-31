# 0.185 · Clasificación residencial por edificio matriz

Cruce de la huella OSM con el edificio residencial INSPIRE BU y sus partes
del mismo edificio, en vez de asignar todas las partes cercanas por
intersección. Se requiere correspondencia única >=70% recíproca antes de
evaluar las partes y sus niveles. Se contrasta el tipo residencial con
32 marcos PNOA. Se mantiene la huella OSM de colisión, se reconstruyen los
cuerpos de altura dentro de ella. No se distribuye ningún identificador
catastral ni datos personales ni número de viviendas por edificio.

444 huellas nuevas (270 sector, 174 expansión), 2.026 cuerpos y
55.267,04 m². 423 casas/adosados, 21 bloques de pisos; 278 casas
estaban identificadas como apartamentos y dos bloques como casa.
183 ajustes estrechos, 261 directos. 423 presentan más de un nivel
en los cuerpos resultantes; 21 tienen un solo nivel de techo. Se
aplazan 145 casos con huecos interiores de sector y ocho complejos,
entre otros. Cuatro resultados ocultos en la prueba de render
también se excluyen, no se fuerzan. Tonos de cubierta: 164 teja,
39 grafito, 10 claro; 231 conservan el anterior. Sigue siendo
representativo, no medición de altura exacta ni ventanas individuales.

Calles: Abedul, Cerezo, Lirio, Camelia, Dulce Chacón, Beguinas,
Manzano, Robledal, Olmos y Acacias. El registro específico alcanza
6.630/15.493 (42,79%) edificios del modelo, no porcentaje de beta.

Fuentes: [Catastro INSPIRE BU, 28123](https://www.catastro.hacienda.gob.es/INSPIRE/Buildings/28/28123-RIVAS%20VACIAMADRID/A.ES.SDGC.BU.28123.zip);
[IGN PNOA](https://www.ign.es/wms-inspire/pnoa-ma), cuadros de
660 × 660m a 2 px/m en `inventario/PNOA-MARCOS-v185.json`.

Reproducción desde 0.184:
`tools/cartografia/alturas_padres_185.py BASE184 BU.zip RAW`;
`tools/cartografia/tonos_padres_185.py ORTOS RAW BASE184/src/places/alturas_este_norte_data.js BASE184/src/places/alturas_bordes_data.js 666202369 421427613 676641333 1469009747`.

QA de geometría en ambas ediciones reales: 30.880/30.880 rayos nuevos y
260.368/260.368 de cubiertas anteriores. Cero huecos, ocultamientos,
errores de color, suelo sobre cubierta o conflictos de colisión; hash
idéntico al de 0.184. Registros anteriores CAD2 y parcelas exactos;
la edición móvil final con transporte 85 pesa 4.819.816 B.
