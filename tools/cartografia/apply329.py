from pathlib import Path
import json,sys
R=Path(sys.argv[1]);F=Path(sys.argv[2]);d=json.load(open(F/'PAVIMENTO-AURELIO-v329.json'));ids=[r['osm']for r in d['ways']]
p=R/'src/roads/urban_roads.js';s=p.read_text()
a="  if(d.surface==='paving_stones'||d.c==='living_street')return 'pavers';"
b="  if(d.surface==='paving_stones'&&"+json.dumps(ids,separators=(',',':'))+".includes(d.osm))return 'pavers329'; // dark mapped pavers on this approach only\n"+a
assert s.count(a)==1;s=s.replace(a,b)
a="pavers:0x90897f,concrete:"
b="pavers:0x90897f,pavers329:0x626568,concrete:"
assert s.count(a)==1;s=s.replace(a,b)
a="  if(materials.has(kind))return materials.get(kind);\n  const m=mat(colors[kind]).clone();"
b="  if(materials.has(kind))return materials.get(kind);\n  const finishKind=kind==='pavers329'?'pavers':kind; // identical paver shader, different uniform color\n  const m=mat(colors[kind]).clone();"
assert s.count(a)==1;s=s.replace(a,b)
a="m.onBeforeCompile=makeRoadFinish(kind);";assert s.count(a)==1;s=s.replace(a,"m.onBeforeCompile=makeRoadFinish(finishKind);")
a="m.customProgramCacheKey=()=> 'rivas-solid-road-west-portal-'+kind;";assert s.count(a)==1;s=s.replace(a,"m.customProgramCacheKey=()=> 'rivas-solid-road-west-portal-'+finishKind;")
p.write_text(s)
p=R/'src/app/pagina.html';s=p.read_text();assert s.count('0.328')==2;p.write_text(s.replace('0.328','0.329'))
(R/'inventario/PAVIMENTO-AURELIO-v329.json').write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
