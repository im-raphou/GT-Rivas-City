 // Two continuous lanes in each direction on surveyed A-3 motorway centerlines.
 const main=new Map((D.motorways||[]).filter(p=>!p[3]&&p[4]==='A-3').map(p=>[String(p[0]),p]));
 const motorwayIds=[['Valencia','246343662','246343626','246343670','246343681','246343621','246343656','246343628','246343686','246343661'],['Madrid','464199781','246343646','246343612','246343603','319535366','1222008407','319535365']];
 const motorwayTracks=[],motorwayCars=[];
 function connectMotorway([name,...ids]){
  if(ids.some(id=>!main.has(id)))return;
  const points=[],s=[0],parts=[];
  for(const id of ids){const [,q,n]=main.get(id);if(points.length&&projected(points.at(-1),q[0])>.035)return;
   const start=s.at(-1);if(!points.length)points.push(q[0]);
   for(const p of q.slice(1)){const l=projected(points.at(-1),p);if(l>.025){s.push(s.at(-1)+l);points.push(p);}}
   parts.push({start,end:s.at(-1),n});}
  const total=s.at(-1);if(total<1400||parts.some(p=>p.n<2))return;
  for(let lane=0;lane<2;lane++){
   const track={name,lane,points,s,parts,total};motorwayTracks.push(track);
   const count=Math.max(14,Math.min(26,Math.round(total/165))),spacing=total/count,ring=[];
   for(let i=0;i<count;i++){
    const idx=motorwayCars.length,seed=(idx*31)%17,d=(i+.28+.35*(lane%2))*spacing+(seed-8)*2.5;
    const p=motorwayPosition(track,d),cap=((lane===0?115:100)+((idx*13)%11-5)*(lane===0?.75:1.55))/3.6;
    const body=makeBody(idx+47),spec=body.userData.npc;
    const v={c:track,s:d,v:cap*spec.pace,cap:cap*spec.pace,p,body,spec,braking:false,motor:true,key:idx};
    motorwayCars.push(v);vehicles.push(v);ring.push(v);
   }
   for(let i=0;i<ring.length;i++)ring[i].ahead=ring[(i+1)%ring.length];
  }
 }
 function motorwayPosition(c,d){
  const u=Math.min(c.total,Math.max(0,d)),p=c.points,l=c.s;let i=0,j=l.length-1;
  while(i+1<j){const m=(i+j)>>1;if(l[m]<=u)i=m;else j=m;}
  const at=t=>{t=Math.max(0,Math.min(c.total,t));let a=i;while(a&&l[a]>t)a--;while(a+1<l.length-1&&l[a+1]<t)a++;
   const f=(t-l[a])/(l[a+1]-l[a]);return [mixR(p[a][0],p[a+1][0],f),mixR(p[a][1],p[a+1][1],f)];};
  const b=at(u),behind=at(u-4.8),ahead=at(u+4.8),a=ahead[0]-behind[0],z0=ahead[1]-behind[1],L=Math.hypot(a,z0)||1,dx=a/L,dz=z0/L;
  let jpart=0;while(jpart<c.parts.length-1&&c.parts[jpart].end<u)jpart++;
  const row=c.parts[jpart],off=n=>(c.lane-(n-1)*.5)*3.48;
  const blend=f=>{f=Math.max(0,Math.min(1,f));return f*f*(3-2*f);};let lateral=off(row.n);
  if(jpart&&u-row.start<18)lateral=mixR((off(c.parts[jpart-1].n)+lateral)*.5,lateral,blend((u-row.start)/18));
  else if(jpart<c.parts.length-1&&row.end-u<18)lateral=mixR((lateral+off(c.parts[jpart+1].n))*.5,lateral,blend((row.end-u)/18));
  const x=b[0]-dz*lateral,z=b[1]+dx*lateral;return {x,z,dx,dz,y:heightAt(x,z)+.105};
 }
 motorwayIds.forEach(connectMotorway);
 function motorwayMotion(dt,player){
  const n=Math.max(1,Math.ceil(dt/.05)),h=dt/n;
  for(let k=0;k<n;k++){
   for(const v of motorwayCars){
    const c=v.c,p=v.p,a=v.ahead,gap=wrap(a.s-v.s,c.total);let target=Math.min(v.cap,follow(gap,a.v,v.v,10.5+(v.spec.L+a.spec.L-7.76)*.45,v.spec.gap+.30,2.2));
    const dx=player.x-p.x,dz=player.z-p.z,forward=dx*p.dx+dz*p.dz,side=Math.abs(-dx*p.dz+dz*p.dx);
    if(Math.abs(player.y-p.y)<1.50&&forward>0&&forward<150&&side<2.35){const approach=motorwayPosition(c,v.s+forward);if(Math.hypot(player.x-approach.x,player.z-approach.z)<2.8)target=Math.min(target,follow(forward,0,v.v,6.6,0,4.0));}
    target=incidentPace(v,target,h);
    const next=pace(v.v,target,h,v.spec.accel*.93,v.spec.brake*1.39),plan=(v.v+next)*.5*h,ds=Math.min(plan,Math.max(0,gap-7.5-(v.spec.L+a.spec.L-7.76)*.45+a.v*h));
    v.nextS=wrap(v.s+ds,c.total);v.nextV=h>0&&ds<plan?Math.min(next,ds/h):next;
   }
   for(const v of motorwayCars){v.braking=v.nextV<v.v-.54*h||v.incident>0;v.s=v.nextS;v.v=v.nextV;v.p=motorwayPosition(v.c,v.s);}
  }
 }
 function motorwayUpdate(dt,view,player,live){
  let animated=false;const b=D.bounds,R=touch?240:410;
  if(live)motorwayMotion(dt,player);
  for(const v of motorwayCars){
   const p=v.p,shown=v.s>20&&v.s<v.c.total-20&&p.x>=b[0]-45&&p.x<=b[2]+45&&p.z>=b[1]-45&&p.z<=b[3]+45&&(p.x-view.position.x)**2+(p.z-view.position.z)**2<=R*R;
   v.body.visible=shown;if(shown){npcModel.braking(v.body,v.braking,v.v,live?dt:0);v.body.position.set(p.x,p.y,p.z);v.body.rotation.y=forwardYaw(p.dx,p.dz);animated||=live&&v.v>.085;}
  }
  return animated;
 }
 function motorwayStatus(){
  const shown=motorwayCars.filter(v=>v.body.visible);
  return {tracks:motorwayTracks.length,count:motorwayCars.length,visible:shown.length,moving:shown.filter(v=>v.v>.5).length,visibleByDirection:{Madrid:shown.filter(v=>v.c.name==='Madrid').length,Valencia:shown.filter(v=>v.c.name==='Valencia').length},cars:shown.slice(0,24).map(v=>({id:v.key,direction:v.c.name,lane:v.c.lane,distance:v.s,speed:v.v,...v.p}))};
 }
