"""Generate anonymized playable plot outlines from official INSPIRE CP, with OSM masks.
Usage: /usr/bin/python3 tools/cartografia/parcelas_almendros.py /path/to/CP.zip
  Stock zone only by default; add --gavilanes to derive the next zone.
Dimensions of modeled boundary treatments are approximate, not cadastral attributes.
"""
import argparse,json,zipfile,math
from pathlib import Path
from xml.etree import ElementTree as ET
from osgeo import ogr
import inventario_fachadas as inv
root=Path(__file__).resolve().parents[2]
def polygon(outer,holes=()):
 g=ogr.Geometry(ogr.wkbPolygon)
 for q in (outer,*holes):
  r=ogr.Geometry(ogr.wkbLinearRing)
  for a,b in q:r.AddPoint_2D(a,b)
  r.CloseRings();g.AddGeometry(r)
 return g if g.IsValid() else g.Buffer(0)
def line(q):
 g=ogr.Geometry(ogr.wkbLineString)
 for a,b in q:g.AddPoint_2D(a,b)
 return g
def members(g,kind):
 if g.IsEmpty():return
 if g.GetGeometryName()==kind:yield g
 elif g.GetGeometryName().startswith('MULTI') or g.GetGeometryName()=='GEOMETRYCOLLECTION':
  for i in range(g.GetGeometryCount()):yield from members(g.GetGeometryRef(i),kind)
def union(polys):
 g=ogr.Geometry(ogr.wkbMultiPolygon)
 for p in polys:
  for z in members(p,'POLYGON'):g.AddGeometry(z)
 return g.UnionCascaded()
def coords(g):return [(x,y) for x,y,*_ in g.GetPoints()]
def serial(g):return [[round(x,3),round(z,3)] for x,z in coords(g)]
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('cp',type=Path,help='ZIP municipal INSPIRE CP, no se distribuye')
group=parser.add_mutually_exclusive_group()
group.add_argument('--gavilanes',action='store_true',help='atajo legado para el segundo bloque de Los Almendros')
group.add_argument('--zona',type=Path,help='manifiesto de un barrio con ortofoto y polígonos de trabajo')
parser.add_argument('--base',type=Path,help='JSON base al que añadir la zona sin alterar las anteriores')
parser.add_argument('--salida',type=Path,help='si se omite con --zona, solo informa; no edita el juego')
parser.add_argument('--mascara-pueblo',action='store_true',help='protege también los cuerpos derivados del Catastro del Pueblo (v132)')
parser.add_argument('--revision',type=Path,help='GeoJSON geometry only; local review, not exported')
parser.add_argument('--inventario',type=Path,help='ruta de salida para el resumen local sin datos personales')
args=parser.parse_args()
custom=args.zona is not None
extension=args.gavilanes or custom
template={
 'origen':[453825,4468590], 'ppm':3, 'bbox':[453825,4468060,454260,4468590],
 'trazas':[
 ('Gavilanes',[[700,1221],[907,1099],[969,1205],[743,1335]]),
 ('Bohemios oeste',[[893,1079],[960,1037],[1107,1294],[1036,1343]]),
 ('Bohemios este',[[1037,1033],[1131,986],[1254,1202],[1167,1258]]),
 ('Almendros norte',[[675,730],[1046,519],[1115,637],[743,851]]),
 ('Almendros sur',[[439,880],[734,706],[766,734],[788,775],[779,872],[515,1014]])]
} if extension else {
 'origen':[454190,4468290],'ppm':3,'bbox':[454190+25/3,4467740,454610,4468150],
 'trazas':[
 ('Álamos',[[75,462],[553,410],[627,522],[538,594],[330,720],[172,829],[109,814],[47,702]]),
 ('Catalpas–Azahar',[[177,903],[724,579],[1118,958],[1215,1423],[605,1635],[358,1445]])]
}
if custom:
 template=json.loads(args.zona.read_text())
 if args.salida and args.salida.resolve()==(root/'data/urban_plots.json').resolve() and not args.base:
  parser.error('Para sustituir urban_plots.json es necesario indicar --base o una salida de revisión separada')
 if args.base and args.salida and args.base.resolve()==args.salida.resolve():
  parser.error('La salida debe ser distinta de la base; evita añadir una zona dos veces')
e0,n0=template['origen'];ppm=template['ppm'];minE,minN,maxE,maxN=template['bbox']
frames=template['trazas']
if not (0<ppm<=50 and minE<maxE and minN<maxN and len(frames)>=1):
 parser.error('Escala, límites o trazas inválidas')
def px(u,v):return inv.local(e0+u/ppm,n0-v/ppm)

zones=[polygon([px(*p) for p in points]) for _,points in frames]

