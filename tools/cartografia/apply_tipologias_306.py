"""Map explicit public OSM house categories to representative already-used visual style.
Physical source geometry, level count, roof and collision remain untouched."""
import json,re,sys
from pathlib import Path
R=Path(sys.argv[1]);F=Path(__file__).parent
records=json.load(open(F/'candidates306.json'))
if len(sys.argv)>2:
 allowed=set(json.load(open(sys.argv[2])));records=[r for r in records if r['id']in allowed]
ids=[r['id']for r in records];assert len(ids)==len(set(ids)) and ids
D=json.load(open(R/'data/sector.json'));rows={r[3]:r for r in D['b']}
for r in records:
 b=rows[r['id']];assert b[4]=='apartments' and r['source']=='sector' and r['public_osm_tag'] in ('house','detached','semidetached_house','terrace','bungalow') and b[1]==r['old_height'] and b[5]==r['old_levels'] and min(r['coverage'],r['reverse'])>=.95
p=R/'src/places/facades.js';s=p.read_text();old=re.search(r'const houseFacade304=new Set\((\[.*?\])\),houseFacade304Audit=\[\];',s)
assert old and not set(ids)&set(json.loads(old.group(1))) and 'houseFacade306'not in s
s=s[:old.end()]+'\nconst houseFacade306=new Set('+json.dumps(ids,separators=(',',':'))+'),houseFacade306Audit=[];'+s[old.end():]
a='visualHouse304=houseFacade304.has(id),visualHouse=visualHouse225||visualHouse304,style=visualHouse?0:'
b='visualHouse304=houseFacade304.has(id),visualHouse306=houseFacade306.has(id),visualHouse=visualHouse225||visualHouse304||visualHouse306,style=visualHouse?0:'
assert s.count(a)==1;s=s.replace(a,b)
a='(visualHouse304?houseFacade304Audit:houseFacade225Audit).push('
b='(visualHouse306?houseFacade306Audit:visualHouse304?houseFacade304Audit:houseFacade225Audit).push('
assert s.count(a)==1;s=s.replace(a,b);p.write_text(s)
(R/'inventario/CHALETS-ESTILO-v306.json').write_text(json.dumps({'records':records,'method':'Public OSM explicit building classification and matching exact way ID, geometrical overlap in both directions ≥95%, municipal containment. Existing representational house facade reused; unchanged footprint, height, storeys, roof and collision; no inferred real windows/doors.'},ensure_ascii=False,separators=(',',':'))+'\n')
print('candidate houses',len(ids))
