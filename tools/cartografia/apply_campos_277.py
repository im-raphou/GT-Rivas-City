"""Public-facing outdoor football turf and markings; no access/route/security changes.
Traces visually from IGN PNOA, sizes representative, not engineering survey."""
from pathlib import Path
import json,sys,math
R,F=map(Path,sys.argv[1:])
g=json.loads((R/'data/relief.json').read_text())['georef']; e,n,ex,nx,ez,nz=g;det=ex*nz-ez*nx
data=json.loads((F/'campos277.json').read_text())
for d in data:
 j,k=map(int,d['frame'].split('-'));l,t=j-30,k+630;L,T=d['crop']
 def loc(p):
  x=l+(L+p[0])/2-e;z=t-(T+p[1])/2-n
  return [round((x*nz-ez*z)/det,4),round((ex*z-x*nx)/det,4)]
 d['turf']=list(map(loc,d['turf']));d['play']=list(map(loc,d['play']))
(R/'src/game/campos277_data.js').write_text('/* IGN PNOA, representative terrain and pitch outline traces. */\nconst campos277Data='+json.dumps(data,separators=(',',':'),ensure_ascii=False)+';\n')
p=R/'src/game/covibar_entorno.js';s=p.read_text()
s=s.replace("const cycle198=tag.startsWith('ciclo198-'),sureste226=tag==='sureste226-';","const cycle198=tag.startsWith('ciclo198-'),sureste226=tag==='sureste226-',football277=tag.startsWith('futbol277-');")
s=s.replace("||cycle198||sureste226;","||cycle198||sureste226||football277;")
s=s.replace("(tag!=='chopera168-'&&!sureste226)||kind!=='courtMark'","(tag!=='chopera168-'&&!sureste226&&!football277)||kind!=='courtMark'")
s=s.replace("if(tag==='chopera168-'){","if(football277){specs.courtGreen=[0x3f6944,.071,'asphalt'];specs.courtMark=[0xe7e9dc,.091,null];}\n if(tag==='chopera168-'){")
# Marking is supported only by emitted turf and not any old prior court.
assert "football277=tag.startsWith" in s and "specs.courtGreen=[0x3f6944" in s
s=s.replace("sureste226?{ground,safe}:{}","(sureste226||football277)?{ground,safe}:{}")
p.write_text(s)
p=R/'src/game/orden.txt';s=p.read_text();assert s.count('parques274.js')==1;p.write_text(s.replace('parques274.js','parques274.js\ncampos277_data.js\ncampos277.js'))

(R/"src/game/campos277.js").write_text((F/"campos277.js").read_text())
