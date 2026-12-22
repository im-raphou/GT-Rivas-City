# Servicio de metro desde Futura · 0.69

Dos composiciones en 0.68 compartían un ciclo de aproximadamente 303 s. En Pueblo, se observaron unos 5 s entre los dos sentidos y luego casi cinco minutos sin pasos.

0.69 precalcula un ciclo por vía con la dinámica anterior: se mantienen las curvas, perfiles, límite de 19,5 m/s, frenada, tramo cubierto y parada de 11 s en Pueblo. Tres composiciones por sentido con separación temporal de un tercio de ciclo. El ajuste es del servicio ficticio, no del horario real.

| Punto exterior comprobado | Mayor hueco medido, contando ambos sentidos |
| --- | ---: |
| Urbanizaciones | 77,55 s |
| Tramo oeste, punto medio | 68,55 s |
| Futura hacia Urbanizaciones | 74,25 s |
| Futura hacia Pueblo | 72,00 s |
| Tramo este, punto medio | 58,88 s |
| Pueblo | 98,48 s |

Muestras durante 937,5 s de simulación. Se contaron trenes con sus tres coches visibles, sin saltos visibles en 18 vueltas y con 891 muestras de composiciones ocultas dentro del tramo cubierto. Con una sola dirección, 101,18 s máximos medidos. Mapa ampliado e interiores conservan su pausa. No se ha añadido parada o embarque en Futura.

Reproducir con Node/Playwright: pruebas/futura-servicio-v069.cjs. Para emular móvil horizontal: QA_GAME=Rivas_Sector01_v36_Movil.html QA_MOBILE=1. La comprobación de escritorio usa el botón Futura. No es una prueba en móvil físico.
