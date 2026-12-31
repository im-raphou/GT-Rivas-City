"""Insert only prevalidated cadastral stepped masses with exact original
footprint; floor heights representative, not measurements."""
import json,sys
from pathlib import Path
R,F=map(Path,sys.argv[1:3]);batch=int(sys.argv[3])if len(sys.argv)>3 else 322;d=json.load(open(F/'ready322.json'))
a=json.load(open(F/'base322-pc.log'));b=json.load(open(F/'base322-mobile.log'));assert not a['errors']and not b['errors']and not a['network']and not b['network'];assert a['structures']['count']==b['structures']['count']==0;out={};audit=[]
for row in d['audit']:
 id=row['id'];p=a['q']['targets'].get(id);m=b['q']['targets'].get(id)
 if not p or not m or p!=m or len(p['roof'])!=1 or len(p['wall'])!=1 or p['roof'][0]['part'] is not None or p['wall'][0]['part']is not None:continue
 out[id]={**d['records'][id],'edgeBatch':batch};audit.append(row)
assert out
f=R/'src/places/alturas_bordes_data.js';s=f.read_text();i=s.index('const coreEdgeFit=')+len('const coreEdgeFit=');data,end=json.JSONDecoder().raw_decode(s[i:]);assert not set(data)&set(out);data.update(out);f.write_text(s[:i]+json.dumps(data,separators=(',',':'),sort_keys=True)+s[i+end:])
f=R/'src/places/facades.js';s=f.read_text();anchor='west?.edgeBatch===296), holes=exactRings';assert s.count(anchor)==1;s=s.replace(anchor,f'west?.edgeBatch===296||west?.edgeBatch==={batch}), holes=exactRings');f.write_text(s)
f=R/'src/app/pagina.html';s=f.read_text();before='0.'+str(int(sys.argv[4])if len(sys.argv)>4 else batch-1);assert s.count(before)==2;f.write_text(s.replace(before,'0.'+str(batch)))
(R/'inventario/CUERPOS-DGC-v322.json').write_text(json.dumps({**d,'records':out,'audit':audit},ensure_ascii=False,separators=(',',':'))+'\n');print('accepted',len(out),'pieces',sum(len(r['parts'])for r in out.values()))
