import json,sys,math
from pathlib import Path
from osgeo import ogr
from PIL import Image,ImageDraw
R=Path(sys.argv[1]);F=Path(sys.argv[2]);sys.path.insert(0,str(R/'tools/cartografia'));import inventario_fachadas as inv
roof={r['i']:r for r in json.load(open(F/'industrial297_candidates.json'))}
# Approximate outer rectangles manually traced INSIDE visible panel groups.
# Dimensions of modules derived from array extent; not a claim of exact panel count.
traces={
2:[
 ([(43,28),(67,36),(65,42),(41,35)],7,2),
 ([(73,37),(97,45),(95,52),(71,44)],7,2),
 ([(32,57),(58,65),(56,71),(30,63)],7,2),
 ([(63,66),(99,77),(97,84),(61,73)],10,2),
 ([(52,80),(97,94),(95,101),(50,87)],12,2),
 ([(48,91),(94,105),(92,112),(46,98)],12,2),
 ([(45,102),(90,116),(88,123),(43,109)],12,2),
 ([(43,112),(78,123),(76,129),(41,118)],9,2)],
20:[
 ([(108,31),(121,42),(105,61),(92,50)],4,5),
 ([(89,58),(100,68),(85,83),(74,74)],3,4),
 ([(69,77),(79,87),(65,101),(54,92)],3,4)],
24:[
 ([(79,34),(86,38),(77,51),(70,47)],2,4),
 ([(89,39),(96,43),(87,55),(80,51)],2,4),
 ([(70,55),(77,59),(68,70),(61,66)],2,3),
 ([(81,60),(87,64),(78,74),(73,70)],2,3)],
53:[
 # Three visible groups of narrow panel rows, use divided geometry
 ([(58,90),(63,86),(77,103),(72,108)],1,5),
 ([(65,84),(69,81),(83,98),(79,102)],1,5),
 ([(70,79),(74,76),(88,93),(83,97)],1,5),
 ([(75,75),(90,60),(93,64),(79,79)],4,1),
 ([(80,80),(95,66),(98,70),(83,84)],4,1),
 ([(85,85),(100,71),(103,75),(88,89)],4,1),
 ([(90,90),(105,76),(108,80),(93,94)],4,1),
 ([(94,95),(109,81),(112,85),(97,99)],4,1),
 ([(105,52),(109,48),(122,63),(118,67)],1,5),
 ([(111,47),(115,43),(128,58),(124,62)],1,5),
 ([(117,42),(121,38),(134,53),(130,57)],1,5),
 ([(123,37),(127,33),(140,48),(136,52)],1,5)],
69:[
 ([(23,46),(37,35),(42,41),(28,52)],4,2),
 ([(32,56),(48,44),(57,55),(41,68)],4,3),
 ([(43,70),(59,58),(68,70),(52,82)],4,3),
 ([(54,82),(70,70),(79,81),(63,94)],4,3),
 ([(65,95),(81,83),(90,95),(74,107)],4,3)]

}
def poly(q):
 p=ogr.Geometry(ogr.wkbPolygon);r=ogr.Geometry(ogr.wkbLinearRing)
 for x,z in q:r.AddPoint_2D(x,z)
 r.CloseRings();p.AddGeometry(r);return p
out=[]
for i,groups in traces.items():
 r=roof[i];q=r['q'];E0,N0=map(int,r['frame'].split('-'));l,t,r0,b0=r['bbox'];raw=Image.open(F/'industrial'/f'roof-{i}.jpg');scaleX=(r0-l)/raw.width;scaleY=(b0-t)/raw.height
 def conv(p):return inv.local(E0-30+(l+p[0]*scaleX)/4,N0+630-(t+p[1]*scaleY)/4)
 orig=poly(q);inner=orig.Buffer(-.25);cols=[];cnt=0;bad=0;im=raw.resize((raw.width*4,raw.height*4));d=ImageDraw.Draw(im)
 for j,(P,nc,nr)in enumerate(groups):
  if i==69:P=[(x-4,y+4)for x,y in P]
  Q=[list(conv(p))for p in P];g=poly(Q)
  if not g.IsValid()or not inner.Contains(g)or any(poly(h['q']).Intersects(g) for h in cols):bad+=1;print(i,'excluded array',j,round(g.GetArea(),2));continue
  # Each visible dark group gives a representation with gaps between modules.
  a,b,c,dd=Q
  def at(u,v):return [round((a[k]*(1-u)+b[k]*u)*(1-v)+(dd[k]*(1-u)+c[k]*u)*v,3)for k in range(2)]
  modules=[]
  for y in range(nr):
   for x in range(nc):
    quad=[at((x+.07)/nc,(y+.08)/nr),at((x+.93)/nc,(y+.08)/nr),at((x+.93)/nc,(y+.92)/nr),at((x+.07)/nc,(y+.92)/nr)]
    if not inner.Contains(poly(quad)):continue
    modules.append(quad)
  if len(modules)!=nc*nr:bad+=1;continue
  d.line([(x*4,y*4)for x,y in P+[P[0]]],fill='#ffff00',width=2)
  cols.append(dict(q=Q,pixels=P,rows=nr,cols=nc,modules=modules));cnt+=len(modules)
 if cols:out.append(dict(id=r['id'],frame=r['frame'],area=r['area'],roof=q,groups=cols,modules=cnt,excluded=bad,source='IGN PNOA ortophoto, representative module subdivisions, no precise count claim'))
 im.save(F/f'industrial-trace-proof-{i}.jpg')
 print(i,r['id'],cnt,len(cols),'excluded',bad)
(F/'solar297_traced.json').write_text(json.dumps(out,separators=(',',':')));print('total',sum(r['modules']for r in out))
