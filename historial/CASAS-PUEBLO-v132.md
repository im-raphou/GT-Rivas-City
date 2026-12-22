# Dos hileras de viviendas entre Suiza y Noruega (0.132)

El PNOA de Casa Grande muestra dos hileras de casas adosadas con cuerpos
altos y bajos, no edificios planos de altura uniforme. Las 18 huellas
OSM se contrastaron con Catastro INSPIRE BuildingPart, municipio 28123
(archivo de publicación 21 agosto 2026).
El ajuste por vivienda individual se rechazó porque las huellas OSM
y las partes del suelo no coinciden con suficiente precisión. En su
lugar, se remodelaron las dos hileras como conjunto a partir de las
partes de Catastro; 74 polígonos de volumen elegibles (≥60% dentro de la
huella grupal original y sin interferir significativamente con otras
huellas): 46 de una planta, 18 de dos, 10 de tres. Se excluyeron los
anexos ambiguos. La cobertura de la huella previa por fila es 84,13 y
84,52%; las plantas no se atribuyen a propietarios o viviendas
concretas. La geometría derivada sustituye al render y las colisiones
genéricos de las 18 huellas; no se superponen ambos modelos.
Los colores de muro y cubierta son aproximaciones; la cotas de forjado
se estiman a 2,85 m por planta. Las ventanas son genéricas y no se
pretende que correspondan a una fachada fotografiada. No se crean
entradas, jardines privados, interiores ni mobiliario dentro de casas.

Fuentes:
- [D.G. Catastro INSPIRE BU, 28123](https://www.catastro.hacienda.gob.es/INSPIRE/Buildings/28/28123-RIVAS%20VACIAMADRID/A.ES.SDGC.BU.28123.zip)
- [IGN PNOA](https://pnoa.ign.es/) EPSG:25830 BBOX 455775,4464280,456155,4464580, 4px/m para identificar grupos.
- Huellas OSM integradas en el juego. No se distribuye el orto original,
  archivos brutos del Catastro ni datos personales de parcelas.

Generador: tools/cartografia/pueblo_casas.py.
Pruebas: pruebas/casas-pueblo-v132.cjs, escritorio y móvil emulado.

Comprobación de aceptación: 1.528/1.528 muestras de cubierta a la altura
esperada, 1.528/1.528 puntos de volumen bloqueados, 74 polígonos de colisión
únicos, se retiran los 18 contornos antiguos. 175 segmentos compartidos
sin cara duplicada, 385 expuestos; se conserva el paso en 2.571 muestras
de vial y carril bici de la zona. Se simplificó únicamente por tolerancia
submilimétrica (0,00035 m) para eliminar triángulos casi colineales. No
cambia la altura del terreno ni el acceso de Metro Pueblo.
