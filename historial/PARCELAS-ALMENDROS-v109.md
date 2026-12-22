# Parcelas · Los Almendros (0.109)

En vez de colocar cada chalet en una sola superficie plana y compartida,
se delinearon parcelas individuales. En cuanto termina la pared medianera de
una pareja o una fila de adosados, el lindero puede continuar por el patio.
No se duplicaron las paredes comunes de las casas ni se alteraron sus huellas.

La forma de la parcela procede de la **Dirección General del Catastro**,
[INSPIRE, conjunto de parcelas catastrales CP](https://www.catastro.hacienda.gob.es/webinspire/),
municipio 28123. Se cotejó el patrón de patios de Álamos, Catalpas, Castaños
y Azahar con [la vista aérea de Google Maps](https://www.google.com/maps/@40.36069,-3.53657,360m/data=!3m1!1e3)
y con la [ortofoto PNOA del IGN](https://pnoa.ign.es/pnoa-imagen/ortofotos-pnoa-maxima-actualidad)
del sector. Google Maps sirvió como referencia visual, no como fuente de
geometría, texturas o datos exportados. No se distribuye ninguna de las dos
imágenes de consulta ni referencias catastrales, direcciones o datos personales.

Los muros bajos y tonos de suelo son una interpretación, no una confirmación
de la altura o el tipo de cada cerca real. Se guardó la distinción entre
límites interiores compartidos y exteriores, y se retiraron las secciones que
tocaban edificios, carriles y pasos peatonales según el mapa. Las entradas
propuestas en 0.108 quedan libres, sin deducir permisos de acceso. En esta
tanda los linderos son visuales; no se hace colisionar al jugador con un muro
cuya existencia física no se ha contrastado individualmente.

La geometría viaja comprimida en los HTML sin conexión y como un dataset
paralelo en la versión web. `tools/cartografia/parcelas_almendros.py` regenera
los contornos con OGR a partir del ZIP oficial CP, no incluido. Los renders
repiten el material por grupos de 100 m, y la prueba automatizada recorre
bordes y ejes de vías, además de conservar las regresiones de 0.108.

**Resultado:** 155 parcelas seleccionadas y 168 huellas residenciales
asociadas. Tras excluir obstáculos, se ven 5.097 m de lindero interior y
2.884 m de lindero exterior. En ambas ediciones pasaron 981 comprobaciones
de suelo, 1.218 de lindero y 8.276 puntos de ejes viales o peatonales sin
interferencia. La versión web local arrancó y permitió entrar conduciendo.
Escena lista en 20,0 s de escritorio y 19,7 s de móvil emulado, medidos en
Chromium en el equipo de pruebas.
