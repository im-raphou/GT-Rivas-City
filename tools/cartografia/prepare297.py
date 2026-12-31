import json
from pathlib import Path
F=Path('../../ref297');d=json.load(open(F/'base297-pc.log'))['result'];m=json.load(open(F/'base297-mobile.log'))['result']
assert {k:v for k,v in d.items() if k!='oldMeshes'}=={k:v for k,v in m.items() if k!='oldMeshes'}, 'PC and mobile different actual supports'
assert d['collider']=='aadbe128fb1d594647f14de08df135d5bb434b6bddc02a20eb986c5f12def70f'
# Use only actual support. Omit unsupported arrays as complete groups rather than leaving arbitrary gaps.
res=[];summary=[]
for r in d['data']:
 bad={x[1] for x in d['bad'] if x[0]==r['id']};modules=[{k:v for k,v in m.items() if k!='base'}for m in r['modules'] if m['group'] not in bad]
 if modules:res.append({'id':r['id'],'modules':modules})
 summary.append([r['id'],len(modules),sorted(bad)])
assert res
Path('src/game/solar297_data.js').write_text('const solar297Data='+json.dumps(res,separators=(',',':'))+';\n')
Path('inventario/SOLAR-INDUSTRIAL-v297.json').write_text(json.dumps({'support':d['sites'],'rejected':d['bad'],'accepted':summary,'data':res,'source':'IGN PNOA orthophoto, representative exterior modules only, not a counted equipment inventory'},separators=(',',':')))
p=Path('src/game/orden.txt');s=p.read_text();p.write_text(s.replace('sidewalk295.js\n','sidewalk295.js\nsolar297_data.js\nsolar297.js\n'))
print(summary,sum(len(x['modules'])for x in res))
