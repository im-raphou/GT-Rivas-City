"""Nine visible outdoor playing surfaces, named public places and OSM mapped
pitch outlines cross-checked with PNOA. Representative paint only; no
access, private interiors, real sport dimensions or new ramps inferred."""
import collections,json,math,sys
from pathlib import Path
from osgeo import ogr
ROOT=Path(sys.argv[1]);F=Path(__file__).parent;R=Path(sys.argv[2]);D=json.load(open(ROOT/'data/sector.json'));G=json.load(open(ROOT/'data/relief.json'));e,n,ex,nx,ez,nz=G['georef'];det=ex*nz-ez*nx;lon,lat=D['origin'];scale=111320*math.cos(math.radians(lat));by={r['id']:r for r in json.load(open(R/'sports307.json'))['elements']}
def local(a,b):return ((a-lon)*scale,(lat-b)*111132)
def pixel(frame,p):
 E,N=map(int,frame.split('-'));x=E-30+p[0]/2-e;z=N+630-p[1]/2-n;return [round((x*nz-ez*z)/det,5),round((ex*z-x*nx)/det,5)]
def polygon(q):
 p=ogr.Geometry(ogr.wkbPolygon);l=ogr.Geometry(ogr.wkbLinearRing)
 for x,z in q:l.AddPoint_2D(x,z)
 l.CloseRings();p.AddGeometry(l);return p if p.IsValid()else p.Buffer(0)
def members(p):
 if p.IsEmpty():return
 if p.GetGeometryName()=='POLYGON':yield p
 else:
  for i in range(p.GetGeometryCount()):yield from members(p.GetGeometryRef(i))
def rings(g):return [[[round(x,5),round(z,5)]for x,z,*_ in g.GetGeometryRef(i).GetPoints()[:-1]]for i in range(g.GetGeometryCount())]
def shrink(q,t):
 x,z=(sum(a for a,b in q)/len(q),sum(b for a,b in q)/len(q));return [[round(x+(a-x)*t,5),round(z+(b-z)*t,5)]for a,b in q]
def mapped(id,t=.94):return shrink([list(local(x['lon'],x['lat']))for x in by[id]['geometry'][:-1]],t)
def align(q):return q if math.dist(q[0],q[1])>=math.dist(q[0],q[3]) else [q[0],q[3],q[2],q[1]]
def space(q):
 a,b,c,d=align(q);L=(math.dist(a,b)+math.dist(d,c))*.5;W=(math.dist(a,d)+math.dist(b,c))*.5
 def P(u,v):return [round((a[k]*(1-u/L)+b[k]*u/L)*(1-v/W)+(d[k]*(1-u/L)+c[k]*u/L)*v/W,5)for k in (0,1)]
 return L,W,P

def shape(P,q):return polygon([P(u,v)for u,v in q])
def curve(u,v,rx,ry,lo=0,hi=2*math.pi,steps=24):return [(u+rx*math.cos(lo+(hi-lo)*i/steps),v+ry*math.sin(lo+(hi-lo)*i/steps))for i in range(steps+1)]
def line(P,a,b,w=.055):
 dx=b[0]-a[0];dy=b[1]-a[1];l=math.hypot(dx,dy)
 if l<.01:return None
 x,y=-dy/l*w*.5,dx/l*w*.5
 return shape(P,[(a[0]+x,a[1]+y),(b[0]+x,b[1]+y),(b[0]-x,b[1]-y),(a[0]-x,a[1]-y)])
def lines(q,kind):
 L,W,P=space(q);a=.06*L;b=.08*W;ls=[]
 def chain(points):
  for u,v in zip(points,points[1:]):
   x=line(P,u,v)
   if x:ls.append(x)
 chain([(a,b),(L-a,b),(L-a,W-b),(a,W-b),(a,b)])
 if kind=='tennis':
  for y in (W*.18,W*.82):chain([(a,y),(L-a,y)])
  for x in (L*.23,L*.77):chain([(x,W*.18),(x,W*.82)])
  chain([(L*.23,W*.5),(L*.77,W*.5)]);chain([(L*.5,b),(L*.5,W-b)])
 else:
  chain([(L*.5,b),(L*.5,W-b)]);r=min(W*.15,L*.10);chain(curve(L*.5,W*.5,r,r,steps=24))
  for end in (0,1):
   u=L-a if end else a;sgn=-1 if end else 1
   if kind=='basket':
    z=u+sgn*.17*L;chain([(u,W*.36),(z,W*.36),(z,W*.64),(u,W*.64)]);chain(curve(z,W*.5,W*.13,W*.13,-math.pi/2 if not end else math.pi/2,math.pi/2 if not end else 3*math.pi/2,16))
   else:
    rx=min(L*.13,W*.27);ry=W*.29;chain(curve(u,W*.5,rx,ry,-math.pi/2 if not end else math.pi/2,math.pi/2 if not end else 3*math.pi/2,16))
 return ls
