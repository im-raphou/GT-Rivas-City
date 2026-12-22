# Continuación de Zarzuela · 0.70

Tramo entre la avenida de la Zarzuela, Juan Ramón Jiménez y Nibelungos.

- [Dirección General del Catastro · INSPIRE BU](https://www.catastro.hacienda.gob.es/webinspire/): descarga ATOM de Rivas-Vaciamadrid, código 28123, geometrías de partes y plantas sobre rasante. No se incluyen direcciones, identificadores catastrales ni la descarga original.
- OpenStreetMap conserva la envolvente y la colisión del edificio a nivel de calle. Hay 21 coincidencias dominantes de dos o tres pisos (más del 96% de la huella cubierta por la cota elegida) y 14 mixtas; en estas, la tercera planta usa la parte catastral de mayor tamaño recortada a la huella base. Comprobaciones de área en CATASTRO-ZARZUELA-v070.json; reproduce tools/cartografia/zarzuela_levels.py con el ZIP público. Plantas verificadas; alturas métricas, ventanas y cumbreras son interpretaciones.
- [IGN España/PNOA](https://pnoa.ign.es/pnoa-imagen/ortofotos-pnoa-maxima-actualidad): ortofoto de contraste EPSG:25830, caja 453890 / 4468315 a 454095 / 4468565, 0,20 m/píxel solicitado. Guía para la geometría de dos parterres de grava y un claro de césped. Las texturas son procedurales.
- Cinco trazas (incluye el empalme breve con la acera) al este de Juan Ramón Jiménez; se aplican materiales sobre las cotas existentes sin inventar un cruce de calle. Las tres superficies del jardín occidental suman unos 2.425 m².
- No se cambia el metro, la física, el tráfico ni el perfil de calzada.

QA con navegador Chromium: pruebas/zarzuela-v070.cjs. Para móvil emulado en horizontal: QA_GAME=Rivas_Sector01_v36_Movil.html QA_MOBILE=1. Se comprueba cada tramo peatonal, la vista de las 35 casas y los 14 volúmenes superiores; rayos sobre pavimento y jardín sin enterramiento en la malla, invasión de calzada ni superposición con los caminos protegidos.
