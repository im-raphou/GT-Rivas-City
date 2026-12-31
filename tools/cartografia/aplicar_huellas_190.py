"""Apply only selected anonymous DGC parent outlines to unchanged OSM rows.
Usage: BASE FILTERED [EXCLUDED OSM IDs...]; always starts from base."""
import json,sys
from pathlib import Path
root=Path(__file__).resolve().parents[2];base=Path(sys.argv[1]);raw=Path(sys.argv[2])
c=json.loads((raw/'candidatas.json').read_text())
declared={'1469321599','1469321601','1469321744','1469321746','1469321748','1469321750'}
exclude=declared|set(sys.argv[3:])
oldnew={}
for name in ['sector','expansion']:
 p=base/'data'/f'{name}.json';d=json.loads(p.read_text())
 for r in d['b']:
  i=r[3]
  if i not in c or i in exclude:continue
  assert i not in oldnew,i
  oldnew[i]={'old':r[0],'new':c[i]['replacement'],'source':name};r[0]=c[i]['replacement']
 (root/'data'/f'{name}.json').write_text(json.dumps(d,separators=(',',':'),ensure_ascii=False)+'\n')
assert len(oldnew)==len(set(c)-exclude)
(root/'inventario/REEMPLAZOS-HUELLAS-v190.json').write_text(json.dumps(oldnew,separators=(',',':'),sort_keys=True)+'\n')
print('replaced',len(oldnew),'conservative exclusions',sorted(exclude),flush=True)
