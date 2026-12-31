"""Generate compact cell mask from actual emitted geometry audit, not inferred roadway network."""
import json, math, sys
from pathlib import Path
r=json.load(open(sys.argv[1]))['roads']
cell=30;keys=sorted({(math.floor(x/cell),math.floor(z/cell))for x,z,*_ in r['problems']})
Path(sys.argv[2]).write_text(json.dumps({'cell':cell,'margin':6,'cells':keys,'basis':'actual 0.214 DRIVABLE samples, not missing special roads','candidateDefects':len(r['problems'])},separators=(',',':')))
print(json.dumps([(x+512)*1024+z+512 for x,z in keys],separators=(',',':')))
