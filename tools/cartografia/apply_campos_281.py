"""Public outdoor sport geometry. IGN PNOA, manually traced pitch boundaries."""
from pathlib import Path
import json,sys
R,F=map(Path,sys.argv[1:]);g=json.loads((R/'data/relief.json').read_text())['georef']; e,n,ex,nx,ez,nz=g;det=ex*nz-ez*nx
data=json.loads((F/'campos281.json').read_text())
for d in data:
 j,k=map(int,d['frame'].split('-'));l,t=j-30,k+630;L,T=d['crop']
 def loc(p):
  x=l+(L+p[0])/2-e;z=t-(T+p[1])/2-n
  return [round((x*nz-ez*z)/det,4),round((ex*z-x*nx)/det,4)]
 d['turf']=list(map(loc,d['turf']));d['play']=list(map(loc,d['play']))
(R/'src/game/campos281_data.js').write_text('/* IGN PNOA, representative terrain and pitch outline traces. */\nconst campos281Data='+json.dumps(data,separators=(',',':'),ensure_ascii=False)+';\n')
# Factor the existing pitch implementation without altering its former call or tags.
p=R/'src/game/campos277.js';s=p.read_text();a='const campos277=campos277Data.map((data,index)=>{';assert a in s;s=s.replace(a,'function makeFootballPitch277(data,index,tagPrefix="futbol277-"){',1)
a="'futbol277-'+index+'-'";assert a in s;s=s.replace(a,"tagPrefix+index+'-'",1)
assert s.rstrip().endswith('});');s=s.rstrip()[:-3]+'}\nconst campos277=campos277Data.map((data,index)=>makeFootballPitch277(data,index));\n';p.write_text(s)
(R/'src/game/campos281.js').write_text("/* Santa Ana exterior. No changes to school, access or collisions. */\nconst campos281=campos281Data.map((data,index)=>makeFootballPitch277(data,index,'futbol277-santaana281-'));\n")
p=R/'src/game/orden.txt';s=p.read_text();assert s.count('vivero_verde280.js')==1;p.write_text(s.replace('vivero_verde280.js','vivero_verde280.js\ncampos281_data.js\ncampos281.js'))
