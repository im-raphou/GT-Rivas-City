# Bordillos, derrape, salida y vuelco (0.114)

- Las ruedas toman la altura de aceras ya registradas y pueden subir las
  isletas bajas no ajardinadas del modelo (20,5 cm). Siguen bloqueando
  muros, escaleras, isletas ajardinadas y obstáculos altos.
- El freno de mano reduce principalmente el agarre trasero y deja rodar
  más al coche durante el derrape. Si se roza un obstáculo, se conserva
  la componente tangencial compatible con el hueco, sin rebotar.
- De parado, en asfalto y fuera del parking, mantener **W + Espacio**
  (acelerador + freno de mano en móvil) prepara la salida. Se ven girar
  las ruedas motrices y sale humo. Al soltar Espacio manteniendo W, la
  salida gana algo de par durante menos de un segundo. No es un turbo.
- Un derrape lateral sobre un desnivel acusado puede disparar el vuelco.
  Un bordillo normal no basta. Se conserva algo de deslizamiento mientras
  gira; si termina sobre el techo, **R** o **Volver a la plaza** lo
  recupera. No hay deformación, daños, vuelco tras cualquier choque ni
  simulación de suspensión independiente de cuerpo rígido.

Se contrastó la separación entre el control arcade y la física de ruedas con
[ArcadeCarPhysics](https://github.com/SergeyMakeev/ArcadeCarPhysics) y
[Randomation Vehicle Physics](https://github.com/JustInvoke/Randomation-Vehicle-Physics).
Código propio en JS; no se copiaron componentes ni recursos Unity.

**Comprobado:** una acera de 15,2 cm y tres isletas pavimentadas de 20,5 cm
atravesadas sin bloqueo en Chromium; siete isletas protegidas siguen
bloqueando. Tras 0,75 s de la misma maniobra de derrape en el banco,
la velocidad fue 65,5 km/h frente a 58,5 km/h en 0.113. La salida preparada
ganó aproximadamente un 8 % de velocidad frente a la salida sin preparar
tras 0,6 s en el banco. En navegador se verificaron el giro de las ruedas,
humo y la transferencia a la salida, el vuelco con entrada de pérdida de
apoyo controlada, la pose final y la recuperación. Falta calibrar el vuelco
en entradas naturales de varias calles; el banco no certifica el modelo de
un coche real. La prueba previa de rasante y choque frontal sigue pasando.
