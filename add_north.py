from pathlib import Path
import json
p=Path('sector.json');d=json.loads(p.read_text())
d['poi']=[x for x in d['poi'] if x[0] not in ('METRO RIVAS URBANIZACIONES','CENTRO CÍVICO COVIBAR')]
d['poi'] += [['METRO RIVAS URBANIZACIONES',[-9.49,-1312.93]],['CENTRO CÍVICO COVIBAR',[-216.2,-1102.6]]]
for b in d['b']:
 if b[3]=='661827218':b[1]=4.6;b[2]='metro';b[4:]=['institution',1,'curved']
 if b[3] in ('90056350','392296324'):b[4:]=['institution',2,'flat']
d['orthoExtent']=[452700,4464500,456150,4469100]
p.write_text(json.dumps(d,ensure_ascii=False,separators=(',',':')))
