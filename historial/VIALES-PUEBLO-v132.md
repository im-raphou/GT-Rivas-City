# Calle de Suiza y calles contiguas

En la captura de la nueva hilera de chalés se detectaron agujeros de
tierra sobre el asfalto. La malla de calzada interpolaba la altura
de los vértices del eje y en determinadas parcelas la triangulación
real del terreno sobresalía por encima. Se aplica el proyector sobre
los triángulos del terreno que ya se usa en otras zonas, restringido
al rectángulo de trabajo x 2378–2600 / z 2738–3020, sin mover ejes,
anchos, marcas, navegación, terreno ni colliders. La corrección añade
1.650 triángulos al conjunto vial (no FPS medidos).

Prueba de rayos en carril y márgenes de los tramos de Suiza, Bélgica,
Noruega y Av. de Francia, excluyendo el centro de las rotondas:
1.769 muestras (600 Suiza, 437 Francia, 186 Bélgica, 546 Noruega).
Base: 102 bajo el nivel visible (91 Suiza, 8 Francia, 3 Noruega;
máx. 21,69 cm). Candidato: 0 enterradas, 0 ausentes, 0 bloqueadas;
distancia mínima de la superficie visual al terreno ~2,6 cm.
No es una auditoría de todas las vías de Rivas.

Pruebas: viales-pueblo-v132.cjs, VIALES-PUEBLO-BASE-v132.json,
VIALES-PUEBLO-FINAL-v132.json y VIALES-PUEBLO-FINAL-v132-MOVIL.json.

Conducción real del juego: 115,46 m de Calle de Suiza con el controlador
de usuario (pedal, freno, giro), 27,86 km/h, desviación máxima 0,163 m,
cero contactos ni saltos. Tráfico de ambiente desactivado para aislar
la calzada y sus colisiones. Prueba conduccion-suiza-v132.cjs.
