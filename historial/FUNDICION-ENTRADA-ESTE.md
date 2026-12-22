# Entrada este de Rivas Centro desde Fundición

La prueba original registraba cinco correcciones del motor de colisiones
durante la misma maniobra: al pasar el centro del vehículo a la rampa
subterránea, una esquina del coche quedaba fuera del ancho marcado.

- Se ensancha de forma gradual solo la boca de la rampa ficticia en los
  últimos 10 m. Su máxima anchura en el juego pasa de 6,20 m a 7,70 m; el
  tramo interior mantiene los 6,20 m.
- Malla, muretes y ancho de colisión usan el mismo perfil.
- El centro del coche tiene que alinearse con el mismo carril de antes para
  iniciar la bajada. No se mueve el eje, no se modifica la glorieta real y
  ambos sentidos siguen separados. Estas anchuras son del prototipo, no una
  medición oficial de la obra.
- `node pruebas/ruta-bambu.cjs` comprueba entradas y salidas por el carril
  correcto, luego recorre la guía y abre Bambú. `node pruebas/ruta-bambu-trafico.cjs`
  vuelve a recorrerla con tráfico ambiental simulado.

Vehículos ambientales activos no garantizan tráfico cercano: en la
versión nocturna previa no se observó un NPC a menos de 15 m en esta ruta.

La capa superficial de la boca toma el color de la calzada y desvanece
progresivamente hacia el pavimento interior. Las pruebas de navegación
comprueban colisión, sentidos y continuidad, no la réplica exacta del murete.
En la prueba a través de Fundición pasamos de cinco correcciones a cero.
