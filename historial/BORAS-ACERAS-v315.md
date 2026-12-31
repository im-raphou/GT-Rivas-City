# 0.315 – Corrección visual de aceras y paso de Boras

En 0.313 se rechazó el paso de Boras por oclusión visual. Se trazaron los 15 puntos de obstrucción hasta los quads exactos de las dos aceras peatonales públicas, correspondientes a las vías peatonales de índices 742 y 1159 del inventario OSM. El error era de anchura visual de la acera, no de la calzada física. Se recortan únicamente los dos componentes continuos de acera que causaban la oclusión, según la intersección del asfalto real y el corredor físico del modelo. Los componentes distantes, límites de recorte y zonas donde la acera quedaría demasiado estrecha se excluyen. Se conserva la elevación por interpolación de las caras originales y se añade la cara vertical en el nuevo borde. No se toca la física ni se eleva pintura sobre la acera. La alineación es representativa del modelo, contrastada con PNOA, no levantamiento de ingeniería exacto.

- 45 quads de acera y 45 de borde; 14.887 m² de solapamiento visual retirado, 34.977 m de borde original recortado.
- Paso de 5 franjas, 82 triángulos, 15,991 m²: la misma malla de asfalto previamente horneada, ahora visible y continua entre aceras.
- 45/45 puntos de franja, 10/10 aproximaciones de acera y 328/328 sondeos densos de visibilidad sin mallas superpuestas, por edición.
- Todas las caras ajenas verificadas byte a byte; colisiones, altura, contacto y conducciones anteriores exactos. Regresión PC/móvil de cubiertas, jardines, parcelas, pistas, cruces históricos y rótulos, transporte sin pérdida y control móvil normal.

Fuentes: OSM (ODbL), IGN PNOA (CC BY 4.0); no se distribuye ortofoto de referencia ni se infieren accesos privados.
