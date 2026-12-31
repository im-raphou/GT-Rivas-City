# 0.155 · Viviendas de Santa Mónica / El Tejar y Los Artos

Continuación privada de 0.154. El objetivo es que las viviendas bajas ya
no sean un único prisma indiferenciado y que los barrios mantengan sus
repeticiones y diferencias. No se afirma una reconstrucción exacta de
cada fachada, tejado, jardín ni su identidad privada.

## Selección y fuentes

- Huellas OSM del mapa y niveles de las partes del [Catastro INSPIRE,
  Rivas-Vaciamadrid, BU](https://www.catastro.hacienda.gob.es/INSPIRE/Buildings/28/28123-RIVAS%20VACIAMADRID/A.ES.SDGC.BU.28123.zip),
  GML de 21/08/2026.
- Exclusión de IDs previamente tratados o con ajuste especial, duplicados,
  formas no residenciales y casos de conflicto de altura. La primera consulta
  produjo solo una huella útil de expansión; se revisó el núcleo, donde se
  conservan casi todas las viviendas de este sector.
- 1.223 candidatas de núcleo; 620 pasaron el filtro geométrico inicial en
  sectores 02/06/08 (quedan 428 por revisión y pruebas, no se incorporan
  automáticamente). Selección de familias próximas en tres áreas: 192
  huellas, 24.364,411 m². Cobertura directa Catastro por huella mínima
  95,5669%, ponderada 97,8796%; solapes entre niveles inferiores al
  0,001%. Los límites conservan la huella OSM; pequeños restos se asignan
  al cuerpo vecino por longitud de contacto. No se duplican patios/garajes
  interiores ni se importan nombres de propietarios o referencias privadas.
- Contraste con ortofoto [IGN PNOA](https://pnoa.ign.es/) a 0,5 m/píxel
  en los tres marcos de `inventario/PNOA-MARCOS-v155.json`. Clasificación
  conservadora de tono dominante tras erosionar la máscara: 89 teja,
  3 grafito, 3 claro, 97 colores anteriores (evidencia insuficiente).
  Las fotos muestran cubiertas con faldones diversos; estos cuerpos se
  representan por niveles y alturas de alero aproximadas, no por una
  reproducción de crestas, ventanas o materiales exactos. No se incluyen
  píxeles de la ortofoto en los nuevos recursos.

## Resultado

- 122 viviendas con partes de una y dos plantas, 54 de una/dos/tres,
  11 de una y tres, 5 de dos y tres. Total 658 cuerpos (2,78 m/planta
  + 0,47 m de margen); conserva la misma lógica de altura de las casas del
  núcleo. Se preserva perfil de vivienda baja incluso en cuerpos de tres
  plantas. Los medianiles completamente subyacentes a un cuerpo vecino
  se omiten, dejando visible el tramo superior.
- 113 huellas Eucaliptos / Moreras / Endrino / Olivo / Acebo / Aloe /
  Rododendro; 39 Nogales / Naranjos / Tilos / Paseo de la Chopera;
  40 Plaza del Arándano / Plaza de la Zarzamora / Azalea / Lirio /
  Avenida de José Hierro.
- Sin cambios de colisiones originales, accesos, viales ni suelo; linderos,
  vegetación de cada parcela y faldones de cubierta quedan para otra tanda.
- Coinciden todos los 10.114 rayos de tejado; cero ocultaciones por otra
  cubierta, error de color, suelo por encima o muestra transitable en
  la huella. Cobertura tras serialización 99,9974%–100,0029%; sin solape
  >1 m² con otros edificios no marquesina.

## Reproducibilidad

```sh
/usr/bin/python3 tools/cartografia/alturas_oeste_155.py BU.zip
/usr/bin/python3 tools/cartografia/tonos_oeste_155.py /ruta/marcos-PNOA
/usr/bin/python3 tools/cartografia/solapes_oeste_155.py
python build_html.py
python build_html.py --movil
python build_html.py --web
node pruebas/viviendas-oeste-v155.cjs
QA_MOBILE=1 node pruebas/viviendas-oeste-v155.cjs
```

El primer script produce el registro candidato completo; el segundo conserva
solo los identificadores de los tres marcos y sus tonos. Los dos archivos de
salida se regeneraron byte a byte desde BU + tres marcos.
Ambas ediciones pasaron el mismo resultado de los 10.114 rayos. Las
regresiones de patios (0.153, móvil empaquetado) y pasos de Clarín (0.150,
escritorio) son byte a byte idénticas a los JSON originales. No se afirma
mejora de FPS ni tiempo de arranque de este cambio geométrico.
