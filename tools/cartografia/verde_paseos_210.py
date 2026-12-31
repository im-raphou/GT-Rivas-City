"""Anonymous green/common ground and approximate visible crowns in PNOA frames v155.
No inference of public access, boundaries of private use, species or individual owners.
The three areas remain separate for terrain indexing and frustum culling.
"""
import json,math,sys
from pathlib import Path
from osgeo import ogr
import inventario_fachadas as inv
ROOT=Path(__file__).resolve().parents[2]
S,E=inv.load('sector'),inv.load('expansion')
frames=json.loads((ROOT/'inventario/PNOA-PASEOS-v210.json').read_text())
def poly(q,holes=()):
 g=ogr.Geometry(ogr.wkbPolygon)
 for ring in (q,*holes):
  r=ogr.Geometry(ogr.wkbLinearRing)
  for a,b in ring:r.AddPoint_2D(a,b)
  r.CloseRings();g.AddGeometry(r)
 return g if g.IsValid() else g.Buffer(0)
def line(q):
 g=ogr.Geometry(ogr.wkbLineString)
 for a,b in q:g.AddPoint_2D(a,b)
 return g
def members(g):
 if not g or g.IsEmpty():return
 if g.GetGeometryName()=='POLYGON':yield g
 elif g.GetGeometryName() in ('MULTIPOLYGON','GEOMETRYCOLLECTION'):
  for i in range(g.GetGeometryCount()):yield from members(g.GetGeometryRef(i))
def union(gs):
 a=ogr.Geometry(ogr.wkbMultiPolygon)
 for g in gs:
  for p in members(g):a.AddGeometry(p)
 return a.UnionCascaded() if a.GetGeometryCount() else a
def serial(g,minarea=.10):
 result=[]
 for p in members(g):
  if p.GetArea()<minarea:continue
  p=p.SimplifyPreserveTopology(.004)
  if p.GetGeometryName()!='POLYGON':continue
  result.append([[[round(x,3),round(z,3)] for x,z,*_ in p.GetGeometryRef(i).GetPoints()[:-1]] for i in range(p.GetGeometryCount())])
 return result
# Green and dry verge contours from reviewed 1320px IGN PNOA frames.
framekeys={'este_paseo_norte':'453600-4469400','este_jardines_norte':'453600-4469400','este_paseo_ladera':'456000-4465200','este_futura_parque':'455400-4465200','este_covibar_verde':'453600-4467600'}
def ringbands(x,y,r,w):
 return [[(x+(r-w/2)*math.cos(a),y+(r-w/2)*math.sin(a)),(x+(r+w/2)*math.cos(a),y+(r+w/2)*math.sin(a)),(x+(r+w/2)*math.cos(b),y+(r+w/2)*math.sin(b)),(x+(r-w/2)*math.cos(b),y+(r-w/2)*math.sin(b))]for a,b in [(i*math.tau/24,(i+1)*math.tau/24)for i in range(24)]]
