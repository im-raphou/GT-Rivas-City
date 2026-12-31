/* Short walks on mapped ground footways only. A shared mesh pool is allocated lazily. */
const districtWalkers=(()=>{
 const sources=/* PED_DISTRICTS */[], roadCandidates=/* PED_ROAD_INDEX */[];
 const palette=[0xbb6543,0x486294,0x87556d,0x647844,0x46a093,0x776b8f],
       skin=[0xb98561,0x8e503b,0xcd987e,0xab724f,0x885444,0xd4a684];
 const close=touch?126:175, moveColor=new T.Color(), mat=new T.MeshStandardMaterial({roughness:.88});
 const rig=new T.Object3D(),piece=new T.Object3D(),m=new T.Matrix4(),routes=[];
 let batch=null,heads=null;
 // Neighbour cells keep the cost local as mapped footpaths grow citywide.
 const walkerGrid=128,walkerCells=new Map(),shownWalkers=new Set();
 const cellKey=(a,b)=>a+','+b;
 for(let i=0;i<sources.length;i++){const q=sources[i][1],m=q[(q.length/2)|0],key=cellKey(Math.floor(m[0]/walkerGrid),Math.floor(m[1]/walkerGrid));if(!walkerCells.has(key))walkerCells.set(key,[]);walkerCells.get(key).push(i);}
 function nearbyWalkers(view){
  if(!view)return [...shownWalkers];
  const out=new Set(shownWalkers),a=Math.floor(view.x/walkerGrid),b=Math.floor(view.z/walkerGrid),r=Math.ceil(close/walkerGrid);
  for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++)for(const i of walkerCells.get(cellKey(a+dx,b+dz))??[])out.add(i);
  return [...out].sort((a,b)=>a-b);
 }

 function meshes(){
  if(batch)return;
  batch=new T.InstancedMesh(new T.BoxGeometry(1,1,1),mat,sources.length*9);
  heads=new T.InstancedMesh(new T.SphereGeometry(1,9,6),mat,sources.length);
  for(const [mesh,name] of [[batch,'Ropa de peatones'],[heads,'Caras de peatones']]){
   mesh.name=name;mesh.count=0;mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(mesh);
  }
 }
 function corridor(q,index){
  const x0=Math.min(...q.map(p=>p[0]))-12,x1=Math.max(...q.map(p=>p[0]))+12,
        z0=Math.min(...q.map(p=>p[1]))-12,z1=Math.max(...q.map(p=>p[1]))+12;
  const rows=[];
  // Road rows are selected at build time from the exact bundled datasets.
  for(const id of roadCandidates[index]){
   const [r,w]=D.r[id];
   for(let i=1;i<r.length;i++){
    const a=r[i-1],b=r[i];
    if(Math.max(a[0],b[0])<x0||Math.min(a[0],b[0])>x1||Math.max(a[1],b[1])<z0||Math.min(a[1],b[1])>z1)continue;
    const dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz;
    if(l>.03){const radius=w*.50+.40,margin=radius+.00001;rows.push([a,dx,dz,l,radius,Math.min(a[0],b[0])-margin,Math.max(a[0],b[0])+margin,Math.min(a[1],b[1])-margin,Math.max(a[1],b[1])+margin]);}
   }
  }
  return (x,z)=>rows.some(([[a,b],dx,dz,l,w,minX,maxX,minZ,maxZ])=>{
   if(x<minX||x>maxX||z<minZ||z>maxZ)return false;
   const t=clampN(((x-a)*dx+(z-b)*dz)/l,0,1);
   return Math.hypot(x-a-dx*t,z-b-dz*t)<w;
  });
 }
 function eligible(x,z,excluded){
  if(excluded(x,z)||outsideCut(x,z)||!clear(x,z))return null;
  const floor=navigation(x,z,'ground',heightAt(x,z),.34);
  return floor?.layer==='ground'?floor.y:null;
 }
 function prepare(i){
  if(routes[i]!==undefined)return routes[i];
  const [name,q,range]=sources[i],s=[0],excluded=corridor(q,i);
  for(let j=1;j<q.length;j++)s.push(s.at(-1)+projected(q[j-1],q[j]));
  const plan={q,dist:s,total:s.at(-1)},span=(range[1]-range[0])*plan.total;
  const n=Math.ceil(span/.34),samples=[],runs=[];let run=[];
  for(let j=0;j<=n;j++){
   const at=range[0]*plan.total+span*(j/n),p=planAt(plan,at);
   const get=k=>eligible(p.x-p.dz*k,p.z+p.dx*k,excluded),y=get(0),l=get(-.36),r=get(.36);
   const prev=run.at(-1);
   if(y!==null&&(l!==null||r!==null)&&(!prev||Math.abs(prev.y-y)<.135)){
    run.push({...p,y,l,r,at});
   }else if(run.length){runs.push(run);run=[];}
  }
  if(run.length)runs.push(run);
  for(const row of runs)if(row.length>=21)samples.push(row);
  samples.sort((a,b)=>b.length-a.length);
  const line=samples[0];if(!line)return routes[i]=null;
  const from=line[0].at,to=line.at(-1).at;
  return routes[i]={name,i,plan,excluded,line,from,to,s:mixR(from,to,i%2?.66:.34),dir:i%2?-1:1,pace:1.04+i%4*.115,
   yaw:0,walk:0,v:0,wait:0,side:0,reactions:0,shown:false,p:null};
 }
 function render(v,i){
  const p=v.p,f=Math.sin(v.walk*5.2)*Math.min(.62,v.v*.43),wear=palette[(v.i+Math.floor(v.i/6))%palette.length],tone=skin[v.i%skin.length];
  rig.position.set(p.x,p.y-.008,p.z);rig.rotation.set(0,v.yaw,v.contactLean||0,'YXZ');rig.updateMatrix();
  function write(mesh,j,col,x,y,z,w,h,d,angle=0){
   piece.position.set(x,y,z);piece.rotation.set(angle,0,0);piece.scale.set(w,h,d);piece.updateMatrix();
   m.multiplyMatrices(rig.matrix,piece.matrix);mesh.setMatrixAt(j,m);mesh.setColorAt(j,moveColor.setHex(col));
  }
  const j=i*9;
  write(batch,j,wear,0,1.14,0,.37,.49,.225);
  write(batch,j+1,0x373a42,0,.895,0,.31,.16,.22);
  write(batch,j+2,0x33272a,0,1.665,.015,.19,.076,.193);
  for(let k=0;k<2;k++){
   const sign=k?1:-1,swing=f*sign;
   write(batch,j+3+k,wear,sign*.236,1.102,Math.sin(swing)*.11,.104,.43,.126,-swing*.75);
   write(batch,j+5+k,0x303745,sign*.082,.486,-Math.sin(swing)*.23,.130,.78,.139,swing);
   write(batch,j+7+k,0x22272b,sign*.082,.095,-Math.sin(swing)*.47-.04,.135,.12,.232,swing*.30);
  }
  write(heads,i,tone,0,1.552,-.01,.102,.127,.106);
 }
/* Fictional arcade contact response: a bounded visual stumble and recovery,
 * no injury model or destruction of actors. Uses the same game footprint as
 * driving collision; remains on the validated walkway. */
function walkerVehicleOverlap(actor,x,y,z){
 if(!actor.vehicle||actor.layer!=='ground'||Math.abs(actor.y-y)>.8)return false;
 const dx=x-actor.x,dz=z-actor.z,c=Math.cos(actor.yaw),s=Math.sin(actor.yaw);
 return Math.abs(dx*c-dz*s)<actor.halfWidth+.20&&Math.abs(dx*s+dz*c)<actor.halfLength+.20;
}
function walkerContactStep(v,actor,x,y,z,dt){
 const overlap=walkerVehicleOverlap(actor,x,y,z),speed=Math.abs(actor.speed||0);
 v.contactClock=Math.max(0,(v.contactClock||0)-dt);
 if(dt>0&&overlap&&speed>1.3&&!v.contact&&v.contactClock<=0){
  const side=(x-actor.x)*Math.cos(actor.yaw)-(z-actor.z)*Math.sin(actor.yaw);
  v.contact={age:0,sign:Math.sign(side)||((v.i&1)?1:-1),hold:0};v.contactCount=(v.contactCount||0)+1;v.contactClock=1.8;
 }
 const hit=v.contact;
 if(!hit)return{stopped:overlap,lean:0,down:0};
 hit.age+=Math.max(0,dt);
 // While occupied by the stopped vehicle, hold the pose until the path clears.
 if(overlap&&hit.age>.55){hit.hold=Math.min(4,hit.hold+dt);hit.age=Math.min(hit.age,.87);}
 const t=hit.age,fall=t<.43?Math.sin(Math.PI*.5*clampN(t/.43,0,1)):t<.95?1:1-clampN((t-.95)/.85,0,1),lean=hit.sign*fall*1.12;
 if(t>=1.8){v.contact=null;return{stopped:overlap,lean:0,down:0};}
 return {stopped:true,lean,down:fall};
}

 function tick(dt,view,actor){
  let count=0,changed=false;
  for(const i of nearbyWalkers(view)){
   const P=sources[i][1],middle=P[(P.length/2)|0],was=routes[i]?.shown;
   if(!view||Math.hypot(view.x-middle[0],view.z-middle[1])>close){if(was){routes[i].shown=false;changed=true;}shownWalkers.delete(i);continue;}
   const v=prepare(i);if(!v)continue;
   meshes();v.shown=true;shownWalkers.add(i);changed||=!was||dt>0;
   const base=planAt(v.plan,v.s),y=v.p?.y??heightAt(base.x,base.z);
   const ahead=(actor.x-base.x)*base.dx*v.dir+(actor.z-base.z)*base.dz*v.dir;
   const contact=walkerContactStep(v,actor,v.p?.x??base.x,y,v.p?.z??base.z,dt);v.contactLean=contact.lean;
   const near=Math.abs(actor.y-(y??heightAt(base.x,base.z)))<1.6&&Math.hypot(actor.x-base.x,actor.z-base.z)<(actor.vehicle?4:2.1)&&ahead>-.36;
   const park=parkedBlocks(base.x+base.dx*v.dir*1.1,y??0,base.z+base.dz*v.dir*1.1,'ground');
   if(dt>0){
    if(near||park||contact.stopped){if(v.wait<=0)v.reactions++;v.wait=actor.vehicle?.9:.55;}else v.wait=Math.max(0,v.wait-dt);
    v.v=mixR(v.v,v.wait>0?0:v.pace,1-Math.exp(-dt*(v.wait>0?19:5)));if(contact.stopped)v.v=0;
    const step=v.v*dt,edge=v.dir>0?v.to:v.from;
    if(v.wait===0&&Math.abs(edge-v.s)<.015){v.dir*=-1;v.v=0;}
    const old=v.s;v.s=clampN(v.s+step*v.dir,v.from,v.to);v.walk+=Math.abs(v.s-old);
   }
   const at=planAt(v.plan,v.s),goal=forwardYaw(at.dx*v.dir,at.dz*v.dir),sway=(actor.x-at.x)*-at.dz+(actor.z-at.z)*at.dx;
   const safeSide=(near&&actor.vehicle)?(Math.sign(sway)||1)*-.34:0;
   let off=mixR(v.side,safeSide,1-Math.exp(-dt*5)),x=at.x-at.dz*off,z=at.z+at.dx*off,h=eligible(x,z,v.excluded);
   if(h===null){off=0;x=at.x;z=at.z;h=eligible(x,z,v.excluded);}
   if(h===null)continue;
   v.side=off;v.p={x,y:h,z};
   const a=goal-v.yaw;v.yaw=was?v.yaw+Math.atan2(Math.sin(a),Math.cos(a))*(1-Math.exp(-dt*9)):goal;
   render(v,count++);
  }
  if(batch){changed||=batch.count!==count*9;batch.count=count*9;heads.count=count;batch.visible=heads.visible=count>0;
   if(changed){batch.instanceMatrix.needsUpdate=heads.instanceMatrix.needsUpdate=true;if(batch.instanceColor)batch.instanceColor.needsUpdate=true;if(heads.instanceColor)heads.instanceColor.needsUpdate=true;}
  }
  return changed;
 }
 return {tick,prepare,active:()=>shownWalkers.size,inspect:()=>routes.filter(Boolean),coverage:()=>({planned:sources.length,prepared:routes.filter(Boolean).length,active:shownWalkers.size,cells:walkerCells.size})};
})();
