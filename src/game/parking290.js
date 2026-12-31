/* Surface parking by public OSM polygons, visually checked on PNOA.
   No access, bay count, new roads, or collision changes. */
const parking290=(()=>{
 if(extraGreen385)return parking290Data.map(o=>{const data={features:{paving:[],plant:[],compact:o.median||[],parking:o.pieces},axes:[],curbs:[],crowns:o.crowns||[]},prefix='Aparcamiento · '+o.label+' · ',info=greenStream363.group('parking290:'+o.id,data,prefix);return {id:o.id,label:o.label,stats:info.stats};});
 const qa=globalThis.__RIVAS_QA===true;
 const areas=parking290Data.map(o=>surveyBounds(o.old));
 const near=b=>areas.some(a=>surveyOverlap(a,b));
 const groups=[covibarEntorno,covibarNorthStreet,covibarComplexGround,partijaGround,clarinGround,santaMartaGround,choperaCourtGround,...westGreen,...cycleNet198,suresteGround,...parques274,...campos277.map(f=>f.info),...superaSuelo279,...viveroVerde280,...campos281.map(f=>f.info)];
 const polys=surveyGrid(12),trees=surveyGrid(8),special=surveyGrid(12);
 const addPoly=q=>{const b=surveyBounds(q[0]);if(near(b))polys.add(b,q);};
 for(const a of groups)for(const q of Object.values(a.features).flat())addPoly(q);
 for(const q of D.streetDetails.publicParking)addPoly([q]);
 for(const q of covibarParking.strips)addPoly(q);
 const building=surveyFootprints([...D.b,...EXPANSION.b].map(b=>b[0]).filter(q=>near(surveyBounds(q))));
 const roads=surveyWayMask(surveyMergedWays378().filter(([q,w,k])=>near(surveyBounds(q))&&/^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|service|living_street|cycleway|footway|path|pedestrian|steps|track|.*_link)$/.test(k)).map(([q,w])=>[q,w*.5+.15]),1);
 function putTree(x,z,r){const b=[x-r,z-r,x+r,z+r];if(near(b))trees.add(b,{x,z,r});}
 for(const [x,z]of [...D.t,...EXPANSION.t,...coreTrees.positions,...almendrosTrees.out.map(t=>[t.x,t.z]),...expansionBuildings.courtyardTrees.map(t=>t.p),...mappedFurniture209.accepted.tree.map(r=>[r.x,r.z]),...olivarPartija.trees.map(t=>[t.x,t.z]),...gardenEdges105.placed,...pareadosStreetEdges.green.placed])if(Number.isFinite(x)&&Number.isFinite(z))putTree(x,z,1.10);
 for(const t of groups.flatMap(g=>g.trees))putTree(t.x,t.z,Math.max(1.1,t.r*.72));
 for(const t of [jardines227,jardines250,jardines251,jardines253,jardines267].flatMap(a=>a.items))putTree(t.x,t.z,Math.max(.5,t.r*.75));
 for(const t of hedges270.pieces)putTree(t.x,t.z,Math.max(t.length*.65,t.width*.8));
 for(const t of publicFurniture288.accepted)putTree(t.x,t.z,t.shelter?1.5:t.kind==='bike'?.85:.30);
 // Include actual previously rendered special hardscape triangles that do not
 // share the survey polygon representation. Only touch candidates' bounds.
 for(const m of [...Object.values(lunaBoulevard.meshes),...Object.values(lunaCorridor.meshes),...Object.values(cycleLane212.meshes)]){
  const g=m.geometry,v=g.attributes.position,j=g.index,total=j?.count??v.count;
  if(!surveyRoadSource378.enabled){
  for(let i=0;i<total;i+=3){const q=[];for(let k=0;k<3;k++){const a=j?j.getX(i+k):i+k;q.push([v.getX(a),v.getZ(a)]);}const b=surveyBounds(q);if(near(b)&&Math.abs((q[1][0]-q[0][0])*(q[2][1]-q[0][1])-(q[1][1]-q[0][1])*(q[2][0]-q[0][0]))>1e-8)special.add(b,q);}
   continue;
  }
  if(!g.boundingBox)g.computeBoundingBox();
  const B=g.boundingBox;if(!near([B.min.x,B.min.z,B.max.x,B.max.z]))continue;
  for(let i=0;i<total;i+=3){
   const A=j?j.getX(i):i,C=j?j.getX(i+1):i+1,E=j?j.getX(i+2):i+2,ax=v.getX(A),az=v.getZ(A),cx=v.getX(C),cz=v.getZ(C),ex=v.getX(E),ez=v.getZ(E);
   const b=[Math.min(ax,cx,ex),Math.min(az,cz,ez),Math.max(ax,cx,ex),Math.max(az,cz,ez)];
   if(near(b)&&Math.abs((cx-ax)*(ez-az)-(cz-az)*(ex-ax))>1e-8)special.add(b,[[ax,az],[cx,cz],[ex,ez]]);
  }
 }
 const inRing=(x,z,q)=>fundInside(x,z,q[0])&&!q.slice(1).some(r=>fundInside(x,z,r));
 const cross=(a,b,x,z)=>(b[0]-a[0])*(z-a[1])-(b[1]-a[1])*(x-a[0]);
 const inTri=(x,z,q)=>{const a=cross(q[0],q[1],x,z),b=cross(q[1],q[2],x,z),c=cross(q[2],q[0],x,z);return (a>=0&&b>=0&&c>=0)||(a<=0&&b<=0&&c<=0);};
 const safe=(x,z)=>!plotContains288(x,z)&&!building(x,z)&&!roads(x,z)&&!polys.at(x,z).some(q=>inRing(x,z,q))&&!trees.at(x,z).some(t=>Math.hypot(x-t.x,z-t.z)<t.r)&&!special.at(x,z).some(q=>inTri(x,z,q));
 const result=[];
 for(const o of parking290Data){
  const data={features:{paving:[],plant:[],compact:o.median||[],parking:o.pieces},axes:[],curbs:[],crowns:o.crowns||[]};
  const label='Aparcamiento · '+o.label+' · ';
  const info=makeCovibarEntorno(data,label,'oeste158-este_parking290-'+o.id+'-',true,false,false,false,safe);
  // The generic terrain builder creates empty companion layers. This batch
  // draws only the asphalt; remove the empty layers before the first frame.
  for(const m of [...scene.children])if(m.name.startsWith(label)&&m!==info.meshes.parking&&!(o.median?.length&&m===info.meshes.compact)&&!(o.crowns?.length&&m.isInstancedMesh&&m.count>0)){scene.remove(m);m.geometry?.dispose();m.material?.dispose();}
  result.push({id:o.id,label:o.label,info});
 }
 return qa?{result,safe}:result.map(({id,label,info})=>({id,label,stats:info.stats}));
})();
/* parking290 complete */
