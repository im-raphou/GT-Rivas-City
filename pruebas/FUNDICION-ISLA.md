# Fundición · pavimento e isla
- fundicion-isla.cjs: lanza el HTML autónomo real en Chromium, comprueba los 56 tramos del bordillo con rayos verticales, ausencia de bordillo fuera de su huella y ausencia de rampa en la zona interior muestreada.
- fundicion-captura.cjs: renderiza el mismo juego en luz de día; solo fija cámara y hora.
- ruta-bambu-trafico.cjs: ejecuta dos fases de tráfico con el motor de conducción y la ruta Futura → Fundición → parking → Bambú.
- movil.cjs: arranque en pantalla estrecha, menú, modo horizontal y aceleración más giro multitáctil.
- No se añaden colisiones duras en la isla ni se modifica el perfil del parking, el eje de los carriles o la altura del terreno base. El bordillo exterior modelado es de ≈12 cm (no medido sobre el terreno).

## 0.38 · Boca compartida con la calle
Se comprueba que la anchura del acceso es 6,42 m, que la malla de la rampa
no aparece en tres puntos del anillo y que los carriles del parking siguen
permitiendo entrar y salir en su sentido, sin aceptar el contrasentido.
