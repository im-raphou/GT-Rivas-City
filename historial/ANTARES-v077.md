# IES Antares · exterior (0.77)

- Huellas existentes: OpenStreetMap `w454589732` (edificio docente) y `w454589733` (pabellón). Se sustituye el aspecto residencial, sin cambiar sus dos colisiones originales. Simula el exterior, no reproduce aulas, conexiones internas ni accesos al recinto.
- La diferencia entre los tejados se apoya en el **MDS05 del IGN**, con muestreo de celda de 5 m (no topografía de la cubierta ni alturas centimétricas). Se cotejaron las partes de dos y tres niveles y el pabellón en el fichero INSPIRE BU 28123 de la Dirección General del Catastro. El número de niveles visibles desde la calle varía con la rasante.
- La [foto de la ficha municipal](https://www.rivasciudad.es/equipamiento/i-e-s-antares/) informa la fábrica beige y las franjas acristaladas; las divisiones y la carpintería son aproximadas. El material y la geometría del juego son originales.
- La [ortofoto PNOA](https://pnoa.ign.es/) se usó para seguir la acera de calle de Fernando Trueba, fuera del recinto. No se añadieron cruces ni carriles de circulación. 
- También se distinguen las dos pistas exteriores vistas en PNOA, con pavimento y marcas propias e interpretación de las copas. Son decorativas, sin nuevos accesos ni colisiones.
- Las referencias no se incluyen en el ZIP. `pruebas/antares-v077.cjs` comprueba cubierta, colisiones y visibilidad y continuidad de la acera, con el móvil en emulación.
