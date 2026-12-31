"""Apply the manually reviewed residential roof tones after baseline support QA."""
from pathlib import Path
import json,sys,collections
R=Path(sys.argv[1]);F=Path(__file__).parent
records=json.loads((F/'roof302-final.json').read_text())
if len(sys.argv)>2:
 allowed=set(json.loads(Path(sys.argv[2]).read_text()));records=[r for r in records if r['id']in allowed]
p=R/'src/places/tonos_cubiertas_221_data.js';s=p.read_text();i=s.index('const roofPalette221Data=')+len('const roofPalette221Data=');v,end=json.JSONDecoder().raw_decode(s[i:])
color={'teja':0xa16e54,'claro':0xbdb7a5,'arena':0xb4a18b,'grafito':0x62676b}
for r in records:
 assert r['id']not in v;v[r['id']]=color[r['tone']]
p.write_text(s[:i]+json.dumps(v,ensure_ascii=False,separators=(',',':'))+s[i+end:])
# no owner identifiers or parcel/access data, just public way IDs/roof appearance.
x={'tones':{r['id']:color[r['tone']]for r in records},'audit':records,'method':'Public OSM residential tags or strong residential Catastro, 24 IGN PNOA frames, manual visible roof review, exact same geometry and collision.'}
(R/'inventario/TONOS-GENERICOS-v302.json').write_text(json.dumps(x,ensure_ascii=False,separators=(',',':'))+'\n')
print('candidate count',len(records),collections.Counter(r['tone']for r in records))
