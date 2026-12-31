from pathlib import Path
import json,sys,collections,math
B=Path(sys.argv[1]);R=Path(sys.argv[2]);ref=Path(sys.argv[3])
G=json.load(open(ref/'lidar-gables.json'));exclude=set(sys.argv[4:])
# Visual PNOA review of all 46. Reject inconsistent/ambiguous mixed roof
# portions or banded attachments. All selected had a robust LiDAR fit.
rejectIndices={12,25,26,27,28}
dark={2,3,8,9,10,11,16,17,18,19,20,21,22,23,24,29,30,31,32}
warm={0,5,13,14,15,42}
rows=[]
for i,a in enumerate(G['audit']):
 if i in rejectIndices or a['id'] in exclude:continue
 a={**a,'reviewIndex':i,'tone':('grafito'if i in dark else 'teja'if i in warm else 'arena')}
 a.pop('quadrantSpread',None);rows.append(a)
ids={a['id']for a in rows}
def read(p,name):
 s=(B/p).read_text();i=s.index('const '+name+'=')+len('const '+name+'=');return s[:i],json.loads(s[i:].split(';',1)[0]),s[s.index(';',i)+1:]
def write(p,name,obj,tail=None):
 a,o,t=read(p,name);(R/p).write_text(a+json.dumps(obj,separators=(',',':'),sort_keys=True)+';'+(t if tail is None else tail))
p='src/places/tonos_cubiertas_221_data.js';_,palette,_=read(p,'roofPalette221Data')
removed={i:palette.pop(i)for i in ids if i in palette};write(p,'roofPalette221Data',palette)
p='src/places/lidar_volumenes_v233.js';_,mass,_=read(p,'lidarMass233Data')
promoted={i:mass.pop(i)for i in ids if i in mass};write(p,'lidarMass233Data',mass)
fits={'sector':{},'expansion':{}};data={}
for a in rows:
 i=a['id'];a['measure']='two fitted LiDAR roof planes; representative exterior eave and ridge; PNOA visual check';a['priorPalette']=removed.get(i);a['promotedFromMass']=i in promoted
 a['tone']=removed.get(i,a['tone'])
 label='lidar234-ridge-'+a['tile'].split('H30-')[-1].split('-COB3')[0]
 fits[a['source']][i]=[label,*[round(v,5)for q in a['line']for v in q],a['tone'],a['rise']]
 data[i]=[a['height'],a['levels'],a['rise']]
for source,p,name in [('sector','src/places/cumbreras_core_data.js','coreRidge204Data'),('expansion','src/places/enebro_roofs_data.js','enebroRidgeFit')]:
 a,o,t=read(p,name);assert not set(o)&set(ids);o.update(fits[source]);write(p,name,o)
(R/'src/places/lidar_cumbreras_v234.js').write_text('/* MDS/MDT 50cm Cob3 NPC01, fitted representative eaves and ridges. */\nconst lidarGable234Data='+json.dumps(data,separators=(',',':'),sort_keys=True)+';\nconst lidarGable234Audit=[];\n')
(R/'inventario/CUMBRERAS-LIDAR-v234.json').write_text(json.dumps({'records':data,'audit':rows,'fits':fits,'promotedMass':promoted,'removedPalette':removed,'visualRejectIndices':sorted(rejectIndices),'excludedRuntime':sorted(exclude),'source':G['source']},indent=2))
def edit(name,fn):
 p=R/name;s=(B/name).read_text();p.write_text(fn(s))
def once(s,a,b):
 assert s.count(a)==1,(a,s.count(a));return s.replace(a,b)
edit('src/componentes.json',lambda s:once(s,'    "src/places/lidar_volumenes_v233.js",','    "src/places/lidar_volumenes_v233.js",\n    "src/places/lidar_cumbreras_v234.js",'))
edit('build_html.py',lambda s:once(s,'"lidarMass233Data",','"lidarMass233Data", "lidarGable234Data",'))
def core(s):
 s=once(s,'lidarHeight=lidarMass233Data[id];','lidarGable=lidarGable234Data[id],lidarHeight=lidarGable??lidarMass233Data[id];')
 s=once(s,'if(lidarHeight&&globalThis.__RIVAS_QA===true)lidarMass233Audit.push','if(lidarHeight&&!lidarGable&&globalThis.__RIVAS_QA===true)lidarMass233Audit.push')
 s=once(s,'else if(ridge204){ridge204.render(roofs);coreRidge204Audit.push(ridge204);}','else if(ridge204){ridge204.render(roofs);coreRidge204Audit.push(ridge204);if(lidarGable&&globalThis.__RIVAS_QA===true)lidarGable234Audit.push({id,q,base:k.cy,y:topY,height:h,oldH,levels:k.floors,rise:ridge204.rise,source:"sector"});}')
 return s
edit('src/places/facades.js',core)
def exp(s):
 s=once(s,'lidarHeight=lidarMass233Data[id];','lidarGable=lidarGable234Data[id],lidarHeight=lidarGable??lidarMass233Data[id];')
 s=once(s,'if(lidarHeight&&globalThis.__RIVAS_QA===true)lidarMass233Audit.push','if(lidarHeight&&!lidarGable&&globalThis.__RIVAS_QA===true)lidarMass233Audit.push')
 s=once(s,'const fit=enebroRoofFit(id,q,Y);','const fit=enebroRoofFit(id,q,Y);\n  if(lidarGable&&fit&&!fit.hip&&globalThis.__RIVAS_QA===true)lidarGable234Audit.push({id,q,base:d.cy,y:Y,height:H,oldH:height,levels:storeys,rise:fit.rise,source:"expansion"});')
 s=once(s,'new T.Color(({arena:0xb4a18b,grafito:0x62676b,teja:0xa16e54})[fit.tone]??0x9d715b)','new T.Color(typeof fit.tone==="number"?fit.tone:(({arena:0xb4a18b,grafito:0x62676b,teja:0xa16e54})[fit.tone]??0x9d715b))')
 return s
edit('src/places/expanded_buildings.js',exp)
def ridge(s):
 return once(s,'const rise=Math.min(1.8,Math.max(1.2,(left+right)*.157));','const rise=fit[6]??Math.min(1.8,Math.max(1.2,(left+right)*.157));')
edit('src/places/enebro_roofs.js',ridge)
def coreRidge(s):
 s=ridge(s);return once(s,'new T.Color(({arena:0xb4a18b,grafito:0x62676b,teja:0xa16e54})[tone]??0x9d715b)','new T.Color(typeof tone==="number"?tone:(({arena:0xb4a18b,grafito:0x62676b,teja:0xa16e54})[tone]??0x9d715b))')
edit('src/places/cumbreras_core.js',coreRidge)
edit('src/app/pagina.html',lambda s:s.replace('0.233','0.234'))
print('new gables',len(data),'source',collections.Counter(a['source']for a in rows),'promoted',len(promoted),'new distinct',len(data)-len(promoted),'palette',len(removed))
