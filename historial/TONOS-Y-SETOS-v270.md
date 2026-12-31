# 0.270 — Cubiertas y setos (tanda agrupada 0.268–0.270)

## Cubiertas

189 candidatos de tonos con máscara interior erosionada de ortofotos
PNOA, revisados visualmente: se descartan sombras, placas solares
y otros casos dudosos. Se han seleccionado 103 cuerpos de cubierta
de expansión, sin variar huella, alzado ni envolvente de pared.
Paleta: {'teja': 65, 'grafito': 18, 'arena': 18, 'claro': 2}.
Representa tonos dominantes, no texturas o material medido exacto.
1.166/1.166 rayos en PC y móvil, antes y después; se mantienen exactos
los 150 hashes de geometrías de cubierta y pared y los colores de
pared. Continúan 1.344 colores anteriores y no se modifica el
contador de estructuras específicas.

## Setos

Se han consultado tiras verdes estrechas y continuas en PNOA sobre
divisiones de parcela previamente representadas. De 105 candidatos
estrictos, se rechazan 21 visualmente ambiguos y 4 por duplicidad
o superposición. Las 80 tiras restantes son 334,45 m de longitud
cartográfica; tras las guardas y prueba real PC, 79 tiras y
191 cuerpos instanciados suman 328.761 m.
Altura y anchura de vegetación representativa, no especie ni
censo botánico; sin accesos u otros cierres nuevos.
Todos los cuerpos se apoyan en el terreno real, con error máximo
de raíz 0.000003751 m; sin cruces de calzada, edificios,
divisiones incompatibles o plantas anteriores. Las cinco capas
anteriores se conservan exactas.

Fuente: IGN PNOA y contornos ya derivados de Catastro INSPIRE,
sin distribución de ortofotos originales ni datos identificativos.

PC y móvil emulado: los resultados de esta auditoría coinciden
exactamente, 191 raíces/divisiones/copas correctas, 328,761 m
visibles. Los hashes de las cinco capas previas, incluido el lote
634 de 0.267, son idénticos.

Regresión completa de parcelas y cubiertas PC/móvil conservada;
12 flujos exactos en nativo, WASM y fallback JS, ocho tramas inválidas
rechazadas. HTML móvil 5.032.836 B.
Navegación móvil real: horizontal y vertical, mapa, teletransporte
y conducción táctil (2.700 m, giro 0.062 rad).
Sin errores ni conexiones externas.