sources={'montarco':'https://www.rivasciudad.es/equipamiento/pista-deportiva-de-barrio-parque-de-montarco-2/','asturias':'https://www.rivasciudad.es/equipamiento/pista-deportiva-parque-de-asturias/','skate':'https://www.rivasciudad.es/equipamiento/skate-park/','bellavista':'https://www.rivasciudad.es/equipamiento/pista-deportiva-de-barrio-parque-bellavista-2/','armando':'https://www.rivasciudad.es/noticias/urbanismo-y-vivienda/2017/02/16/una-avenida-para-armando-rodriguez-vallina/862600043844/'}
features={};meta=[]
def site(id,name,kind,site,q,frame,paint=True):
 s=features.setdefault(site,{'features':{'paving':[],'courtBlue':[],'courtGreen':[],'courtYellow':[],'courtMark':[],'compact':[]},'axes':[],'curbs':[],'crowns':[]});P=polygon(q);assert P.IsValid();key='courtBlue'if kind in ('futsal','basket','multi','tennis')else'compact';s['features'][key].append(rings(P));
 if paint and key=='courtBlue':
  for g in lines(q,'basket'if kind=='basket'else'tennis'if kind=='tennis'else'futsal'):
   for h in members(g.Intersection(P)):
    if h.GetArea()>.0001:s['features']['courtMark'].append(rings(h))
 meta.append(dict(id=id,name=name,kind=kind,site=site,frame=frame,area=P.GetArea(),source=sources[site],paint='representative'if paint and key=='courtBlue'else'not inferred'))
# Montarco: visibly green futsal with tan centre and end areas.
q=[pixel('453000-4467000',p)for p in [(395,140),(433,138),(437,217),(400,220)]];P=polygon(q);L,W,m=space(q);sand=shape(m,curve(L*.50,W*.50,W*.139,W*.139,steps=24));
for end in (0,1):
 u=L if end else 0;g=shape(m,curve(u,W*.5,L*.145,W*.37,-math.pi/2 if not end else math.pi/2,math.pi/2 if not end else 3*math.pi/2,22));sand=sand.Union(g.Intersection(P))
sand=sand.Intersection(P);green=P.Difference(sand);features['montarco']={'features':{'paving':[],'courtGreen':[rings(p)for p in members(green)],'courtYellow':[rings(p)for p in members(sand)],'courtBlue':[],'courtMark':[],'compact':[]},'axes':[],'curbs':[],'crowns':[]};meta.append(dict(id=392296313,name='Montarco · fútbol sala',kind='futsal',site='montarco',frame='453000-4467000',area=P.GetArea(),source=sources['montarco'],paint='visible yellow zones, exact lines not inferred'))
# Plain gray neighboring rectangle visible, sport exact association is less
# clear than ground shape; municipal site confirms additional courts.
site(392296312,'Montarco · pista gris','concrete','montarco',mapped(392296312,.93),'453000-4467000',False)
site(392296316,'Asturias · pista multideporte','multi','asturias',mapped(392296316,.93),'453000-4467600')
site(392296326,'Asturias · skatepark (superficie)','concrete','skate',mapped(392296326,.97),'453000-4468200',False)
for i in (551049484,551049486,551049487,551049489):
 kind='futsal'if by[i]['tags']['sport']=='soccer'else'basket';site(i,'Bellavista · '+('fútbol sala'if kind=='futsal'else'baloncesto'),kind,'bellavista',mapped(i,.92),'454800-4467000')
# Open tennis court: hand-traced green apron and blue playing area, no
# inference about the other covered facilities or pool.
a=json.load(open(F/'tennis310.json'));outer=polygon(a['outer']);blue=polygon(a['blue']).Intersection(outer);apron=outer.Difference(blue)
s=features.setdefault('armando',{'features':{'paving':[],'courtBlue':[],'courtGreen':[],'courtYellow':[],'courtMark':[],'compact':[]},'axes':[],'curbs':[],'crowns':[]});s['features']['courtGreen'].extend(rings(p)for p in members(apron));s['features']['courtBlue'].extend(rings(p)for p in members(blue));
for g in lines(a['play'],'tennis'):
 for p in members(g.Intersection(blue)):
  if p.GetArea()>.0001:s['features']['courtMark'].append(rings(p))
meta.append(dict(id=583370572,name='Armando Rodríguez Vallina · tenis',kind='tennis',site='armando',frame='454200-4467000',area=outer.GetArea(),source=a['source'],paint='representative'))
# Union the representative paint strips so intersecting lines do not
# create doubled, coplanar faces. Preserve holes and source coordinates.
for s in features.values():
 U=None
 for rr in s['features']['courtMark']:
  p=ogr.Geometry(ogr.wkbPolygon)
  for ring in rr:
   t=ogr.Geometry(ogr.wkbLinearRing)
   for x,z in ring:t.AddPoint_2D(x,z)
   t.CloseRings();p.AddGeometry(t)
  U=p if U is None else U.Union(p)
 if U is not None:s['features']['courtMark']=[rings(p)for p in members(U)if p.GetArea()>.0001]
print('surfaces',len(meta),'area',sum(x['area']for x in meta),collections.Counter(x['site']for x in meta));(F/'courts310.json').write_text(json.dumps({'sites':features,'records':meta,'source':'OpenStreetMap/IGN PNOA, manually inspected 24 December 2026; surface and paint approximate, no access inferred.'},ensure_ascii=False,separators=(',',':')))
