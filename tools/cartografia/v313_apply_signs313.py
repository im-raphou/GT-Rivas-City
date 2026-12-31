from pathlib import Path
import json,shutil,sys
R=Path(sys.argv[1]);F=Path(__file__).parent;a=json.load(open(F/'signs313.json'))
assert len(a)==3
(R/'src/game/signs313_data.js').write_text('/* Public descriptive text, not logos. */\nconst commerceSigns313Data='+json.dumps(a,separators=(',',':'),ensure_ascii=False)+';\n')
shutil.copy2(F/'signs313.js',R/'src/game/signs313.js')
(R/'inventario/ROTULOS-EXPANSION-v313.json').write_text(json.dumps(a,ensure_ascii=False,indent=2)+'\n')
p=R/'src/game/orden.txt';s=p.read_text();line='rotulos_osm.js\n';assert s.count(line)==1;p.write_text(s.replace(line,line+'signs313_data.js\nsigns313.js\n'))
