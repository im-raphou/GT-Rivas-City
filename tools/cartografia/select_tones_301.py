"""Conservative manually reviewed roof-color candidates. No source pixels included."""
import json,sys,math,collections
from pathlib import Path
import numpy as np
R=Path(sys.argv[1]);F=Path(__file__).parent
a=json.loads((F/'tones268.json').read_text())['audit']
accept=set(range(3,26))|set(range(42,48))|{64,72,76,79,81,82}
data=json.JSONDecoder().raw_decode((R/'src/places/alturas_este_norte_data.js').read_text().split('const residentialEastData=',1)[1])[0]
E=json.load(open(R/'data/expansion.json'));D=json.load(open(R/'data/sector.json'))
r=[];names=[]
for q,w,k,name,*rest in D['r']+E['r']:
 if not name or k in ('footway','path','cycleway','steps','motorway','trunk') or len(q)<2:continue
 for p,v in zip(q,q[1:]):
  r.append([*p,v[0]-p[0],v[1]-p[1]]);names.append(name)
A=np.array(r);v=A[:,2:];l=np.maximum((v*v).sum(axis=1),1e-8)
acc=[];tones={}
for i,row in enumerate(a,1):
 if i not in accept:continue
 id=row['id'];p=data[id]['parts'][row['part']];assert len(p)==2 and data[id]['tone']=='original'
 pt=np.mean(np.array(p[1][0]),axis=0);u=np.clip(((pt-A[:,:2])*v).sum(axis=1)/l,0,1);d=np.linalg.norm(pt-A[:,:2]-u[:,None]*v,axis=1);j=int(d.argmin())
 rec=dict(row,review_index=i,street_near=names[j],distance=round(float(d[j]),1))
 acc.append(rec);tones[id]={str(row['part']):row['tone']}
print('reviewed',len(a),'accepted',len(acc),collections.Counter(x['tone'] for x in acc));print(collections.Counter(x['street_near']for x in acc))
(F/'tones301.json').write_text(json.dumps({'tones':tones,'audit':acc,'reviewedCandidates':len(a),'rejected':len(a)-len(acc),'method':'Manual ortho review of 24 existing IGN PNOA frames, reject shadows, possible solar panels, ambiguous warm grey. Upper visible part color only. No raw photos.'},ensure_ascii=False,separators=(',',':'))+'\n')
