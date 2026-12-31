import json,math
from pathlib import Path
f=Path(__file__).parent
r=json.loads((f/'cross294-scan-all.json').read_text())

def check(a):
 ok=lambda x:x[0] is not None and x[4] and not x[3]
 if not ok(a[50]):return None
 l=h=50
 while l>0 and ok(a[l-1]):l-=1
 while h<len(a)-1 and ok(a[h+1]):h+=1
 if l==0 or h==len(a)-1 or not 4.5<=(h-l)*.16<=12:return None
 # require actual sidewalks adjacent, up to 0.8m gap between last road supported point and first sidewalk
 i=next((x for x in range(l-1,max(-1,l-7),-1)if a[x][1]and a[x][4]),None)
 j=next((x for x in range(h+1,min(len(a),h+7))if a[x][1]and a[x][4]),None)
 if i is None or j is None:return None
 # no alternate pavement segments in same local approach; explicit matched sidewalk geom
 if (l-i)*.16>.80 or (j-h)*.16>.80:return None
 return (l,h,i,j)
rank=[]
for row in r['rows']:
 q=[check(a)for a in row['scan']]
 if all(q):rank.append({k:v for k,v in row.items()if k!='scan'}|{'scanning':q,'edgeDist':[(round((x[0]-50)*.16,2),round((x[1]-50)*.16,2))for x in q],'score':sum((x[0]-x[2]+x[3]-x[1]) for x in q)})
print('full 3 sampled rows',len(rank));print(*[(a['street'],a['id'],a['score'],a['frame'],a['edgeDist'])for a in sorted(rank,key=lambda x:x['score'])],sep='\n');(f/'cross294-rank.json').write_text(json.dumps(rank,ensure_ascii=False))
