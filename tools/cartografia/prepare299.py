import json
from pathlib import Path
F=Path('../../ref299')
base=json.loads((F/'base299-pc.log').read_text())
assert not base['errors']and not base['network']
accepted=base['result']['baked']['accepted'];rejected=base['result']['baked']['rejected']
source=json.loads(Path('inventario/COMERCIOS-EXTERIORES-FUENTE-v299.json').read_text())
assert len(accepted)>0
assert all(any(r['name']==s['name']and r['edge']==s['edge']and r['building']==s['building'] for s in source)for r in accepted)
for r in accepted:
 assert r['probes']==35*len(r['patches']) and r['triangles']>=2
for r in accepted:print(r['name'],r['edge'],r['facadeType'],[(p['kind'],p['bounds'])for p in r['patches']])
print('accepted',len(accepted),'rejected',rejected,'patches',sum(len(r['patches'])for r in accepted))
Path('src/game/commerces299_data.js').write_text('const commerces299Data='+json.dumps(accepted,ensure_ascii=False,separators=(',',':'))+';\n')
p=Path('src/game/orden.txt');s=p.read_text();assert 'vegetacion298.js\n' in s
if 'commerces299.js' not in s:s=s.replace('vegetacion298.js\n','vegetacion298.js\ncommerces299_data.js\ncommerces299.js\n');p.write_text(s)
