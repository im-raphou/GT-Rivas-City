from pathlib import Path
import json,sys
R,F=map(Path,sys.argv[1:])
data=json.JSONDecoder().raw_decode((F/'oeste_verde_data_274_candidate.js').read_text().split('const westGreenData=',1)[1])[0]
data={k:v for k,v in data.items() if k.startswith('este_paseos274_')}
data.pop('este_paseos274_moliner_parque_lineal',None) # rejected: overlaps pre-existing La Luna boulevard mesh
assert len(data)==5
(R/'src/game/parques274_data.js').write_text('/* PNOA tracings, anonymous representative vegetation and open ground. */\nconst parques274Data='+json.dumps(data,separators=(',',':'))+';\n')
(R/'src/game/parques274.js').write_text('''/* Append after established gardens and hedges to avoid altering their eligibility. */
const parques274=(()=>{
 const prior=[...D.t,...EXPANSION.t,...coreTrees.positions,...almendrosTrees.out.map(t=>[t.x,t.z]),
 ...expansionBuildings.courtyardTrees.map(t=>t.p),...mappedFurniture209.accepted.tree.map(r=>[r.x,r.z]),
 ...olivarPartija.trees.map(t=>[t.x,t.z]),...gardenEdges105.placed,...pareadosStreetEdges.green.placed,
 ...[covibarEntorno,covibarNorthStreet,covibarComplexGround,partijaGround,clarinGround,santaMartaGround,choperaCourtGround,...westGreen,...cycleNet198,suresteGround].flatMap(a=>a.trees.map(t=>[t.x,t.z,t.r||1.7])),
 ...[jardines227,jardines250,jardines251,jardines253,jardines267].flatMap(a=>a.items.map(t=>[t.x,t.z,t.r])),
 ...hedges270.pieces.map(t=>[t.x,t.z,Math.max(t.length*.65,t.width*.8)])];
 const occupied=surveyGrid(8),occupy=(x,z,r)=>occupied.add([x-r-4,z-r-4,x+r+4,z+r+4],{x,z,r});
 for(const p of prior)if(p&&Number.isFinite(p[0])&&Number.isFinite(p[1]))occupy(p[0],p[1],Number.isFinite(p[2])?p[2]:1.7);
 const plots=surveyGrid(12);
 for(const q of decodeUrbanPlots(URBAN_PLOTS).plots)plots.add(surveyBounds(q[0]),q);
 const inPlot=(x,z)=>plots.at(x,z).some(q=>fundInside(x,z,q[0])&&!q.slice(1).some(r=>fundInside(x,z,r)));
 const roots=Object.entries(parques274Data).map(([k,v])=>{
  const crowns=v.crowns.filter(([x,z,r])=>!occupied.at(x,z).some(t=>Math.hypot(x-t.x,z-t.z)<Math.max(3,r*.75+t.r*.68))&&!inPlot(x,z)
    &&Array.from({length:8},(_,i)=>[x+Math.sin(i*Math.PI/4)*r*.65,z+Math.cos(i*Math.PI/4)*r*.65]).every(([x,z])=>!inPlot(x,z)&&clear(x,z,true)&&!curbGrid.carriageway(x,z)&&!curbGrid.surfaceBlocked(x,z)));
  const g=makeCovibarEntorno({...v,crowns},'Parque · '+k+' · ','oeste158-'+k+'-',true,false,true);
  for(const t of g.trees)occupy(t.x,t.z,t.r);return g;
 });return roots;
})();
''')
p=R/'src/game/orden.txt';s=p.read_text();assert s.count('setos270.js')==1;p.write_text(s.replace('setos270.js','setos270.js\nparques274_data.js\nparques274.js'))
