GT Rivas City v0.515 | Delta privado de v0.514.
- Adherencia vectorial (asfalto, adoquín, hormigón, grava) en carreteras de todo el mapa, no solo el atlas local.
- Minimapa: refresco al mover o girar después de las físicas y antes de render 3D, con reloj monotónico y comprobación de visibilidad real.
- No se modifican las geometrías, garaje, ni catálogo.
- Aplicar los archivos de GT-Rivas-City sobre la versión 0.514 y sustituir los archivos de Pipeline/host-delta; eliminar los activos listados en Pipeline/host-remove.json.
- Cuatro superficies probadas en el mapa con frenada desde 30 km/h; asfalto 3,45 m, adoquín 3,90 m, hormigón 3,68 m, grava 4,85 m, sin contactos. Se conserva la capa parking y el despegue de rasante.
- Chrome móvil emulado: regresión completa, 13,73 m en prueba de conducción, giro, sectores y zoom; sin errores ni peticiones externas.
- Minimapa PC: prueba de teclado desde aparición sin teletransporte, 15,14 m, 32 repintados y 0,117 m diferencia final entre cámara de mapa y jugador. La variante QA de esa prueba suprime dibujo 3D después del primer fotograma por las limitaciones gráficas de la máquina de pruebas; conserva simulación e interfaz. No confundir con una prueba de rendimiento en PC físico.

- WebKit (Safari emulado), modo ligero: prueba completa de arranque, vehículo, Cristo, A-3, Pueblo y La Luna sin errores ni peticiones externas. iPhone físico pendiente.
