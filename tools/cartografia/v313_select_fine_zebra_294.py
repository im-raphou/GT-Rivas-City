import json,math
from pathlib import Path
f=Path(__file__).parent
r=json.loads((f/'cross294-scan-fine.json').read_text())

def check(a):
 ok=lambda x:x[0] is not None and x[4] and not x[3] and x[0]>=x[-1]-.015
 if not ok(a[80]):return None
 l=h=80
 while l>0 and ok(a[l-1]):l-=1
 while h<len(a)-1 and ok(a[h+1]):h+=1
 if l==0 or h==len(a)-1 or not 4.5<=(h-l)*.1<=11:return None
 i=next((x for x in range(l-1,max(-1,l-10),-1)if a[x][1]and a[x][4]),None)
 j=next((x for x in range(h+1,min(len(a),h+10))if a[x][1]and a[x][4]),None)
 if i is None or j is None:return None
 if (l-i)*.1>.80 or (j-h)*.1>.80:return None
 return (l,h,i,j)
rank=[]
for row in r['rows']:
 q=[check(a)for a in row['scan']]
 # Require contiguous stripe span at least 3.2m, reject if it clips more than 25% of observed stripe length. No fabricated center shift.
 candidates=[]
 for i in range(len(q)):
  if not q[i]:continue
  j=i
  while j+1<len(q) and q[j+1]:j+=1
  if j-i>=2:candidates.append((row['longitudinal'][j]-row['longitudinal'][i],i,j))
 if not candidates:print('REJECT',row['photo'],row['street'],'no two sidewalk approaches');continue
 L,i,j=max(candidates)
 if L<3.2 or L<(row['long'][1]-row['long'][0])*.75:print('REJECT',row['photo'],row['street'],'support length',round(L,2));continue
 rows=q[i:j+1];lefts=[x[0] for x in rows];rights=[x[1] for x in rows];
 # Variation max 0.6m across support envelope; no broad road/junction edge. Outer stripe starts at model clear edge ±.1 m.
 if max(lefts)-min(lefts)>.6/.1 or max(rights)-min(rights)>.6/.1: print('REJECT',row['photo'],row['street'],'edge variance');continue
 # approximate representative paint area, choose common interval completely supported by all sampled transects
 left=(max(lefts)-80)*.1+.08;right=(min(rights)-80)*.1-.08
 if right-left<4.2:print('REJECT',row['photo'],row['street'],'narrow');continue
 # If edge coverage too far from any observed road edge, reject.
 if max((left-(x[0]-80)*.1)for x in rows)>.50 or max(((x[1]-80)*.1-right)for x in rows)>.50:print('REJECT',row['photo'],row['street'],'uncovered road edge');continue
 p={k:v for k,v in row.items()if k not in ('scan','longitudinal')};p.update({'l':[round(row['longitudinal'][i],3),round(row['longitudinal'][j],3)],'w':[round(left,3),round(right,3)],'scanRows':len(rows),'maxSideGap':round(max(max((x[0]-x[2])*.1,(x[3]-x[1])*.1)for x in rows),3)})
 print('ACCEPT',row['photo'],row['street'],p['l'],p['w'],p['maxSideGap']);rank.append(p)
(f/'cross294-accepted.json').write_text(json.dumps(rank,ensure_ascii=False))
