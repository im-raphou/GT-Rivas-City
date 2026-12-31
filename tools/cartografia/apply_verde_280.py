from pathlib import Path
import sys
R,F=map(Path,sys.argv[1:])
(R/'src/game/vivero_verde280_data.js').write_text((F/'vivero_verde280_data.js').read_text())
(R/'src/game/vivero_verde280.js').write_text("""/* Vegetation belts around public sports ground, approximate PNOA interpretation. */
const viveroVerde280Groups={Vivero:viveroVerde280Data};
const viveroVerde280=[makeCovibarEntorno(viveroVerde280Data,'El Vivero · arbolado · ','oeste158-este_vivero280-',false,false,false)];
""")
p=R/'src/game/orden.txt';s=p.read_text();assert s.count('supera_suelo279.js')==1
p.write_text(s.replace('supera_suelo279.js','supera_suelo279.js\nvivero_verde280_data.js\nvivero_verde280.js'))
(R/'pruebas/vivero-verde-v280.cjs').write_text((F/'vivero-verde-v280.cjs').read_text())
