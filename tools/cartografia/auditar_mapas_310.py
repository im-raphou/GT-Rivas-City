import json,re,zipfile,collections,ast,sys,csv,io
from pathlib import Path
BASE,NOW,DEST=map(Path,sys.argv[1:4])
# Explicit maps whose keys are model OSM identifiers and whose values encode
# data-backed structural, classification or appearance refinements. Distinct
# category union, not a claim that every optional runtime branch was applied.
STRUCTURAL={
'almendrosBodies','coreSingleFit','coreEdgeFit','residentialEastData','westCoreFit','residentialTierData','residentialSouthData','casasRomanasSurvey','covibarComplexData','covibarNorthData','westHipData','coreRidge204Data','enebroRidgeFit','gavilanesRoofFamilies','gavilanesTierFit','levanteRoofFamilies','pareadosSurData','courtyardSurveyData','lunaHoles','surveyedHighFloors','analyzedLowFloors','lowTierFit','lidarMass233Data','lidarGable234Data','lidarMono237Data','modernRoof205Data','lunaCourtyardFloors','connector243'}
APPEARANCE={'roofPalette221Data','clarinRoofToneData','westIndustrialFit','usosCore283','usosExpansion283','usosCore286','usosCore287','usosCore292','roofPalette293','westBodyTone','westSlateTone','southToneIds','houseFacade225','houseFacade304','houseFacade306','exteriorHouse243','partijaToneIds','distinctRoofIds','duqueExterior'}
# Some maps merge previous data in JS; parse literal objects only and report
# missing identifiers, without claiming complete coverage.
def inspect(zp):
 with zipfile.ZipFile(zp) as z:
  pref='GT-Rivas-City/'
  d=json.loads(z.read(pref+'data/sector.json'));e=json.loads(z.read(pref+'data/expansion.json'))
  ids={str(r[3]):r[4] for r in d['b']+e['b']};build={i for i,p in ids.items()if p!='canopy'}
  dec=json.JSONDecoder();vals={};locations={};missing=set(STRUCTURAL|APPEARANCE)
  for n in z.namelist():
   if not n.startswith(pref+'src/places/') or not n.endswith('.js'):continue
   s=z.read(n).decode()
   for name in missing.copy():
    if name not in s:continue
    m=re.search(r'\b(?:const\s+)?'+re.escape(name)+r'\s*=\s*(\{)',s)
    if m:
     try:v,_=dec.raw_decode(s[m.start(1):])
     except ValueError:continue
    else:
     m=re.search(r'\b'+re.escape(name)+r'\s*=\s*new Set\((\[[^\]]*\])\)',s)
     if not m:continue
     try:v={str(k):True for k in ast.literal_eval(m.group(1))}
     except (SyntaxError,ValueError):continue
    if isinstance(v,dict):
     vals[name]=set(map(str,v))&build;locations[name]=n[len(pref):];missing.remove(name)
  vals['coreFacade']=set(d['coreFacade'])&build;vals['roofTiers']=set(d['roofTiers'])&build
  su=set().union(*(vals.get(k,set())for k in STRUCTURAL|{'coreFacade','roofTiers'}))
  au=set().union(*(vals.get(k,set())for k in APPEARANCE))
  csvrows=list(csv.DictReader(io.StringIO(z.read(pref+'inventario/Inventario_edificios_modelo.csv').decode('utf-8-sig')),delimiter=';'))
  bysector=collections.defaultdict(collections.Counter)
  byprofile=collections.defaultdict(collections.Counter)
  for row in csvrows:
   ident=row['ID OSM']
   if ident not in build:continue
   for target in (bysector[row['Sector']],byprofile[ids[ident]]):
    target['model']+=1
    target['structural_or_mixed_map']+=ident in su
    target['appearance_map']+=ident in au
    target['union']+=ident in su|au
  assert sum(v['model']for v in bysector.values())==len(build)
  return {'build':build,'structural':su,'appearance':au,'vals':vals,'missing':missing,'locations':locations,'bysector':dict(bysector),'byprofile':dict(byprofile)}
a,b=map(inspect,(BASE,NOW))
print('ids',len(a['build']),len(b['build']),'exact',a['build']==b['build'])
print('structural union',len(a['structural']),len(b['structural']),'new',len(b['structural']-a['structural']),'removed',len(a['structural']-b['structural']))
print('new structural IDs',sorted(b['structural']-a['structural']))
print('appearance union',len(a['appearance']),len(b['appearance']),'new',len(b['appearance']-a['appearance']))
print('all union',len(a['structural']|a['appearance']),len(b['structural']|b['appearance']))
print('missing',a['missing'],b['missing'])
report={'method':'Conservative union of OSM model IDs referred to in explicit code literals, not a proof of runtime application, exact copy, or beta percentage. Excludes canopies and all 27 additions without OSM ID. CoreFacade may include tone as well as floors. Some hand-built features, computed sets, and unparsed nonliteral data absent.','versions':['0.271','0.309'],'osm_buildings':len(b['build']),'totals':{v:{'structural_or_mixed_map':len(q['structural']),'appearance_map':len(q['appearance']),'union':len(q['structural']|q['appearance']),'maps':{k:len(ids)for k,ids in sorted(q['vals'].items())},'unparsed':sorted(q['missing']),'bysector':q['bysector'],'byprofile':q['byprofile']} for v,q in [('0.271',a),('0.309',b)]},'new_structural_ids':sorted(b['structural']-a['structural']),'new_any_ids':sorted((b['structural']|b['appearance'])-(a['structural']|a['appearance']))}
DEST.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
for k in sorted(set(a['vals'])|set(b['vals'])):
 x=a['vals'].get(k,set());y=b['vals'].get(k,set())
 if x!=y:print(k,len(x),len(y),len(y-x),len(x-y))
