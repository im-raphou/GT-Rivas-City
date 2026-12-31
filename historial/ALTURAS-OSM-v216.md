# 0.216 · Volúmenes escalonados, este y norte

Cartografía de edificios, 23-12-2026: OpenStreetMap contributors (ODbL),
consulta de polígonos building:part con building:levels explícito. Se
compararon ortofotos del PNOA (IGN, CC BY 4.0) a escala de manzana, como
referencia exterior, no para contar ventanas ni certificar alturas en metros.
No se incluyen fotos originales ni datos de propietarios.

518 nuevas huellas ya presentes en el juego, en 18 zonas de 600 × 600 m:
466 de perfil vivienda y 52 bloques. 2.151 cuerpos escalonados,
con planta verificable y al menos dos números de plantas diferenciados.
Los cuerpos provienen de OSM; la altura en metros se estima según plantas
(2,78 m por planta en viviendas; 2,95–2,99 m en bloques; más remate).
Se conserva el perfil previamente identificado en el mapa y la paleta
anterior. No se afirma una reproducción exacta de cubiertas ni ladrillos.

Reglas conservadoras de asociación: una sola huella del modelo,
96 % de pertenencia mínima, 96,5 % de cobertura de partes, solape máximo
0,2 %, exclusión de alturas contradictorias y polígonos conflictivos.
Los residuos estrechos se asignan por contacto de borde y se valida su
diferencia simétrica. Se excluyeron edificios de uso especial y otros
edificios ya corregidos. No se cambian huellas exteriores, colisiones,
viales, carriles bici, parcelas ni geometría del terreno.

Ámbitos con más actuaciones: Avenida de Levante / Salvador Allende /
Holanda / Aurelio Moya / Lago Como (253); Avenida de las Naciones /
Cristina Iglesias / Antonio Gaudí / Antonio López (98); Mónaco /
Avenidas de Levante, Francia y Naciones / Lago Constanza (52);
Robledal / Tejo / Abedul (31). Los nombres son calles próximas,
no direcciones individuales.

Fuente y procedimiento reproducible: tools/cartografia/alturas_osm_216.py,
inventario/ALTURAS-OSM-v216.json, pruebas/alturas-osm-v216.cjs.

Validación del modelo emitido, escritorio y móvil: 518/518 nuevos
edificios, 2.151 cuerpos, 19.742 muestras de techo correctas, 662/662
muestras de paredes internas previas, ninguna invasión de calzada;
336.830 muestras de regresión de 5.614 edificios anteriores sin fallos.
Hash de colisiones idéntico a 0.215.
La primera prueba detectó 12 falsas discrepancias del verificador en la
altura de viviendas del sector original cuando el perfil estaba implícito.
Se declara el perfil original en el registro de todos los edificios nuevos,
incluidas 454 viviendas ampliadas, para aplicar consistentemente la escala
de vivienda. Segunda prueba completa positiva en ambas ediciones.
CAD3: solo se añaden los 518 registros; geografía previa y 12 flujos
binarios exactos. Móvil 5.133.111 bytes, quedan 109.769 hasta 5 MiB.
Avance de estructuras con algún ajuste específico (no beta completada):
8.807 / 15.493 = 56,85 %.
