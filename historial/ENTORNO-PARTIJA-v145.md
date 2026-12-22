# La Partija · Cazorla, Doñana, Timanfaya y Sierra Nevada (v0.145)
## Fuente y alcance
- IGN PNOA, WMS OI.OrthoimageCoverage en EPSG:25830, marco 454350,4468790,455310,4469390 (1920×1200). Recorte de revisión (970,90), 660×570 píxeles, aproximadamente 0,5 m/píxel. Fotografía consultada, no distribuida ni usada como textura.
- Caminos y huellas: datos OSM existentes del juego. Interpretación visual de zonas verdes, superficies de estancia, aceras y bandas de aparcamiento; estas últimas no suponen plazas numeradas, tránsito adicional ni acceso a patios. Se conservan las vías y la colisión existentes.
- `tools/cartografia/partija_145.py`: polígonos y copas interpretados en píxeles, transformados a coordenadas locales, recortados por huellas, ejes viales, rutas peatonales y parcelas modeladas. No incluye datos personales, números de parcelas ni imágenes de referencia.
- `makeCovibarEntorno`: acabado local que sigue las caras del terreno visible, con subdivisión limitada y los mismos controles de seguridad de las anteriores zonas. El verde más profundo se aplica exclusivamente en Partija. No se crean nuevos perfiles físicos de bordillo en esta pasada; se respeta la altura de los existentes.
- 102 centros candidatos de copa en las zonas trazadas, tamaños estimados, sin atribución de especies. Runtime elimina duplicados y puntos que interfieren con caminos o edificios. No todos los puntos corresponden necesariamente a un árbol individual en el bosque denso.
- 21 cubiertas planas adicionales reciben un tono arena aproximado, consistente con la hilera de terrazas visible en la imagen. Solo color; no se atribuyen alturas ni fachada exactas.
- Mapa → PARTIJA · CAZORLA; el salto requiere Godmode, si no se dirige al destino. También se localiza por Doñana, Timanfaya, Picos de Urbión o Sierra Nevada.

Una candidata (512632095) conserva su representación previa: dos comprobaciones del tejado no alcanzaron la cara esperada. No se corrige a ciegas.

## Firmes
La prueba de calzada de v0.144 localizó 22 muestras por debajo de 3 mm de separación visible (hasta 4,1 cm de tierra superpuesta). El área local de revestimiento se proyectó sobre los triángulos del terreno, igual que en Covibar: sin cambiar alturas físicas, carriles, red de carreteras o edificios.

## Verificación reproducible
- Superficies realmente dibujadas: 24656.592 m², 70,097 triángulos. Desglose: aceras 5361.411 m²; bandas de asfalto 3674.384 m²; zonas compactas 1964.138 m²; jardines 13656.659 m².
- 98 copas colocadas, 4 candidatas descartadas en runtime. 2.839 muestras de las superficies, 1.702 puntos de ejes viales, 464 rayos de tejado; cero errores, invasiones o superposiciones detectadas en estos puntos.
- 3.603 comprobaciones de calzada, 22 anteriores enterramientos → 0; aumento de 2.562 triángulos de firme, separación mínima 2,599 cm. Repetición escritorio/móvil con informes iguales salvo etiqueta.
- Teletransporte probado desde el menú real de ambas versiones. Recorrido de coche de Cazorla: 177,40m, hasta 27,86 km/h, desviación 0,267m, sin contactos ni saltos (tráfico desactivado durante prueba).
- Hash completo de colisiones originales idéntico: cc9df887f88854d26827aceb7fc6b229ebed5cea9707778c5f5c81654ef30bab. No se ha medido FPS ni velocidad de carga en Vector.
- `pruebas/partija-v145.cjs` prueba las ediciones empaquetadas; `pruebas/viales-partija-v145.cjs` mide las calzadas por separado (QA_BASELINE=1 para medir una versión anterior).
La regresión de cubiertas v0.144 conserva los mismos resultados (20.790 rayos), además del mismo hash de colisiones.
