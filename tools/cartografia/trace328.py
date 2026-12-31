"""Public park paths interpreted as approximate vector widths from IGN PNOA.
No pixels or inferred access, no private yards. Actual runtime masks must
protect roads, bike lanes, prior surface meshes and fixed vegetation."""
from pathlib import Path
import json
from shapely.geometry import LineString,Polygon
from shapely.ops import unary_union
from PIL import Image,ImageDraw
R=Path('tmp/rivas-v325/GT-Rivas-City');F=Path(__file__).parent
frame='456000-4465800';x,y=map(int,frame.split('-'));L,T=x-30,y+630
e,n,ex,nx,ez,nz=json.load(open(R/'data/relief.json'))['georef'];det=ex*nz-ez*nx
def loc(p):
 a=L+p[0]/2-e;b=T-p[1]/2-n
 return [(a*nz-b*ez)/det,(b*ex-a*nx)/det]
# Centerline and approximate total width in original 0.5 m pixels from
# visually traced, visible pale compacted paths. Curves represented with
# intermediate points, no invented segments through dark canopy.
lines=[
(6,[(358,755),(352,760),(347,769),(342,781),(338,793),(336,803),(339,814),(344,824),(352,836),(360,842),(365,858)]),
(7,[(401,799),(402,786),(407,775),(414,768),(425,763),(437,762),(449,768)]),
(7,[(401,799),(405,811),(414,821),(429,829),(444,835),(455,841),(462,849),(465,857),(459,866),(449,874),(438,876)]),
(9,[(365,858),(381,862),(397,866),(414,871),(428,875),(438,876)]),
(7,[(277,864),(293,865),(306,869),(319,877),(330,883),(339,887),(349,879),(358,870),(365,858)]),
(7,[(339,886),(333,897),(333,909),(335,922),(343,934),(350,945),(352,955),(350,966),(342,977),(334,983)]),
(9,[(352,955),(350,966),(348,978),(354,987),(368,990),(382,992),(397,992),(412,987),(423,981)]),
(7,[(438,876),(444,884),(448,896),(445,911),(439,925),(433,938),(438,945),(448,948),(460,941),(470,934)]),
(5,[(465,857),(470,875),(472,899),(470,919),(470,934)]),
(7,[(470,934),(481,933),(492,936),(502,942)]),
(7,[(352,950),(360,946),(371,944),(383,936),(389,924)]),
]
# Large visible pale internal seating/meeting clearing, traced separately.
plaza=[(363,904),(376,901),(394,908),(402,918),(404,928),(400,935),(391,941),(380,936),(372,928),(363,916)]
roi=Polygon([(264,855),(300,810),(326,772),(352,744),(415,748),(460,762),(482,820),(489,910),(503,948),(467,967),(425,996),(370,1000),(327,988),(305,943),(294,900)])
polys=unary_union([LineString(q).buffer(w/2,quad_segs=8,cap_style=1,join_style=1)for w,q in lines]+[Polygon(plaza)]).intersection(roi)
def rings(g):return [[loc(p)for p in list(g.exterior.coords)[:-1]]]+[[loc(p)for p in list(r.coords)[:-1]]for r in g.interiors]
parts=[polys]if polys.geom_type=='Polygon'else list(polys.geoms)
data=[[[[round(v,3)for v in p]for p in ring]for ring in rings(g)]for g in parts if g.area>=8]
(F/'path328-candidates.json').write_text(json.dumps({'frame':frame,'source':'IGN PNOA CC BY 4.0, approximate hand-traced compacted public paths from visible surface.','lines':lines,'plaza':plaza,'roi':list(roi.exterior.coords),'polygons':data,'areaM2':round(sum(Polygon(q[0],q[1:]).area for q in data),3)},ensure_ascii=False,indent=2))
im=Image.open('tmp/ref325roof/ortos/456000-4465800.jpg').convert('RGBA');overlay=Image.new('RGBA',im.size);d=ImageDraw.Draw(overlay)
for g in parts:
 d.polygon(list(g.exterior.coords),fill=(255,190,20,110),outline=(255,180,0,255))
 for r in g.interiors:d.polygon(list(r.coords),fill=(0,0,0,0),outline=(255,180,0,255))
im=Image.alpha_composite(im,overlay).convert('RGB');im.crop((230,720,510,1030)).resize((840,930)).save(F/'source-review328.jpg',quality=93)
print('polygons',len(data),'area',sum(Polygon(q[0],q[1:]).area for q in data))
