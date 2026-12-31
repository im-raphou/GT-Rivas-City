import json,sys,shutil
from pathlib import Path
R=Path(sys.argv[1]);F=Path(__file__).parent
a=json.load(open(F/'bake313-pc.json'));b=json.load(open(F/'bake313-mobile.json'))
assert a==b,'offline road paint differs between PC and mobile'
records=a['records'];assert records and all(x['triangleCount']>0 for x in records)
(R/'inventario/QA-ZEBRA-SELECCION-v313.json').write_text(json.dumps([{k:v for k,v in x.items()if k not in ('vertices','stats')}for x in records],ensure_ascii=False,indent=2))
(R/'inventario/QA-ZEBRA-BAKE-v313.json').write_text(json.dumps({'records':[{k:v for k,v in x.items()if k!='vertices'}for x in records],'rejected':a['rejected']},ensure_ascii=False,indent=2))
(R/'src/game/zebra313_data.js').write_text('/* PNOA-visible public stripes: original geometry, baked against road support. */\nconst zebra313Data='+json.dumps(records,separators=(',',':'),ensure_ascii=False)+';\n')
shutil.copy2(F/'zebra313.js',R/'src/game/zebra313.js')
p=R/'src/game/orden.txt';s=p.read_text();line='sidewalk295.js\n';assert s.count(line)==1;p.write_text(s.replace(line,line+'zebra313_data.js\nzebra313.js\n'))
