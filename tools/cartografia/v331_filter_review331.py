"""Apply manual source-crop review by exact OSM model ID, without shipping imagery."""
import json
from pathlib import Path
f=Path(__file__).parent;p=f/'tones331-ready.json';d=json.load(open(p));bad=json.load(open(f/'manual_review331.json'));ids={x['id']for x in bad};assert ids<={r['id']for r in d['records']};d['visualExcluded']=bad;d['records']=[r for r in d['records']if r['id']not in ids];d['source']+=' Manual visual crop review; uncertain roof/surface/large overlapping types excluded. No facade exactness inferred.';p.write_text(json.dumps(d,ensure_ascii=False,separators=(',',':'))+'\n')
