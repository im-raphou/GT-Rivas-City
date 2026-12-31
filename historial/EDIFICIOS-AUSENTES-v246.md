# 0.246 — Segundo lote de huellas recuperadas
Ocho estructuras residenciales del entorno de la calle de la Amapola,
César Manrique y avenida de José Hierro se incorporan a partir de
Catastro INSPIRE BU, con 42 cuerpos de 1–3 plantas sobre rasante,
1.015,19 m² de huella total. Contrastadas con la ortofoto PNOA del
marco 453600-4467000, dentro de una agrupación residencial.
No se infiere que cada volumen corresponda a un domicilio aislado.
No se exportan identificadores catastrales, titulares, direcciones
personales, accesos, seguridad ni interiores.

Se usan identificadores locales dgc246-* (no identificadores OSM),
la altura de planta representativa de 2,78 m + 0,31 m de cubierta,
y fachadas/cubiertas genéricas de la familia residencial. No hay
mediciones LiDAR de estas cubiertas ni exactitud de ventanas.
Máximo error de diferencia simétrica de las partes 0,00349 m².
Dos pares de construcciones son colindantes; el mayor solape por
redondeo de coordenadas es 0,0068 m², no un duplicado geométrico.
No se alteran los polígonos, las carreteras ni los colisionadores
anteriores; se añaden ocho nuevos perímetros a la lista de colisión.

Fuente: [DGC INSPIRE BU](https://www.catastro.hacienda.gob.es/webinspire/)
y [IGN PNOA](https://www.ign.es/wms-inspire/pnoa-ma). Los datos
originales, ortofotos y otros atributos no se distribuyen.

## Comprobaciones
En 0.245, 1.700 puntos de cubierta potenciales y perímetros
comprobados, sin mallas previas ni colisionadores detectados, sin
invasión de calzada/acera. En ambas ediciones 0.246: 1.700/1.700
rayos de tejado, 321/321 rayos de pared; sin cubiertas ocultas,
puntos enterrados o conflictos con vías. Colisionadores 16.010→16.018;
el conjunto anterior es bit a bit idéntico tras excluir los ocho
nuevos (SHA-256 0294bf5649f0f7106b5ca71f1510bb7cbc81eb755eaac034674cc2894216c8b4).
PC y móvil emulado: JSON idénticos, sin errores ni peticiones externas.
Recuento estructural 9.632/15.514 (62,09 %), no porcentaje total de beta.
