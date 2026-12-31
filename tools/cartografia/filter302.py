"""Conservative intersection of real PC/mobile baseline support, plus nearby named public streets."""
from pathlib import Path
import json,sys,collections,numpy as np
F=Path(__file__).parent;R=Path(sys.argv[1])
rows=json.load(open(F/'roof302-accepted.json'));allids=set(r['id']for r in rows);ok=allids.copy();failed={}
for ed in ('pc','mobile'):
 a=json.load(open(F/f'scan302-{ed}.log'));assert not a['errors']and not a['network'];r=a['result']
 assert r['colliders']=='aadbe128fb1d594647f14de08df135d5bb434b6bddc02a20eb986c5f12def70f'
 fail={b[0]for b in r['bad']};fail|={v['id']for v in r['out']if v['n']!=v['ok']or v['n']<=0};fail|=allids-set(r['count']);failed[ed]=sorted(fail);ok-=fail
 assert len(r['out'])==len(allids)
assert ok and len(ok)<=42
E=json.load(open(R/'data/expansion.json'));D=json.load(open(R/'data/sector.json'));brows={row[3]:row for row in D['b']+E['b']}
r=[];names=[]
for q,w,k,name,*rest in D['r']+E['r']:
 if not name or k in ('footway','path','cycleway','steps','motorway','trunk') or len(q)<2:continue
 for p,v in zip(q,q[1:]):
  r.append([*p,v[0]-p[0],v[1]-p[1]]);names.append(name)
A=np.array(r);v=A[:,2:];l=np.maximum((v*v).sum(axis=1),1e-8)
accepted=[]
for row in rows:
 if row['id']not in ok:continue
 p=brows[row['id']][0];pt=np.mean(np.array(p),axis=0);u=np.clip(((pt-A[:,:2])*v).sum(axis=1)/l,0,1);d=np.linalg.norm(pt-A[:,:2]-u[:,None]*v,axis=1);j=int(d.argmin())
 accepted.append(dict(row,street_near=names[j],distance=round(float(d[j]),1)))
(F/'roof302-final.json').write_text(json.dumps(accepted,ensure_ascii=False,separators=(',',':'))+'\n')
(F/'allowed302.json').write_text(json.dumps(sorted(ok))+'\n')
print('accepted',len(accepted),'rejected',failed,collections.Counter(r['tone']for r in accepted),collections.Counter(r['street_near']for r in accepted))
