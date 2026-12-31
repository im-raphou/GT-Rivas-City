"""Append guarded, visually reviewed residential parcel pieces; shared divisions only."""
from pathlib import Path
import json,sys,math,collections
R=Path(sys.argv[1]);F=Path(sys.argv[2])
g=json.load(open(F/'CP266-final-guard.json'));colors=json.load(open(F/'colors266.json'));cp=json.load(open(F/'CP266-final.json'));assert len(g['plots'])==len(colors)==565 and len(cp)==410 and not any(a.get('rejected')for a in g['audit'])
src=R/'data/urban_plots.json';d=json.load(open(src));assert len(d['plots'])==10177 and len(d['edges'])==29295
edges=[v for v in g['edges']if v[0]];assert edges
# Protect all candidate source plants of earlier layers, including rejected.
plants=[]
for ver in [227,250,251,253]:
 a=json.JSONDecoder().raw_decode((R/f'src/game/jardines{ver}_data.js').read_text().split(f'const jardines{ver}Data=',1)[1])[0]
 plants.extend(t for s in a.values() for t in s)
def dist(x,z,a,b,c,d):
 t=max(0,min(1,((x-a)*(c-a)+(z-b)*(d-b))/max(1e-10,(c-a)**2+(d-b)**2)));return math.hypot(x-a-t*(c-a),z-b-t*(d-b))
bad=[]
for e in edges:
 _,a,b,c,dd=e
 for x,z,r,*_ in plants:
  if x < min(a,c)-r-.5 or x>max(a,c)+r+.5 or z<min(b,dd)-r-.5 or z>max(b,dd)+r+.5:continue
  if dist(x,z,a,b,c,dd)<r*1.04+.20:bad.append([e,[x,z,r]])
assert not bad,bad
d['plots'].extend(g['plots']);d['edges'].extend(edges);src.write_text(json.dumps(d,separators=(',',':')))
p=R/'src/places/parcelas_almendros.js';s=p.read_text();a='const clas263PlotStart=9290;';assert s.count(a)==1
s=s.replace(a,'const clas266PlotStart=10177;\n const clas266PlotColors='+json.dumps(colors,separators=(',',':'))+';\n '+a)
a='northPlotPalettes[clas263PlotColors';assert s.count(a)==1;s=s.replace(a,'northPlotPalettes[clas266PlotColors[i-clas266PlotStart]??clas263PlotColors')
p.write_text(s)
groups=collections.defaultdict(list)
for a in cp:groups[a['frame']].extend(a['q'][0])
rects=[[round(min(x for x,z in v)-3,3),round(min(z for x,z in v)-3,3),round(max(x for x,z in v)+3,3),round(max(z for x,z in v)+3,3)]for v in groups.values()]
sel=sorted(groups,key=lambda k:len(groups[k]),reverse=True)[:3]
centers={k:[round(sum(x for x,z in groups[k])/len(groups[k]),3),round(sum(z for x,z in groups[k])/len(groups[k]),3)]for k in sel}
q=R/'pruebas/parcelas-dieciocho-marcos-v266.cjs';s=(R/'pruebas/parcelas-siete-marcos-v263.cjs').read_text()
i=s.index('const rects=')+len('const rects=');s=s[:i]+json.dumps(rects,separators=(',',':'))+s[s.index(';',i):]
i=s.index('   if(label===');j=s.index('   cam.fov=52;',i)
s=s[:i]+'   const [x,z]='+json.dumps(centers,separators=(',',':'))+'[label],y=heightAt(x,z);\n'+s[j:]
s=s.replace('["Norte","Sur"]',json.dumps(sel))
q.write_text(s)
audit={'count':len(cp),'plots':len(g['plots']),'area':round(sum(a['yardArea']for a in g['audit']),3),'edges':len(edges),'length':round(sum(math.hypot(e[3]-e[1],e[4]-e[2])for e in edges),3),'groups':dict(collections.Counter(a['frame']for a in cp)),'colors':dict(collections.Counter(colors)),'oldPlantConflicts':0,'rects':rects,'visualDeferred':17,'guardDeferred':13}
(R/'inventario/PARCELAS-18-MARCOS-v266.json').write_text(json.dumps(audit,indent=2))
print(audit)
