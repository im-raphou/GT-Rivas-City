const AmbientTraffic=(()=>{
 const circuits=TRAFFIC||[],vehicles=[];
 let enabled=true,lastNight=null;
 const wrap=(u,t)=>((u%t)+t)%t;
 function curve(c,d){
  const u=wrap(d,c.total),p=c.points,l=c.s;let i=0,j=l.length-1;
  while(i+1<j){const m=(i+j)>>1;if(l[m]<=u)i=m;else j=m;}
  const f=(u-l[i])/(l[i+1]-l[i]);return [mixR(p[i][0],p[i+1][0],f),mixR(p[i][1],p[i+1][1],f)];
 }
 function position(c,d,offset=1.38){
  const p=curve(c,d),before=curve(c,d-2.2),after=curve(c,d+2.2);
  const a=after[0]-before[0],b=after[1]-before[1],L=Math.hypot(a,b)||1;
  const dx=a/L,dz=b/L,x=p[0]-dz*offset,z=p[1]+dx*offset;
  return {x,z,dx,dz,y:heightAt(x,z)};
 }
 // Nominal simulator targets by OSM class, not posted limits (km/h).
 const classKmh={living_street:16,service:17,unclassified:29,residential:29,tertiary:35,secondary:43,primary:46};
 const edgeKey=(a,b)=>{const u=a.join(','),v=b.join(',');return u<v?u+'|'+v:v+'|'+u;};
 const mappedClass=new Map();
 for(const [q,,kind] of D.r||[])if(classKmh[kind])for(let i=1;i<q.length;i++)mappedClass.set(edgeKey(q[i-1],q[i]),kind);
 const pace=(actual,target,dt,accel,brake)=>actual+Math.max(-brake*dt,Math.min(accel*dt,target-actual));
 function follow(gap,leader,actual,stand,time,comfortable){
  const closing=Math.max(0,actual-leader),desired=stand+leader*time+closing*.35;
  return Math.sqrt(Math.max(0,leader*leader+2*comfortable*(gap-desired)));
 }
 function streetSegment(c,u){let l=0,h=c.s.length-1;u=wrap(u,c.total);while(l+1<h){const m=(l+h)>>1;if(c.s[m]<=u)l=m;else h=m;}return l;}
 function prepareStreet(c){
  c.kind=c.points.slice(1).map((b,j)=>mappedClass.get(edgeKey(c.points[j],b))||'unclassified');c.limit=c.kind.map(k=>classKmh[k]/3.6);c.turns=[];
  for(let i=0;i<c.s.length-1;i++){
   const u=c.s[i],a=curve(c,u-4),b=curve(c,u),d=curve(c,u+4),v=[b[0]-a[0],b[1]-a[1]],w=[d[0]-b[0],d[1]-b[1]],norm=Math.hypot(...v)*Math.hypot(...w);
   if(norm<.2)continue;const theta=Math.acos(Math.max(-1,Math.min(1,(v[0]*w[0]+v[1]*w[1])/norm)));
   if(theta>.16)c.turns.push([u,Math.max(3,Math.min(12.5,Math.sqrt(4.5/theta)))]);
  }
 }
 function streetTarget(v){
  const c=v.c,i=streetSegment(c,v.s),bias=v.bias*v.spec.pace;let top=c.limit[i]*bias;
  for(let j=1;j<=c.limit.length;j++){const k=(i+j)%c.limit.length,d=wrap(c.s[k]-v.s,c.total);if(d>45)break;top=Math.min(top,Math.sqrt((c.limit[k]*bias)**2+2*2.35*d));}
  for(const [at,cap] of c.turns){const f=wrap(at-v.s,c.total);if(f<45||f>c.total-2.5)top=Math.min(top,Math.sqrt(cap*cap+2*2.35*Math.max(0,(f>c.total-2.5?0:f)-1.5)));}
  return top;
 }
 function setupElectrodo(c){
  if(c.name!=='PLAZA')return null;
  const [begin,end,raw]=electrodoBranch,from=c.s[begin],to=c.s[end];
  if(!c.points[begin]?.every((x,i)=>x===raw[0][i])||!c.points[end]?.every((x,i)=>x===raw.at(-1)[i]))return null;
  // Extend geometry at both ends for continuous heading without extending the detour.
  const path={points:[...c.points.slice(begin-3,begin),...raw,...c.points.slice(end+1,end+4)],s:[0]};
  for(let i=1;i<path.points.length;i++)path.s.push(path.s.at(-1)+projected(path.points[i-1],path.points[i]));
  path.total=path.s.at(-1);prepareStreet(path);
  return {path,start:path.s[3],finish:path.s[2+raw.length],from,to,reserved:null,used:0};
 }
 function branchPose(b,s){
  const u=Math.max(b.start,Math.min(b.finish,s)),p=position(b.path,u);
  const a=u-b.start,z=b.finish-u,f=Math.min(1,Math.min(a,z)/3);
  if(f>=1)return p;
  const q=position(b.main,a<z?b.from+a:b.to-z),t=f*f*(3-2*f);
  const dx=mixR(q.dx,p.dx,t),dz=mixR(q.dz,p.dz,t),n=Math.hypot(dx,dz)||1;
  const x=mixR(q.x,p.x,t),w=mixR(q.z,p.z,t);
  return {x,z:w,dx:dx/n,dz:dz/n,y:heightAt(x,w)};
 }
 function closeInLane(p,other,radius=2.65){
  return Math.abs(p.y-other.y)<1.9&&(p.x-other.x)**2+(p.z-other.z)**2<radius*radius;
 }
 function mainBlocked(c,b,actor){
  for(let i=8;i<=37;i+=2.6)if(closeInLane(position(c,b.from+i),actor,2.1)){
   // A vehicle straddling a fork blocks both routes; don't send the pilot into it.
   for(let j=0;j<=41;j+=2.6)if(closeInLane(branchPose(b,b.start+j),actor,3.8))return false;
   return true;
  }
  return false;
 }
 function nearestMain(v,cars){
  const c=v.c;let ahead=null,d=c.total;
  for(const a of cars)if(a!==v&&a.c===c&&a.branchS==null){
   const f=wrap(a.s-v.s,c.total);
   if(f<d){d=f;ahead=a;}
  }
  return [ahead,d];
 }
 function mergeClear(c,b,activeCars,actor){
  if(activeCars.some(a=>a.c===c&&a.branchS==null&&(wrap(b.to-a.s,c.total)<29||wrap(a.s-b.to,c.total)<17)))return false;
  for(let i=-11;i<14;i+=2.5)if(closeInLane(position(c,b.to+i),actor,3.5))return false;
  return true;
 }
 function branchMotion(v,activeCars,player,h){
  const b=v.c.detour,u=v.branchS,p=v.p,c=v.c,dist=b.finish-u;
  const hold=b.finish-9.2;
  if(!b.reserved&&dist<21&&mergeClear(c,b,activeCars,player))b.reserved=v;
  let cap=b.reserved===v?6.3:Math.min(6.3,Math.sqrt(Math.max(0,(hold-u)*4.5)));
  for(const [at,vmax] of b.path.turns){
   const delta=at-u;
   if(delta<22&&delta> -2.3)cap=Math.min(cap,Math.sqrt(vmax*vmax+3.9*Math.max(0,delta-1.6)));
  }
  let stop=Infinity;
  for(let i=2;i<=Math.min(24,dist+1);i+=1.3)if(closeInLane(branchPose(b,u+i),player,2.45)){stop=i;break;}
  if(stop<Infinity)cap=Math.min(cap,follow(stop,0,v.v,5.25,0,2.65));
  cap=incidentPace(v,cap,h);
  const next=pace(v.v,cap,h,v.spec.accel,v.spec.brake);
  const ds=Math.max(0,Math.min((v.v+next)*.5*h,b.reserved===v?Infinity:hold-u,stop-4.1));
  v.nextS=v.s;v.nextV=Math.min(next,ds/h);
  if(u+ds>=b.finish){
   v.nextS=wrap(b.to+u+ds-b.finish,c.total);v.nextBranch=null;v.finishing=true;
  }else v.nextBranch=u+ds;
 }
 function streetMotion(dt,activeCars,player){
  const n=Math.max(1,Math.ceil(dt/.05)),h=dt/n;
  for(let k=0;k<n;k++){
   for(const v of activeCars){
    const c=v.c,p=v.p,b=c.detour,spec=v.spec;
    v.nextBranch=v.branchS??null;
    if(v.branchS!=null){branchMotion(v,activeCars,player,h);continue;}
    const [a,gap]=b?nearestMain(v,activeCars):[v.ahead,wrap(v.ahead.s-v.s,c.total)];
    let target=Math.min(streetTarget(v),a?follow(gap,a.v,v.v,6.65+(spec.L+a.spec.L-7.76)*.42,spec.gap,2.4):Infinity);
    const dx=player.x-p.x,dz=player.z-p.z,forward=dx*p.dx+dz*p.dz,side=Math.abs(-dx*p.dz+dz*p.dx);
    if(Math.abs(player.y-p.y)<2.05&&forward>0&&forward<35&&side<2.35){const approach=position(c,v.s+forward);if(Math.hypot(player.x-approach.x,player.z-approach.z)<2.9)target=Math.min(target,follow(forward,0,v.v,5.25,0,2.65));}
    let line=Infinity;
    if(b?.reserved&&b.reserved!==v){
     const dist=wrap(b.to-v.s,c.total);
     if(dist<50){line=Math.max(0,dist-9.2);target=Math.min(target,Math.sqrt(4.5*line));}
    }
    target=incidentPace(v,target,h);
    const next=pace(v.v,target,h,spec.accel,spec.brake),plan=(v.v+next)*.5*h;
    const ds=Math.min(plan,line,a?Math.max(0,gap-(5.3+(spec.L+a.spec.L-7.76)*.42)+a.v*h):Infinity);
    v.nextS=wrap(v.s+ds,c.total);v.nextV=h>0&&ds<plan?Math.min(next,ds/h):next;
    if(v.pilot&&ds>0&&b){
     const left=wrap(b.from-v.s,c.total);
     if(left<=ds&&mainBlocked(c,b,player)){
      v.nextS=b.from;v.nextBranch=b.start+ds-left;b.used++;
     }
    }
   }
   for(const v of activeCars){
    v.braking=v.nextV<v.v-.45*h||v.incident>0;v.s=v.nextS;v.v=v.nextV;v.branchS=v.nextBranch;
    v.p=v.branchS!=null?branchPose(v.c.detour,v.branchS):position(v.c,v.s);
    if(v.finishing){v.c.detour.reserved=null;v.finishing=false;}
   }
  }
 }
 const makeBody=npcModel.create;
 for(let r=0;r<circuits.length;r++){
  const c=circuits[r];c.s=[0];for(let i=1;i<c.points.length;i++)c.s.push(c.s.at(-1)+projected(c.points[i-1],c.points[i]));
  c.total=c.s.at(-1);prepareStreet(c);const ring=[];
  c.detour=setupElectrodo(c);if(c.detour)c.detour.main=c;
  const xs=c.points.map(p=>p[0]),zs=c.points.map(p=>p[1]);c.box=[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)];
  const count=Number.isInteger(c.count)?Math.max(3,Math.min(12,c.count)):6+r%2;
  for(let i=0;i<count;i++){
   const distance=c.total*(i+(r===0?.34:.24))/(count+.13);
   const p=position(c,distance),body=makeBody(r*8+i);
   const v={c,s:distance,v:0,bias:[.79,.88,.92,.84,.96,.89,.93][(i+r)%7],p,body,spec:body.userData.npc,braking:false,pilot:i===0&&!!c.detour,branchS:null};
   vehicles.push(v);ring.push(v);
  }
  for(let i=0;i<ring.length;i++)ring[i].ahead=ring[(i+1)%ring.length];
 }
 /*A3_TRAFFIC*/
 function toggle(flag){
  enabled=flag;if(!flag)for(const v of vehicles)v.body.visible=false;
  return enabled;
 }
 function status(){return {on:enabled,circuits:circuits.length,a3:motorwayStatus(),count:vehicles.length,visible:vehicles.filter(v=>v.body.visible).length,moving:vehicles.filter(v=>v.v>.5&&v.body.visible).length};}
 function nearDistrict(c,x,z){return x>=c.box[0]-300&&x<=c.box[2]+300&&z>=c.box[1]-300&&z<=c.box[3]+300;}
 function update(dt,view,player,options={}){
  if(!enabled)return false;
  const live=options.live!==false,shown=options.night;
  if(shown!==lastNight){npcModel.lights(shown);lastNight=shown;}
  let drawn=motorwayUpdate(dt,view,player,live);
  const circleLimit=(touch?165:290)**2;
  const city=vehicles.filter(v=>!v.motor&&nearDistrict(v.c,view.position.x,view.position.z));
  for(const v of vehicles)if(!v.motor)v.body.visible=false;
  if(live)streetMotion(dt,city,player);
  for(const v of city){
   const p=v.p,res=(p.x-view.position.x)**2+(p.z-view.position.z)**2<=circleLimit;
   v.body.visible=res;
   if(res){npcModel.braking(v.body,v.braking);v.body.position.set(p.x,p.y,p.z);v.body.rotation.y=forwardYaw(p.dx,p.dz);drawn||=live&&v.v>.085;}
  }
  return drawn;
 }
 // The same hull used for impact and for leaving an existing overlap.
 function contact(x,y,z,heading){
  if(!enabled)return {depth:0,x:0,z:0};
  const u=[-Math.sin(heading),-Math.cos(heading)],v=[-u[1],u[0]];
  let best={depth:0,x:0,z:0};
  for(const a of vehicles){
   const p=a.p,s=a.spec;
   if(!a.body.visible||y-p.y>s.H+.22||p.y-y>1.65||Math.abs(x-p.x)>5||Math.abs(z-p.z)>5)continue;
   const d=[x-p.x,z-p.z],f=[p.dx,p.dz],h=[-f[1],f[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
   let gap=99,dx=0,dz=0;
   for(const axis of [u,v,f,h]){
    const q=dot(d,axis),depth=(s.L*.436)*Math.abs(dot(f,axis))+(s.W*.446)*Math.abs(dot(h,axis))+1.36*Math.abs(dot(u,axis))+.73*Math.abs(dot(v,axis))-Math.abs(q);
    if(depth<gap){gap=depth;const k=q<0?-1:1;dx=axis[0]*k;dz=axis[1]*k;}
    if(gap<=0)break;
   }
   if(gap>best.depth)best={depth:gap,x:dx,z:dz,vehicle:a};
  }
  return best;
 }
 function impact(car,inward){
  if(!car||inward<.7||car.incident>0)return;
  car.incident=.34+.32*Math.min(inward/13,1);
  car.v*=Math.max(.24,1-inward*.052);
 }
 function incidentPace(car,target,dt){
  if(!car.incident)return target;
  car.incident=Math.max(0,car.incident-dt);
  return target*(1-Math.min(.85,car.incident*2.7));
 }
 function blocksPoint(x,y,z){
  return contact(x,y,z,0).depth>.001;
 }

 return {toggle,status,update,blocksPoint,contact,impact};
})();
