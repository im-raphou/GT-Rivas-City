# 0.248 — Seis huellas más y recuperación de una geometría
Se incorporan seis nuevas estructuras residenciales con 23 cuerpos
de una a tres plantas, 658,28 m² de huella, y altura/colores
representativos. Zonas próximas a Pilar Bardem, Ángel González,
avenida de las Naciones y Abedul, según ejes públicos cartografiados.
No se atribuyen direcciones o accesos individuales ni propietarios.
Fuente [Catastro INSPIRE BU](https://www.catastro.hacienda.gob.es/webinspire/)
y [IGN PNOA](https://www.ign.es/wms-inspire/pnoa-ma), ortofotos
456000-4467600, 454200-4466400, 455400-4464600, 455400-4467600.
No se distribuyen rasters ni archivos con atributos identificativos.

La sexta huella (#35 del inventario inicial) se recuperó corrigiendo
una operación GEOS sobre GeometryCollection en el proceso de
serialización, sin reducir umbral de cobertura ni aumentar tolerancias.
9 partes de 1–3 plantas, cobertura 99,973%, diferencia simétrica
0,00025 m². Huella y tejado contrastados con PNOA. Cuatro
colisionadores previos cercanos: tres a 4,49–7,22 m, uno en contacto
con un borde, cero solape. Dos pares nuevos comparten límite,
sin superficie de intersección. Se mantienen los colisionadores
anteriores y se añaden nuevos contornos bajo identificadores locales
dgc248-* independientes de OSM.

Verificación de escena previa: 770 muestras de cubierta, perímetros
y colisionadores antiguos, sin malla ni conflicto vial detectado.
Comprobación de PC: 770/770 rayos de tejado y 236/236 de muro,
sin cubiertas ocultas, puntos enterrados, invasión de vías o mallas
previas. Colisionadores 16.018→16.024, anteriores bit a bit idénticos
tras excluir los 6 nuevos (SHA-256
ec2100559aac9cc5efc05439ef9528cbf7c62a3d8a4912e3de184d4284d987d2).
PC y móvil emulado: JSON de resultados idénticos, sin errores JS
ni red externa. 9.638/15.520 estructuras ajustadas (62,10 %,
no porcentaje de beta).
