# 0.176 · Plaza exterior y aparcamiento del Zoco Rivas

Se recrea la superficie pública frente al exterior comercial de la
versión 0.175, con pavimento claro, zonas verdes separadas y dos
bandas de aparcamiento junto al vial existente. Fuente: [ortofoto
IGN PNOA](https://www.ign.es/wms-inspire/pnoa-ma), marco EPSG:25830
454170,4468170,454830,4468830 (1320 × 1320). Se han estimado los centros
de copa visibles y se conserva la posición de los árboles de la
cartografía anterior. No se crean nuevas rutas, accesos, plazas
numeradas ni marcas no verificadas.

La geometría fuente resultante es 2678,43 m² pavimento, 562,059 m²
plantado y 295,567 m² aparcamiento. El generador comprueba edificios,
parcelas, caminos y las superficies anteriores.

## Validación en la escena

| Superficie | Área renderizada | Muestras correctas |
|---|---:|---:|
| Pavimento | 2.674,91 m² | 5.603/5.603 |
| Plantado | 561,30 m² | 1.366/1.366 |
| Aparcamiento | 294,86 m² | 1.041/1.041 |

3 árboles adicionales de 12 candidatos tras eliminar duplicación,
conflictos y posiciones no seguras; los árboles existentes se mantienen.
247 puntos de ejes viales, cero solapes con carretera, edificios,
parcelas o superficies previas, y todos los árboles en contacto con suelo.
Misma firma SHA de colisiones. Escritorio y móvil: sin errores de red
ni JavaScript. No se replica el mobiliario individual por completo.

Reproducción desde 0.175:
`/usr/bin/python3 tools/cartografia/zoco_plaza_176.py BASE175/src/game/oeste_verde_data.js`.
La fuente generada conserva los registros anteriores sin cambios.
Prueba: `pruebas/verde-zoco-v176.cjs`. HTML móvil 4.815.828 bytes.
