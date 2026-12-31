/* Public mapped OSM furniture and tree positions, representative meshes.
   Visual-only, tiled instancing. No new obstacles, privatisations or access. */
const mappedFurniture209=(()=>{
 const data=mappedFurniture209Data,ways=mobileStream?[...new Set([...D.r,...EXPANSION.r])]:[...D.r,...EXPANSION.r];
 const motor=/^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|service|living_street|cycleway|.*_link)$/;
 let paved=surveyWayMaskLazy807(ways.filter(r=>motor.test(r[2])).map(([q,w])=>[q,w*.5+.22]),1,false,"mobiliario_osm-paved");
 let paths=surveyWayMaskLazy807(ways.filter(r=>/^(footway|path|pedestrian|steps|track)$/.test(r[2])).map(([q,w])=>[q,w*.5+.30]),.45,false,"mobiliario_osm-paths");
 const oldTree=[...D.t,...EXPANSION.t,...coreTrees.positions,...almendrosTrees.out.map(t=>[t.x,t.z]),
  ...expansionBuildings.courtyardTrees.map(t=>t.p),
  ...[covibarEntorno,covibarNorthStreet,covibarComplexGround,partijaGround,clarinGround,santaMartaGround,choperaCourtGround,...westGreen].flatMap(a=>a.trees.map(t=>[t.x,t.z]))];
 const oldBench=[...D.street.bench,...D.coreDetails.benches.map(r=>r[0]),...coreStreet.mappedFurniture.filter(t=>t.kind==='bench').map(t=>[t.x,t.z])];
 const oldLamp=[...D.street.lamp,...coreStreet.mappedFurniture.filter(t=>t.kind==='lamp').map(t=>[t.x,t.z])];
 const occupied=surveyGrid(8);
 function add(x,z,type){occupied.add([x-3.1,z-3.1,x+3.1,z+3.1],{x,z,type});}
 for(const [x,z]of oldTree)add(x,z,'tree');for(const [x,z]of oldBench)add(x,z,'bench');for(const [x,z]of oldLamp)add(x,z,'lamp');
 const accepted={bench:[],lamp:[],tree:[]},rejected={bench:{},lamp:{},tree:{}};
 function repeat(x,z,type){
  return occupied.at(x,z).some(t=>Math.hypot(x-t.x,z-t.z)<(type==='tree'&&t.type==='tree'?3.0:type===t.type?1.5:1.05));
 }
 const safe=(x,z)=>clear(x,z)&&!paved(x,z)&&!curbGrid.carriageway(x,z)&&!outsideCut(x,z);
 const geomSafe=(type,x,z,yaw=0)=>{
  const at=(u,v)=>[x+u*Math.cos(yaw)+v*Math.sin(yaw),z-u*Math.sin(yaw)+v*Math.cos(yaw)];
  const corners=type==='bench'?[[0,0],[-.88,-.25],[-.88,.27],[.88,-.25],[.88,.27]]:[[0,0],[-.22,0],[.22,0],[0,-.22],[0,.22]];
  return corners.every(([u,v])=>{const p=at(u,v);return safe(...p)&&(type!=='tree'||!paths(...p));});
 };
 for(const type of ['bench','lamp','tree'])for(const row of data[type]){
  const [x,z,angle]=row;let why;
  if(repeat(x,z,type))why='duplicate';
  else if(!geomSafe(type,x,z,type==='tree'?0:angle))why='surface';
  else{
   const y=heightAt(x,z);if(!Number.isFinite(y))why='height';
   else{accepted[type].push({row,x,z,y});add(x,z,type);}
  }
  if(why)rejected[type][why]=(rejected[type][why]||0)+1;
 }
 const meshes=[],batches=new Map(),obj=new T.Object3D();
 const solid=new T.MeshStandardMaterial({vertexColors:true,roughness:.88});
 const nature=new T.MeshStandardMaterial({vertexColors:true,roughness:.97});
 const glass=new T.MeshStandardMaterial({color:0xffe6bc,emissive:0x000000,roughness:.55});
 function combined(parts){
  const pos=[],col=[];
  for(const [geo,x,y,z,color,rot=0]of parts){
   geo.rotateY(rot);geo.translate(x,y,z);
   const v=geo.index?geo.toNonIndexed():geo,p=v.attributes.position.array,c=new T.Color(color);
   for(let i=0;i<p.length;i+=3){pos.push(p[i],p[i+1],p[i+2]);col.push(c.r,c.g,c.b);}
   if(v!==geo)v.dispose();geo.dispose();
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();return g;
 }
 const box=(w,h,d,x,y,z,c)=>[new T.BoxGeometry(w,h,d),x,y,z,c];
 const cyl=(a,b,h,x,y,z,c)=>[new T.CylinderGeometry(a,b,h,7),x,y,z,c];
 const crown=(x,y,z,a,b,c,color,rot=0)=>{const g=new T.IcosahedronGeometry(1,1);g.scale(a,b,c);return [g,x,y,z,color,rot];};
 const benchGeo=[];
 for(let type=0;type<3;type++)for(let back=0;back<2;back++){
  const seat=[0x9d7150,0x596366,0xb6b0a1][type],leg=type===2?0xa9a59a:0x434a4b;
  const rows=[box(1.7,.095,.46,0,.48,0,seat),box(.11,.47,.38,-.57,.235,0,leg),box(.11,.47,.38,.57,.235,0,leg)];
  if(back){rows.push(box(1.7,.28,.09,0,.76,.21,seat),box(.07,.38,.08,-.57,.69,.21,leg),box(.07,.38,.08,.57,.69,.21,leg));}
  benchGeo.push(combined(rows));
 }
 const lampGeo=combined([cyl(.055,.085,5.30,0,2.65,0,0x555d5d),box(.14,.10,.65,0,5.31,.255,0x555c60)]);
 const lampGlassGeo=new T.BoxGeometry(.26,.08,.28).translate(0,5.26,.53);
 const bark=combined([cyl(.12,.19,2.9,0,1.45,0,0x6d5b42)]);
 const broad=combined([crown(0,3.8,0,1.44,1.65,1.36,0x55744c),crown(.82,3.55,.14,1.16,1.22,1.24,0x4f6b46,.65),crown(-.60,3.62,.45,1.25,1.25,1.14,0x617b53,1.2),crown(0,3.52,-.72,1.24,1.35,1.20,0x486541,.7)]);
 const pine=combined([[new T.ConeGeometry(1.60,3.0,9),0,3.60,0,0x466844],[new T.ConeGeometry(1.20,2.4,8),0,4.52,0,0x526d49]]);
 function batch(k,ref,g,m,yaw,sx=1,sy=1,sz=1){
  const {x,y,z}=ref,cell=Math.floor(x/192)+':'+Math.floor(z/192),key=k+':'+cell;
  if(!batches.has(key))batches.set(key,{g,m,k,cell,items:[]});
  batches.get(key).items.push({ref,yaw,sx,sy,sz});
 }
 const seed=(x,z)=>{const a=Math.sin(x*.171+z*.237)*43758.5453;return a-Math.floor(a);};
 for(const ref of accepted.bench){const [x,z,yaw,material,back]=ref.row;batch('bench-'+material+'-'+back,ref,benchGeo[material*2+back],solid,yaw);}
 for(const ref of accepted.lamp){const yaw=ref.row[2];batch('lamp',ref,lampGeo,solid,yaw);batch('glass',ref,lampGlassGeo,glass,yaw);}
 for(const ref of accepted.tree){const [x,z,leaf]=ref.row,a=seed(x,z),sx=.8+a*.47,sy=.84+seed(z,x)*.55,yaw=a*6.28;
  batch('trunk',ref,bark,nature,yaw,sx,sy,sx);batch(leaf?'conifer':'crown',ref,leaf?pine:broad,nature,yaw,sx,sy,sx);
 }
 for(const {g,m,k,cell,items}of batches.values()){
  const mesh=new T.InstancedMesh(g,m,items.length);mesh.name='OSM209 · '+k+' · '+cell;
  items.forEach(({ref,yaw,sx,sy,sz},i)=>{obj.position.set(ref.x,ref.y,ref.z);obj.rotation.set(0,yaw,0);obj.scale.set(sx,sy,sz);obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix);});
  mesh.castShadow=k!=='glass';mesh.receiveShadow=true;mesh.computeBoundingSphere();scene.add(mesh);meshes.push({mesh,k,cell,items});
 }
 const trim370=mobileStream&&globalThis.__RIVAS_QA!==true;if(trim370){paved=null;paths=null;occupied.clear();batches.clear();}
 return {accepted,rejected,meshes,geomSafe:trim370?undefined:geomSafe,sourceCounts:Object.fromEntries(Object.entries(data).map(([k,v])=>[k,v.length])),setNight:n=>{glass.emissive.setHex(n?0xffab59:0);glass.emissiveIntensity=n?1.7:0;}};
})();
