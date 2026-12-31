# 0.225 · Diferenciar chalets y bloques

27 viviendas que tenían tratamiento genérico de bloque reciben una
fachada baja de vivienda: modulación de ventanas representativa,
variación visual de muros, laterales estrechos sin ventanas y sin
inventar puertas. Se preservan alturas, huellas y colisiones originales.
No se afirma que la disposición de ventanas sea idéntica a la real.

La clasificación combina correspondencia de contorno con Catastro
INSPIRE BU (cobertura recíproca ≥95 %) y revisión visual individual de
la ortofoto PNOA. De 30 candidatos, dos ambiguos se descartan y otro
coincidía con un candidato a volumen escalonado. El modelo no incluye
referencias catastrales identificativas, direcciones personales ni datos
de propietarios.

Cuatro viviendas adicionales con cuerpos de 1–3 plantas, procedentes de
partes de edificios del Catastro BU con asociación geométrica estricta.
Dos de seis candidatos a volumen se descartaron tras comprobar que
parte de sus cuerpos quedaban ocultos por geometría anterior.
Los contornos de colisión, calles y parcelario se mantienen.

Calles próximas a las fachadas: Fresno, Encina Verde, Endrino, Eucaliptos,
Almendros, Olivo, Manzano. Volúmenes: Juana Doña, Dulce Chacón,
Manuel Vázquez Montalbán y Pilar Miró.

Fuentes: [Catastro INSPIRE BU](https://www.catastro.hacienda.gob.es/webinspire/)
y [IGN PNOA](https://www.ign.es/wms-inspire/pnoa-ma). Inventario anonimizado
CHALETS-v225.json, generadores perfiles_vivienda_225.py y
alturas_padres_vivienda_225.py (los candidatos válidos se incorporan
al registro de versión 225). El ZIP original no se distribuye.

QA final de ambas ediciones: 437/437 muestras reales de fachadas
en los 27 registros; 160/160 rayos de techo en 16 cuerpos nuevos,
cobertura 0,9999961–1,0000022; 662/662 paredes interiores precedentes.
357.052/357.052 rayos de regresión, incluidos 480 rayos de los 16
tejados cuyo color previo se conserva pese al cambio de fachada.
Cero oclusiones, conflictos de carretera, diferencias de colisión,
errores JS o peticiones de red. El HTML móvil pesa 5.099.783 bytes
(143.097 de margen hasta 5 MiB); 10 de 12 flujos binarios exactos
frente a 0.224.

Avance: 8.919/15.493 estructuras con ajustes estructurales específicos
(57,57 %), más 27 fachadas reclasificadas sin aumentar esa cifra.
No equivale a porcentaje de beta acabada.
