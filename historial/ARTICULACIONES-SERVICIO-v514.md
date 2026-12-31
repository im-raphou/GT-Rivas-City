# Vehículos de servicio articulados · v0.514

Base privada v0.512; v0.513 fue candidata y no se publicó. Se agrupan seis nuevas configuraciones en un mismo lanzamiento.

| Vehículo | Equipo articulado |
| --- | --- |
| Vinis Urban Ambulance | Dos puertas traseras independientes. |
| Vinis City School Bus | Dos hojas de entrada articuladas y puerta trasera. |
| Vinis Box Delivery Truck | Persiana de nueve lamas con recorrido curvo, plataforma abatible y altura regulable con bloqueo secuencial. Soportes visibles entre chasis y plataforma (representación esquemática, no cálculo hidráulico). |
| Vinis Flatbed Tow Truck | Plataforma deslizante de 1,25 m, inclinación de 18,5°, cabrestante gira en ambos sentidos, orden de apertura/cierre interdependiente. Aún no engancha ni transporta otros vehículos. |
| Camper Van | Puertas traseras independientes de origen. |
| Food Truck | Toldo lateral y mostrador abatibles (90°); mostrador requiere toldo ≥84,5%, y no se permite retraer el toldo mientras el mostrador siga abierto. |

Se conservan los doce equipos anteriores. Controles individuales desde EQUIPO -> AJUSTAR, despliegue y recogida con vehículo parado en terreno firme; bloqueo/retracción de seguridad. Las mallas originales licenciadas CC BY 4.0 se han reagrupado en pivotes conservando en reposo atributos, buffers y multiplicidad de índices de triángulos; el soporte esquemático del camión de reparto es geometría nueva, no se confunde con los componentes originales ni se afirma simulación estructural. La inicialización antes de recibir GLB no intenta crear el soporte hasta disponer de los componentes (bug encontrado en prueba real y corregido).

## Calidad y transporte

Se mantienen 420 vehículos de catálogo, 85 de tráfico, sin sumar vehículos duplicados. Se añaden tres variantes escritorio de detalle alto (ambulancia, autobús, reparto); grúa, camper y food truck conservan variante móvil en el host para caber en el límite de almacenamiento, versiones de detalle alto actualizadas están en los fuentes. No se eliminan variantes hero previas. Presupuesto host final 256.893.714 / 256.901.120 bytes.

## Verificación

- Unit test con Three.js y nodos de los modelos reales: 18 rigs desplegar/recoger, interbloqueos, 16+2 tipos de equipo, pre-GLB utilidad ausente/vacía no lanza excepción. Pruebas exactas de geometría en reposo; script de poses 0/50/100% para toldo, mostrador y puertas camper.
- Capturas reales en el estudio de modelos del juego, navegador Chrome móvil emulado ligero: v0.513 candidata, ambulancia, autobús, reparto (6 capturas cerradas/abiertas, soporte articulado visible al desplegar y oculto al recoger); v0.514 candidata, grúa, camper y food truck con controles táctiles utilizados, posiciones/giro verificados y recogida. La grúa gira el cabrestante en ambos sentidos mediante los controles reales. Nada publicado en esas pruebas.
- La selección inicial de reparto antes de cargar GLB provocó una excepción en candidata; guardia añadida y probada en arranque móvil con selección guardada. No se presenta como fallo del jugador en una versión publicada.
- Pendiente cierre de pruebas escritorio/compatibilidad antes del despliegue. Los modelos de servidor no crean interiores navegables ni nueva interacción de carga/gancho.

Créditos de las mallas y adaptaciones en assets/vehicles/ATTRIBUTION.md.
- Prueba escritorio (QA con renderizado repetido de mundo suprimido después del primer frame, no altera la versión publicada): cargó el boxdelivery hero real de 36.148 triángulos, controles de persiana, plataforma y altura alcanzan 100%; captura recogido real. La captura desplegada y resto de la secuencia escritorio se interrumpieron por lentitud extrema del renderizador de software. No se afirma que la regresión visual escritorio completa haya pasado. Prueba de nodos GLB en Three.js repetida con las **18 variantes hero**, todos los recorridos/interbloqueos y reposo verificados. Las seis interfaces móviles reales sí fueron verificadas con captura recogida/desplegada. El usuario puede confirmar la experiencia de escritorio en su GPU real.

- Chrome normal emulado: controles en 94,2 s; WebKit ligero: 89,9 s; ambas regresiones completas pasaron sin errores ni peticiones externas. iPhone físico pendiente. Despliegue privado confirmado 13:06 UTC.
