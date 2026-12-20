# Covibar CV-B01 · Plaza de la Regenta

Se agrupan tres piezas cartográficas contiguas del mismo conjunto residencial, no tres edificios exentos. El candidato queda deliberadamente limitado a cinco huellas de esta fila. Pasa con perfil residencial, cuatro plantas, 12,9 m de altura del modelo, cinco vértices sin perder el punto intermedio de la medianera y área entre 365 y 403 m². 594718511, 594718512 y 594718514 pasan; 594718513 (encuentro irregular) y 594718515 (testero corto) mantienen el modelo anterior. No se asigna esta plantilla al resto de la plaza.

Se conserva planta, cubierta, orientación, altura, cota local y colisiones originales. El patrón propio comparte ladrillo, juntas, modulación y cuatro bandas de ventanas adaptadas a las longitudes de cada cara. No se presupone el estado de rehabilitación ni se reconstruyen huecos, comercios o portales específicos. Se cuenta como tres **módulos mejorados**, sin cotejo fotográfico individual. El tono es aproximado y no se usan fotos ni texturas de terceros.

- [Memoria municipal ARRU, p. 5](https://sede-electronica.rivasciudad.es/wp-content/uploads/sites/6/2020/01/2020.01.27-arru-covibar.pdf#page=5): tipología de vivienda colectiva, ladrillo visto y cuatro alturas en conjuntos del barrio. No identifica el color o los huecos concretos de estas tres piezas, ni demuestra a qué fase de construcción pertenece este frente.
- [OpenStreetMap, huellas por identificador](https://api.openstreetmap.org/api/0.6/ways.json?ways=594718511,594718512,594718513,594718514,594718515): datos originales de planta y niveles usados por el modelo.

Prueba: `python build_html.py; CHROMIUM=/tmp/chromium node pruebas/covibar-regenta.cjs`. La prueba carga el HTML y compila el shader al renderizar, comprueba los 3/5 candidatos y sus colisiones y cotas individuales.
