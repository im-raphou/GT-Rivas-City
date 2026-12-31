# 0.583 — Nueve calles adicionales
- Revisión de proyección con la malla de terreno existente, geometría exacta ya validada: 107 triángulos originales divididos en 397, 10 mallas en 9 chunks. Calles Dulce Chacón, Francisco Álvarez, Río Alberche, Agatha Christie, Sevilla la Nueva, Lago Salado, Lago Constanza, Lago de Sanabria y avenida Campillo de San Isidro.
- Se preservan las posiciones originales de los límites, el trazado y las costuras compartidas dentro de la tolerancia original. La malla de terreno no se modifica. Los demás registros de carretera y paquetes de arranque permanecen byte a byte idénticos.
- Proyección independiente de asfalto, 54 triángulos originales con zonas bajo el terreno, 0 nuevos negativos. En el motor: 1.588 muestras, clearance mínimo 0,0248999365 m, error máximo 9,6e-14 m para superficie superior; 16.044 filas de colisión originales intactas. No se crean carreteras ni cambios de física.
- Fuente de relieve IGN/PNOA; redes de calle OSM; créditos originales conservados. No se modifican cruces especiales ni superficies no verificadas.
- Regresiones normales Chrome/WebKit superadas; iPhone físico y Brave físico no comprobados.
