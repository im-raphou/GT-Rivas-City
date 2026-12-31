/* Representative PNOA-visible roadside vegetation; no grass carpet, no new
   routes, no inferred species, and no collision edits. Source points outside
   the actual road/path and existing surface/parcel/furniture/vegetation masks. */
const vegetacion298=(()=>{
 const occupied=surveyGrid(8),occupy=(x,z,r)=>occupied.add([x-r-5,z-r-5,x+r+5,z+r+5],{x,z,r});
 const prior=[...D.t,...EXPANSION.t,...coreTrees.positions,...almendrosTrees.out.map(t=>[t.x,t.z]),
  ...expansionBuildings.courtyardTrees.map(t=>t.p),...mappedFurniture209.accepted.tree.map(r=>[r.x,r.z,.9]),
  ...mappedFurniture209.accepted.bench.map(r=>[r.x,r.z,.9]),...mappedFurniture209.accepted.lamp.map(r=>[r.x,r.z,.5]),
  ...D.street.bench.map(p=>[p[0],p[1],.9]),...D.coreDetails.benches.map(r=>[r[0][0],r[0][1],.9]),...D.street.lamp.map(p=>[p[0],p[1],.4]),
  ...olivarPartija.trees.map(t=>[t.x,t.z,t.r||1.2]),...gardenEdges105.placed,...pareadosStreetEdges.green.placed,
  ...[covibarEntorno,covibarNorthStreet,covibarComplexGround,partijaGround,clarinGround,santaMartaGround,choperaCourtGround,...westGreen,...cycleNet198,suresteGround,...parques274,...viveroVerde280].flatMap(a=>a.trees.map(t=>[t.x,t.z,Math.min(t.r||1,3)])),
  ...[jardines227,jardines250,jardines251,jardines253,jardines267].flatMap(a=>a.items.map(t=>[t.x,t.z,Math.min(t.r,3)])),
  ...hedges270.pieces.map(t=>[t.x,t.z,Math.max(t.length*.65,t.width*.8)]),
  ...publicFurniture288.accepted.map(t=>[t.x,t.z,t.shelter?1.5:t.kind==='bike'?.85:.30])];
 for(const [x,z,r]of prior)if(Number.isFinite(x)&&Number.isFinite(z))occupy(x,z,Number.isFinite(r)?Math.min(r,3):1.2);
 const all=Object.values(vegetacion298Data).flat(),priorRows=Object.entries(vegetacion298Data) .filter(([k])=>!k.startsWith("parque525_")&&k!=="pintura_paseo_arbolado"&&k!=="andrea_ricardo_corredor_publico").flatMap(([k,v])=>v),bounds=surveyBounds(priorRows.map(p=>p.slice(0,2))),grove497=surveyBounds(vegetacion298Data["pintura_paseo_arbolado"].map(p=>p.slice(0,2))),grovePad497=[grove497[0]-12,grove497[1]-12,grove497[2]+12,grove497[3]+12],grove504=surveyBounds(vegetacion298Data["andrea_ricardo_corredor_publico"].map(p=>p.slice(0,2))),grovePad504=[grove504[0]-12,grove504[1]-12,grove504[2]+12,grove504[3]+12],parkBounds525=Object.entries(vegetacion298Data).filter(([k])=>k.startsWith("parque525_")).map(([,rows])=>{const b=surveyBounds(rows.map(p=>p.slice(0,2)));return[b[0]-12,b[1]-12,b[2]+12,b[3]+12];}),near=b=>surveyOverlap(bounds,b)||surveyOverlap(grovePad497,b)||surveyOverlap(grovePad504,b)||parkBounds525.some(p=>surveyOverlap(p,b));
 const buildings=surveyFootprints([...D.b,...EXPANSION.b].map(b=>b[0]).filter(q=>near(surveyBounds(q))));
 const roads=surveyWayMask(surveyMergedWays378().filter(([q,w,k])=>near(surveyBounds(q))&&/^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|service|living_street|cycleway|footway|path|pedestrian|steps|track|.*_link)$/.test(k)).map(([q,w])=>[q,w*.5+.35]),1);
 const accepted=[],rejected={},bins=new Map(),obj=new T.Object3D();
 const safe=(x,z)=>clear(x,z)&&!roads(x,z)&&!buildings(x,z)&&!curbGrid.carriageway(x,z)&&!curbGrid.sidewalkBlocked(x,z)&&!outsideCut(x,z)&&!plotContains288(x,z);
 const reject=k=>rejected[k]=(rejected[k]||0)+1;
 for(const [group,rows]of Object.entries(vegetacion298Data))for(const [x,z,r,style]of rows){
  const radius=Math.min(r*.76,2.7),probes=[[x,z],...Array.from({length:8},(_,i)=>[x+radius*Math.cos(i*Math.PI/4),z+radius*Math.sin(i*Math.PI/4)])];
  if(!probes.every(p=>safe(...p))){reject('surface');continue;}
  if(occupied.at(x,z).some(t=>Math.hypot(x-t.x,z-t.z)<Math.max(2.6,.65*(t.r+r)))){reject('existing');continue;}
  const y=heightAt(x,z);if(!Number.isFinite(y)||probes.some(p=>Math.abs(heightAt(...p)-y)>2.0)){reject('slope');continue;}
  const h=style?1.6*r+1.35:Math.min(1.7,.7*r),rec={group,x,z,r,style,y,h,probes};
  accepted.push(rec);occupy(x,z,r);
  const k=Math.floor(x/128)+':'+Math.floor(z/128),key=group+':'+k;if(!bins.has(key))bins.set(key,{group,k,rows:[]});bins.get(key).rows.push(rec);
 }
 const barkGeo=new T.CylinderGeometry(.70,1,1,7),leafGeo=new T.IcosahedronGeometry(1,1);
 const wood=new T.MeshStandardMaterial({color:0x71624c,roughness:.96}),leaf=new T.MeshStandardMaterial({roughness:.94});
 const palette=[0x4b6940,0x405b36,0x506845,0x59784a,0x47653b].map(c=>new T.Color(c)),meshes=[];
 function place(m,i,x,y,z,w,h,d,yaw,color){obj.position.set(x,y,z);obj.rotation.set(0,yaw,0);obj.scale.set(w,h,d);obj.updateMatrix();m.setMatrixAt(i,obj.matrix);if(color)m.setColorAt(i,color);}
 for(const {group,k,rows}of bins.values()){
  const trees=rows.filter(t=>t.style),b=new T.InstancedMesh(barkGeo,wood,trees.length),l=new T.InstancedMesh(leafGeo,leaf,rows.length*5);
  trees.forEach(({x,y,z,r,h},i)=>place(b,i,x,y+h*.34-.04,z,.13+r*.035,h*.68+.10,.13+r*.035,0));
  rows.forEach(({x,y,z,r,h,style},i)=>{
   const height=style?h*.72:h*.53,ry=style?h*.28:h*.53;
   place(l,i*5,x,y+height,z,r*.73,ry,r*.69,i,palette[i%5]);
   for(let j=0;j<4;j++){const yaw=j*Math.PI/2+i*.73;place(l,i*5+j+1,x+Math.sin(yaw)*r*.35,y+height*.92,z+Math.cos(yaw)*r*.35,r*.61,ry*.80,r*.62,yaw,palette[(i+j+1)%5]);}
  });
  for(const [m,name]of [[b,'trunks'],[l,'foliage']])if(m.count){m.name='Roadside298 · '+group+' · '+k+' · '+name;m.castShadow=true;m.receiveShadow=true;m.computeBoundingSphere();scene.add(m);meshes.push({m,group,k,name,rows:name==='trunks'?trees:rows});}
 }
 return globalThis.__RIVAS_QA===true?{accepted,rejected,meshes,safe}:null;
})();
