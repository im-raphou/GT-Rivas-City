"""Approved exterior mass and roof fits; keep historical registries intact except additions."""
from pathlib import Path
import json,sys,collections
B=Path(sys.argv[1]);R=Path(sys.argv[2]);ref=Path(sys.argv[3])
ids=json.load(open(ref/'review-index.json' if (ref/'review-index.json').is_file() else R/'inventario/REVISION-LIDAR-v237.json'))
exclude={ids[i] for i in [3,4,13,15,19,20,27,37]}
gabExclude={ids[5]}
mass={}
for f in ['north-mass','flats']:
 for r in json.load(open(ref/(f+'.json')))['audit']:
  if r['id'] in exclude:continue
  mass[r['id']]={**r,'method':'stable flat roof plane' if f=='flats' else 'representative exterior roof median; shape unresolved'}
gabs={r['id']:r for r in json.load(open(ref/'north-gable.json'))['audit'] if r['id'] not in exclude|gabExclude}
monos={r['id']:r for r in json.load(open(ref/'monos.json'))['audit'] if r['id'] not in exclude}
for i in gabs.keys()|monos.keys():mass.pop(i,None)
def read(p,name):
 s=(B/p).read_text();i=s.index('const '+name+'=')+len('const '+name+'=');return s[:i],json.loads(s[i:].split(';',1)[0]),s[s.index(';',i)+1:]
def write(p,name,obj):
 a,o,t=read(p,name);(R/p).write_text(a+json.dumps(obj,separators=(',',':'),sort_keys=True)+';'+t)
def extend(p,name,obj):
 _,o,_=read(p,name);assert not o.keys()&obj.keys(),o.keys()&obj.keys();o.update(obj);write(p,name,o)
m={i:[a['height'],a['levels']]for i,a in mass.items()}
g={i:[a['height'],a['levels'],a['rise']]for i,a in gabs.items()}
s={i:[a['height'],a['levels'],round(a['line'][0][0],5),round(a['line'][0][1],5)]for i,a in monos.items()}
assert not(m.keys()&g.keys() or m.keys()&s.keys() or g.keys()&s.keys())
extend('src/places/lidar_volumenes_v233.js','lidarMass233Data',m)
extend('src/places/lidar_cumbreras_v234.js','lidarGable234Data',g)
# A genuine new fitted gable, color sampled visually (warm pale clay).
fits={i:['lidar237-ridge-0559-8-6',*[round(v,5)for q in a['line']for v in q],'arena',a['rise']]for i,a in gabs.items()}
extend('src/places/enebro_roofs_data.js','enebroRidgeFit',fits)
# Preserve palette entries for mass; pitched/mono shapes supersede flat-palette QA.
p='src/places/tonos_cubiertas_221_data.js';_,pal,_=read(p,'roofPalette221Data')
removed={i:pal.pop(i)for i in g.keys()|s.keys() if i in pal};write(p,'roofPalette221Data',pal)
for i in gabs:
 if i in removed:fits[i][5]=removed[i]
# If prior palette exists, preserve hue for gable fit.
if any(i in removed for i in gabs):
 _,o,_=read('src/places/enebro_roofs_data.js','enebroRidgeFit');o.update(fits);write('src/places/enebro_roofs_data.js','enebroRidgeFit',o)
(R/'inventario/ALTURAS-CUBIERTAS-v237.json').write_text(json.dumps({'mass':m,'gable':g,'mono':s,'fits':fits,'removedPalette':removed,'records':list(mass.values())+list(gabs.values())+list(monos.values()),'visualExcluded':sorted(exclude),'gableOnlyExcluded':sorted(gabExclude),'source':'Obra derivada de MDS50cm-cob3 y MDT50cm-cob3 2022-2025 CC-BY 4.0 scne.es; PNOA visual'},indent=2))
(R/'src/places/lidar_monopendientes_v237.js').write_text('/* Single roof plane validated against reserved LiDAR samples. */\nconst lidarMono237Data='+json.dumps(s,separators=(',',':'),sort_keys=True)+';\nconst lidarMono237Audit=[];\nfunction lidarMono237Fit(id,q,y){\n const a=lidarMono237Data[id];if(!a)return null;const sx=a[2],sz=a[3],x0=q[0][0],z0=q[0][1];const h=p=>(p[0]-x0)*sx+(p[1]-z0)*sz,lo=Math.min(...q.map(h));return {id,q,y,mono:true,roofY:p=>y+h(p)-lo,rise:Math.max(...q.map(h))-lo};\n}\n')
def edit(p,old,new):
 f=R/p;s=f.read_text();assert s.count(old)==1,(p,old,s.count(old));f.write_text(s.replace(old,new))
edit('src/componentes.json','    "src/places/lidar_cumbreras_v234.js",','    "src/places/lidar_cumbreras_v234.js",\n    "src/places/lidar_monopendientes_v237.js",')
edit('build_html.py','"lidarGable234Data",','"lidarGable234Data", "lidarMono237Data",')
p='src/places/expanded_buildings.js'
edit(p,'lidarHeight=lidarGable??lidarMass233Data[id];','lidarMono=lidarMono237Data[id],lidarHeight=lidarGable??lidarMono??lidarMass233Data[id];')
edit(p,'if(lidarHeight&&!lidarGable&&globalThis.__RIVAS_QA===true)','if(lidarHeight&&!lidarGable&&!lidarMono&&globalThis.__RIVAS_QA===true)')
edit(p,'  if(fit.hip){','  if(fit.mono){for(const t of tris)for(const i of t)emit(A.roofs,all[i],fit.roofY(all[i]),color);return;}\n  if(fit.hip){')
edit(p,'const edge=fit.hip?','const edge=fit.mono?[a,b]:fit.hip?')
edit(p,'const fit=enebroRoofFit(id,q,Y);','const fit=lidarMono237Fit(id,q,Y)??enebroRoofFit(id,q,Y);\n  if(lidarMono&&fit?.mono&&globalThis.__RIVAS_QA===true)lidarMono237Audit.push({id,q,base:d.cy,y:Y,height:H,levels:storeys,fit,source:"expansion"});')
edit('src/app/pagina.html','Prototipo 0.236','Prototipo 0.237') if False else None
f=R/'src/app/pagina.html';f.write_text(f.read_text().replace('0.236','0.237'))
print('mass',len(m),'gable',len(g),'mono',len(s),'excluded',len(exclude),'removedPalette',len(removed),collections.Counter(a['sector']for a in [*mass.values(),*gabs.values(),*monos.values()]))
