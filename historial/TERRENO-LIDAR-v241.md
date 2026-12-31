# 0.241 — Cuatro nuevos sectores de rasante

Se priorizaron ventanas de expansión con discrepancia respecto a
la malla de terreno oficial ya descargada de 2024 (CNIG MDT50cm,
NPC01 provisional). Se validaron 204 ejes OSM en una consulta de
etiquetas reciente, descartando intersecciones con vías a distinto
nivel, metro, autovías, zonas deportivas y parches previos. Se comparó
la malla de 5 m con la caché derivada de la misma fuente; los 13.209
nodos de las cuatro ventanas coinciden byte a byte.

- Campillo de San Isidro / Lago Garda, 56.250 m².
- Víctimas del Terrorismo / Mariana Pineda, 100.000 m².
- Paseo de las Provincias / Alicante, 62.500 m².
- Miralrío / Ruiseñor / Gaviota, 100.000 m².

31,875 ha nuevas; 79,0625 ha acumuladas de las tandas 235, 236, 238
y 241. La primera prueba encontró 41 puntos de calzada con
separación inferior a 3 mm y una diferencia previa del terreno
fuera del borde norte de Campillo. Se recortó esa ventana 25 m al
sur para no alterar la transición existente, y se proyectaron las
superficies viales de las cuatro nuevas zonas sobre sus triángulos
reales de terreno, al igual que en los sectores anteriores. No se
modificaron los ejes, anchuras ni el sistema físico de colisiones.

En 1.095 puntos independientes tomados del raster de 0,5 m, el
error absoluto medio ponderado pasa de 46,56 cm a 2,57 cm (−94,47 %):
Campillo 63,22→2,82 cm; Víctimas 50,07→2,73; Provincias 56,72→1,46;
Miralrío 28,97→2,97. La malla de juego sigue siendo de 5 m en
estas ventanas; no se reivindica precisión contractual ni muros
o escalones no documentados.

PC y móvil emulado: las 6.151 comprobaciones de calzada sin
enterramientos ni falta de suelo; 54.704/54.704 puntos de terreno
correctos, 200,20 m de conducción a velocidad moderada sin contacto
ni despegue inesperado. Seis áreas anteriores: cotas, conducción y
comprobaciones viales/terreno idénticas a 0.240. Mismo SHA de
colisiones, sin errores JS ni red exterior. CAD3 anterior intacto,
solo registro adicional de terreno; otros 11 flujos idénticos.

Fuente: Obra derivada de MDT50cm-cob3 2022-2025 CC-BY 4.0 scne.es;
hojas 0559-8-7 y 0583-1-1, 2024. OSM © OpenStreetMap contributors.
No se incluyen los rasters originales.
