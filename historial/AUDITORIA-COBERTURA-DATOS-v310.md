# Auditoría complementaria del avance hasta 0.309

Se han comparado los ZIP fuente 0.271 y 0.309. Los dos contienen exactamente 15,493 identificadores OSM de edificios, sin contar las 327 cubiertas de tipo canopy ni las 27 incorporaciones de Catastro sin ID OSM. Se han leído las claves de diccionarios y conjuntos literales explícitos de ajuste de volumen, altura, tejado, uso o aspecto del código; cada ID se cuenta una sola vez. No se cuenta una fachada como un edificio adicional.

| Medida específica de los mapas inspeccionados | 0.271 | 0.309 |
|---|---:|---:|
| Registros de geometría/altura o mixtos | 9,431 | 9,438 |
| Registros de aspecto/uso | 1,783 | 1,936 |
| Unión de ambos, sin duplicados | 10,860 | 11,005 |

La unión aumenta en 145 IDs, hasta el 71.03 % de los IDs OSM del modelo. Es una cobertura mínima de referencias explícitas de código, no porcentaje de la beta, ni prueba de que cada rama opcional se aplica en todas las partes, ni exactitud del edificio. Se excluyen conjuntos calculados no leídos, reglas procedimentales y modelos a mano sin clave directa; el recuento no es equivalente al contador histórico más amplio de 9.743 de 15.520 estructuras ajustadas de 0.271. Se han detectado siete nuevos IDs de mapas geométricos o mixtos frente al archivo de 0.271, sin contar como nuevas las modificaciones de una clave existente. Ver JSON y código reproducible para comprobar el alcance.

No hay nuevos datos personales, titulares, accesos ni geometría en esta auditoría. Los IDs son los que ya aparecen en el modelo.

## Sectores de trabajo para priorizar nuevas referencias

| Sector | IDs del modelo | Sin referencia explícita en mapas inspeccionados |
|---|---:|---:|
| Covibar · Urbanizaciones | 1787 | 737 |
| Las Canteras · Los Montecillos | 3135 | 712 |
| Rivas Futura · H2O | 1068 | 536 |
| Santa Mónica · El Tejar | 1910 | 527 |
| Pueblo · Casco Antiguo | 1491 | 492 |
| Los Artos · César Manrique · Cerro | 1038 | 421 |
| Miguel Ríos · Levante · Lagos | 1223 | 359 |
| La Partija · Santa Marta | 2054 | 243 |
| La Luna · norte | 889 | 238 |
| Bellavista · Santa Ana · polígonos oeste | 451 | 219 |
| Plaza · Ayuntamiento · Lorca | 447 | 4 |

Las referencias que faltan pueden incluir geometría o hitos detallados por otros procedimientos; no son necesariamente edificios sin modelar. Priorizar Covibar, Las Canteras, Rivas Futura y Santa Mónica por el volumen de referencias pendientes.
