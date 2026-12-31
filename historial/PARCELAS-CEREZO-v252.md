# 0.252 — Parcela residencial a escala de barrio
Nueva búsqueda conservadora de parcelas DGC CP todavía ausentes.
Se exige huella residencial exterior confirmada (OSM vivienda o
reclasificación previa), contención ≥96% de una única huella, sin
segundo edificio sustancial, sin patios previos solapados ni invasión
relevante de vía. La búsqueda detectó 2.293 candidatos en Rivas,
no una cifra de parcelas finalizadas ni un censo oficial.

Se trabajó el marco PNOA 455400-4467000, entorno del Cerezo y
calles adyacentes. 321 polígonos CP contrastados visualmente; cinco
relegados por solaparse con superficies anteriores. Se recalculó
sin los cinco rechazados. 316 parcelas diferenciadas, 342 piezas
de patio, 80.445,296 m² candidatos. 772 bordes comunes candidatos,
8.014,213 m de separaciones; otros 907 bordes exteriores se
dejaron sin cierres, no se inventan entradas.
Cada pieza recortada contra las huellas existentes (incluidas las
27 nuevas DGC), vías/acerado, parcelas anteriores y zonas públicas
previamente modeladas. Colores de patio aproximados derivados de
la ortofoto, no copia de texturas ni exactitud del jardín individual.
No se incluyen referencias catastrales, direcciones personales,
titulares o datos de acceso.

## Comprobación en PC y móvil
101.878/101.878 rayos de suelo, 80.437,424 m² visibles.
3.624/3.624 muestras de división común, 8.014,213 m.
380.130 vértices sin solape con edificaciones, vías/aceras ni
paisaje anterior, 14.442 puntos de ejes viales, cero conflictos.
1.260 buffers de patios anteriores, posiciones/normales/colores,
1.842.308 muestras de suelo y 105.571 de divisiones anteriores
idénticos. Los 3.720 elementos de vegetación existentes (2.845,
251 y 624 en tres capas) conservan los hashes de matrices y colores
GPU exactos. Colisionadores idénticos a .249.
PC y móvil emulado: JSON de resultados idénticos, sin errores ni
red externa. Parcelas/piezas de patio 7954→8296, segmentos
26650→27422. Las parcelas no incrementan el recuento estructural.

Fuentes [DGC INSPIRE CP](https://www.catastro.hacienda.gob.es/webinspire/)
y [IGN PNOA](https://www.ign.es/wms-inspire/pnoa-ma). Los datos
originales se usan solo como referencia y no se distribuyen.
