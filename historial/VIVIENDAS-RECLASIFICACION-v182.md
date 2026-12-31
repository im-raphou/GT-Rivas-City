# 0.182 · Distinguir casas de bloques de pisos

La clasificación genérica de edificios de origen describía como “apartments”
varias manzanas de chalets y adosados. Al comparar las 20 ortofotos PNOA con
las huellas, la mayoría de los 353 candidatos de tres o más plantas
resultó ser vivienda pequeña, no bloque. Se modelan 327 casas con
tratamiento de fachada residencial baja y 23 bloques de pisos; se
aplazan tres casos ambiguos de cuatro niveles. Son 350 huellas nuevas
(312 en sector y 38 en expansión), 1.646 cuerpos diferenciados,
50.056,65 m². 74 ajustes conservadores de borde estrecho y 276 estrictos.
Los contornos de colisión originales se preservan. Los niveles no equivalen
a alturas métricas observadas y las cubiertas/fachadas siguen siendo
representativas; no se han medido las ventanas. No se toca la red vial.

Ejemplos: calles Fresno, Aloe, Olivo, Acebo, Rompetechos, Rosa Montero,
Carmen Sarmiento y Cuenca. El registro específico suma 6.186/15.493
(39,93%) edificios modelo, no es un censo ni un porcentaje de beta.

Fuentes: [Catastro INSPIRE BU, 28123](https://www.catastro.hacienda.gob.es/INSPIRE/Buildings/28/28123-RIVAS%20VACIAMADRID/A.ES.SDGC.BU.28123.zip);
[IGN PNOA](https://www.ign.es/wms-inspire/pnoa-ma), marcos en
`inventario/PNOA-MARCOS-v182.json` (660 × 660 m, 2 px/m).
No se redistribuyen ortofotos ni archivos catastrales originales.

Desde 0.181: ejecutar `tools/cartografia/alturas_bloques_182.py BU.zip RAW`;
`tools/cartografia/tonos_bloques_182.py ORTOS RAW BASE181/src/places/alturas_este_norte_data.js BASE181/src/places/alturas_bordes_data.js`.
La lista de clasificación visual está en el segundo script. Se mantiene la
paleta previa en 200 casos; 90 teja, 40 claro, 20 grafito.

QA en ambas ediciones: 24.754/24.754 rayos de cubiertas nuevas,
235.614/235.614 anteriores; sin techo oculto, por debajo del terreno,
color incorrecto, hueco, errores JS ni peticiones de red. Huellas
renderizadas con cobertura de 0,9999660–1,0000290. Hash de colisiones
idéntico al de 0.181. CAD2 conserva todos los registros anteriores y
decodifica los nuevos exactamente; las parcelas son idénticas. HTML
móvil 4.946.008 B, 296.872 B por debajo de 5 MiB.
