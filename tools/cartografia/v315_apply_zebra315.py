"""Reintroduce the previously verified Boras road stripes only in a local
visual sidewalk repair candidate. Requires identical offline bake from both
editions and the reviewed clipping manifest; actual visibility tested later."""
from pathlib import Path
import json,shutil,sys
R,F=map(Path,sys.argv[1:]);d=json.load(open(F/'boras-clip315.json'));assert d['verifiedSourceProvenance'] and d['patches'];source=F.parent/'ref313';a=json.load(open(source/'bake313-pc.json'));b=json.load(open(source/'bake313-mobile.json'));assert a==b and len(a['records'])==1 and not a['rejected'];r=a['records'][0];assert r['id']==10162389777 and r['triangleCount']==82
(R/'inventario/QA-ZEBRA-BAKE-v315.json').write_text(json.dumps({'records':[{k:v for k,v in x.items()if k!='vertices'}for x in a['records']],'rejected':[]},ensure_ascii=False,indent=2))
(R/'src/game/zebra315_data.js').write_text('/* PNOA-visible Boras stripes: exact previously supported asphalt geometry. */\nconst zebra315Data='+json.dumps(a['records'],separators=(',',':'),ensure_ascii=False)+';\n')
shutil.copy2(F/'zebra315.js',R/'src/game/zebra315.js');p=R/'src/game/orden.txt';s=p.read_text();line='sidewalk295.js\n';assert s.count(line)==1;p.write_text(s.replace(line,line+'zebra315_data.js\nzebra315.js\n'))
