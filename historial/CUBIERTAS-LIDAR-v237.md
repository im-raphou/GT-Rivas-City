# 0.237 · Alturas y cubiertas del norte y otras zonas

Se incorpora una sexta pareja oficial 0559-8-6 (2024, NPC01 provisional).
La comparación de superficie y terreno se realiza sobre erosión de la
huella de 1,25 m: 26 volúmenes representativos, de los que 15 presentan
una cubierta plana estable y 11 una altura mediana (geometría de
cubierta todavía aproximada). Se añade también una cubierta a dos
aguas con alero y cumbrera medidos y cuatro cubiertas de un único plano
inclinado con el gradiente ajustado y validado en muestras reservadas.
Las pendientes de estos cuatro son 14,9–28,8 %; p90 de residual reservado
menor a 20 cm. No es precisión topográfica garantizada.

Se revisaron las 39 candidaturas únicas con diez ortofotos PNOA,
se descartaron ocho casos de superficie ambigua y una cubierta a dos
aguas no suficientemente clara (conservada solo su masa). 31 ajustes
estructurales distintos, sin contar las coincidencias ya ajustadas.
Áreas: norte/Cañada Real (19), Ana María Matute (4), avenida Víctimas
del Terrorismo (3) y otras calles. Las fachadas siguen siendo
representativas; no se infieren interiores ni datos de personas.
La cubierta mono usa triangulación de la propia huella y tapa de
pared continua; misma colisión horizontal que antes.

Verificación real PC y móvil emulado: JSON idénticos salvo indicador
de edición. 519 masas anteriores+nuevas con 6964 rayos de tejado
y 4080 de pared correctos; 42 gables LiDAR presentes; cuatro monos
38/38 rayos y 21/21 tapas; ninguna interferencia con los 753
gables anteriores, 111 core y las azoteas/tonos previos. El hash de
colisiones coincide; cero errores de JS y peticiones externas.
CAD3 confirma todas las entradas previas inalteradas salvo adiciones
y una entrada de paleta genérica reemplazada por cubierta geométrica.

Caché offline adicional de 914.899 alturas de 5 m, que preserva todos
los 457.246 valores de 0.236; juntas 1.372.145 nodos. No se carga
en el juego. No contiene archivos originales ni ortofotos; derivado de
MDT50cm cob3 2022–2025 CC-BY 4.0 scne.es. Fuente y hashes:
inventario/LI-DAR-NORTE-v237.sha256 y CACHE-MDT-v237.json.
Fuentes: scripts tools/cartografia/{azoteas_lidar,monopendientes_lidar,
aplicar_cubiertas,cache_mdt}_237.py. OSM/IGN/DGC atribuciones anteriores.
