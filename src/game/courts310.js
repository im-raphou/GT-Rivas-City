/* Public outdoor courts and skatepark slab; no gates/ramps/access or physics
   inferred. Representative markings are supported by actual new surfaces. */
const courts310=(()=>{
 if(extraGreen385)return Object.entries(courts310Data.sites).map(([site,data])=>{const label='Pistas310 · '+site+' · ',info=greenStream363.group('courts310:'+site,data,label);return {site,label,stats:info.stats};});
 const qa=globalThis.__RIVAS_QA===true,{sites}=courts310Data;
 const areas=Object.values(sites).map(v=>surveyBounds(Object.values(v.features).flat(3))),near=b=>areas.some(a=>surveyOverlap(a,b));
 const prior=[covibarEntorno,covibarNorthStreet,covibarComplexGround,partijaGround,clarinGround,santaMartaGround,choperaCourtGround,...westGreen,...cycleNet198,suresteGround,...parques274,...campos277.map(f=>f.info),...superaSuelo279,...viveroVerde280,...campos281.map(f=>f.info)];
 const polys=surveyGrid(12),trees=surveyGrid(8),add=q=>{const b=surveyBounds(q[0]);if(near(b))polys.add(b,q);};
 for(const a of prior)for(const [kind,rows]of Object.entries(a.features))if(/^(court|water|rim)/.test(kind))for(const q of rows)add(q);
 for(const q of D.streetDetails.publicParking)add([q]);for(const q of covibarParking.strips)add(q);for(const o of parking290Data)for(const q of o.pieces)add(q);
 const building=surveyFootprints([...D.b,...EXPANSION.b].map(b=>b[0]).filter(q=>near(surveyBounds(q))));
 const roads=surveyWayMask(surveyMergedWays378().filter(([q,w,k])=>near(surveyBounds(q))&&/^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|service|living_street|cycleway|footway|path|pedestrian|steps|track|.*_link)$/.test(k)).map(([q,w])=>[q,w*.5+.15]),1);
 function putTree(x,z,r){const b=[x-r,z-r,x+r,z+r];if(near(b))trees.add(b,{x,z,r});}
 for(const [x,z]of [...D.t,...EXPANSION.t,...coreTrees.positions.filter(([x,z])=>!coreTrees.cerroRemoved307.has(x+','+z)),...almendrosTrees.out.map(t=>[t.x,t.z]),...expansionBuildings.courtyardTrees.map(t=>t.p),...mappedFurniture209.accepted.tree.map(r=>[r.x,r.z]),...olivarPartija.trees.map(t=>[t.x,t.z]),...gardenEdges105.placed,...pareadosStreetEdges.green.placed])if(Number.isFinite(x)&&Number.isFinite(z))putTree(x,z,1.10);
 for(const t of prior.flatMap(g=>g.trees))putTree(t.x,t.z,Math.max(1.1,t.r*.72));
 for(const t of [jardines227,jardines250,jardines251,jardines253,jardines267].flatMap(a=>a.items))putTree(t.x,t.z,Math.max(.5,t.r*.75));
 for(const t of hedges270.pieces)putTree(t.x,t.z,Math.max(t.length*.65,t.width*.8));
 for(const t of publicFurniture288.accepted)putTree(t.x,t.z,t.shelter?1.5:t.kind==='bike'?.85:.30);
 const inRing=(x,z,q)=>fundInside(x,z,q[0])&&!q.slice(1).some(r=>fundInside(x,z,r));
 const safe=(x,z)=>!plotContains288(x,z)&&!building(x,z)&&!roads(x,z)&&!polys.at(x,z).some(q=>inRing(x,z,q))&&!trees.at(x,z).some(t=>Math.hypot(x-t.x,z-t.z)<t.r);
 const result=[];
 for(const [site,data]of Object.entries(sites)){
  const label='Pistas310 · '+site+' · ',info=makeCovibarEntorno(data,label,'pistas310-'+site+'-',true,false,false,true,safe),keep=new Set(Object.entries(info.meshes).filter(([k,m])=>['courtBlue','courtGreen','courtYellow','courtMark','compact'].includes(k)&&m.geometry.attributes.position.count).map(([,m])=>m));
  for(const m of [...scene.children])if(m.name.startsWith(label)&&!keep.has(m)){scene.remove(m);m.geometry?.dispose();m.material?.dispose();}
  result.push({site,label,info});
 }
 return qa?{result,safe}:result.map(({site,label,info})=>({site,label,stats:info.stats}));
})();
