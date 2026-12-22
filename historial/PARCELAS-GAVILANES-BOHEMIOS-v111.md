# Parcelas · Gavilanes, Bohemios y avenida de los Almendros (0.111)

Continúan los contornos residenciales de 0.109: siete parcelas en Gavilanes,
nueve por cada margen de Bohemios, 16 en la fila al norte de la avenida de los
Almendros y 11 al sur. Son **52 parcelas nuevas**, **207 acumuladas** en
ambas zonas. No se reparten las zonas comunes en patios ni se adivina una
división para las viviendas sin coincidencia suficiente. Las cubiertas, los
paseos y las zonas de maniobra de Bohemios quedan con su geometría anterior.
Los linderos se muestran como muros bajos aproximados, sin añadir colisión ni
cambiar el acceso a propiedades o zonas comunes.

Fuente de los contornos: [Dirección General del Catastro, INSPIRE CP](https://www.catastro.hacienda.gob.es/webinspire/).
El patrón de filas se contrastó con la [ortofoto PNOA, Instituto Geográfico Nacional](https://pnoa.ign.es/pnoa-imagen/ortofotos-pnoa-maxima-actualidad),
EPSG:25830 (453825,4468060,454260,4468590), a 3 píxeles/m. No se incluye
ninguna imagen fuente, referencia catastral o dirección de vivienda.
`tools/cartografia/parcelas_almendros.py --gavilanes` usa el bloque
base de 0.110 y conserva el prefijo del dataset sin editarlo.

Para ver la zona: abre el mapa (**M** en escritorio, **Menú → Mapa** en
móvil) y pulsa **Chalés · Bohemios**. Con Godmode activo te deja en la
calzada; con Godmode desactivado se marca la ruta. El acceso
**Chalés · Castaños** sigue disponible.

**Pruebas:** 987 puntos de suelo y 1.568 de lindero renderizado sin fallos
en ambas ediciones. 30.861 muestras en ejes transitables y 5.223 puntos de
las tres zonas de maniobra de Bohemios sin aparición de geometría de parcelas.
Prueba de los accesos de Castaños y Bohemios en escritorio/móvil emulado y
arranque servido en localhost, sin publicar en GitHub. HTML móvil 5.128.312 B.
