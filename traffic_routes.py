#!/usr/bin/env python3
import heapq,json,math,sys,xml.etree.ElementTree as ET
from collections import defaultdict
LAT,LON=40.35533355,-3.547585
ANCHORS=[('PLAZA',(0,0)),('COVIBAR',(-216.2,-1102.6)),('FUTURA',(1903.83,1484.2)),('H2O',(1796,2045))]
ALLOWED={'primary','secondary','tertiary','unclassified','residential','living_street','service'}
def local(lat,lon):return [round((lon-LON)*111320*math.cos(math.radians(LAT)),2),round((LAT-lat)*111132,2)]
def accepted(t):
 return t.get('highway') in ALLOWED and t.get('area')!='yes' and t.get('access') not in ('no','private','customers') and all(t.get(k) not in ('no','private') for k in ('vehicle','motor_vehicle')) and t.get('service') not in ('driveway','parking_aisle','drive-through','emergency_access') and t.get('oneway') not in ('reversible','alternating') and t.get('layer','0') in ('0','0.0','+0') and all(t.get(k,'no') in ('no','false','0','') for k in ('bridge','tunnel','covered'))
def directions(t):
 o=t.get('oneway')
 if o in ('-1','reverse'):return False,True
 if o in ('yes','true','1'):return True,False
 if o in ('no','false','0'):return True,True
 return True,t.get('junction') not in ('roundabout','circular')
def generate(path):
 nodes={};ways={};restrictions=[]
 for _,item in ET.iterparse(path,events=('end',)):
  if item.tag=='node':
   x,z=local(float(item.attrib['lat']),float(item.attrib['lon']))
   if -435<=x<=2365 and -1445<=z<=2515:nodes[item.attrib['id']]=[x,z]
  elif item.tag in ('way','relation'):
   t={k.get('k'):k.get('v') for k in item.findall('tag')}
   if item.tag=='way' and accepted(t):ways[item.attrib['id']]=(t,[nd.get('ref') for nd in item.findall('nd')])
   elif item.tag=='relation' and t.get('type')=='restriction' and not t.get('except') and not t.get('restriction:conditional'):
    m=defaultdict(list)
    for e in item.findall('member'):m[e.get('role')].append((e.get('type'),e.get('ref')))
    if all(len(m[k])==1 for k in ('from','via','to')) and m['via'][0][0]=='node':restrictions.append((m['from'][0][1],m['via'][0][1],m['to'][0][1],t.get('restriction:motor_vehicle',t.get('restriction',''))))
  if item.tag in ('node','way','relation'):item.clear()
 banned=set();only=defaultdict(set)
 for f,v,t,k in restrictions:
  if v not in nodes:continue
  if k.startswith('only_'):only[f,v].add(t)
  elif k.startswith('no_'):banned.add((f,v,t))
 graph=defaultdict(list);edges=[]
 for wid,(tags,points) in ways.items():
  f,b= directions(tags)
  for a,c in zip(points,points[1:]):
   if a==c or a not in nodes or c not in nodes:continue
   d=math.dist(nodes[a],nodes[c])
   if d<.08:continue
   if f:graph[a].append((c,d,wid));edges.append((a,c,d,wid))
   if b:graph[c].append((a,d,wid));edges.append((c,a,d,wid))
 def turn(a,b,c,src,dst):
  if a==c or (src,b,dst) in banned or ((src,b) in only and dst not in only[src,b]):return False
  p,q,r=[nodes[x] for x in (a,b,c)]
  x,z=q[0]-p[0],q[1]-p[1];u,v=r[0]-q[0],r[1]-q[1]
  return x*u+z*v>-.85*math.hypot(x,z)*math.hypot(u,v)
 def search(first,anchor):
  origin,next_,base,wid=first;start=(origin,next_,wid);best={start:base};prev={};heap=[(base,start)]
  while heap:
   cost,k=heapq.heappop(heap)
   if cost!=best[k]:continue
   a,b,w=k
   if b==origin:
    if turn(a,b,next_,w,wid):
     n=[b]
     while k!=start:n.append(k[0]);k=prev[k]
     n.append(origin);n.reverse();return n,cost
    continue
   for c,d,v in graph[b]:
    ncost=cost+d
    if ncost>1550 or math.dist(nodes[c],anchor)>610 or not turn(a,b,c,w,v):continue
    h=(b,c,v)
    if ncost+1e-6<best.get(h,math.inf):best[h]=ncost;prev[h]=k;heapq.heappush(heap,(ncost,h))
 circuits=[];picked=[]
 for name,anchor in ANCHORS:
  seeds=sorted((e for e in edges if math.dist(nodes[e[0]],anchor)<320),key=lambda e:(math.dist(nodes[e[0]],anchor),e[0],e[1],e[3]))
  choices=[];seen=set()
  for e in seeds[:340]:
   h=search(e,anchor)
   if not h:continue
   ids,meters=h
   if len(ids)<7 or len(set(ids))!=len(ids)-1 or meters<290:continue
   u=frozenset(tuple(sorted(x)) for x in zip(ids,ids[1:]))
   if u in seen or any(len(u&v)/len(u|v)>.30 for v in picked):continue
   seen.add(u);ps=[nodes[n] for n in ids]
   dist=min(math.dist(p,anchor) for p in ps)
   area=abs(sum(a[0]*b[1]-a[1]*b[0] for a,b in zip(ps,ps[1:])))/2
   if area<2800:continue
   roads=sorted({ways[w][0].get('name','') for a,b in zip(ids,ids[1:]) for c,d,w in graph[a] if c==b}-{''})
   score=dist*.82+abs(meters-650)*.16+max(0,8000-area)*.008
   choices.append((score,meters,ps,u,roads))
  if not choices:continue
  _,meters,ps,u,roads=min(choices,key=lambda k:(k[0],k[1]));picked.append(u)
  circuits.append(dict(name=name,points=ps,meters=round(meters,1),roads=roads))
 if len(circuits)<3:raise ValueError(f'found only {len(circuits)} useful circuits')
 return circuits
if __name__=='__main__':print(json.dumps(generate(sys.argv[1] if len(sys.argv)>1 else 'plaza.osm'),ensure_ascii=False,separators=(',',':')))
