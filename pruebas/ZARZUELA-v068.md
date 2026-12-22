# Zarzuela / Juan Ramón Jiménez · 0.68

Ámbito: parque y dos hileras entre Avenida de la Zarzuela, Calle de Juan Ramón Jiménez y Calle de los Nibelungos.

## Datos y límites

- [OpenStreetMap](https://www.openstreetmap.org/copyright/es): huellas, niveles etiquetados y trazado de cuatro caminos en data/sector.json. No se cambiaron sus datos ni los contornos de las colisiones.
- [IGN España · PNOA](https://pnoa.ign.es/pnoa-imagen/ortofotos-pnoa-maxima-actualidad): recorte de contraste EPSG:25830, 453890 / 4468315 a 454095 / 4468540, solicitud visual 0,20 m/píxel. Se comprobaron la forma general de ambas hileras, cubiertas inclinadas, caminos y copas en espacio público. No se incluye el recorte de trabajo.
- Referencia de carácter urbano: [PGOU Rivas, memoria de información](https://www.rivasciudad.es/wp-content/uploads/2025/06/B.I.1_Memoria-de-informacion.pdf#page=89). No es un alzado ni certifica los huecos concretos.
- 10 viviendas en la hilera oeste y 13 en la este. Se dejaron fuera los 12 módulos al norte sin dos alturas explícitas. Se conserva la cota del alero del juego; la cubierta visual añade una cumbrera aproximada de hasta 1,34 m. Ventanas, materiales pintados y especies son representaciones.
- 16 árboles tras excluir candidatos en senderos o incompatibles con el suelo público. No incluye espacios privados, jardinería pequeña ni mobiliario sin verificar. No cambia tráfico, física, trazado de calzada ni perfil de bordillos.

## Prueba reproducible

Construir las variantes con python build_html.py, python build_html.py --movil y python build_html.py --web. Ejecutar node pruebas/zarzuela-v068.cjs con Playwright/Chromium. Móvil: QA_GAME=Rivas_Sector01_v36_Movil.html QA_MOBILE=1.

La edición de escritorio registra 23 fachadas con cubierta, aproximadamente 415,05 m de caminos tratados y 16 árboles en la escena. La prueba proyecta 433 rayos: material visible, sin tramos enterrados ni invadiendo la calzada en las muestras. 1.023 tramos de comprobación peatonal sin bloqueo. Emulación de iPhone en horizontal, no iPhone físico.
