"""Conservative industrial visual profile, confirmed Catastro parent/group
and PNOA roof; no measured height inferred, no route/collider change."""
from pathlib import Path
import json,sys
r=Path(sys.argv[1]);f=Path(__file__).parent;a=json.load(open(f/'selected309.json'));rows={x[3]:x for x in json.load(open(r/'data/sector.json'))['b']}
if len(sys.argv)>2:
 allowed=set(json.load(open(sys.argv[2])));a['records']=[v for v in a['records']if v['id']in allowed]
ids=[v['id']for v in a['records']];assert ids and len(ids)==len(set(ids))
p=r/'src/places/industrias_oeste_data.js';s=p.read_text();marker='const westIndustrialFit=';start=s.index(marker)+len(marker);old,end=json.JSONDecoder().raw_decode(s[start:]);assert not set(ids)&old.keys()
for v in a['records']:
 b=rows[v['id']];assert b[4]==v['oldProfile'] and b[1]==v['oldHeight'] and b[5]==v['oldLevels'] and v['oldLevels']in (1,2) and min(v['componentCoverage'],v['parentCoverage'],v['groupCoverage'])>=.95
 old[v['id']]={'areaGroup':'industrial309-'+v['frame'],'tone':v['tone']}
p.write_text(s[:start]+json.dumps(old,ensure_ascii=False,separators=(',',':'))+s[start+end:]);(r/'inventario/INDUSTRIALES-TIPO-v309.json').write_text(json.dumps(a,ensure_ascii=False,indent=2)+'\n')
print('selected',len(ids))
