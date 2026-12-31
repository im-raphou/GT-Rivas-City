"""Insert visually reviewed representative flat roof/rim geometries only.
No roof fixtures or private access. Never override earlier explicit colors."""
import json,sys
from pathlib import Path
src=Path(sys.argv[1]);g=json.loads(Path(sys.argv[2]).read_text());vals=g['roofs']
p=src/'src/places/tonos_cubiertas_221_data.js';s=p.read_text();i=s.index('const roofPalette221Data=')+len('const roofPalette221Data=');prior=json.JSONDecoder().raw_decode(s[i:])[0]
assert len(vals)==10 and not set(vals)&set(prior)
p=src/'src/places/azoteas_modernas_data.js';s=p.read_text();i=s.index('const modernRoof205Data=')+len('const modernRoof205Data=');a,end=json.JSONDecoder().raw_decode(s[i:])
assert not set(a)&set(vals);a.update(vals);p.write_text(s[:i]+json.dumps(a,separators=(',',':'),sort_keys=True)+s[i+end:])
print('candidate roofs',len(vals))
