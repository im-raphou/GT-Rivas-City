# Piloto de caché de raíces (no integrado)
ABBA en Chromium móvil emulado, 844×390, cuatro vistas reproducibles.
A (0.271): 55,858 y 57,610 ms ready; jardines 3,246 y 3,403 ms.
B (caché): 55,180 y 62,458 ms ready; jardines 2,602 y 3,488 ms.
Media A 56,734 s; B 58,819 s. La fase de jardines mejora 0,279 s de media,
pero no consistentemente. Un proceso de preparación de datos coincidió
con la segunda ejecución B y no permite atribuir el resultado al código.
Las cuentas de render de las cuatro cámaras son idénticas. No se conserva
el cambio ni se declara mejora de carga global. Si se retoma, repetir sin
ningún build/cálculo concurrente antes de comprobar exactitud de instancias.
