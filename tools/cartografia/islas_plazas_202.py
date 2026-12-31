"""Visual-only roundabout medians matched to D.r + EXPANSION.r loops, not traffic redesign.
Representative crowns from manually reviewed IGN PNOA at 0.5 m/px."""
import json,sys,math
from pathlib import Path
import inventario_fachadas as inv
ROOT=Path(__file__).resolve().parents[2]
refs={
 'alicante':(454170,4469430,827,181,'green',[(831,180,4.1),(845,187,4.1)]),
 'barcelona':(454170,4469430,1044,91,'green',[(1030,89,4.2),(1044,102,4.4)]),
 'santander_n':(454170,4469430,309,566,'dry',[(298,558,3.8),(324,573,3.5)]),
 'coruna_n':(454170,4469430,108,676,'mixed',[(106,679,4.0),(121,686,3.8)]),
 'coruna_s':(454170,4469430,261,936,'mixed',[(260,928,4.4),(273,936,4.3)]),
 'santander_s':(454170,4469430,455,819,'mixed',[(451,812,4.7),(466,819,4.5)]),
 'sanse':(454170,4469430,752,665,'dry',[(747,657,3.9),(757,680,3.9)]),
 'almendros':(454770,4470030,246,1255,'mixed',[(237,1247,4.2),(255,1263,3.4)]),
 'picos':(454770,4470030,1151,1151,'mixed',[(1142,1145,3.9),(1156,1158,4.1)]),
}
rows=[]
for name,(e,n,u,v,tone,trees) in refs.items():
 x,z=inv.local(e+u*.5,n-v*.5)
 matches=[]
 for src in [inv.d,inv.e]:
  for q,w,k,n0,*_ in src['r']:
   if k not in ('residential','tertiary','secondary','unclassified','primary') or len(q)<8 or math.dist(q[0],q[-1])>.10:continue
   ps=q[:-1];c=[sum(p[i] for p in ps)/len(ps) for i in [0,1]];r=sum(math.dist(c,p)for p in ps)/len(ps)
   if math.dist(c,(x,z))<12:matches.append((math.dist(c,(x,z)),c,r,w,q))
 if len(matches)!=1:raise RuntimeError(name)
 d,c,r,w,_=matches[0]
 if not 10<r<30:raise RuntimeError(name)
 rows.append({'name':name,'center':[round(a,4)for a in c],'sourceCenter':[round(x,4),round(z,4)],'offset':round(d,3),'radius':round(r,3),'tone':tone,'crowns':[[*map(lambda a:round(a,4),inv.local(e+u*.5,n-v*.5)),r]for u,v,r in trees]})
(ROOT/'inventario/ISLAS-PLAZAS-v202.json').write_text(json.dumps(rows,indent=2))
print(json.dumps(rows,separators=(',',':')))
