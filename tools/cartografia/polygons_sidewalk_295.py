import json,math
from pathlib import Path
from osgeo import ogr
f=Path(__file__).parent;a=json.loads((f/'sidewalks295-safe-candidates-all.json').read_text());out=[];chosen=[4,5,6,7,8,9,14]
# In mapped imagery these seven runs have visible public pedestrian paving, not a generic verge.
# Width source is unspecified: representative 1.65m; caps inset .20m so we don't invent connections.
def buildpoly(q):
 p=ogr.Geometry(ogr.wkbPolygon);l=ogr.Geometry(ogr.wkbLinearRing)
 for x,z in q:l.AddPoint_2D(x,z)
 l.CloseRings();p.AddGeometry(l);return p
for i in chosen:
 r=a[i];q=r['q'];w=r['width']/2
 def inset(p,q,d):
  L=math.dist(p,q);return [p[0]+(q[0]-p[0])*d/L,p[1]+(q[1]-p[1])*d/L]
 q=[inset(q[0],q[1],.2),*q[1:-1],inset(q[-1],q[-2],.2)];A=[];B=[]
 prev=None
 for j,p in enumerate(q):
  V=[]
  for x,y in [(q[max(0,j-1)],p),(p,q[min(j+1,len(q)-1)])]:
   L=math.dist(x,y)
   if L>.001:V.append([-(y[1]-x[1])/L,(y[0]-x[0])/L])
  if len(V)==1:u,v=V[0];m=1
  else:
   u,v=V[0][0]+V[1][0],V[0][1]+V[1][1];L=math.hypot(u,v);u/=L;v/=L;m=1/(u*V[0][0]+v*V[0][1]);assert m<1.6,(i,j,m)
  A.append([round(p[0]+u*w*m,4),round(p[1]+v*w*m,4)]);B.append([round(p[0]-u*w*m,4),round(p[1]-v*w*m,4)])
 ring=A+B[::-1];p=buildpoly(ring);assert p.IsValid(),i;L=sum(math.dist(x,y)for x,y in zip(q,q[1:]));assert abs(p.GetArea()-L*r['width'])<.2
 assert all(p.Intersection(buildpoly(o['ring'])).GetArea()<.001 for o in out)
 out.append({**r,'i':i,'q':q,'length':round(L,3),'ring':ring,'area':p.GetArea(),'height':.152})
print('selected',len(out),'metres',sum(x['length']for x in out),'area',sum(x['area']for x in out));(f/'sidewalks295-selected.json').write_text(json.dumps(out,ensure_ascii=False))
