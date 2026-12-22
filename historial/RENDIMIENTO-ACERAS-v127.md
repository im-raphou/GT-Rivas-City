# Rivas: diagnóstico del arranque (21 de diciembre)

El marcador antiguo `iife-RivasTires` no mide solo la inicialización de la
física. Se instrumentó la llamada de arranque del coche, la copia del atlas
al lienzo de 512 px y la lectura síncrona por separado, sin tocar las físicas.
La primera medición encontró 1.333 s en la lectura (escritorio) y 1.326 s
(móvil emulado), frente a <1 ms en la inicialización de neumáticos. Otras
corridas situaron la misma llamada en aproximadamente 1,6 a 2,6 s. Esa
medición incluye el trabajo de dibujo que el navegador pudiera haber diferido.
No es una medida de FPS, de GPU real ni del Vector.

`perfil-carga-tandas.cjs` toma muestras secuenciales AB/BA con un Chromium
nuevo por muestra, sin bucle de render ni red del juego. Compara los 1.348
buffers de la red vial, todos los nodos de malla e instancias, los tres atlas
y el búfer RGBA de la lectura que usa la adherencia. La comparación de mallas
y atlas va después del reloj de arranque. `QA_MOBILE=1` cambia a móvil
emulado en horizontal. `PROFILE_RUNS=2` son dos pares en orden alternado.

```sh
node perfil-carga-tandas.cjs base.html candidata.html > perfil.jsonl
python3 resumen-contacto.py perfil.jsonl
```

`base.jsonl` es un primer diagnóstico sin candidata. `comparativa*.jsonl`
son las pruebas de marcar el atlas como de lectura frecuente (no se acepta
un cambio que solo mueva el coste entre rasterización y lectura).
`tandas*.jsonl` prueba agrupar marcas de eje con huellas disjuntas.
`aceras*.jsonl` comprueba el reuso local de alturas en vértices repetidos.
No se incluyen fotos, ni material de Google ni geodatos ajenos en este perfil.

El otro archivo prepara las referencias para el siguiente bloque de fachadas.

## Resultado integrado, borrador interno

Conservar la caché efímera por arista/lado de acera: comparte la altura y el
cálculo del borde en los vértices repetidos. Se reinicia en cada arista; no
retiene terreno ni desplaza cálculos a la primera conducción. No toca colisiones,
ancho, pintura ni escalones. Los hashes de mallas, instancias, atlas completos,
mapa RGBA de adherencia y colisiones coincidieron en escritorio y móvil emulado.

| CPU, hasta mundo listo | Control (ms) | Con caché (ms) |
| --- | ---: | ---: |
| Escritorio, orden control/candidata | 17013 | 16510 |
| Escritorio, orden candidata/control | 16461 | 15774 |
| Móvil horizontal emulado | 16042 | 15552 |

La fase aceras+mobiliario dio 947.6→695.0, 799.8→918.0 y 777.6→741.2 ms.
Hay ruido de carga (especialmente en atlas) y solo tres pares, por lo que las
diferencias globales de 0,49–0,69 s no se atribuyen enteras al cambio.

Descartar los dos experimentos de Canvas por ahora: forzar respaldo de lectura
no mejora consistentemente el arranque; el agrupado de marcas conserva bytes
pero empeoró el escritorio en el orden inverso y el móvil de este ensayo.
La lectura del atlas sigue siendo un foco de rendimiento, no queda acelerada.

Validación del borrador numerado: web local arranca y entra directamente al
coche sin errores. En móvil emulado, 3 islas 20,5 cm y acera 15,2 cm
transitables sin bloqueo; 7 muros protegidos, quemado de rueda, salida y vuelco
con rearme correctos. Nunca se publica esta build; el cambio se agrupa con Monte Ciruelo.
