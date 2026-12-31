"""Visually reviewed housing families in PNOA, apartment/house visual type only."""
import json,sys
from pathlib import Path
src=Path(sys.argv[1]);dst=Path(sys.argv[2]);dst.mkdir(exist_ok=True,parents=True)
c=json.loads((src/'candidatas.json').read_text());a=json.loads((src/'candidatas-audit.json').read_text())
# Six frames reviewed: individually articulated roofs and tiny independent
# building footprints in rows of chalets/townhouses. The visual family is
# independent of cadastral dwelling count, not a claim about actual occupancy.
zones={'453600-4467000','453600-4467600','454200-4466400','454200-4467000','454200-4467600','454800-4467600'}
exclude={'1375194859','1375194863','1375194867'}
a=[r for r in a if r['id'] not in exclude];c={i:r for i,r in c.items() if i not in exclude}
for r in a:
 if r['zone'] in zones and r['profile']=='apartments' and r['area']<150 and max(r['levels'])<=3:
  r['profile']='house';r['visualTypeBasis']='PNOA individual small roof family';c[r['id']]['profile']='house'
(dst/'candidatas.json').write_text(json.dumps(c,separators=(',',':'),sort_keys=True)+'\n')
(dst/'candidatas-audit.json').write_text(json.dumps(a,indent=2)+'\n')
print('reviewed',len(a),'visual houses',sum('visualTypeBasis' in r for r in a),'excluded',sorted(exclude))
