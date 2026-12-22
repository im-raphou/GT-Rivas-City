# Arranque y vegetación en Álamos–Azahar (alfa 0.105)

- El arranque ahora muestra un estado y no habilita los botones hasta que
  la escena esté lista. Se aligeró el trabajo inicial con consultas espaciales
  para no recalcular máscaras y superficies ajenas a cada zona. Sin modificar
  las formas, rutas o colisiones del mapa.
- En la misma máquina de nube y con Chromium de escritorio/SwiftShader, el
  inicio medido hasta el montaje de la escena pasó de **52,06 s a 19,83 s**
  (aproximadamente un 62 % menos). Son dos mediciones de referencia, no
  una promesa de tiempos en Brave, Safari o en otro equipo. La medida excluye
  el primer fotograma de GPU; la prueba con un clic realista de interfaz
  verifica por separado que se puede entrar. Se conservan las trazas de los
  dos perfiles en `pruebas/INICIO-0.10*-medicion.txt`.
- El relieve de ampliación conserva 610.185 vértices referenciados (203.395
  caras) en 198 tiles. Al compartir vértices idénticos dentro de cada tile, los
  atributos de esa malla pasan de 19,53 MB a 4,77 MB incluyendo índices; no es
  el consumo de memoria total del juego.
- Piloto visual: ocho setos de alrededor de 99 m en total y 17 arbustos.
  Las trazas se contrastaron con ortofoto IGN y se recortan para mantener paso
  en caminos, carreteras y huellas de edificio. Apariencia de seto recortado
  tipo arizónica; la especie no se puede certificar desde la ortofoto.
  No se añaden vallas sin confirmación, no hay nuevos accesos y no se cambian
  colisiones. Las copas se agrupan en ocho lotes instanciados.
- Comprobaciones: escritorio, móvil emulado, contornos residenciales,
  corredor ciclista, control de arranque y versión web en localhost. No se
  publicó en GitHub ni se abrió el servidor online.
