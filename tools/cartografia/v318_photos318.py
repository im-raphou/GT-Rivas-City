from pathlib import Path
from PIL import Image
import numpy as np
import json
F=Path(__file__).parent
d={}
for e in ('pc','mobile'):
 d[e]={}
 for w in ('overview','aerial','outside'):
  a=np.asarray(Image.open(F/f'target-{e}-{w}-before.png').convert('RGB')).astype(np.int16)
  b=np.asarray(Image.open(F/f'target-{e}-{w}-after.png').convert('RGB')).astype(np.int16)
  assert a.shape==b.shape
  delta=np.abs(a-b);changed=np.any(delta>0,axis=2);significant=(delta.max(axis=2)>8)
  y,x=np.where(changed);bounds=[int(x.min()),int(y.min()),int(x.max()),int(y.max())]if len(x)else None
  d[e][w]={'pixels':int(changed.sum()),'significant':int(significant.sum()),'maxChannelDelta':int(delta.max()),'bounds':bounds,'dims':a.shape[:2]}
  if w=='outside':assert not changed.any(),(e,w,d[e][w])
  else:assert significant.sum()>100,(e,w,d[e][w])
(F/'photos318.json').write_text(json.dumps(d,indent=2)+'\n');print(json.dumps(d))
