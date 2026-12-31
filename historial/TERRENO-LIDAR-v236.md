# 0.236 · Rasantes de Bernardo Atxaga y Fernando Trueba

Dos zonas de 150 × 175 m y 125 × 200 m (51.250 m²), respectivamente.
2.182 nodos remuestreados del MDT50cm de 2024 NPC01 provisional a una
malla de 5 m, exactamente decodificados en centímetros. El predictor
bidimensional reduce la representación base64 original en un 44–45 %;
el HTML móvil completo mide 5.171.886 bytes, aún por debajo de 5 MiB.
El relieve, el asfalto que lo acompaña y las consultas de la física
comparten la triangulación. Mantenemos la transición de 35 m al MDT
anterior y la reconstrucción verificada de Pilar Bardem sin cambios.

21 vías OSM locales contrastadas con sus etiquetas originales:
ninguna tiene bridge/tunnel/layer no superficial. Sin solapamiento
de pasos especiales, estadio o la zona antigua del mapa. Los campos
oneway y tunnel NO son equivalentes (aclaración del análisis 0.235).
Datos OSM © OpenStreetMap contributors, ODbL.

PC: Bernardo Atxaga/Platón 43 puntos, error medio absoluto respecto
al MDT 1,2600 → 0,02454 m. Fernando Trueba/Nuria Espert y conexiones,
34 puntos, 0,73781 → 0,01910 m. Son puntos dentro de las zonas centrales
de las dos mallas, no precisión garantizada de toda la ciudad.
837 comprobaciones de superficie vial nueva, sin huecos ni
enterramientos; 9.272 comprobaciones de terreno, todas correctas.
Recorridos de 40 y 25 m a velocidad moderada sin contacto ni salto.
0.235: 660 puntos de carretera, 16.416 de terreno, 48 m de prueba y
distancia respecto al MDT exactamente preservados. Hash de colisiones
inalterado.

Caché offline de construcción: data/mdt_local_cache_v236.npz contiene
457.246 valores de una retícula de 5 m derivada de tres hojas oficiales
(0560-1-7, 0560-1-8, 0583-1-1). No se carga durante el juego. No contiene
los GeoTIFF originales. La caché reproduce exactamente los 2.182 nodos
de esta entrega y permite identificar futuras zonas aun sin las hojas
originales; para validar puntos independientes acudir a la fuente
original. Obra derivada de MDT50cm-cob3 2022-2025 CC-BY 4.0 scne.es.

Pruebas: pruebas/rasantes-lidar-v236.cjs,
pruebas/decodificar-terreno-v236.cjs, pruebas/compresion-terreno-v236.cjs.

Móvil emulado: las métricas de los tres terrenos, las alturas, los
recorridos y los puntos de carretera son idénticas a escritorio.
Cero errores JS/peticiones de red. No prueba dispositivo físico.
