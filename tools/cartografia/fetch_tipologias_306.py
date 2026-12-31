"""Read public OSM way data for existing model ids; retain only building type,
levels and outline for verification, no address or private data."""
import json,time,urllib.request,urllib.parse,sys
from pathlib import Path
f=Path(__file__).parent;ids=json.load(open(f/'ids306.json'));results=[]
for i in range(0,len(ids),180):
 batch=ids[i:i+180];query='[out:json][timeout:60];way(id:'+','.join(map(str,batch))+')["building"~"^(house|detached|semidetached_house|terrace|bungalow)$"];out geom;'
 for base in ['https://overpass.openstreetmap.fr/api/interpreter','https://overpass-api.de/api/interpreter']:
  try:
   req=urllib.request.Request(base+'?'+urllib.parse.urlencode({'data':query}),headers={'User-Agent':'GT-Rivas-City research / public OpenStreetMap verification'})
   with urllib.request.urlopen(req,timeout=85) as r:d=json.load(r)
   assert 'elements'in d and 'remark'not in d
   for e in d['elements']:
    if e.get('type')=='way' and e['id'] in batch:
     results.append({'type':'way','id':e['id'],'tags':{k:v for k,v in e['tags'].items() if k in ('building','building:levels')},'geometry':e.get('geometry',[])})
   print('completed',i,len(batch),'matched',len(d['elements']),flush=True);break
  except Exception as e:print('endpoint failed',base,str(e),flush=True)
 else:raise SystemExit('public source unavailable; stop without inferring')
 time.sleep(1)
(f/'public306.json').write_text(json.dumps({'elements':results},separators=(',',':')))
