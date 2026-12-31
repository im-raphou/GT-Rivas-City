"""Insert visually reviewed source-confirmed partial upper bodies.
Preserve existing surveyed records and collision outlines."""
import json,sys
from pathlib import Path
src=Path(sys.argv[1]);g=json.loads(Path(sys.argv[2]).read_text())
for file,key,source in [('src/places/alturas_bordes_data.js','coreEdgeFit','sector'),('src/places/alturas_este_norte_data.js','residentialEastData','expansion')]:
 p=src/file;s=p.read_text();i=s.index('const '+key+'=');start=i+len('const '+key+'=');data,end=json.JSONDecoder().raw_decode(s[start:])
 new={a['id']:g['records'][a['id']]for a in g['audit']if a['source']==source}
 assert not set(data)&set(new)
 data.update(new);p.write_text(s[:start]+json.dumps(data,separators=(',',':'),sort_keys=True)+s[start+end:])
 print(source,len(new))
p=src/'src/places/facades.js';s=p.read_text();a='west?.edgeBatch===194||west?.edgeBatch===195';b=a+'||west?.edgeBatch===259'
assert s.count(a)==1;p.write_text(s.replace(a,b))
