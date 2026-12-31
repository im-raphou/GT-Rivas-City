from pathlib import Path
import sys
R,F=map(Path,sys.argv[1:])
(R/'src/game/supera_suelo279_data.js').write_text((F/'supera_suelo279_candidate.js').read_text())
p=R/'src/game/covibar_entorno.js';s=p.read_text()
a="if(football277){specs.courtGreen=[0x3f6944,.071,'asphalt'];specs.courtMark=[0xe7e9dc,.091,null];}"
assert a in s
s=s.replace(a,a+"\n if(tag==='oeste158-este_supera279-pool-'){specs.water=[0x4095ad,.033,null];specs.paving=[0xc3bfb1,.043,'pavers'];specs.plant=[0x648451,.043,'granular'];}")
a2="if(sureste226&&preciseMark)";assert a2 in s
s=s.replace(a2,"if((sureste226||tag==='futbol277-luna-supera279-')&&preciseMark)")
p.write_text(s)
(R/'src/game/supera_suelo279.js').write_text("""/* Public-facing recreational surfaces. No swimming physics, access, or interior changes. */
const superaSuelo279=[
 makeCovibarEntorno(superaSuelo279Data.poolGarden,'Supera · jardín y piscinas · ','oeste158-este_supera279-pool-',true,true,false),
 makeCovibarEntorno(superaSuelo279Data.courtSand,'Supera · pistas · ','futbol277-luna-supera279-',false,false,false,true)
];
""")
p=R/'src/game/orden.txt';s=p.read_text();assert s.count('campos277.js')==1;p.write_text(s.replace('campos277.js','campos277.js\nsupera_suelo279_data.js\nsupera_suelo279.js'))
