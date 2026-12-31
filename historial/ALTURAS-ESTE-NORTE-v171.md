# 0.171 · Diferenciación residencial en el norte y este

657 huellas de chalets y adosados con 2.600 cuerpos escalonados,
según número de plantas sobre suelo de las partes INSPIRE BU del
Catastro y encaje en huellas OSM. Altura de planta representativa
2,95 m y remate de 0,31 m; no son cotas medidas de tejado ni pendientes
reales. La huella y la colisión permanecen sin cambios.

| Marco ETRS89 UTM 30N | Viviendas | Referencias cercanas |
|---|---:|---|
| 454200–4468800 | 273 | Zarzuela, Bilbao, Río Tajuña, Barcelona |
| 454800–4468800 | 56 | Picos de Europa, Urbión, Saja |
| 456000–4466400 | 48 | Ángel Saavedra, Kant, Platón, El Jabato |
| 456000–4467000 | 189 | Fernando Trueba, Pilar Bardem, Pilar Miró |
| 456000–4467600 | 91 | Albert Boadella, Fernando Fernán Gómez |

Se revisan 1.760 huellas candidatas de cinco marcos. Se conservan
los casos que tienen al menos dos niveles significativos (12 m²
o 3,5% del cuerpo), un máximo de tres plantas y cobertura directa
superior al 95,5%. Se descartan cuatro solapes superiores a 1 m²
y una cubierta con ocultación detectada en pruebas; los demás
edificios mantienen su representación anterior. No se convierte
un bloque de pisos en chalet por el color del tejado.

300 acabados de teja, 35 claros, 10 grafito y 312 con tono anterior;
se permiten variaciones adicionales de cuerpos si las muestras
internas de la ortofoto son suficientemente homogéneas. Las alturas
de los faldones y las fachadas particulares quedan pendientes.

## Fuentes y reproducción

- [INSPIRE BU Catastro, 28123](https://www.catastro.hacienda.gob.es/INSPIRE/Buildings/28/28123-RIVAS%20VACIAMADRID/A.ES.SDGC.BU.28123.zip), partes y número de niveles, sin referencias catastrales ni datos personales distribuidos.
- [IGN PNOA](https://www.ign.es/wms-inspire/pnoa-ma), cinco marcos con 2 px/m listados en `inventario/PNOA-MARCOS-v171.json`.
- Desde 0.170: `/usr/bin/python3 tools/cartografia/alturas_este_norte_171.py BU.zip RAW`.
- Con ortofotos y `frames.json` iguales al manifiesto: `/usr/bin/python3 tools/cartografia/tonos_este_norte_171.py ORTOS RAW 1491862171`.
- `src/places/alturas_este_norte_data.js` es un registro separado que no altera registros residenciales precedentes. `pruebas/alturas-este-norte-v171.cjs` prueba las nuevas cubiertas.

## Validación

43.444 rayos de cubiertas correctos por edición, sin ocultaciones,
variación indebida de color, suelo sobre cubierta ni fallos de colisión.
La suma de áreas de cuerpos frente a la huella coincide entre 0,999970
y 1,000024. La firma de colisiones se conserva. La regresión de
parcelas 0.170 es idéntica byte a byte; no se alteran patios ni divisiones.
Sin errores de JavaScript o red. Móvil 4.623.823 bytes.

Registro específico del mapa: 3.231 de 15.493 IDs de edificio modelo
(20,85%). No es un porcentaje de beta acabada ni censo oficial.