buildings=inv.load('sector')['b']+inv.load('expansion')['b']
envelopes=[z.GetEnvelope() for z in zones]
def nearZone(q):
 # Fast bounds test before building and repairing a GEOS polygon.
 x=min(p[0] for p in q);X=max(p[0] for p in q)
 z=min(p[1] for p in q);Z=max(p[1] for p in q)
 return any(X>=l and x<=r and Z>=t and z<=b for l,r,t,b in envelopes)
potential=[(b[3],b[4],p) for b in buildings if len(b[0])>=3 and nearZone(b[0])
           for p in [polygon(b[0])] if p.GetArea()>2 and any(p.Intersects(z) for z in zones)]
# The north-Covibar review identifies narrow residential rows. Only allow
# the explicitly surveyed OSM IDs, not every object labelled apartments.
confirmed=None
if template.get('viviendas_confirmadas')=='covibar_norte_data.js':
 source=(root/'src/places/covibar_norte_data.js').read_text()
 confirmed=set(json.loads(source.split('const covibarNorthData=',1)[1].strip().removesuffix(';')))
if template.get('viviendas_confirmadas')=='alturas_oeste_data.js':
 source=(root/'src/places/alturas_oeste_data.js').read_text()
 confirmed=set(json.JSONDecoder().raw_decode(source.split('const westCoreFit=',1)[1])[0])
if template.get('viviendas_confirmadas')=='lista_visual':
 confirmed=set(map(str,template['solo_ids']))
all_confirmed=confirmed
if confirmed is not None and template.get('solo_ids'):
 confirmed=confirmed.intersection(map(str,template['solo_ids']))
housing=[(id,k,g) for id,k,g in potential if g.GetArea()<450 and
  ((confirmed is None and k in ('house','residential','detached','semidetached_house','terrace'))
   or (confirmed is not None and str(id) in confirmed))]
# For genuinely paired cadastral bodies, the map's building id is
# shared. Match CP to each surveyed geometric group, without asserting
# separate ownership or access. Original building footprints remain the
# obstacle mask for ground and boundary generation.
if template.get('cluster_groups'):
    wanted=set(map(str,template['cluster_groups']))
    for filename,constant,core in [
      ('src/places/alturas_bordes_data.js','coreEdgeFit',True),
      ('src/places/alturas_este_norte_data.js','residentialEastData',False)]:
        data=json.JSONDecoder().raw_decode((root/filename).read_text().split('const '+constant+'=',1)[1])[0]
        for key in sorted(wanted&set(data)):
            rec=data[key];assert rec.get('edgeBatch')==195
            groups={}
            for j,(part,o) in enumerate(zip(rec['parts'],rec['bodyGroups'])):
                rr=[part[1],*rec.get('holes',{}).get(str(j),[])] if core else part[1]
                groups.setdefault(o,[]).append(polygon(rr[0],rr[1:]))
            for o,geoms in sorted(groups.items()):
                g=union(geoms);gkey=key+'#'+str(o)
                if g.GetArea()<35 or g.GetArea()>450 or g.GetGeometryName()!='POLYGON':continue
                housing.append((gkey,'house',g));confirmed.add(gkey)
    all_confirmed=confirmed
validatedHousing=housing if template.get('cluster_groups') else potential
refs=[]
with zipfile.ZipFile(args.cp) as z:
 with z.open(next(n for n in z.namelist() if n.endswith('cadastralparcel.gml'))) as f:
  for event,o in ET.iterparse(f,events=('end',)):
   k=o.tag.rsplit('}',1)[-1]
   if k=='CadastralParcel':
    gg=o.find('./{*}geometry')
    vals=o.findtext('./{*}areaValue','0')
    if gg is not None and 78<=float(vals)<=(720 if extension else 1450):
     q=[]
     for pp in gg.findall('.//{*}PolygonPatch'):
      def read(node):
       v=list(map(float,node.text.split()));return [inv.local(x,y) for x,y in zip(v[::2],v[1::2])]
      out=pp.find('./{*}exterior/{*}LinearRing/{*}posList')
      if out is None or not out.text:continue
      v=list(map(float,out.text.split()))
      if not any(minE<=v[i]<=maxE and minN<=v[i+1]<=maxN for i in range(0,len(v),2)):continue
      q.append(polygon(read(out),[read(h) for h in pp.findall('./{*}interior/{*}LinearRing/{*}posList')]))
     if q:
      p=union(q)
      ar=p.GetArea()
      if ar>70 and any(p.Intersection(z).GetArea()>ar*(.60 if extension else .56) for z in zones):refs.append(p)
    o.clear()
   elif k=='member':o.clear()
