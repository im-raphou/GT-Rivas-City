# Reutilización de parcelas al arrancar · 0.289
El decodificador original se conserva. Únicamente se comparte el resultado de la fuente canónica durante la preparación, entre consumidores de solo lectura; se suelta la referencia de caché al finalizar. Las llamadas independientes conservan su propia validación.

Ensayo ABBA aislado, Chromium/SwiftShader con perfil móvil: tiempos hasta escena preparada A 62,23 s y 66,67 s; B 58,70 s y 59,65 s. Media 64,45→59,17 s (−8,19 %, no extrapolable a un equipo físico). Memoria JS tras GC 1.417,38→1.349,75 MB (−67,63 MB, −4,77 %). Decodificaciones reales 13→1. La fase de jardines pasó de 3,47 a 1,35 s de media; la fase inicial de parcelas no mejoró (13,97→14,50 s). No se modifican mallas, instancias, atlas, terreno, contacto, colisiones ni red de vías: pruebas de las cuatro escenas idénticas.

La caché se incorpora en 0.290 tras verificar las mallas previas y regresar cubiertas/fachadas, jardines/setos, parcelas, transporte y controles móviles. Los números comparan exclusivamente el cambio de caché sobre 0.288, no la versión completa posterior.
