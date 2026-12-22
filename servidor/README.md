# Servidor de GT: Rivas City 0.71

Sirve el juego y su sala compartida desde un solo proceso. El HTML autónomo sigue siendo el modo individual.

## Local: dos ventanas en el mismo ordenador

Instala Node.js 22 o superior. Desde la carpeta del proyecto:

```sh
npm ci --prefix servidor
npm start --prefix servidor
```

En Windows también puedes ejecutar `servidor/Arrancar-Rivas.cmd` con doble clic.
Abre [escritorio](http://127.0.0.1:8787/) y [móvil](http://127.0.0.1:8787/movil.html). En los dos pulsa **Jugar online**. Cierra la sala con la × del contador sin salir del juego. No hace falta compilar si usas el ZIP: `docs/` ya viene generado.

## Para jugar en la misma Wi-Fi

En el equipo anfitrión, cambia el ejemplo `192.168.1.50` por su IP local. En PowerShell:

```powershell
$env:HOST = '0.0.0.0'
$env:RIVAS_ORIGINS = 'http://192.168.1.50:8787'
npm start --prefix servidor
```

En los otros equipos, abre esa dirección en el navegador (añade `/movil.html` para el móvil). Si Windows pregunta por el cortafuegos, autoriza Node solo en redes privadas de confianza. No abras puertos del router para esta prueba.

## Por internet

GitHub Pages solo sirve la parte estática. Esta edición puede alojarse completa en un servicio compatible con Node y WebSocket. Configura `HOST=0.0.0.0`, `RIVAS_ORIGINS=https://tu-dominio` (sin barra final) y el `PORT` asignado por tu alojamiento. Comando de instalación: `npm ci --prefix servidor --omit=dev`; arranque: `npm start --prefix servidor`. El proxy HTTPS debe permitir el upgrade WebSocket de `/rivas-online` y preservar el Host público. GET `/salud` devuelve JSON breve. No se ha desplegado ningún servidor público con esta edición.

## Alcance de esta alfa

Una sala, hasta 16 conexiones configuradas, sin cuentas ni chat. Compartís posiciones, modelos y colores de coche, faros, frenada y avatares exteriores. Los jugadores se marcan en el minimapa normal. No hay choques entre jugadores. El tráfico, metro, interiores y relojes siguen siendo locales; los rivales que entren a un interior desaparecen de la vista. Las ruedas y el paso por desniveles se representan visualmente; no hay física competitiva validada por el servidor. No hay historial de jugadores, sesiones ni coordenadas persistentes. Para jugar por internet con desconocidos y montar carreras competitivas, faltan moderación y validación de la conducción en el servidor.
