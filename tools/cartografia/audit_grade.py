"""Find tagged bridges and the distinct mapped segment they cross."""
import json,math,base64,collections
from pathlib import Path
p=Path(__file__).parent
e=json.loads((p/'elevation.json').read_text()); data=base64.b64decode(e['h']); H=[];at=0;last=0
for j in range(e['rows']):
 y=last
 for i in range(e['cols']):
  f=k=0
  while True:
   b=data[at];at+=1;f|=(b&127)<<k;k+=7
   if b<128:break
  y+=(f>>1)^-(f&1);H.append(y)
  if i==0:last=y
def height(x,z):
 C=e['cols'];u=(x-e['x0'])/e['step'];v=(z-e['z0'])/e['step'];i=int(u);j=int(v);x=u-i;z=v-j;a,b,c,d=H[j*C+i],H[j*C+i+C],H[j*C+i+C+1],H[j*C+i+1]
 return e['origin']+.1*(a+(d-a)*x+(b-a)*z if x+z<1 else c+(b-c)*(1-x)+(d-c)*(1-z))
m=json.loads((p/'expansion.json').read_text());segs=[];grid=collections.defaultdict(list);bridges={}
def index(a,b):
 return ((i,j) for i in range(math.floor(min(a[0],b[0])/100),math.floor(max(a[0],b[0])/100)+1)
         for j in range(math.floor(min(a[1],b[1])/100),math.floor(max(a[1],b[1])/100)+1))
def cross(a,b):return a[0]*b[1]-a[1]*b[0]
def d(a,b):return b[0]-a[0],b[1]-a[1]
def length(r):return sum(math.dist(a,b) for a,b in zip(r,r[1:]))
for (q,w,c,n),tag in zip(m['r'],m['rTags']):
 if c in ('steps','cycleway','footway','path','pedestrian','track'):continue
 id,b,l,one,surf=tag;id=str(id)
 if b=='yes':bridges[id]=(c,n,q,w,int(l or 0))
 for a,z in zip(q,q[1:]):
  row=(a,z,w,c,n,id,int(l or 0),b)
  for k in index(a,z):grid[k].append(row)
out={}
for id,(c,n,q,w,l) in bridges.items():
 seen={}
 for a,b in zip(q,q[1:]):
  u=d(a,b)
  for k in index(a,b):
   for s,t,w0,c0,n0,other,l0,b0 in grid[k]:
    if other==id or l==l0 or a==s or a==t or b==s or b==t:continue
    v=d(s,t);det=cross(u,v);L=math.dist(a,b);L0=math.dist(s,t)
    if abs(det)<.24*L*L0:continue
    x=cross(d(a,s),v)/det;y=cross(d(a,s),u)/det
    if .015<x<.985 and .015<y<.985:
     P=[round(a[0]+x*u[0],2),round(a[1]+x*u[1],2)]
     seen[other]={'id':other,'class':c0,'name':n0,'layer':l0,'otherBridge':b0=='yes','point':P,'y':round(height(*P),2)}
 if seen and l>min(o['layer'] for o in seen.values()):
  out[id]={'class':c,'name':n,'width':w,'layer':l,'length':round(length(q),2),'endsElevation':[round(height(*v),2) for v in (q[0],q[-1])],'points':q,'crosses':list(seen.values())}
(p/'grade_audit.json').write_text(json.dumps(out,ensure_ascii=False,indent=2))
for id,t in out.items():print(id,t['name'] or t['class'],t['length'],t['endsElevation'],'→',[(x['name'] or x['class'],x['point'],x['y']) for x in t['crosses']])