# Avoid inducing plot divisions inside a shared block. Only select plots with a strong housing match.
plots=[]
for p in refs:
 matched=[(id,g) for id,k,g in housing if p.Intersects(g) and p.Intersection(g).GetArea()/g.GetArea()>(.78 if extension else .64)]
 if confirmed is not None:
  if len(matched)!=1:continue
  matched=[(id,g) for id,g in matched if p.Intersection(g).GetArea()/g.GetArea()>=.92 and p.GetArea()>=g.GetArea()*1.08]
 if matched and (confirmed is None or len(matched)==1) and ((1<=len(matched)<=2 and any(g.GetArea()>34 for _,g in matched)) if extension else (len(matched)<=2 or p.GetArea()<360)):
  plots.append((p,sorted({id for id,g in matched})))
if template.get('viviendas_confirmadas') in ('alturas_oeste_data.js','lista_visual'):
 previous=json.loads(args.base.read_text()) if args.base else {'plots':[]}
 prior=union([polygon(q[0],q[1:]) for q in previous['plots'] if q and nearZone(q[0])])
 priorSurfaces=None
 oldEdges=None
 if template.get('evitar_bordes_previos'):
  paths=[('src/game/covibar_entorno_data.js','covibarEntornoData'),('src/game/covibar_north_street_data.js','covibarNorthStreetData'),('src/places/covibar_complejos_data.js','covibarComplexGroundData'),('src/game/partija_entorno_data.js','partijaGroundData'),('src/game/clarin_entorno_data.js','clarinGroundData'),('src/game/santa_marta_data.js','santaMartaData'),('src/game/oeste_verde_data.js','westGreenData'),('src/game/chopera_courts_data.js','choperaCourtData')]
  polys=[]
  for file,key in paths:
   path=root/file
   if not path.is_file():continue
   v=json.JSONDecoder().raw_decode(path.read_text().split(f'const {key}=',1)[1])[0]
   features=[v['features']] if 'features' in v else [x['features'] for x in v.values() if 'features' in x]
   polys.extend(polygon(q[0],q[1:]) for group in features for f in group.values() for q in f if nearZone(q[0]))
  priorSurfaces=union(polys) if polys else None
  oldEdges=union([line([(x,z),(u,v)]).Buffer(.045,3) for _,x,z,u,v in previous['edges'] if nearZone([(x,z),(u,v)])])

 before=len(plots)
 def valid_plot(p,ids):
  if prior.Intersects(p) and prior.Intersection(p).GetArea()>1.:return False
  if priorSurfaces is not None and priorSurfaces.Intersects(p) and priorSurfaces.Intersection(p).GetArea()>2.:return False
  return not any(id not in ids and str(id) in all_confirmed and p.Intersects(g) and p.Intersection(g).GetArea()>max(4,g.GetArea()*.10) for id,k,g in validatedHousing)
 plots=[(p,ids) for p,ids in plots if valid_plot(p,ids)]
 print('Rejected before geometry:',before-len(plots))
plots.sort(key=lambda t:(round(t[0].Centroid().GetY(),3),t[0].Centroid().GetX()))
if len(plots)<(int(template.get('minimo',1)) if custom else 31):
 raise ValueError(f'No hay suficientes parcelas fiables: {len(plots)}')
if args.revision:
 args.revision.write_text(json.dumps({'type':'FeatureCollection','features':[{'type':'Feature','geometry':json.loads(p.ExportToJson()),'properties':{'osm':ids}} for p,ids in plots]},separators=(',',':'))+'\n')
allg=union([p for p,ids in plots])
near=allg.Buffer(14)
extra=[]
if args.mascara_pueblo:
 text=(root/'src/places/pueblo_casas_data.js').read_text()
 derived=json.loads(text.split('const puebloCasasData=',1)[1].strip().removesuffix(';'))
 extra=[g for family in derived.values() for _,q in family['parts'] for g in [polygon(q)] if near.Intersects(g)]
if confirmed is not None:
 # The perimeter may extend beyond the review polygon. Mask all nearby
 # mapped footprints including unselected neighbours.
 left,right,front,back=near.GetEnvelope()
 potential=[(b[3],b[4],p) for b in buildings if len(b[0])>=3 and
   max(x for x,z in b[0])>=left and min(x for x,z in b[0])<=right and
   max(z for x,z in b[0])>=front and min(z for x,z in b[0])<=back
   for p in [polygon(b[0])] if p.GetArea()>2 and near.Intersects(p)]
 # Reject any CP that takes a substantial slice of a different surveyed house.
 for p,ids in plots:
  for id,k,g in validatedHousing:
   if id not in ids and str(id) in all_confirmed and p.Intersects(g):
    if p.Intersection(g).GetArea()>max(4,g.GetArea()*.10):
     raise ValueError(f'Parcel candidate overlaps another house {id}; inspect before release')
