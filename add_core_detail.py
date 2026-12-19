from pathlib import Path
p=Path('terrain.js');s=p.read_text()
s=s.replace('/*LEVELS*/','/*CORE_TERRAIN*/\n/*LEVELS*/')
s=s.replace("areaPaint(D.s,'#c7b496');", """areaPaint(D.s,'#bdb8ab');
for(const [x,z,L,W] of D.coreDetails.beds){
 const u=[Math.cos(.38),Math.sin(.38)],v=[-u[1],u[0]];
 const q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*u[0]*L*.5+b*v[0]*W*.5,z+a*u[1]*L*.5+b*v[1]*W*.5]);
 areaPaint(q,'#7f8460');
}
areaPaint(D.coreDetails.hallPark,'#96968e');""")
p.write_text(s)
p=Path('levels.js');s=p.read_text()
s=s.replace("if(layer!=='ground'){", """if(radius<.55){
  const level=coreFootLevel(x,z,layer,currentY,radius);if(level)return level;
  if(layer.startsWith('hall'))return null;
 }
 if(layer!=='ground'){""")
p.write_text(s)
p=Path('town_hall_mall.js');s=p.read_text()
needle=" const Bguide=[[-48.8,77.3], [49.3,-125.2]],Fguide=[[-9.65,9.36],[ -10.86,-31.0]];"
s=s.replace(needle,""" const Bguide=[[-55.30,75.2],[32.6,-133.7]],Fguide=[[-9.65,9.36],[ -10.86,-31.0]];
 featured.hall={e:main,u:14,l:25,r:47,t:11,b:46,cy:Y};
 featured.mall={e:plazaE,u:plazaE.L*.81,l:-32,r:138,t:-127,b:-3,cy:M};""")
p.write_text(s)
p=Path('game.js');s=p.read_text()
s=s.replace('/*FACADES*/','/*FACADES*/\n/*CORE_STREET*/\n/*CORE_TREES*/')
s=s.replace('const trunks=new T.InstancedMesh(', 'const outsideTrees=D.t.filter(q=>!coreTrees.isCore(q));\nconst trunks=new T.InstancedMesh(')
s=s.replace('mat(0x695a40),D.t.length','mat(0x695a40),outsideTrees.length').replace('mat(0x57754f),D.t.length','mat(0x57754f),outsideTrees.length')
s=s.replace('D.t.forEach(([x,z],i)', 'outsideTrees.forEach(([x,z],i)').replace('D.t.forEach((_,i)=>leaves','outsideTrees.forEach((_,i)=>leaves')
s=s.replace("const benches=D.street?.bench||[], lamps=D.street?.lamp||[];","const localBench=new Set(D.coreDetails.benches.map(a=>a[0].join(',')));\nconst benches=(D.street?.bench||[]).filter(q=>!localBench.has(q.join(','))), lamps=D.street?.lamp||[];")
s=s.replace("const point=id==='culture'?", "const point=id==='hall'?(landing(-5.4,10.5)||best||spawn):id==='culture'?")
s=s.replace("yaw=id==='culture'?Math.atan2(point[0]-23.2,point[1]+8.2):Math.atan2(point[0]-ex,point[1]-ez);","yaw=id==='culture'?Math.atan2(point[0]-23.2,point[1]+8.2):id==='hall'?Math.atan2(point[0]-35.2,point[1]-27):Math.atan2(point[0]-ex,point[1]-ez);")
at=s.index("$('#metro').addEventListener('click',visitMetro);")
s=s[:at]+'''function visitCivic(id){
 if(!municipal)return;
 const q=id==='hallBridge'?municipal.bridgeVisit:municipal.mallVisit;
 const look=id==='hallBridge'?D.coreDetails.hallBridge[1]:[48.2,-107.0];
 if(!god){setGoal(q);return;}
 const p=landing(...q);
 if(!p){announce('Acércate a la calle junto al acceso');return;}
 setDriving(false);walkLayer='ground';unlock();keys.clear();setMap(false);setAerial(false);
 cam.position.set(p[0],heightAt(...p)+1.72,p[1]);yaw=Math.atan2(p[0]-look[0],p[1]-look[1]);pitch=.036;facility=id;
 announce(id==='hallBridge'?'Pasarela sur · Ayuntamiento':'Rivas Centro · fachada norte');
}
$('#hallWalk').addEventListener('click',()=>visitCivic('hallBridge'));
$('#mallNorth').addEventListener('click',()=>visitCivic('mallNorth'));
'''+s[at:]
s=s.replace("if(e.code==='KeyK')visitMetro();","if(e.code==='KeyK')visitMetro();\n if(e.code==='KeyH')visitCivic('hallBridge');")
s=s.replace("terrainTiles,interior:","terrainTiles, coreStreet,coreTrees:{count:coreTrees.count,styles:coreTrees.styles},coreFloors:Object.values(D.coreFacade).filter(r=>r[0]).length,interior:")
p.write_text(s)
p=Path('vehicle.js');s=p.read_text().replace("const level=walkLayer;","const level=walkLayer;\n if(level.startsWith('hall')){announce('La pasarela es peatonal');return;}")
p.write_text(s)
p=Path('shell.html');s=p.read_text().replace('Prototipo 0.10 · espacios visitables','Prototipo 0.11 · plaza reconstruida').replace('10 / PRIMEROS INTERIORES','11 / PLAZA Y AYUNTAMIENTO')
s=s.replace('>ENTRADAS</button></div><div id="interiorTag"', '>ENTRADAS</button><button id="hallWalk" title="Pasarela sur del Ayuntamiento (H)">PASARELA AYTO</button><button id="mallNorth" title="Fachada norte de Rivas Centro">RIVAS CENTRO</button></div><div id="interiorTag"')
s=s.replace('© IGN España · PNOA / MDT05</a></div>', '© IGN España · PNOA / MDT05</a> · <a href="https://www.catastro.hacienda.gob.es/webinspire/" target="_blank" rel="noopener">© D.G. Catastro · alturas derivadas</a></div>')
p.write_text(s)
p=Path('build_html.py');s=p.read_text()
s=s.replace(".replace('/*LEVELS*/',read('levels.js'))",".replace('/*LEVELS*/',read('levels.js')).replace('/*CORE_TERRAIN*/',read('core_terrain.js'))")
s=s.replace(".replace('/*LORCA_SITE*/',read('lorca_site.js'))",".replace('/*LORCA_SITE*/',read('lorca_site.js')).replace('/*MUNICIPAL*/',read('town_hall_mall.js'))")
s=s.replace(".replace('/*INTERIOR*/',read('interiors.js'))",".replace('/*INTERIOR*/',read('interiors.js')).replace('/*CORE_STREET*/',read('core_street.js')).replace('/*CORE_TREES*/',read('core_trees.js'))")
s=s.replace('Sector01_v10','Sector01_v11');p.write_text(s)
