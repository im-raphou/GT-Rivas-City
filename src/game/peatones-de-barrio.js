/* Short walks on mapped ground footways only. A shared mesh pool is allocated lazily. */
const districtWalkers=(()=>{
 const sources=/* PED_DISTRICTS */[], roadCandidates=/* PED_ROAD_INDEX */[];
 const palette=[0xbb6543,0x486294,0x87556d,0x647844,0x46a093,0x776b8f],
       skin=[0xb98561,0x8e503b,0xcd987e,0xab724f,0x885444,0xd4a684];
 const close=touch?126:175, moveColor=new T.Color(), mat=new T.MeshStandardMaterial({roughness:.88});
 const rig=new T.Object3D(),piece=new T.Object3D(),m=new T.Matrix4(),routes=[];
 let batch=null,heads=null;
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
    if(l>.03)rows.push([a,dx,dz,l,w*.50+.40]);
   }
  }
  return (x,z)=>rows.some(([[a,b],dx,dz,l,w])=>{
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
  rig.position.set(p.x,p.y-.008,p.z);rig.rotation.y=v.yaw;rig.updateMatrix();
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
 function tick(dt,view,actor){
  let count=0,changed=false;
  for(let i=0;i<sources.length;i++){
   const P=sources[i][1],middle=P[(P.length/2)|0],was=routes[i]?.shown;
   if(!view||Math.hypot(view.x-middle[0],view.z-middle[1])>close){if(was){routes[i].shown=false;changed=true;}continue;}
   const v=prepare(i);if(!v)continue;
   meshes();v.shown=true;changed||=!was||dt>0;
   const base=planAt(v.plan,v.s),y=v.p?.y??heightAt(base.x,base.z);
   const ahead=(actor.x-base.x)*base.dx*v.dir+(actor.z-base.z)*base.dz*v.dir;
   const near=Math.abs(actor.y-(y??heightAt(base.x,base.z)))<1.6&&Math.hypot(actor.x-base.x,actor.z-base.z)<(actor.vehicle?4:2.1)&&ahead>-.36;
   const park=parkedBlocks(base.x+base.dx*v.dir*1.1,y??0,base.z+base.dz*v.dir*1.1,'ground');
   if(dt>0){
    if(near||park){if(v.wait<=0)v.reactions++;v.wait=actor.vehicle?.9:.55;}else v.wait=Math.max(0,v.wait-dt);
    v.v=mixR(v.v,v.wait>0?0:v.pace,1-Math.exp(-dt*(v.wait>0?19:5)));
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
 return {tick,prepare,active:()=>routes.filter(v=>v?.shown).length,inspect:()=>routes.filter(Boolean)};
})();
