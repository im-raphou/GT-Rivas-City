from pathlib import Path
import json,sys,collections
B=Path(sys.argv[1]);R=Path(sys.argv[2]);ref=Path(sys.argv[3])
F=json.load(open(ref/'lidar-flat.json'));L=json.load(open(ref/'lidar-envelope-final.json'))
excluded=set(sys.argv[4:])
rows={a['id']:{**a,'method':'representative roof median, geometry unresolved'}for a in L['audit']}
rows.update({a['id']:{**a,'method':'stable flat roof plane'}for a in F['audit']})
rows={i:a for i,a in rows.items()if i not in excluded}
data={i:[a['height'],a['levels']]for i,a in rows.items()}
print('new',len(data),'source',collections.Counter(a['source']for a in rows.values()),'methods',collections.Counter(a['method']for a in rows.values()))
(R/'src/places/lidar_volumenes_v233.js').write_text('/* Representative exterior heights, 2024 IGN MDS50cm & MDT50cm cob3 NPC01. No raw LiDAR embedded. */\nconst lidarMass233Data='+json.dumps(data,separators=(',',':'),sort_keys=True)+';\nconst lidarMass233Audit=[];\n')
(R/'inventario/ALTURAS-LIDAR-v233.json').write_text(json.dumps({'records':data,'audit':list(rows.values()),'excludedRuntime':sorted(excluded),'sources':F['source'],'targetParents':L['targets'],'covered':L['covered'],'envelopeCandidateCount':len(L['records']),'flatCandidateCount':len(F['records']),'methods':dict(collections.Counter(a['method']for a in rows.values()))},indent=2))
def edit(name,fn):
 p=R/name;s=(B/name).read_text();p.write_text(fn(s))
def once(s,a,b):
 assert s.count(a)==1,(a,s.count(a));return s.replace(a,b)
edit('src/componentes.json',lambda s:once(s,'    "src/places/altura_un_nivel_data.js",','    "src/places/altura_un_nivel_data.js",\n    "src/places/lidar_volumenes_v233.js",'))
edit('build_html.py',lambda s:once(s,'"olivarPartijaData", "roofPalette221Data",','"olivarPartijaData", "roofPalette221Data", "lidarMass233Data",'))
def core(s):
 s=once(s,'single=coreSingleFit[id];','single=coreSingleFit[id],lidarHeight=lidarMass233Data[id];')
 s=once(s,'const h=single?.height??','const h=lidarHeight?.[0]??single?.height??')
 s=once(s,'k.floors=zoco?2:single?single.levels:','k.floors=zoco?2:lidarHeight?lidarHeight[1]:single?single.levels:')
 key='if(single)coreSingleAudit.push'
 s=once(s,key,'if(lidarHeight&&globalThis.__RIVAS_QA===true)lidarMass233Audit.push({id,q,base:k.cy,y:topY,height:h,oldH,levels:k.floors,source:"sector",color:rc.toArray()});\n '+key)
 return s
edit('src/places/facades.js',core)
def expansion(s):
 s=once(s,'lunaLevels=lunaCourtyardFloors[id]||0;','lunaLevels=lunaCourtyardFloors[id]||0,lidarHeight=lidarMass233Data[id];')
 s=once(s,'lunaLevels?lunaLevels*2.95+.31:Math.max(2.5,height)','lunaLevels?lunaLevels*2.95+.31:lidarHeight?lidarHeight[0]:Math.max(2.5,height)')
 s=once(s,'storeys=low||high||lunaLevels||Math.max(1,floors||Math.round(height/2.95))','storeys=low||high||lunaLevels||lidarHeight?.[1]||Math.max(1,floors||Math.round(height/2.95))')
 s=once(s,"if(profile!=='canopy')blocks.push({q,l:d.l,r:d.r,t:d.t,b:d.b,kind:'expansionBuilding'});","if(lidarHeight&&globalThis.__RIVAS_QA===true)lidarMass233Audit.push({id,q,base:d.cy,y:Y,height:H,oldH:height,levels:storeys,source:'expansion',color:cRoof.toArray()});\n  if(profile!=='canopy')blocks.push({q,l:d.l,r:d.r,t:d.t,b:d.b,kind:'expansionBuilding'});")
 return s
edit('src/places/expanded_buildings.js',expansion)
edit('src/app/pagina.html',lambda s:s.replace('0.232','0.233').replace('© IGN España · PNOA / MDT05 / MDSnE2,5 (CC BY 4.0)</a>','© IGN España · PNOA / MDT05 / MDSnE2,5 (CC BY 4.0)</a> · <a href="https://www.scne.es/" target="_blank" rel="noopener">Obra derivada de MDS50cm-cob3 y MDT50cm-cob3 2022-2025 CC-BY 4.0 scne.es</a>'))
edit('README.md',lambda s:s.replace('## Licencia', '## Licencia',1)+'\n### Alturas LiDAR (0.233)\n\nObra derivada de MDS50cm-cob3 y MDT50cm-cob3 2022-2025 CC-BY 4.0 [scne.es](https://www.scne.es/). Cinco hojas de superficie y cinco de terreno, 2024, NPC01 provisional, resolución 0,50 m. Altura exterior representativa (mediana de cubierta menos suelo del datum del edificio), sin reproducir el raster ni el acceso/interior. Plantas visuales aproximadas salvo atributo OSM explícito. Se conservan huellas y colisiones.\n')
