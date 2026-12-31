/* Public compacted walking paths in the south garden near Miguel Ríos.
 * Approximate vector trace of visible IGN PNOA surfaces, no imagery,
 * no new access, collision, elevation or route changes. */
const camino328=(()=>{
 const qa=globalThis.__RIVAS_QA===true,label='Miguel328 · camino · ',polys=camino328Data.polygons;
 if(publicParks398){const data={features:{paving:[],compact:polys,plant:[],forest:[],parking:[]},axes:[],crowns:[],curbs:[]},info=greenStream363.group('camino328',data,label);return {label,stats:info.stats};}
 const bounds=surveyBounds(polys.flat(2)),near=b=>surveyOverlap(bounds,b);
 const buildings=surveyFootprints([...D.b,...EXPANSION.b].map(b=>b[0]).filter(q=>near(surveyBounds(q))));
 const roots=surveyGrid(8),addRoot=(x,z,r)=>{if(near([x-r,z-r,x+r,z+r]))roots.add([x-r,z-r,x+r,z+r],{x,z,r});};
 for(const [x,z,r]of camino328Data.roots)addRoot(x,z,r);
 for(const [x,z]of [...coreTrees.positions,...almendrosTrees.out.map(t=>[t.x,t.z]),...expansionBuildings.courtyardTrees.map(t=>t.p),...mappedFurniture209.accepted.tree.map(r=>[r.x,r.z]),...olivarPartija.trees.map(t=>[t.x,t.z]),...gardenEdges105.placed,...pareadosStreetEdges.green.placed])if(Number.isFinite(x)&&Number.isFinite(z))addRoot(x,z,.45);
 for(const t of publicFurniture288.accepted)addRoot(t.x,t.z,t.shelter?1.5:t.kind==='bike'?.85:.30);
 const extra=(x,z)=>!plotContains288(x,z)&&!buildings(x,z)&&!roots.at(x,z).some(r=>Math.hypot(x-r.x,z-r.z)<r.r);
 const data={features:{paving:[],compact:polys,plant:[],forest:[],parking:[]},axes:[],crowns:[],curbs:[]};
 const info=makeCovibarEntorno(data,label,'oeste158-este_miguel_senderos328-',true,false,true,false,extra);
 const keep=info.meshes.compact;
 for(const m of [...scene.children])if(m.name.startsWith(label)&&m!==keep){scene.remove(m);m.geometry?.dispose();m.material?.dispose();}
 return qa?{label,info,extra,roots,polys}:{label,stats:info.stats};
})();
