from pathlib import Path
import json,re,sys
R=Path(sys.argv[4]).resolve()
base=Path(sys.argv[1]).resolve()
assert R!=base
j=json.loads(Path(sys.argv[2]).read_text())
k=json.loads(Path(sys.argv[3]).read_text())
excluded=set(sys.argv[5:])
j['ridges']={i:v for i,v in j['ridges'].items()if i not in excluded}
j['audit']=[r for r in j['audit'] if r['id'] not in excluded]
k['roofs']={i:v for i,v in k['roofs'].items()if i not in excluded}
k['audit']=[r for r in k['audit'] if r['id'] not in excluded]
j['runtimeExcluded']=k['runtimeExcluded']=sorted(excluded)
def data(p,name):
 s=(base/p).read_text();i=s.index('const '+name+'=');a=i+len('const '+name+'=')
 return s[:a],json.loads(s[a:].split(';',1)[0])
def update(path,name,vals):
 start,o=data(path,name);assert not set(o)&set(vals)
 o.update(vals);(R/path).write_text(start+json.dumps(o,separators=(',',':'),sort_keys=True)+';\n')
update('src/places/enebro_roofs_data.js','enebroRidgeFit',j['ridges'])
update('src/places/azoteas_modernas_data.js','modernRoof205Data',k['roofs'])
p='src/places/tonos_cubiertas_221_data.js';start,o=data(p,'roofPalette221Data')
ids=set(j['ridges'])|set(k['roofs']);removed=sorted(ids&set(o))
for i in removed:del o[i]
(R/p).write_text(start+json.dumps(o,separators=(',',':'),sort_keys=True)+';\nconst roofPalette221Audit=[];\n')
j['removedPalette']=[i for i in removed if i in j['ridges']];k['removedPalette']=[i for i in removed if i in k['roofs']]
for name,v in [('CUMBRERAS-PUEBLO-v229.json',j),('AZOTEAS-PUEBLO-v229.json',k)]: (R/'inventario'/name).write_text(json.dumps(v,indent=2))
print('ridges',len(j['ridges']),'terraces',len(k['roofs']),'palette replaced',len(removed),'remain',len(o))
