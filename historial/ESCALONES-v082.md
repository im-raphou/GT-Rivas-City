# 0.82 · Viviendas de alturas escalonadas
Sustituye la extrusión única en 77 huellas de expansión: 48 del sector La Partija–Santa Marta, 24 del sector Pueblo y 5 del sector La Luna. Los límites son sectores de trabajo, no de barrios oficiales. Cada caso usa dos bandas de plantas respaldadas por partes del [Catastro INSPIRE BU 28123](https://www.catastro.hacienda.gob.es/webinspire/); la división recta aproxima el cambio de volumen, no una azotea exacta. Cada corte acepta coincidencia mínima global del 90%, evita alturas dudosas y mantiene el contorno previo OSM, colisión y cota base. El acabado de pared y cubierta sigue siendo provisional. No añade balcones, puertas, escaleras ni interior sin confirmar.

Reproducible con tools/cartografia/volumenes_escalonados.py y auditoría inventario/Ajustes_escalonados_082.csv. pruebas/escalonados-v082.cjs verifica malla, superficie original y colisión en escritorio y móvil emulado. No se toca terreno, coches, calles, el online ni el Metro.

Limitación conocida: algunas juntas entre edificios contiguos aún presentan artefactos de dibujo; la comprobación de alturas y huellas no valida detalle de fachada.
