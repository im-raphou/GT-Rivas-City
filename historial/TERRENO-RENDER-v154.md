# 0.154 · Agrupación espacial de terreno y A-3

Continuación privada de 0.153, sin modificación del relieve ni de la calzada
cartográfica. No cambia la versión pública 0.150.

## Implementación

Los dos lotes de CORE TERRAIN de 115.200 caras cada uno se subdividen por
centroide en 12 teselas de 96 m cada uno; dos lotes grandes de la A-3
(106.370 de firme y 35.152 de marcas) se subdividen en 31 teselas de 240 m cada
uno. Los arcenes existentes se conservan. Total: 371.922 triángulos
redistribuidos en 86 mallas en lugar de cuatro. Se vuelcan los índices sin
modificar el orden de vértices de cada triángulo. Los atributos position,
normal y uv quedan compartidos por referencia con cada tesela del lote; la
A-3 adquiere un índice de 32 bits (~1,70 MB de índices en memoria). No hay
reducción de resolución, LOD, eliminación de triángulos ni distancia máxima.
Las cajas/esferas se calculan sobre todos los vértices referenciados; no se
recortan en el borde de la tesela. Se preservan materiales, propiedades de
sombra y transformaciones. Se realiza al final de la construcción (tras
consultas del terreno, firme, caminos y colisiones). No se deben liberar por
separado las geometrías que comparten atributos.

La alternativa inicial con solo dos terrenos densos mejoró la cámara lateral
un 8,93% y apenas las otras. Se amplió al firme y las marcas de la A-3. La
mejora no depende de la resolución de pantalla ni de degradar el detalle.

## Comprobaciones, escritorio y móvil emulado

- Hash SHA-256 de los atributos y multiconjunto de cada triángulo (índices
  ordenados lexicográficamente por triángulo, sin permutar su orientación):
  435 lotes originales y 1.821.297 triángulos exactos, ahora 517 lotes.
- Hash de otras mallas, instancias, atlas, mapa de contacto y todos los
  colliders idénticos dentro de cada edición.
- Comparación de cinco imágenes por edición, mismo encuadre, luz, sombras,
  tamaño de visor: cero píxeles RGB distintos y PNG byte a byte idénticos.
- Ningún fallo JS ni petición a recursos externos en pruebas autónomas.
- Menos triángulos realmente enviados al render principal de la escena:

| Vista | Escritorio antes → después | Reducción | Móvil antes → después | Reducción |
|---|---:|---:|---:|---:|
| Plaza | 2.787.363 → 2.641.665 | 5,23% | 3.055.249 → 2.913.727 | 4,63% |
| Partija | 576.977 → 576.977 | 0% | 607.610 → 607.610 | 0% |
| Levante | 1.340.607 → 1.199.085 | 10,56% | 1.672.978 → 1.527.760 | 8,68% |
| Aérea | 1.603.866 → 1.459.608 | 8,99% | 1.678.164 → 1.533.906 | 8,60% |
| Lateral | 1.290.482 → 1.066.435 | 17,36% | 1.393.801 → 1.197.017 | 14,12% |

Las llamadas de dibujo pueden aumentar: en la vista lateral escritorio
3.063 → 3.074; en Levante escritorio 364 → 362. Las primitivas de sombra
no cambian (suelo y firme no proyectan sombra). Son contadores de geometría,
no medidas de FPS en el Vector ni en un iPhone real.

```sh
QA_GAME=../base153/Rivas_Sector01_v36.html QA_PHOTO=/tmp/base- node pruebas/terrain-culling-v154.cjs > /tmp/base.json
QA_PHOTO=/tmp/final- node pruebas/terrain-culling-v154.cjs > /tmp/final.json
python pruebas/comparar-terrain-v154.py /tmp/base /tmp/final
# Repetir con QA_MOBILE=1 y el HTML móvil de base.
node pruebas/perfil-terrain-v154.cjs ../base153/Rivas_Sector01_v36.html Rivas_Sector01_v36.html
```

Pruebas, matrices y comparación de píxeles en `pruebas/TERRAIN-v154-*`,
`pruebas/COMPARACION-TERRAIN-v154-*` y `pruebas/RASTER-TERRAIN-v154-SHA256.txt`.

## Coste de arranque

Cuatro arranques CPU consecutivos AB/BA por edición, mismo Chromium sin bucle
de vídeo. La agrupación añade 226–238 ms en escritorio, 239–249 ms en
móvil emulado; mediana total: 22,708 → 23,227 s (escritorio) y
22,154 → 22,289 s (móvil emulado). El arranque no mejora, y la muestra no
permite concluir un cambio global consistente. Se conserva la mejora de
render a cambio de este pequeño coste inicial. Registros
`pruebas/PERFIL-TERRAIN-v154-*.jsonl`.

## Regresiones

La prueba completa de Partija (v0.151: firme, bordes, continuidad,
conducción de 177,4 m y colisión) en escritorio y la de patios (v0.153:
2.742 rayos de tejado, 604 de patios abiertos, terreno, vegetación y
colisión) en móvil empaquetado devuelven exactamente los JSON previos.
Arranque web de escritorio en localhost: botón de entrada bloqueado durante
carga y operativo al terminar, partida en coche correcta. En móvil sin
instrumentación del bucle de vídeo, se han probado menús, teletransporte a
Cristo, aceleración (2,345 m) y giro (0,104 rad) con mandos táctiles y
cambio de orientación. No se ha probado en hardware físico.
