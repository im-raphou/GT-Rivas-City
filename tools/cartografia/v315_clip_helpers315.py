"""Conservative geometry utilities for the Boras visual sidewalk trace.
No runtime geometry is chosen by this module; actual source trace decides.
All coordinates are model world X,Z and original triangle-interpolated Y.
"""
from shapely import Polygon,LineString,Point,constrained_delaunay_triangles
from math import hypot

def poly_parts(g):
 if g.is_empty:return
 if g.geom_type=='Polygon':yield g
 elif hasattr(g,'geoms'):
  for p in g.geoms:yield from poly_parts(p)

def line_parts(g):
 if g.is_empty:return
 if g.geom_type in ('LineString','LinearRing'):yield g
 elif hasattr(g,'geoms'):
  for p in g.geoms:yield from line_parts(p)

def cross(a,b,c):return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
def uv(p):return (p[0],p[2])
def height_at_tri(p,tri):
 a,b,c=map(uv,tri);d=cross(a,b,c)
 assert abs(d)>1e-10
 u=cross(a,p,c)/d;v=cross(a,b,p)/d
 return tri[0][1]+u*(tri[1][1]-tri[0][1])+v*(tri[2][1]-tri[0][1])

def top_tri_clip(tri,cut):
 """Return original triangle or clipped triangulated pieces, and exact
  new road-facing boundary segments. Shared original edges are not new walls.
  Reject if retained area, spatial coverage, or degeneracy is inconsistent."""
 p=Polygon([uv(v)for v in tri]);assert p.is_valid and p.area>1e-8
 retained=p.difference(cut);removed=p.intersection(cut);pieces=[];walls=[]
 if removed.area<1e-8:return [tri],[],0.0,p.area
 for q in poly_parts(retained):
  if q.area<1e-9:continue
  for t in poly_parts(constrained_delaunay_triangles(q)):
   vs=list(t.exterior.coords)[:-1];assert len(vs)==3
   if t.area<1e-10:continue
   assert t.difference(q).area<1e-8
   if cross(*vs)*cross(*map(uv,tri))<0:vs[1],vs[2]=vs[2],vs[1]
   pieces.append([[x,height_at_tri((x,z),tri),z]for x,z in vs])
  for l in line_parts(q.boundary.intersection(cut.boundary)):
   vs=list(l.coords)
   for a,b in zip(vs,vs[1:]):
    if hypot(a[0]-b[0],a[1]-b[1])<.0005:continue
    m=Point((a[0]+b[0])*.5,(a[1]+b[1])*.5)
    if p.boundary.distance(m)<1e-7:continue
    walls.append([[a[0],height_at_tri(a,tri),a[1]],[b[0],height_at_tri(b,tri),b[1]]])
 assert abs(sum(Polygon([uv(v)for v in t]).area for t in pieces)-retained.area)<1e-6
 assert abs(retained.area+removed.area-p.area)<1e-6
 return pieces,walls,removed.area,p.area

def wall_quad_clip(q,cut):
 """Clip original vertical edge by exact projected road area. Retain the
  original top and bottom Y interpolation; do not generate any new wall."""
 a,b=uv(q[0]),uv(q[1]);line=LineString([a,b]);assert line.length>1e-8
 assert hypot(q[3][0]-a[0],q[3][2]-a[1])<1e-7 and hypot(q[2][0]-b[0],q[2][2]-b[1])<1e-7
 kept=line.difference(cut);out=[]
 if abs(kept.length-line.length)<1e-8:return [[q[0],q[1],q[2]],[q[0],q[2],q[3]]],0.0,line.length
 for p in line_parts(kept):
  if p.length<1e-8:continue
  u,v=sorted([line.project(Point(p.coords[0]))/line.length,line.project(Point(p.coords[-1]))/line.length]);
  interp=lambda A,B,t:[a+(b-a)*t for a,b in zip(A,B)]
  A,B,C,D=interp(q[0],q[1],u),interp(q[0],q[1],v),interp(q[3],q[2],v),interp(q[3],q[2],u)
  out.extend([[A,B,C],[A,C,D]])
 assert abs(sum(hypot(t[1][0]-t[0][0],t[1][2]-t[0][2]) for t in out[::2])-kept.length)<1e-6
 return out,line.length-kept.length,line.length

if __name__=='__main__':
 from shapely import box
 t=[[0,1,0],[2,3,0],[2,3,2]];cut=box(.75,-.1,1.25,2.1);a,b,c,d=top_tri_clip(t,cut);assert abs(c-.5)<1e-7;assert abs(d-2)<1e-7
 assert all(abs(q[1]-(q[0]+1))<1e-7 for r in a for q in r)
 q=[[0,1,0],[2,3,0],[2,2,0],[0,0,0]];a,c,d=wall_quad_clip(q,cut);assert abs(c-.5)<1e-7 and d==2 and len(a)==4
 print('geometry helpers: synthetic test exact')
