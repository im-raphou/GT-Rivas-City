"""Representative exterior terrain traces from official IGN PNOA; original
image never embedded. Two public sports fields confirmed by Rivas municipal
source, no access, gates, occupancy or private detail. Pixel outlines manually
reviewed; preserve the visible grass/clay boundaries, not exact sports rules."""
import json,sys,math
from pathlib import Path
from osgeo import ogr
ROOT=Path(sys.argv[1]);F=Path(__file__).parent
G=json.load(open(ROOT/'data/relief.json'));e,n,ex,nx,ez,nz=G['georef'];det=ex*nz-ez*nx;E,N=453600,4467000
def loc(p):
 a=E-30+p[0]/2-e;b=N+630-p[1]/2-n
 return [round((a*nz-ez*b)/det,5),round((ex*b-a*nx)/det,5)]
def polygon(q):
 p=ogr.Geometry(ogr.wkbPolygon);r=ogr.Geometry(ogr.wkbLinearRing)
 for x,z in q:r.AddPoint_2D(x,z)
 r.CloseRings();p.AddGeometry(r);assert p.IsValid(),q;return p
def members(p):
 if p.IsEmpty():return
 if p.GetGeometryName()=='POLYGON':yield p
 else:
  for i in range(p.GetGeometryCount()):yield from members(p.GetGeometryRef(i))
def rings(g):return [[[round(x,5),round(z,5)]for x,z,*_ in g.GetGeometryRef(i).GetPoints()[:-1]]for i in range(g.GetGeometryCount())]
# Entire visible compound of the two playing surfaces, inward of trees,
# adjacent halls and paths. No inferred entrance or perimeter fencing.
outer=[(253,171),(269,159),(293,150),(321,146),(348,139),(378,126),(403,116),(428,105),(456,97),(467,100),(478,131),(488,157),(499,187),(510,215),(519,241),(527,265),(527,278),(518,285),(492,291),(468,295),(445,301),(411,303),(380,309),(348,315),(331,307),(316,288),(303,269),(288,250),(275,231),(264,211),(254,193),(249,181)]
# Visible tan infield and the red-clay diamond with green inner square.
clay=[(253,173),(270,162),(290,155),(311,151),(326,152),(340,158),(349,168),(354,180),(353,194),(349,206),(341,218),(329,229),(314,239),(300,251),(291,246),(279,230),(266,209),(256,191),(250,181)]
red=[(453,285),(439,282),(429,275),(422,264),(420,252),(420,238),(425,224),(433,211),(446,201),(460,194),(478,188),(493,188),(500,205),(505,219),(512,240),(519,264),(514,276),(498,278),(480,283),(465,288)]
inner=[(450,232),(491,219),(506,263),(466,276)]
def circle(x,z,r):return [(x+r*math.cos(2*math.pi*i/18),z+r*math.sin(2*math.pi*i/18))for i in range(18)]
# The sandy spots are visible in the ortho. Their shapes are representative.
spots=[circle(485,247,6),circle(512,266,7),circle(449,228,4.7),circle(463,278,4.5)]
O=polygon(list(map(loc,outer)));C=polygon(list(map(loc,clay))).Intersection(O);R=polygon(list(map(loc,red))).Intersection(O).Difference(polygon(list(map(loc,inner))));S=None
for q in spots:
 p=polygon(list(map(loc,q))).Intersection(O);S=p if S is None else S.Union(p)
R=R.Difference(S);C=C.Difference(S);T=O.Difference(C).Difference(R).Difference(S)
features={'paving':[],'diamondTurf':[],'diamondClay':[],'diamondRed':[],'diamondSand':[]}
for k,g in [('diamondTurf',T),('diamondClay',C),('diamondRed',R),('diamondSand',S)]:
 assert g.IsValid();features[k]=[rings(p)for p in members(g)if p.GetArea()>.05];print(k,round(g.GetArea(),2),len(features[k]))
# Verify unique partition. No change to physical terrain or collision.
assert abs(O.GetArea()-sum(x.GetArea()for x in [T,C,R,S]))<.01
D={'features':features,'axes':[],'curbs':[],'crowns':[],'source':'IGN PNOA CC BY 4.0, 2026-12-24, frame 453600-4467000; https://www.rivasciudad.es/noticias/deporte/2021/06/13/rivas-acoge-el-campeonato-de-espana-sub-18-de-sofbol/862600161774/','pixelTraces':{'outer':outer,'clay':clay,'red':red,'inner':inner,'spots':[[485,247,6],[512,266,7],[449,228,4.7],[463,278,4.5]]},'area':O.GetArea(),'representative':True}
(F/'diamonds307.json').write_text(json.dumps(D,ensure_ascii=False,separators=(',',':')))
