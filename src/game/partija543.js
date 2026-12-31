/* La Partija sports courts, Paseo de la Chopera.
   Official municipality directory: 2 basketball courts + futsal. The 2023
   municipal plenary photographs show dark boards and tall metal panels.
   Existing court polygons retained; representative equipment and selected
   perimeter sections only, no asserted gate layout or physical closures. */
const partijaLandscape543={"trees":[{"p":[939.902,-1257.979],"r":2.7,"sourcePixel":[560,477]},{"p":[969.605,-1301.215],"r":3.3,"sourcePixel":[620,391]},{"p":[980.717,-1281.26],"r":3.0,"sourcePixel":[642,431]},{"p":[954.368,-1261.072],"r":2.6,"sourcePixel":[589,471]},{"p":[899.947,-1257.231],"r":2.9,"sourcePixel":[480,478]},{"p":[887.823,-1279.182],"r":2.8,"sourcePixel":[456,434]}],"planter":{"outer":[[862.637,-1281.128],[877.415,-1290.281],[880.89,-1285.697],[866.259,-1276.846]],"inner":[[867.474,-1282.36],[874.689,-1286.91],[876.002,-1284.465],[868.688,-1279.964]]},"source":"PNOA frame 454200-4468200: representative visible crowns and rectilinear planted strip west of court. No exact species, private garden or access inference."};
const partijaEquipment543=publicParks402?greenStream363.group('partijaEquipment543',{features:[]},'La Partija543 · '):(()=>{
 const C=choperaCourtData.courts,outer=choperaCourtData.features.courtBorder[0][0];
 const courtBounds=surveyBounds([...outer,...C.flat()]),bounds=surveyBounds([...outer,...C.flat(),...partijaLandscape543.trees.map(t=>t.p),...partijaLandscape543.planter.outer]),near=b=>surveyOverlap([bounds[0]-15,bounds[1]-15,bounds[2]+15,bounds[3]+15],b);
 const road=surveyWayMask(surveyMergedWays378().filter(([q,w,k])=>near(surveyBounds(q))&&/^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|service|living_street|cycleway)$/.test(k)).map(([q,w])=>[q,w*.5+1.]));
 const walk=surveyWayMask(surveyMergedWays378().filter(([q,w,k])=>near(surveyBounds(q))&&/^(footway|path|pedestrian|steps)$/.test(k)).map(([q,w])=>[q,w*.5+.35]));
 const building=surveyFootprints([...D.b,...EXPANSION.b].map(b=>b[0]).filter(q=>near(surveyBounds(q))));
 const existingFences=surveyWayMask(D.coreDetails.fences.filter(([q])=>near(surveyBounds(q))).map(([q])=>[q,.32]));
 const treePrior=[...D.t,...EXPANSION.t,...coreTrees.positions,...almendrosTrees.out.map(t=>[t.x,t.z]),...expansionBuildings.courtyardTrees.map(t=>t.p),...mappedFurniture209.accepted.tree.map(r=>[r.x,r.z,.9]),...[covibarEntorno,covibarNorthStreet,covibarComplexGround,partijaGround,clarinGround,santaMartaGround,choperaCourtGround,...westGreen,...cycleNet198,suresteGround,...parques274,...viveroVerde280].flatMap(a=>a.trees.map(t=>[t.x,t.z,Math.min(t.r,3)])),...[jardines227,jardines250,jardines251,jardines253,jardines267].flatMap(a=>a.items.map(t=>[t.x,t.z,Math.min(t.r,3)])),...Object.values(vegetacion298Data).flat(),...Object.values(vegetacion326Data).flat(),...Object.values(vegetacion535Data).flat()];
 const treeNear=treePrior.filter(([x,z])=>x>=bounds[0]-30&&x<=bounds[2]+30&&z>=bounds[1]-30&&z<=bounds[3]+30);
 const terrain=surveyTerrain([bounds[0]-20,bounds[1]-20,bounds[2]+20,bounds[3]+20]),ray=new T.Ray(new T.Vector3(),new T.Vector3(0,-1,0)),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),hit=new T.Vector3();
 function floor(x,z){let y=-Infinity;ray.origin.set(x,heightAt(x,z)+3,z);for(const tr of terrain.query([x,z,x,z])){const [pa,pb,pc]=tr.q;a.set(pa[0],pa[2],pa[1]);b.set(pb[0],pb[2],pb[1]);c.set(pc[0],pc[2],pc[1]);if(ray.intersectTriangle(a,b,c,false,hit))y=Math.max(y,hit.y);}return y;}
 const valid=p=>Number.isFinite(floor(...p))&&!building(...p)&&!road(...p)&&!outsideCut(...p)&&!curbGrid.carriageway(...p);
 const fenceValid=p=>valid(p)&&!walk(...p)&&!existingFences(...p)&&!treeNear.some(t=>Math.hypot(p[0]-t[0],p[1]-t[1])<.9);
 const parts=[],panels=[],trees=[],rejected={};const miss=k=>rejected[k]=(rejected[k]||0)+1;
 const mix=(p,q,u)=>[p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u],interp=(q,u,v)=>mix(mix(q[0],q[1],u),mix(q[3],q[2],u),v),dir=(p,q)=>{const L=projected(p,q);return [(q[0]-p[0])/L,(q[1]-p[1])/L]},off=(p,n,s)=>[p[0]+n[0]*s,p[1]+n[1]*s];
 const axis=new T.Vector3(0,1,0),boxGeo=new T.BoxGeometry(1,1,1),obj=new T.Object3D();
 const mats={metal:0x727d84,white:0xe1e1dc,board:0x41494d,mark:0xd9d8c9,rim:0xc46b32,net:0xc6cdc8,plinth:0x8c8a83,soil:0x77865a};const buckets={};for(const k of Object.keys(mats))buckets[k]=[];
 const V=(p,y)=>new T.Vector3(p[0],y,p[1]);
 function rod(k,p,q,w,d=w){const v=q.clone().sub(p),L=v.length();if(L<.01)return;obj.position.copy(p).add(q).multiplyScalar(.5);obj.quaternion.setFromUnitVectors(axis,v.normalize());obj.scale.set(w,L,d);obj.updateMatrix();buckets[k].push(obj.matrix.clone());}
 function plank(k,p,y,w,h,d,yaw){obj.position.copy(V(p,y));obj.rotation.set(0,yaw,0);obj.scale.set(w,h,d);obj.updateMatrix();buckets[k].push(obj.matrix.clone());}
 // Basketball ends on the short sides of the actual mapped blue rectangles.
 for(let ci=0;ci<2;ci++)for(const reverse of [false,true]){
  const q=C[ci],edge=interp(q,.5,reverse?1:0),center=interp(q,.5,.5),n=dir(edge,center),side=[n[1],-n[0]],base=off(edge,n,-.30),backboard=off(edge,n,1.05),rim=off(edge,n,1.25);
  const points=[base,backboard,rim,off(backboard,side,-.84),off(backboard,side,.84)];
  if(!points.every(valid)){miss('hoop support');continue;}const ys=points.map(p=>floor(...p));if(Math.max(...ys)-Math.min(...ys)>.55){miss('hoop slope');continue;}
  const y=floor(...base)+.071,top=y+3.55,yaw=Math.atan2(side[0],side[1])+Math.PI/2;
  rod('metal',V(base,y),V(base,top),.14);rod('metal',V(base,top-.10),V(backboard,y+3.46),.08);plank('board',backboard,y+3.47,1.74,1.02,.08,yaw);
  // Thin contrasting target square on the court-facing board. Original geometry, no existing logos.
  const bp=off(backboard,n,.056),left=off(bp,side,-.29),right=off(bp,side,.29);for(const yy of [y+3.16,y+3.61])rod('mark',V(left,yy),V(right,yy),.024);for(const p of [left,right])rod('mark',V(p,y+3.16),V(p,y+3.61),.024);
  const R=V(rim,y+3.05);for(let i=0;i<24;i++){const t=i/24*Math.PI*2,u=(i+1)/24*Math.PI*2,P=R.clone().add(new T.Vector3(.225*Math.cos(t),0,.225*Math.sin(t))),Q=R.clone().add(new T.Vector3(.225*Math.cos(u),0,.225*Math.sin(u)));rod('rim',P,Q,.018);if(i%3===0)rod('net',P,R.clone().add(new T.Vector3(.14*Math.cos(t),-.32,.14*Math.sin(t))),.011);}
  parts.push({kind:'hoop',court:ci,base,board:backboard,rim,y,points});
 }
 // Futsal on the green court. Representative standard 3 x 2 m goal frames;
 // exact manufacturer and net pattern not known.
 for(const reverse of [false,true]){
  const q=C[2],edge=interp(q,reverse?1:0,.5),center=interp(q,.5,.5),n=dir(edge,center),side=[n[1],-n[0]],front=off(edge,n,.28),back=off(front,n,-1.05),p=off(front,side,-1.5),r=off(front,side,1.5),u=off(back,side,-1.5),v=off(back,side,1.5),points=[front,back,p,r,u,v];
  if(!points.every(valid)){miss('goal support');continue;}const ys=points.map(p=>floor(...p));if(Math.max(...ys)-Math.min(...ys)>.6){miss('goal slope');continue;}const y=Math.max(...ys)+.071;
  rod('white',V(p,y),V(p,y+2),.08);rod('white',V(r,y),V(r,y+2),.08);rod('white',V(p,y+2),V(r,y+2),.08);
  rod('metal',V(u,y),V(u,y+1.6),.04);rod('metal',V(v,y),V(v,y+1.6),.04);rod('metal',V(p,y+2),V(u,y+1.6),.045);rod('metal',V(r,y+2),V(v,y+1.6),.045);rod('metal',V(u,y+1.6),V(v,y+1.6),.04);
  for(let i=0;i<=12;i++){const t=i/12,P=mix(p,r,t),Q=mix(u,v,t);rod('net',V(P,y+2),V(Q,y+1.6),.011);rod('net',V(Q,y),V(Q,y+1.6),.011);}for(let i=1;i<=7;i++){const t=i/7;rod('net',V(u,y+1.6*t),V(v,y+1.6*t),.011);}
  parts.push({kind:'goal',base:front,y,points});
 }
 // Independent representative panels along clearly traced outer sides.
 // Do not infer closed gates or block any routes; leave corner gaps and west approach.
 const centroid=outer.reduce((s,p)=>[s[0]+p[0]/outer.length,s[1]+p[1]/outer.length],[0,0]);
 const inset=p=>off(p,dir(p,centroid),.32);
 for(let j=0;j<outer.length;j++){
  const P=inset(outer[j]),Q=inset(outer[(j+1)%outer.length]),L=projected(P,Q);if(L<3)continue;
  const count=Math.floor((L-1.6)/2.35);if(count<1)continue;
  for(let i=0;i<count;i++){
   const start=.8+(L-1.6)*i/count,end=.8+(L-1.6)*(i+1)/count;
   // Preserve open access on the wide west side; exact gate positions not reconstructed.
   if(j===5&&Math.abs((start+end)/2-L*.50)<2.7)continue;
   const p=mix(P,Q,start/L),r=mix(P,Q,end/L),m=mix(p,r,.5),samples=[p,r,m,mix(p,r,.25),mix(p,r,.75)];if(!samples.every(fenceValid)){miss('panel clearance');continue;}
   const yp=floor(...p)+.07,yr=floor(...r)+.07;if(Math.abs(yr-yp)>.9){miss('panel slope');continue;}
   rod('plinth',V(p,yp+.13),V(r,yr+.13),.24,.23);
   for(const y of [.29,.77,1.24,1.71,2.18,2.65])rod('metal',V(p,yp+y),V(r,yr+y),.045);
   rod('metal',V(p,yp+.24),V(p,yp+2.7),.065);if(i===count-1)rod('metal',V(r,yr+.24),V(r,yr+2.7),.065);
   const N=Math.ceil(projected(p,r)/.23);for(let k=1;k<N;k++){const t=k/N,v=mix(p,r,t),h=yp+(yr-yp)*t;rod('metal',V(v,h+.26),V(v,h+2.66),.032);}
   panels.push({p,r,samples,yp,yr});
  }
 }

 // PNOA-visible planted strip and adjacent individual public crowns.
 const landscape={trees:[],planter:null};
 const localPlots543=surveyFootprints(readUrbanPlots289().plots.map(q=>q[0]).filter(q=>near(canonicalBounds793(q))));
 const landValid=p=>valid(p)&&!localPlots543(...p)&&!fundInside(...p,outer);
 const outerPlanter=partijaLandscape543.planter.outer,innerPlanter=partijaLandscape543.planter.inner,center=outerPlanter.reduce((a,p)=>[a[0]+p[0]/4,a[1]+p[1]/4],[0,0]);
 const probes=[...outerPlanter,...innerPlanter,center,...outerPlanter.map((p,i)=>mix(p,outerPlanter[(i+1)%4],.5))];
 const shrubP=[];
 if(probes.every(landValid)&&!treeNear.some(p=>Math.hypot(p[0]-center[0],p[1]-center[1])<2.2)){
  const long=projected(innerPlanter[0],innerPlanter[1]),wide=(projected(innerPlanter[0],innerPlanter[3])+projected(innerPlanter[1],innerPlanter[2]))*.5;
  const n=dir(innerPlanter[0],innerPlanter[1]),yaw=Math.atan2(n[0],n[1])+Math.PI/2;
  // Low border around the visible rectangular island; follow exact draped ground along segments.
  for(let j=0;j<4;j++){const p=outerPlanter[j],q=outerPlanter[(j+1)%4],N=Math.ceil(projected(p,q)/2);for(let i=0;i<N;i++){const a=mix(p,q,i/N),b=mix(p,q,(i+1)/N);rod('plinth',V(a,floor(...a)+.17),V(b,floor(...b)+.17),.25,.25);}}
  const nstrips=Math.ceil(long/2);for(let i=0;i<nstrips;i++){const u=(i+.5)/nstrips,p=interp(innerPlanter,u,.5);plank('soil',p,floor(...p)+.12,long/nstrips+.015,.18,wide,yaw);if(i%2===0)shrubP.push(p);}
  landscape.planter={outer:outerPlanter,inner:innerPlanter,probes,long,wide,shrubs:shrubP};
 }else miss('planter clearance');
 const treeValid=p=>landValid(p)&&!walk(...p)&&!curbGrid.sidewalkBlocked(...p);
 const occupied=[...treeNear];for(const row of partijaLandscape543.trees){const p=row.p,r=row.r;const probes=[p,...Array.from({length:8},(_,i)=>off(p,[Math.cos(i*Math.PI/4),Math.sin(i*Math.PI/4)],.55))];
  if(!probes.every(treeValid)){miss('tree surface');continue;}if(occupied.some(t=>Math.hypot(p[0]-t[0],p[1]-t[1])<Math.max(2.6,.65*(Math.min(t[2]||1.3,3)+r)))){miss('tree overlap');continue;}if(panels.some(t=>Math.min(projected(p,t.p),projected(p,t.r),projected(p,mix(t.p,t.r,.5)))<.9)){miss('tree fence');continue;}
  const y=floor(...p);if(!Number.isFinite(y)||Math.abs(y-heightAt(...p))>.6||probes.some(p=>Math.abs(floor(...p)-y)>.6)){miss('tree terrain');continue;}
  landscape.trees.push({p,r,y,h:1.55*r+1.5,probes,sourcePixel:row.sourcePixel});occupied.push([p[0],p[1],r]);
 }
 const meshes={};for(const [k,rows]of Object.entries(buckets))if(rows.length){const m=new T.InstancedMesh(boxGeo,new T.MeshStandardMaterial({color:mats[k],roughness:.88}),rows.length);m.name='La Partija543 · '+k;rows.forEach((v,i)=>m.setMatrixAt(i,v));m.computeBoundingBox();m.computeBoundingSphere();m.castShadow=k!=='net';m.receiveShadow=true;scene.add(m);meshes[k]=m;}

 const barkGeo=new T.CylinderGeometry(.70,1,1,7),leafGeo=new T.IcosahedronGeometry(1,1),palette=[0x4b6940,0x405b36,0x506845,0x59784a,0x47653b].map(c=>new T.Color(c));
 const addPlant=(m,i,x,y,z,w,h,d,yaw,color)=>{obj.position.set(x,y,z);obj.rotation.set(0,yaw,0);obj.scale.set(w,h,d);obj.updateMatrix();m.setMatrixAt(i,obj.matrix);if(color)m.setColorAt(i,color);};
 const plants=landscape.trees.map(t=>({...t,style:1})).concat(shrubP.map(p=>({p,r:.72,y:floor(...p)+.18,h:.94,style:0})));
 if(landscape.trees.length){const m=new T.InstancedMesh(barkGeo,new T.MeshStandardMaterial({color:0x71624c,roughness:.96}),landscape.trees.length);landscape.trees.forEach(({p,r,y,h},i)=>addPlant(m,i,p[0],y+h*.34-.04,p[1],.13+r*.035,h*.68+.10,.13+r*.035,0));m.name='La Partija543 · troncos';m.computeBoundingBox();m.computeBoundingSphere();m.castShadow=true;m.receiveShadow=true;scene.add(m);meshes.troncos=m;}
 if(plants.length){const leaf=new T.MeshStandardMaterial({roughness:.94});applyFoliageFinish535(leaf);const m=new T.InstancedMesh(leafGeo,leaf,plants.length*5);plants.forEach(({p,r,y,h,style},i)=>{const height=style?h*.72:h*.53,ry=style?h*.28:h*.53;addPlant(m,i*5,p[0],y+height,p[1],r*.73,ry,r*.69,i,palette[i%5]);for(let j=0;j<4;j++){const a=j*Math.PI/2+i*.73;addPlant(m,i*5+j+1,p[0]+Math.sin(a)*r*.35,y+height*.92,p[1]+Math.cos(a)*r*.35,r*.61,ry*.80,r*.62,a,palette[(i+j+1)%5]);}});m.name='La Partija543 · foliage';m.computeBoundingBox();m.computeBoundingSphere();m.castShadow=true;m.receiveShadow=true;scene.add(m);meshes.foliage=m;}
 return {parts,panels,landscape,meshes,rejected,bounds,safe:valid,fenceValid,landValid,treeValid,count:Object.fromEntries(Object.entries(buckets).map(([k,v])=>[k,v.length]))};
})();
