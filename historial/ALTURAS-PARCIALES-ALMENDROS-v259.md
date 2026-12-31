# 0.259 · Cuerpos superiores verificados en Almendros
Se priorizaron las viviendas de una sola planta genérica del
modelo. El ensayo de ajuste **integral** de 53 huellas no fue
aceptado por las guardas de cobertura y niveles; no se rebajan
esos umbrales. El método separado de esta versión conserva el
perfil de una planta en la superficie no verificada y añade
únicamente el cuerpo de dos plantas confirmado por una parte
del edificio vinculada al mismo padre DGC. No se asignan las
zonas faltantes a una segunda planta por extrapolación.

18 candidatas con altura de una planta en el modelo; 15 padres
asociados de manera única. 10 candidatos a cuerpo superior con
correspondencia recíproca estricta (≥93 %), al menos 95 % de
la huella del cuerpo superior dentro del edificio original,
evidencia de un cuerpo de una planta contiguo y sin niveles
superiores a dos ni solape relevante. Cinco se excluyeron
por niveles ambiguos; tras revisión visual PNOA, otro caso
no era suficientemente distinguible y se descartó.

Nueve viviendas (ocho de sector original, una de expansión):
Tamarindo, Acebo, Enebro, Rododendro y Magnolia. Dieciocho
piezas, 323,733 m² de planta superior contrastada, sobre 1.545,168
m² de huellas existentes. Cobertura mutua real mínima 93,476 %;
la pieza superior recortada retiene al menos 96,327 % de su
huella de origen. Se conserva el exterior original de huellas
y colisiones; las alturas en metros siguen siendo estimativas
a partir de plantas. Material contrastado teja en una vivienda;
los demás tonos se mantienen por incertidumbre. No se afirman
cubiertas inclinadas exactas, ventanas exactas, distribución
interior o accesos privados.

Fuentes [DGC INSPIRE BU](https://www.catastro.hacienda.gob.es/webinspire/)
y [IGN PNOA](https://www.ign.es/wms-inspire/pnoa-ma), marco
454800-4468200. No se distribuye información catastral
identificativa de padres, titulares, direcciones privadas
ni ortofotos originales.
Herramientas: alturas_parciales_verificadas_259.py y
aplicar_alturas_parciales_259.py; inventario derivado anonimizado
ALTURAS-PARCIALES-ALMENDROS-v259.json.

Prueba real PC: 9/9 cuerpos (18 piezas), 456/456 rayos de techo,
168/168 rayos de paredes de los cuerpos superiores (los 9
edificios), tres anillos interiores con 9/9 muestras sin falso
relleno, 662/662 rayos de paredes de anillos anteriores.
Cobertura 0,999999956–1,000000108; sin oclusiones bajo terreno,
invasión de calzada, errores de color ni colisionadores distintos.
357.264/357.264 rayos de estructuras anteriores.
Ambas ediciones pasaron la misma regresión integral, JSON de
geometría idénticos (PC/móvil emulado): 456/456 rayos nuevos,
168/168 de paredes superiores, 9/9 rayos de huecos de los
tres anillos inferiores y 662/662 rayos de paredes de anillos
anteriores. Las 357.264 muestras de estructuras ya tratadas
siguen correctas; 514/514 fachadas previas, LiDAR, demás
cubiertas y colores sin regresiones. Hash normalizado de
colisiones anteriores idéntico. Son 9 nuevos identificadores
con ajustes estructurales representativos, no nueve réplicas
exactas ni porcentaje de beta acabada: 9.647 / 15.520 =
62,16 % de estructuras ajustadas.
La nueva geometría no modifica las superficies de parcela:
PC y móvil final coincidieron exactamente con 0.258, incluyendo
68.506/68.506 muestras de patio y 1.382/1.382 de lindero,
13.340 ejes viales, 233.178 vértices sin conflicto, buffers
previos y las 3.876 instancias de jardín. Se mantienen los
colisionadores completos. Móvil final 5.081.096 bytes; quedan
161.784 de margen hasta 5 MiB. Los doce flujos decodifican
exactamente en el código nativo, el navegador, WASM y fallback
JS; ocho tramas incorrectas rechazadas.
Móvil final sin instrumentación: menús, mapa, teletransporte,
conducción táctil y rotación de pantalla (844×390 y 390×844).
2,700 m rectos y 0,10299 rad de giro, códec WASM liberado,
sin errores o peticiones externas. Capturas comparadas de
Tamarindo y Enebro tomadas del juego real 0.258 frente a
0.259 con idéntica cámara y luz. Los cuerpos nuevos son
efectivos; las fachadas y materiales conservan su aproximación.