nearBuildings=union([g.Buffer(.14) for id,k,g in potential if near.Intersects(g)]+[g.Buffer(.14) for g in extra])
# Guard all mapped ways, including less obvious walking links, on the full plots.
rails=[]
motor={'motorway','primary','secondary','tertiary','unclassified','residential','service','living_street'}
for q,w,k,*_ in inv.load('sector')['r']+inv.load('expansion')['r']:
 if len(q)<2:continue
 l=line(q)
 if not near.Intersects(l):continue
 rails.append(l.Buffer(w/2+(1.6 if k in motor else .48),4))
roadZone=union(rails)
barriers=nearBuildings.Union(roadZone)
pave=[]
# Union of boundaries is noded once: shared interior sides are not duplicated.
boundaries=plots[0][0].Boundary()
for p,_ in plots[1:]:boundaries=boundaries.Union(p.Boundary())
edges=boundaries.Difference(barriers)
if template.get('evitar_bordes_previos'):
 if oldEdges is not None:edges=edges.Difference(oldEdges)
 if priorSurfaces is not None:edges=edges.Difference(priorSurfaces.Buffer(.055,3))

# Add both edge types, but never wall across the frontage within the road sidewalk margin.
segs=[]
for a in members(edges,'LINESTRING'):
 for (x,z),(u,v) in zip(coords(a),coords(a)[1:]):
  L=math.hypot(u-x,v-z)
  if L<.45:continue
  pp=ogr.Geometry(ogr.wkbPoint);pp.AddPoint_2D((x+u)/2,(z+v)/2)
  shared=sum(p.Boundary().Distance(pp)<.065 for p,_ in plots)>1
  segs.append([int(shared),*[round(y,3) for y in (x,z,u,v)]])
data={'plots':[],'edges':segs}
def rings(g):return [serial(g.GetGeometryRef(i))[:-1] for i in range(g.GetGeometryCount())]
priorBuffered=prior.Buffer(.02,3) if template.get('evitar_bordes_previos') else None
priorSurfaceBuffered=priorSurfaces.Buffer(.04,3) if template.get('evitar_bordes_previos') and priorSurfaces is not None else None
for p,ids in plots:
 g=p.Buffer(-.14,3).Difference(nearBuildings).Difference(roadZone)
 if template.get('evitar_bordes_previos'):
  g=g.Difference(priorBuffered)
  if priorSurfaces is not None:g=g.Difference(priorSurfaceBuffered)

 for part in members(g,'POLYGON'):
  if part.GetArea()>9:
   data['plots'].append(rings(part))
base=None
if args.base or (extension and not custom):
 input_path=args.base or root/'data/urban_plots.json'
 base=json.loads(input_path.read_text())
 if not custom and (len(base['plots'])!=208 or len(base['edges'])!=883):
  raise ValueError('Para regenerar la extensión, restaura data/urban_plots.json de 0.110.')
if custom and base:
 # Check ground footprints shared with any previously generated district.
 prior=[polygon(q[0],q[1:]) for q in base['plots'] if q and nearZone(q[0])]
 if prior:
  p0=union(prior);p1=union([polygon(q[0],q[1:]) for q in data['plots']])
  duplicate=p0.Intersection(p1).GetArea()
  if duplicate>1.0:raise ValueError(f'La zona solapa {duplicate:.2f} m² ya generados; revisa contornos.')
result={k:(base[k]+data[k] if base else data[k]) for k in ('plots','edges')}
dest=args.salida or (None if custom else root/'data/urban_plots.json')
if dest:
 dest.parent.mkdir(parents=True,exist_ok=True)
 dest.write_text(json.dumps(result,separators=(',',':'))+'\n')
audit={'parcels':len(plots),'supportedFootprints':len({i for _,ids in plots for i in ids}), 'edges':len(segs),
 'internalMeters':round(sum(math.hypot(u-x,v-z) for i,x,z,u,v in segs if i),2),
 'outerMeters':round(sum(math.hypot(u-x,v-z) for i,x,z,u,v in segs if not i),2),
 'groundPieces':len(data['plots']),'area':round(allg.GetArea(),2)}
if args.mascara_pueblo:audit['additionalVolumeMasks']=len(extra)
if extension:
 if not custom:audit['totalParcels']=155+len(plots)
 audit['referenceCandidates']=len(refs)
 families={label:0 for label,_ in frames}
 for p,ids in plots:
  winner=max(range(len(zones)),key=lambda i:p.Intersection(zones[i]).GetArea())
  families[frames[winner][0]]+=1
 audit['families']=families
report=args.inventario or (None if custom else root/'inventario'/('PARCELAS-GAVILANES-BOHEMIOS-v111.json' if extension else 'PARCELAS-ALMENDROS-v109.json'))
if report:
 report.parent.mkdir(parents=True,exist_ok=True)
 report.write_text(json.dumps(audit,indent=2)+'\n')
print(audit)