traces={
 'este_paseo_norte':{
 'plant':[[(27,320),(67,306),(154,302),(184,315),(177,344),(107,356),(32,358)],
 [(188,304),(245,293),(285,294),(277,327),(215,343)],
 [(298,298),(349,292),(387,284),(416,299),(404,315),(352,321)],
 [(481,282),(541,272),(598,263),(610,283),(573,298),(520,302),(486,300)],
 [(639,266),(687,258),(738,250),(802,247),(824,264),(803,279),(740,278),(698,293),(656,295)],
 [(646,303),(693,297),(742,287),(808,282),(835,296),(811,310),(759,323),(700,325),(656,315)],
 [(858,258),(922,251),(974,247),(999,262),(965,278),(903,280),(866,275)],
 [(1006,250),(1064,244),(1112,236),(1142,249),(1119,266),(1064,273),(1022,272)],
 [(1145,238),(1196,230),(1232,239),(1215,267),(1166,270),(1142,255)]],
 'paving':[], 'forest':[], 'compact':[]},
 'este_jardines_norte':{
 'plant':[[(490,598),(536,580),(574,577),(588,601),(550,618),(504,626)],
 [(598,593),(640,580),(674,581),(667,615),(622,630),(601,623)],
 [(687,586),(721,577),(752,578),(767,599),(750,624),(709,630),(681,613)],
 [(782,570),(815,563),(851,577),(849,598),(819,611),(791,607)],
 [(878,573),(910,558),(942,560),(964,577),(955,604),(913,617),(884,603)],
 [(978,563),(1013,550),(1044,553),(1061,577),(1048,600),(1012,608),(981,593)],
 [(1082,550),(1122,535),(1161,536),(1179,555),(1160,581),(1107,596),(1085,578)],
 [(1185,551),(1225,538),(1242,548),(1233,571),(1206,584),(1188,570)]],
 'forest':[], 'paving':[], 'compact':[]},
 'este_paseo_ladera':{
 'plant':[[(658,28),(676,26),(709,96),(747,166),(778,230),(765,256),(747,233),(727,190),(695,132),(675,76)],
 [(709,25),(730,30),(759,95),(783,157),(802,217),(792,247),(770,209),(747,159),(724,101)],
 [(751,331),(766,326),(793,397),(812,461),(826,523),(844,584),(855,648),(841,658),(826,594),(813,535),(796,472),(776,406)],
 [(798,332),(815,331),(843,404),(860,470),(872,534),(889,594),(900,653),(887,662),(865,604),(853,545),(835,480),(818,412)],
 [(841,678),(858,673),(873,730),(891,801),(907,873),(917,931),(905,942),(891,889),(876,823),(861,754)],
 [(889,679),(904,674),(924,733),(940,798),(951,864),(963,925),(950,937),(934,871),(919,817),(904,754)],
 [(904,957),(920,951),(930,1013),(940,1080),(950,1148),(962,1220),(977,1285),(961,1288),(948,1226),(936,1154),(925,1088),(917,1022)],
 [(951,956),(966,950),(978,1018),(987,1080),(998,1142),(1010,1207),(1020,1282),(1004,1288),(994,1220),(982,1152),(972,1088),(961,1020)]],
 'forest':[], 'paving':[], 'compact':[]},
 'este_futura_parque':{
 'plant':[[(759,565),(787,544),(810,544),(811,555),(785,569),(766,580)],[(854,550),(876,540),(910,537),(920,549),(909,565),(875,571),(849,566)],
 [(862,597),(883,587),(911,589),(931,601),(920,615),(889,615),(864,608)],
 [(842,640),(865,638),(894,640),(913,651),(905,664),(865,666),(842,658)],
 [(767,667),(793,666),(813,680),(813,702),(789,706),(770,691)],
 [(791,712),(819,708),(846,716),(871,719),(878,738),(856,750),(820,744),(798,733)],
 [(900,701),(922,692),(948,696),(966,714),(954,729),(920,731),(899,719)],
 [(967,634),(999,632),(1033,640),(1038,650),(1016,663),(984,653)],
 [(974,681),(1011,665),(1049,670),(1071,688),(1054,704),(1015,710),(987,698)]],
 'paving':ringbands(830,590,27,3.8)+ringbands(830,590,18,3)+ringbands(830,590,9,2.4),
 'forest':[], 'compact':[]},
 'este_covibar_verde':{
 'plant':[[(385,62),(426,45),(452,47),(461,96),(449,137),(428,160),(395,152),(381,115)],
 [(379,171),(414,168),(438,175),(446,207),(411,229),(384,254),(362,236),(365,203)],
 [(403,262),(442,249),(484,260),(495,285),(473,311),(433,312),(398,295)],
 [(365,312),(392,307),(415,320),(410,351),(379,367),(366,350)],
 [(417,335),(446,326),(478,329),(489,346),(468,371),(432,377),(416,360)],
 [(396,392),(422,383),(451,387),(463,407),(448,427),(418,423),(397,410)],
 [(418,448),(451,437),(474,451),(468,473),(435,477),(416,468)],
 [(403,491),(438,483),(456,500),(454,526),(421,538),(403,523)],
 [(403,555),(439,546),(462,564),(456,585),(416,594),(400,581)],
 [(414,610),(443,605),(463,622),(461,645),(430,650),(412,633)]],
 'forest':[], 'paving':[], 'compact':[]}
}
for t in traces.values():t['crown']=[]
prior_files=[('covibar_entorno_data.js','covibarEntornoData'),('covibar_north_street_data.js','covibarNorthStreetData'),('covibar_complejos_data.js','covibarComplexGroundData'),('partija_entorno_data.js','partijaGroundData'),('clarin_entorno_data.js','clarinGroundData'),('santa_marta_data.js','santaMartaData')]
# Previous files can live under either directory; only read constants with features.
prior=[]
for file,name in prior_files:
 for directory in ('src/game','src/places'):
  p=ROOT/directory/file
  if p.is_file() and f'const {name}=' in p.read_text():
   v=json.JSONDecoder().raw_decode(p.read_text().split(f'const {name}=',1)[1])[0]
   prior.extend(poly(r[0],r[1:]) for q in v.get('features',{}).values() for r in q)
   break
