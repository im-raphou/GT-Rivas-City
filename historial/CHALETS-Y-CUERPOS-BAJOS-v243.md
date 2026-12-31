# 0.243 — Fachadas de viviendas y tres cuerpos bajos

Se volvieron a consultar los datos INSPIRE BU del Catastro del municipio
28123 y se contrastaron con ortofotos PNOA. Ocho huellas anteriormente
genéricas presentan correspondencia geométrica recíproca >95 % con
una única vivienda residencial y son visualmente viviendas de baja
altura. Se aplica una fachada representativa de vivienda unifamiliar,
sin cambiar la altura, huella ni la geometría de cubierta. Las fachadas
no son una reproducción ventana por ventana. No se exportan referencias
catastrales, direcciones personales, propietarios ni accesos.

Dos propuestas de dividir la masa en cuerpos de 1–3 plantas se
descartaron tras la primera prueba real: algunas muestras de los
tejados quedaban ocultas por otro faldón/cuerpo. En estos dos casos,
solo se conserva la reclasificación de fachada, no la división.

Tres polígonos pequeños del conjunto de Lago Constanza/Miralrío se
representaban como bloques de 8,5 m. La ortofoto muestra cuerpos
bajos; la asociación con partes del Catastro indica una planta
sobre rasante en los tres casos. La cobertura de la huella es
89,23 %, 92,71 % y 86,96 % respectivamente, sin indicios de niveles
superiores en los cruces identificados. El cambio conserva el
contorno OSM y usa una altura representativa de 3,16 m para una
planta, no una altura medida de LiDAR. Se suprime la modulación
genérica de ventanas del bloque y se aplica material neutro. No
se les atribuye uso específico ni acceso.

Fuentes: [Catastro INSPIRE BU](https://www.catastro.hacienda.gob.es/webinspire/)
y [IGN PNOA](https://www.ign.es/wms-inspire/pnoa-ma), OSM contributors.
Los archivos originales no se distribuyen. Auditoría anonimizada
CHALETS-FINAL-v243.json y CUERPOS-BAJOS-RASANTE-v243.txt;
QA de rechazo conservada por trazabilidad.

## Acumulado desde 0.239
- 40 árboles representativos y 6.832 m² de suelo forestal (0.240).
- 31,875 ha de rasantes LiDAR, 1.095 puntos independientes, error
  medio ponderado 46,56→2,57 cm; 200,20 m de conducción comprobada (0.241).
- Nueve azoteas de Lagos, ocho con volumen superior representativo (0.242).
- Ocho fachadas reclasificadas y tres cuerpos bajos (0.243).

9.611 / 15.493 estructuras con ajuste específico (62,03 %), más
ocho perfiles de fachada. No equivale al porcentaje total de beta.

## QA final
PC y móvil emulado: JSON idénticos salvo indicador de edición.
32/32 fachadas core (27 anteriores +5 nuevas): 514/514 pruebas
de pared/familia de fachada; tres fachadas nuevas en expansión:
32/32 pruebas de pared. Tres cuerpos bajos: 12/12 rayos de techo,
altura representativa de una planta, color neutro y colisión
verificados. Regresión de 357.264 rayos de geometría previa,
347/347 azoteas, 20.444 rayos de techo y 8.683 bordes, todas las
519 masas LiDAR y demás cubiertas y paletas anteriores correctas.
Colisiones con idéntico SHA; sin errores JS ni red exterior.
Los 12 flujos de cartografía de 0.242 se conservan salvo
el flujo de código del juego (los registros CAD3 y la cartografía
permanecen exactamente iguales). 4.936.800 bytes en la edición
móvil, 306.080 bytes de margen hasta 5 MiB.
Decodificación final de los 12 bloques: nativa y Chromium, LZMA WASM
y alternativa JS byte a byte; ocho tramas alteradas rechazadas. La
edición móvil final se probó en paisaje y vertical: menú, mapa,
ampliación, teletransporte, aceleración y giro táctiles sin errores
ni solicitudes externas. Se liberan las referencias a los decodificadores
después de la carga.
