# 0.94 · Paseo de Alicia Alonso / Recinto Ferial
- Replanteo visual del paseo y las explanadas junto al Auditorio Miguel Ríos. Se separan hormigón, pavimentos laterales, bandas vegetales y la plaza oscura con color. Las figuras son una interpretación simplificada, no una textura del suelo.
- El arbolado es una estimación a partir de las copas distinguibles. No representa inventario, especies ni ubicación medida de los troncos.
- Se conserva la red vial, el terreno y la física; no hay nuevas entradas, cierres ni condiciones de acceso. El auditorio y sus gradas son los de la versión anterior.
- Fuente de geometría visual: [PNOA, IGN](https://pnoa.ign.es/), EPSG:25830, recorte 456025,4465710,456590,4466510; 1130 x 1600 px. No se distribuye la imagen.
- Contexto: [ficha municipal del auditorio](https://www.rivasciudad.es/equipamiento/auditorio-miguel-rios/) y [ficha del recinto ferial](https://sede-electronica.rivasciudad.es/equipamiento/recinto-ferial/).
- QA: `pruebas/ferial-v094.cjs`, incluye regresión de Plaza de Europa, patios, cubiertas y ecobulevar. El render móvil se comprueba en Chromium con viewport emulado, no en Safari real.
- Nueve huellas de pabellones del recinto ya no se dibujan como bloques residenciales: volumen bajo de una planta estimada, cubierta plana y fachada sin ventanas repetidas. Se conserva cada huella y su colisión. No se asignan usos individuales ni se crean interiores.
