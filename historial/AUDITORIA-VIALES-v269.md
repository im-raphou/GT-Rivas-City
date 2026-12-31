# 0.269 — Auditoría de cuatro marcos viales

Huelva/Soria, Levante/Mirador, Beguinas/Simone de Beauvoir,
Asunción Balaguer. 19.612 muestras de eje y borde: 19.513 puntos
sobre geometría genérica de calzada, ninguno enterrado y ningún
punto sin terreno. 99 muestras sin *malla genérica* se agrupan
exclusivamente en los dos pasos elevados de Aurelio Álvarez
(72) y Juan Gris (27), que el constructor genérico omite
intencionalmente y que tienen mallas especializadas propias.
Esto no es una prueba de cobertura de esas mallas especiales;
se prepara auditoría separada. No se convierte indiscriminadamente
una calle de convivencia/pavimento claro en asfalto.

Auditoría real de las mallas específicas: de las 99 muestras,
51 están sobre asfalto y 48 en zonas pavimentadas adyacentes
(ninguna está sin superficie); 721/721 muestras de los carriles
dedicados coinciden con la altura de navegación esperada. Las
cuatro rutas de coche, dos aceras y carril bici de Aurelio Álvarez
conservan sus comprobaciones de navegación. Sin cambiar geometría.
