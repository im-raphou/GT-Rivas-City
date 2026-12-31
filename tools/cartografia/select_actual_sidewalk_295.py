import json,math,collections
from pathlib import Path
f=Path(__file__).parent;r=json.loads((f/'sidewalks295-scan-all.json').read_text());o=[];reasons=collections.Counter();tot=0
for a in r['rows']:
 q=a['q'];chain=[]
 def flush():
  global chain
  if len(chain)>=2:
   L=sum(math.dist(x,y)for x,y in zip(chain,chain[1:]))
   if L>=12:o.append({k:v for k,v in a.items()if k not in ('scan','q','length')}|{'q':chain,'length':round(L,2)})
  chain=[]
 for i,pts in enumerate(a['scan']):
  tot+=1
  for k in ['paved','curb','road','plot']:reasons[k]+=any(p[k]for p in pts)
  reasons['unsafe']+=any(not p['safe']for p in pts);reasons['apron_or_hedge_or_curb']+=any(not p['parcelMask']for p in pts)
  ok=all(p['safe'] and p['parcelMask'] and not(p['paved'] or p['curb'] or p['road'] or p['plot'])for p in pts) and max(p['y']for p in pts)-min(p['y']for p in pts)<.5
  if not ok:flush();continue
  if not chain:chain=[q[i],q[i+1]]
  else:chain.append(q[i+1])
 flush()
print('all segments',tot,reasons,'safe candidate continuous',len(o),round(sum(x['length']for x in o),1));print(*[(x['street'],x['length'],x['id'],x['frame'])for x in sorted(o,key=lambda x:x['length'],reverse=True)[:25]],sep='\n');(f/'sidewalks295-safe-candidates-all.json').write_text(json.dumps(o,ensure_ascii=False))
