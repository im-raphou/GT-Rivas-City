# GT Rivas City 0.610 · Suelo de parcelas
- Refinamiento adaptativo y acotado de los triángulos parcialmente recortados de las parcelas residenciales añadidas desde 0.606.
- Conserva las superficies previas válidas y el algoritmo anterior en todas las demás parcelas.
- Nuevos triángulos requieren nueve muestras de seguridad adicionales y altura sobre la misma malla de terreno.
- No se modifican las colisiones ni el límite geométrico de las parcelas.
- Una parcela conserva el recorte original por una intersección residual detectada con la huella de edificio; el resto mantiene el refinamiento.
