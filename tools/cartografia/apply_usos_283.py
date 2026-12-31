"""Appearance-only classification of commercial/industrial exteriors; no geometry, height, collision, openings or business identity change."""
import json,sys
from pathlib import Path
R,F=map(Path,sys.argv[1:]);d=json.loads((F/'usos283_design.json').read_text())
(R/'inventario/USOS-NORESIDENCIALES-v283.json').write_text(json.dumps(d,ensure_ascii=False,separators=(',',':')))
core={r['id']:[r['wallTone'],r['roofTone']]for r in d if r['source']=='sector'}
exp={r['id']:[r['wallTone'],r['roofTone']]for r in d if r['source']=='expansion'}
p=R/'src/places/facades.js';s=p.read_text()
a="const profiles=['house'";assert a in s;s=s.replace(a,'const usosCore283='+json.dumps(core,separators=(',',':'))+';\n'+a,1)
a="const zoco=id==='90056232',duque=duqueExterior.has(id),";assert a in s;s=s.replace(a,a+"use283=usosCore283[id],",1)
a="const wallColor=(santaAna281?";assert a in s;s=s.replace(a,"const wallColor=(use283?use283[0]:santaAna281?",1)
a="const rc=rgba((santaAna281?";assert a in s;s=s.replace(a,"const rc=rgba((use283?use283[1]:santaAna281?",1)
a="front:(santaAna281||vivero280)?16:visualHouse225?";assert a in s;s=s.replace(a,"front:use283?22:(santaAna281||vivero280)?16:visualHouse225?",1)
a='if(fam==9.){';assert a in s
s=s.replace(a,"""if(fam==11.){
  // Neutral, indicative cladding: actual openings have not been verified.
  brick=0.;coat=.96+n*.08*micro;
  float seam=1.-smoothstep(.006,.026,abs(fract(x/2.5)-.5));
  panel=.10*seam*micro+.13*band(y,.05,.40,.05)+.10*band(y,H-.31,H-.10,.04);
  glass=0.;frame=0.;door=0.;sill=0.;
 }else if(fam==9.){""",1)
p.write_text(s)
p=R/'src/places/expanded_buildings.js';s=p.read_text()
a="const visualHouse243=exteriorHouse243.has(id),connector=connector243[id],";assert a in s
s=s.replace(a,a+"use283=("+json.dumps(exp,separators=(',',':'))+")[id],",1)
a="const color=new T.Color(supera278?";assert a in s;s=s.replace(a,"const color=new T.Color(use283?use283[0]:supera278?",1)
a="const textureGroup=supera278?";assert a in s;s=s.replace(a,"const textureGroup=use283?13:supera278?",1)
a="const cRoof=new T.Color(supera278?";assert a in s;s=s.replace(a,"const cRoof=new T.Color(use283?use283[1]:supera278?",1)
a="haveWindows=!superaStand278";assert a in s;s=s.replace(a,"haveWindows=!use283&&!superaStand278",1)
p.write_text(s)
