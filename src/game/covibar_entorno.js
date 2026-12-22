/* Four visibly landscaped courtyards and mapped pedestrian routes, IGN PNOA / OSM.
   No private access, navigation or collision changes. True terrain-triangle drape. */
function makeCovibarEntorno(data,label,tag,north=false,complex=false,partija=false){
 const {features,axes,crowns}=data;
 const work=Object.entries(features).flatMap(([kind,list])=>list.map(rings=>({kind,rings,b:surveyBounds(rings[0])})));
 const bounds=surveyBounds([...work.flatMap(w=>w.rings[0]),...crowns.map(([x,z])=>[x,z])]);
 const terrain=surveyTerrain(bounds),within=q=>surveyOverlap(bounds,surveyBounds(q));
 const roads=D.r.filter(([q,w,k])=>within(q)&&/^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|service|living_street|cycleway)$/.test(k));
 const roadMask=surveyWayMask(roads.map(([q,w])=>[q,w*.5+.15]),1);
 const paths=D.r.filter(([q,w,k])=>within(q)&&/^(footway|pedestrian|path|steps|cycleway)$/.test(k));
 const walkMask=surveyWayMask(paths.map(([q,w])=>[q,w*.5+.45]));
 const parkingAxis= north?surveyWayMask(roads.map(([q,w,k])=>[q,k==='cycleway'?w*.5+.12:Math.max(.4,w*.5-.19)])):null;
 // New shoulder must avoid the physical sidewalk; old 0.137 uses its exact original guard.
 const safe=(x,z,kind)=>kind==='parking'?
  !parkingAxis(x,z)&&!walkMask(x,z)&&!curbGrid.rise(x,z)&&clear(x,z,true)&&!outsideCut(x,z):
  !roadMask(x,z)&&!curbGrid.carriageway(x,z)&&clear(x,z)&&!outsideCut(x,z)&&
   (kind==='paving'||!curbGrid.rise(x,z));
 const X=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 const mid=(a,b,t=.5)=>[mixR(a[0],b[0],t),mixR(a[1],b[1],t)];
 const H=({q:[a,b,c],D},p)=>a[2]+((b[2]-a[2])*X(a,p,c)+(c[2]-a[2])*X(a,b,p))/D;
 function cut(poly,t){
  for(let i=0;i<3&&poly.length;i++){
   const k=[],a=t.q[i],b=t.q[(i+1)%3];let p=poly.at(-1),d=X(a,b,p)*Math.sign(t.D);
   for(const s of poly){const e=X(a,b,s)*Math.sign(t.D);if((d>=0)!==(e>=0))k.push(mid(p,s,d/(d-e)));if(e>=0)k.push(s);p=s;d=e;}
   poly=k;
  }
  return poly;
 }
 const visualCurb=surveyWayMask(data.curbs.map(q=>[q,.90]));
 const curbHeight=(x,z)=>visualCurb(x,z)?curbGrid.heightNearCrossing(x,z):curbGrid.rise(x,z);
 const specs={paving:[0xb6b0a1,.04,'pavers'],compact:[0xb7ae95,.035,'granular'],plant:[0x898c65,.043,'granular'],sandwalk:[0xc0ad8e,.04,'granular']};
 if(north){delete specs.sandwalk;specs.parking=[urbanAsphaltColor,.038,'asphalt'];}
 if(complex){delete specs.compact;delete specs.parking;specs.water=[0x398aa7,.055,null];specs.rim=[0xd5d2c3,.054,'pavers'];specs.plant=[0x6f8458,.043,'granular'];}
 if(partija){specs.plant=[0x658553,.043,'granular'];specs.compact=[0xbcae92,.035,'granular'];}
 const samples={},verts={},stats={},meshes={};
 for(const k of Object.keys(specs)){samples[k]=[];verts[k]=[];stats[k]=0;}
 function lay(kind,a,b,c,t,depth=0,known=null){
  const area=Math.abs(X(a,b,c))*.5;if(area<(north?.006:(kind==='paving'?.00045:.002)))return;
  const u=mid(a,b),v=mid(b,c),w=mid(c,a),p=mid(u,c,1/3);
  // Child corners are the same point objects already classified by the parent.
  const checks=known?[...known,safe(...u,kind),safe(...v,kind),safe(...w,kind),safe(...p,kind)]:[a,b,c,u,v,w,p].map(q=>safe(...q,kind));
  if(!checks.every(Boolean)||Math.max(projected(a,b),projected(b,c),projected(c,a))>(north?4.5:2.2)){
   if(depth>=(north?5:(kind==='paving'?7:6))||(!checks.some(Boolean)&&depth>=2))return;
   lay(kind,a,u,w,t,depth+1,[checks[0],checks[3],checks[5]]);
   lay(kind,u,b,v,t,depth+1,[checks[3],checks[1],checks[4]]);
   lay(kind,w,v,c,t,depth+1,[checks[5],checks[4],checks[2]]);
   lay(kind,u,v,w,t,depth+1,[checks[3],checks[4],checks[5]]);return;
  }
  // Existing curb height is authoritative. Cover the old coarse pavement
  // surface only where the mapped footway exists, with no new curb physics.
  const y=q=>H(t,q)+(kind==='paving'?curbHeight(...q)+.030:specs[kind][1]);
  const ya=y(a),yb=y(b),yc=y(c);
  if(X(a,b,c)>0)verts[kind].push(a[0],ya,a[1],c[0],yc,c[1],b[0],yb,b[1]);
  else verts[kind].push(a[0],ya,a[1],b[0],yb,b[1],c[0],yc,c[1]);
  stats[kind]+=area;samples[kind].push([p[0],(ya+yb+yc)/3,p[1],area]);
 }
 for(const {kind,rings} of work){
  const points=rings.flat(),Tris=T.ShapeUtils.triangulateShape(rings[0].map(p=>new T.Vector2(...p)),rings.slice(1).map(q=>q.map(p=>new T.Vector2(...p))));
  for(const t of Tris){
   const Q=t.map(i=>points[i]),box=surveyBounds(Q);
   for(const tri of terrain.query(box)){
    const C=cut(Q,tri);for(let i=1;i<C.length-1;i++)lay(kind,C[0],C[i],C[i+1],tri);
   }
  }
 }
 for(const [kind,v] of Object.entries(verts)){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({color:specs[kind][0],roughness:kind==='water'?.38:.985});if(specs[kind][2]){mat.onBeforeCompile=makeRoadFinish(specs[kind][2]);mat.customProgramCacheKey=()=> tag+kind;}
  const mesh=new T.Mesh(g,mat);mesh.name=label+kind;mesh.receiveShadow=true;scene.add(mesh);meshes[kind]=mesh;
 }
 function ground(x,z){
  for(const t of terrain.query([x,z,x,z])){
   const [a,b,c]=t.q,sign=Math.sign(t.D);
   if([X(a,b,[x,z]),X(b,c,[x,z]),X(c,a,[x,z])].every(v=>v*sign>=-1e-6))return H(t,[x,z]);
  }
 }
 // Ground-connected curb skirts, following the same physical curb profile.
 const skirt=[],skirtSamples=[];
 for(const rings of features.paving)for(const ring of rings)for(let i=0;i<ring.length;i++){
  const a=ring[i],b=ring[(i+1)%ring.length],L=projected(a,b),N=Math.ceil(L/.62);
  for(let j=1;j<=N;j++){
   const p=mid(a,b,(j-1)/N),q=mid(a,b,j/N),r=mid(p,q);
   if([p,q,r].some(v=>!safe(...v,'paving'))||[p,q,r].every(v=>curbHeight(...v)<.07))continue;
   const y=ground(...p),z=ground(...q);if(y==null||z==null)continue;
   const a0=[p[0],y+.012,p[1]],a1=[p[0],y+curbHeight(...p)+.030,p[1]];
   const b0=[q[0],z+.012,q[1]],b1=[q[0],z+curbHeight(...q)+.030,q[1]];
   skirt.push(...a0,...b0,...b1,...a0,...b1,...a1);skirtSamples.push(r);
  }
 }
 const sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(skirt,3));sg.computeVertexNormals();
 const curbs=new T.Mesh(sg,new T.MeshStandardMaterial({color:0x99978c,side:T.DoubleSide,roughness:.96}));
 curbs.name=label+'bordillos';curbs.receiveShadow=true;scene.add(curbs);
 const inRings=(x,z,rings)=>inside(x,z,rings[0])&&!rings.slice(1).some(q=>inside(x,z,q));
 const inKind=(x,z,k)=>(features[k]||[]).some(q=>inRings(x,z,q));
 const existing=[...outsideTrees,...D.t,...EXPANSION.t,...D.coreDetails.treeInfo.map(([q])=>q)].filter(p=>p[0]>=bounds[0]-12&&p[0]<=bounds[2]+12&&p[1]>=bounds[1]-12&&p[1]<=bounds[3]+12);
 const treeSafe=(x,z)=>safe(x,z,'plant')&&(inKind(x,z,'compact')||inKind(x,z,'plant'))&&!inKind(x,z,'paving')&&!inKind(x,z,'sandwalk')&&!walkMask(x,z)&&!roadMask(x,z,.65)&&!existing.some(p=>projected(p,[x,z])<2.8);
 const trees=[],rejected=[];
 for(const [x,z,r] of crowns){
  if(![[0,0],[.35,0],[-.35,0],[0,.35],[0,-.35]].every(([u,v])=>treeSafe(x+u,z+v))||trees.some(p=>Math.hypot(p.x-x,p.z-z)<Math.max(2.4,r*.65))){rejected.push([x,z,r]);continue;}
  const y=ground(x,z);if(y==null){rejected.push([x,z,r]);continue;}
  trees.push({x,y,z,r,h:1.55*r+1.35});
 }
 const bark=new T.InstancedMesh(new T.CylinderGeometry(.70,1,1,7),new T.MeshStandardMaterial({color:0x71624c,roughness:.96}),trees.length);
 const leaves=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({roughness:.96}),trees.length*5);
 const obj=new T.Object3D();
 function place(mesh,i,x,y,z,w,h,d,angle,color){
  obj.position.set(x,y,z);obj.rotation.set(0,angle,0);obj.scale.set(w,h,d);obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix);if(color!=null)mesh.setColorAt(i,new T.Color(color));
 }
 trees.forEach(({x,y,z,r,h},i)=>{
  place(bark,i,x,y+h*.34-.04,z,.14+r*.032,h*.68+.10,.14+r*.032,0);
  place(leaves,i*5,x,y+h*.73,z,r*.72,h*.33,r*.69,i,0x4b6940);
  for(let k=0;k<4;k++){
   const yaw=k*Math.PI/2+i*.73;
   place(leaves,i*5+k+1,x+Math.sin(yaw)*r*.38,y+h*(.68+k*.041),z+Math.cos(yaw)*r*.38,r*.65,h*.25,r*.65,yaw,[0x4e7045,0x5b754b,0x637b4b,0x496747][k]);
  }
 });
 for(const [m,n] of [[bark,'troncos'],[leaves,'copas']]){m.name=label+n;m.castShadow=true;m.receiveShadow=true;m.computeBoundingSphere();scene.add(m);}
 return {bounds,axes,meshes,stats,samples,trees,rejected,treeSafe,safe,roadMask,walkMask,features,bark,leaves,ground,curbs,skirtSamples,curbHeight};
}
const covibarEntorno=makeCovibarEntorno(covibarEntornoData,'Covibar · ','covibar137-');
const covibarNorthStreet=makeCovibarEntorno(covibarNorthStreetData,'Covibar norte · ','covibar142-',true);

const covibarComplexGround=makeCovibarEntorno(covibarComplexGroundData,'Covibar patios · ','covibar143-',true,true);

const partijaGround=makeCovibarEntorno(partijaGroundData,'Partija · ','partija145-',true,false,true);

const clarinGround=makeCovibarEntorno(clarinGroundData,'Clarín · ','clarin149-',true,false,true);