plotdata=inv.load('urban_plots');plots=plotdata['plots']
oldfile=Path(sys.argv[1])
old=json.JSONDecoder().raw_decode(oldfile.read_text().split('const westGreenData=',1)[1])[0]
court_path=ROOT/'src/game/chopera_courts_data.js'
if court_path.is_file():
 court=json.JSONDecoder().raw_decode(court_path.read_text().split('const choperaCourtData=',1)[1])[0]
 prior.extend(poly(r[0],r[1:]) for rows in court['features'].values() for r in rows)
cycle=json.JSONDecoder().raw_decode((ROOT/'src/game/ciclo_este_data.js').read_text().split('const cycleNet198Data=',1)[1])[0]
prior.extend(poly(r[0],r[1:]) for q in cycle.values() for rows in q['features'].values() for r in rows)
prior.extend(poly(r[0],r[1:]) for q in old.values() for rows in q['features'].values() for r in rows)
oldcrowns=[p for q in old.values() for p in q['crowns']] + [t[:2] for t in S['t']+E['t']]+[r[0]for r in S['coreDetails']['treeInfo']]+[r[:2]for r in S.get('coreSurvey',{}).get('treeCandidates',[])]
newMapped=json.JSONDecoder().raw_decode((ROOT/'src/game/mobiliario_osm_data.js').read_text().split('const mappedFurniture209Data=',1)[1])[0]
oldcrowns.extend(t[:2]for k in ('tree','bench','lamp')for t in newMapped[k])
# Candidate centers within individually traced public/common vegetation
# polygons. Green texture is a sampling filter, not an individual tree census.
from PIL import Image,ImageStat
for key,trace in traces.items():
 im=Image.open(Path(sys.argv[2])/(framekeys[key]+'.jpg')).convert('RGB')
 for typ,step in [('plant',13),('forest',24)]:
  zones=union([poly(q) for q in trace.get(typ,[])])
  if zones.IsEmpty():continue
  l,r,t,b=zones.GetEnvelope()
  for v in range(max(4,int(t)+step//2),min(1315,int(b)),step):
   for u in range(max(4,int(l)+step//2+(v//step%2)*step//2),min(1315,int(r)),step):
    pt=ogr.Geometry(ogr.wkbPoint);pt.AddPoint_2D(u,v)
    if not zones.Contains(pt) or any(math.hypot(u-x,v-y)<11 for x,y,*_ in trace['crown']):continue
    a,g,b0=ImageStat.Stat(im.crop((u-3,v-3,u+4,v+4))).mean
    if a<(92 if typ=='forest' else 112) and g<(113 if typ=='forest' else 130) and b0<105 and g>=a*.96 and g>b0*1.04:
     trace['crown'].append((u,v,round(2.4+((u*7+v*3)%13)*.10,1)))
results=dict(old)
for key,trace in traces.items():
 if key in ('este_paseo_norte','este_jardines_norte'):continue # existing Ecobulevar mesh; avoid overlap
 l,b,r,t=frames[framekeys[key]]['bounds']
 loc=lambda p:inv.local(l+p[0]/2,t-p[1]/2)
 convert=lambda q:poly([loc(p) for p in q])
 roi=convert([[31,31],[1289,31],[1289,1289],[31,1289]])
 build=[];motor=[];paths=[]
 for q,*_ in S['b']+E['b']:
  if len(q)<3:continue
  p=poly(q)
  if roi.Intersects(p):build.append(p.Buffer(.45,4))
 for q,w,k,*_ in S['r']+E['r']:
  if len(q)<2:continue
  a=line(q)
  if not roi.Intersects(a):continue
  if k in ('motorway','primary','secondary','tertiary','unclassified','residential','service','living_street','trunk','cycleway') or k.endswith('_link'):
   motor.append(a.Buffer(w*.5+.35,4))
  elif k in ('footway','path','pedestrian','steps','track'):paths.append(a.Buffer(w*.5+.35,4))
 yards=union([poly(q[0],q[1:]) for q in plots if roi.Intersects(poly(q[0],q[1:]))]).Buffer(.18,3)
 edges=union([g.Buffer(.18,3) for _,x,z,u,v in plotdata['edges'] for g in [line([(x,z),(u,v)])] if roi.Intersects(g)])
 yards=yards.Union(edges)
 previous=union([p for p in prior if roi.Intersects(p)])
 mask=union(build).Union(union(motor)).Union(yards).Union(previous.Buffer(.09,3))
 # The later close PNOA frame shows three sport surfaces here; a tree
 # crown or shadow is not planted soil. Preserve the whole visible floor.
 if key=='chopera_norte':
  sports=union([poly([inv.local(454380+u/6,4468700-v/6)for u,v in q])for q in [
   [(259,360),(489,232),(586,404),(366,533)],
   [(366,533),(586,404),(654,535),(438,659)]
  ]])
  mask=mask.Union(sports.Buffer(.12,3))

 # Trace visible paving and preserve a continuous corridor for mapped paths.
 walkway=union([convert(q) for q in trace['paving']]).Intersection(roi).Difference(mask.Union(union([convert(q) for q in trace['plant']]).Buffer(.07,3)))
 pathmask=union(paths)
 forestOG=union([convert(q) for q in trace.get("forest",[])])
 plant=union([convert(q) for q in trace['plant']]).Intersection(roi).Difference(mask.Union(walkway.Buffer(.1,3)).Union(union(paths)))
 compact=union([convert(q) for q in trace['compact']]).Intersection(roi).Difference(mask.Union(walkway.Buffer(.1,3)))
 # Keep the visible canopy patches green: retain ground beneath interpreted crowns.
 if key=="pueblo_avenidas":compact=compact.Difference(forestOG.Buffer(.12,3))
 forestOG=forestOG.Intersection(roi).Difference(mask.Union(walkway.Buffer(.1,3)).Union(pathmask).Union(plant).Union(compact))
 points=[]
 for u,v,radius in trace['crown']:
  x,z=loc([u,v]);p=ogr.Geometry(ogr.wkbPoint);p.AddPoint_2D(x,z)
  
  if any(math.hypot(x-a,z-b)<3.5 for a,b,*_ in oldcrowns):continue
  if not (plant.Intersects(p) or forestOG.Intersects(p)) or pathmask.Intersects(p) or mask.Intersects(p) or (not walkway.IsEmpty() and walkway.Intersects(p)):continue
  points.append([round(x,3),round(z,3),radius,int(forestOG.Intersects(p))])
  if plant.Intersects(p):compact=compact.Difference(p.Buffer(radius*.72,6))
 compact=compact.Difference(plant.Buffer(.07,3))
 woods=forestOG
 features={k:serial(g) for k,g in [('paving',walkway),('compact',compact),('plant',plant),('forest',woods)]}
 if not points and sum(poly(r[0],r[1:]).GetArea()for rows in features.values()for r in rows)<100:continue
 prior.extend(poly(r[0],r[1:]) for rows in features.values() for r in rows)
 oldcrowns.extend(points)
 results[key]={'features':features,'axes':[],'curbs':[],'crowns':points,'areas':{k:round(sum(poly(r[0],r[1:]).GetArea() for r in v),3) for k,v in features.items()}}
(ROOT/'src/game/oeste_verde_data.js').write_text('/* Derived anonymous ground/crown survey, PNOA v155–v210, approximate trees. */\nconst westGreenData='+json.dumps(results,separators=(',',':'))+';\n')
print({k:{'areas':v['areas'],'crowns':len(v['crowns']),'polygons':{t:len(x) for t,x in v['features'].items()}} for k,v in results.items()})
