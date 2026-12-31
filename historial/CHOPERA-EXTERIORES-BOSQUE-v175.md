# 0.175 · Primer acabado exterior de Zoco y Duque de Rivas

Se diferencia el aspecto exterior de dos puntos del paseo de la Chopera,
sin alterar la huella, las alturas o las colisiones existentes. El Zoco
recibe una fachada comercial de dos niveles visuales, beige y terracota,
un rótulo de identificación y un lucernario aproximado en la cubierta,
según su apariencia exterior pública. No se replica el logotipo ni el
interior o las puertas de los negocios. Los pavimentos y jardines
circundantes requieren trabajo posterior.

Cuatro volúmenes del IES Duque de Rivas abandonan la apariencia de
bloques residenciales: se aplica un acabado institucional de ladrillo
y cubierta neutra, representativo del exterior público. No se reproduce
el interior, accesos, seguridad ni se modifican rutas o colisiones.

Referencias públicas: [Zoco Rivas, directorio municipal](https://todoenrivas.rivasciudad.es/es/shops/zoco-rivas);
[IES Duque de Rivas, ficha municipal](https://www.rivasciudad.es/equipamiento/i-e-s-duque-de-rivas/);
[IGN PNOA](https://www.ign.es/wms-inspire/pnoa-ma), aproximación de la
cubierta comercial en el marco 454200–4468200. No se distribuyen fotos
ni materiales de referencia. Los cinco acabados específicos tienen 77
muestras de cubierta contrastadas en las dos ediciones; la firma de
colisiones es idéntica.

## Visibilidad del bosque oriental

Los 857 árboles forestales de 0.174 se agrupan en 26 celdas espaciales
de 128 m (9 en sur y 17 en norte). Todas las matrices de instancia,
colores, geometrías y materiales son idénticos al bosque anterior.
Sólo cambian las agrupaciones renderizadas. Una celda fuera de cámara
puede omitirse, frente al envío de toda la arboleda al GPU.

Comparación de la fase aislada del cambio (antes de los nuevos acabados
exteriores), 5 puntos de vista en escritorio y móvil emulado: las
capturas PNG son idénticas píxel a píxel. Colisiones intactas. En la
vista sur de escritorio, el total de triángulos de escena enviados
sin refrescar sombras pasa de 793.376 a 479.652 (-39,5%). En la vista
interior del bosque: 553.614 a 362.298 (-34,6%). En móvil, sur
797.492 a 547.784 (-31,3%), bosque 557.414 a 367.722 (-34,0%).
La vista de la plaza, lejos del bosque, no cambia. Aumenta el número
de llamadas de dibujo cuando hay más celdas visibles; no se afirma
una mejora de FPS sin medición en hardware real.

Pruebas: `pruebas/culling-bosque-v175.cjs` (comparación aislada de
visibilidad), `pruebas/chopera-exteriores-v175.cjs` (versión final,
colisiones, cubiertas exteriores y celdas). Cambios en
`src/game/covibar_entorno.js` y `src/places/facades.js`.

Para reproducir la comparación aislada del bosque, usar el HTML
0.174 como referencia y compilar una copia de 0.175 con
`src/places/facades.js` de 0.174; así se mide únicamente la
agrupación de instancias y no el acabado comercial/institucional.
La prueba de exteriores se ejecuta en el HTML final.
