# Detalle residencial por sectores · v0.502
Los siete edificios con reconstrucciones de cuerpos detalladas pasan de 14 mallas globales a 12 teselas existentes de BLD1 que se cargan por proximidad. Se mantienen los 364 identificadores del manifiesto. Se preservan exactamente las 3.480 posiciones, normales, colores y atributos de fachada/cubierta (incluidos ceros con signo IEEE), y todos los atributos anteriores.
La prueba en navegador ha verificado las 14 geometrías por el hash de cada atributo en las posiciones reales de las teselas; el registro de 16.025 colisionadores es idéntico. Seis capturas de siete son píxel a píxel idénticas; en la séptima las diferencias de escena son mínimas en vehículos/mobiliario dinámico, sin diferencia visible en el edificio. El escritorio continúa usando generación directa.

La ventaja buscada es escalar el número de edificios de detalle sin aumentar la memoria inicial de geometría global. No se afirma una reducción general del tiempo de carga. El iPhone físico sigue pendiente de prueba.

Regresiones completas: Chrome móvil emulado, 28,4 s hasta controles; WebKit móvil emulado, 43,5 s hasta controles. Ambas pasan carga, mapa, sectores y conducción/tacto con cero errores y peticiones externas. Son mediciones de laboratorio individuales, no un tiempo de carga garantizado ni una comparación de velocidad concluyente.
