from pathlib import Path
import json,sys
R,F=map(Path,sys.argv[1:]);d=json.loads((F/'stand281.json').read_text())
e,n,ex,nx,ez,nz=json.loads((R/'data/relief.json').read_text())['georef'];det=ex*nz-ez*nx
j,k=map(int,d['frame'].split('-'));l,t=j-30,k+630;L,T=d['crop'];q=[]
for a,b in d['roof']:
 x=l+(L+a)/2-e; z=t-(T+b)/2-n;q.append([round((x*nz-ez*z)/det,4),round((ex*z-x*nx)/det,4)])
d['roofLocal']=q
(R/'inventario/PNOA-GRADA-SANTAANA-v281.json').write_text(json.dumps(d,ensure_ascii=False,indent=2))
template=F/'stands281.js'
if not template.exists():template=R/'tools/cartografia/stand_template_v281.js'
s=template.read_text().replace('SANTAANA_STAND_281',json.dumps(q,separators=(',',':')))
(R/'src/game/stands281.js').write_text(s)
p=R/'src/game/orden.txt';s=p.read_text();assert s.count('campos281.js')==1;p.write_text(s.replace('campos281.js','campos281.js\nstands281.js'))
