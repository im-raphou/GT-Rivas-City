/* Rivas Centro vehicle access. Mapped exterior W715737714 / W1079840267;
   connection below building is a route designed for the game, not a surveyed plan. */
const parkingBase=(()=>{
 const q=[[-52.05,-38.7],[-48.8,-41.77],[-42.07,-48.7],[-38.54,-52.34],[-34.29,-63.65],[-29,-71],[-20,-75],[-8,-76],[7,-71],[40,-60],[70,-50],[105,-38],[116,-34],[125,-30],[131.1,-28.1],[132.47,-28.60],[134.3,-33.5],[136.50,-39.84],[140.77,-51.30],[142.1,-55.15]];
 // Round the angular node-to-node bends at 1.4m max, preserving the surveyed approaches.
 const r=[q[0]];
 for(let i=1;i<q.length-1;i++){
  const p=q[i],a=q[i-1],b=q[i+1],A=Math.hypot(p[0]-a[0],p[1]-a[1]),B=Math.hypot(b[0]-p[0],b[1]-p[1]),d=Math.min(1.40,A*.34,B*.34);
  const x=[p[0]+(a[0]-p[0])*d/A,p[1]+(a[1]-p[1])*d/A],y=[p[0]+(b[0]-p[0])*d/B,p[1]+(b[1]-p[1])*d/B];
  for(let k=0;k<=4;k++){const t=k/4,u=1-t;r.push([u*u*x[0]+2*u*t*p[0]+t*t*y[0],u*u*x[1]+2*u*t*p[1]+t*t*y[1]]);}
 }
 r.push(q.at(-1));const dist=[0];for(let i=1;i<r.length;i++)dist.push(dist.at(-1)+Math.hypot(r[i][0]-r[i-1][0],r[i][1]-r[i-1][1]));
 const total=dist.at(-1),low=-4.95;
 function sample(s){
  s=Math.min(total,Math.max(0,s));let i=0;while(i+2<dist.length&&dist[i+1]<s)i++;
  const [x,z]=r[i],[a,b]=r[i+1],L=dist[i+1]-dist[i],t=(s-dist[i])/L;
  return {x:x+(a-x)*t,z:z+(b-z)*t,dx:(a-x)/L,dz:(b-z)/L};
 }
 // Precompute the immutable route segment scalars once; preserve original segment order and tie-breaking.
 const parkingRoute675=new Float64Array((r.length-1)*7);
 for(let i=0;i<r.length-1;i++){const [a,b]=r[i],[c,d]=r[i+1],L=dist[i+1]-dist[i];parkingRoute675.set([a,b,L,(c-a)/L,(d-b)/L,dist[i],i],i*7);}
 function near(x,z){
 let dd=Infinity,bt=0,bx=0,bz=0,bu=0,bv=0,bs=0;
 for(let i=0;i<parkingRoute675.length;i+=7){
 const a=parkingRoute675[i],b=parkingRoute675[i+1],L=parkingRoute675[i+2],u=parkingRoute675[i+3],v=parkingRoute675[i+4],t=Math.max(0,Math.min(L,(x-a)*u+(z-b)*v)),X=a+u*t,Z=b+v*t,ds=(x-X)**2+(z-Z)**2;
 if(ds<dd){dd=ds;bt=t;bx=X;bz=Z;bu=u;bv=v;bs=parkingRoute675[i+5];}
 }
 return dd===Infinity?null:{s:bs+bt,d:Math.sqrt(dd),side:(z-bz)*bu-(x-bx)*bv,dx:bu,dz:bv};
 }
 const west=near(...q[4]).s,east=near(...q[15]).s;
 const p0=heightAt(...q[0])+.04,p1=heightAt(...q.at(-1))+.045;
 // The last metres share the existing traffic ring: they are not a trench.
 // Depression begins beyond the outer edge, on the mall side only.
 const throat=6.9,westApron=8.1;
 function floor(s){
  const u=Math.min(1,Math.max(0,s/(west+10))),v=Math.min(1,Math.max(0,(total-s)/(total-east+11)));
  const smooth=t=>t*t*(3-2*t);
  const old=s<west+10?p0+(low-p0)*smooth(u):s>east-11?p1+(low-p1)*smooth(v):low;
  if(s<westApron+8.8){
   const p=sample(s),g=heightAt(p.x,p.z)+.037;
   return g+(old-g)*smooth(Math.max(0,Math.min(1,(s-westApron)/8.8)));
  }
  if(s<total-throat-7)return old;
  const p=sample(s),g=heightAt(p.x,p.z)+.037;
  return g+(old-g)*smooth(Math.max(0,Math.min(1,(total-throat-s)/7)));
 }
 function width(s){
  if(s>east-12){
   // Use almost the interior width at the mouth, without expanding onto the ring.
   const t=Math.max(0,Math.min(1,(s-total+6)/6));
   return 6.2+.22*t*t*(3-2*t);
  }
  if(s<west+12)return 5.25;
  return 6.30+10.20*Math.max(0,Math.min(1,(s-west-13)/13,(east-13-s)/13));
 }
 const E0=sample(0),E1=sample(total);
 function allowed(x,z,pad=0){const n=near(x,z);return n.d<=width(n.s)*.5-pad;}
 function under(n){return n.s>west-1&&n.s<east+.75;}
 const cuts=[];
 for(let s=1.6;s<total-1.6;s+=.9){
  if(s>=west+.35&&s<=east-.40)continue;
  const a=sample(s),b=sample(s+.90),y=floor(s);
  if(heightAt(a.x,a.z)-y>.06)cuts.push([[a.x,a.z],[b.x,b.z],width(s)*.5-.07]);
 }
 function transitions(x,z,layer,currentY,radius,from){
  if(x<-60||x>152||z<-95||z>-21)return null;
  const n=near(x,z),dx=from?x-from[0]:0,dz=from?z-from[1]:0;
  const toA=E0.dx*dx+E0.dz*dz,toB=E1.dx*dx+E1.dz*dz;
  const a=(x-E0.x)*E0.dx+(z-E0.z)*E0.dz,b=(x-E1.x)*E1.dx+(z-E1.z)*E1.dz;
  if(layer==='parking'){
   if(n.d>width(n.s)*.5-radius-.05)return null;
   const ground=heightAt(x,z),y=floor(n.s);
   if(((a<=.36&&n.s<2.1&&toA<0)||(b>=-.36&&n.s>total-2.1&&toB>0))&&Math.abs(ground-y)<.65)return {layer:'ground',y:ground,hit:null};
   return {layer:'parking',y,hit:n};
  }
  if(layer==='ground'){
   if(n.d<width(n.s)*.5-radius-.08&&((a>=-.17&&n.s<5.2&&toA>.0003)||(b<=.17&&n.s>total-5.2&&toB<-.0003))){
    const y=floor(n.s);if(Math.abs(currentY-y)<.80)return {layer:'parking',y,hit:n};
   }
  }
  return null;
 }
 return {q:r,dist,total,sample,near,allowed,floor,width,west,east,transitions,cuts,under,throat,westApron,eastSeam:sample(total-throat)};
})();
/* Reference-confirmed one-way west entry and split east entrance/exit,
   plus the mapped exit-only Fundición ramp. The interior connector is fictional. */
const parking=(()=>{
 const base=parkingBase,offset=base.total+2;
 // External axis rebuilt at the new marked Federico García Lorca location; interior approximate.
 // Plaza-side exit follows the yellow trace: along the grey facade, then a left-hand curve.
 const q0=[[40,-60],[49,-53],[63,-48],[79,-47],[91,-37],[98,-21],[99,-3],[98,12],[94,20],[90.8,29.3],[85.0,27.2],[79.8,25.05],[75.0,23.20],[72.0,23.23],[69.65,24.59],[68.15,27.06],[68.16,30.50],[69.80,34.65],[71.04,38.67],[72.28,41.60]],q=[q0[0]];
 for(let i=1;i<q0.length-1;i++){
  const [x,z]=q0[i],[a,b]=q0[i-1],[c,d]=q0[i+1],A=Math.hypot(x-a,z-b),B=Math.hypot(x-c,z-d),p=Math.min(A*.29,B*.29,2.4);
  const a0=x+(a-x)*p/A,b0=z+(b-z)*p/A,a1=x+(c-x)*p/B,b1=z+(d-z)*p/B;
  for(let j=0;j<=4;j++){const f=j/4,g=1-f;q.push([g*g*a0+2*f*g*x+f*f*a1,g*g*b0+2*f*g*z+f*f*b1]);}
 }
 q.push(q0.at(-1));const dist=[0];
 for(let i=1;i<q.length;i++)dist.push(dist.at(-1)+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]));
 const total=dist.at(-1),branchWidth=3.92;
 function branchSample(s){
  s=Math.min(total,Math.max(0,s));let i=0;while(i+2<dist.length&&dist[i+1]<s)i++;
  const [x,z]=q[i],[a,b]=q[i+1],L=dist[i+1]-dist[i],t=(s-dist[i])/L;
  return {x:x+(a-x)*t,z:z+(b-z)*t,dx:(a-x)/L,dz:(b-z)/L};
 }
 function branchNear(x,z){
  let best=null,dd=Infinity;
  for(let i=0;i<q.length-1;i++){
   const [a,b]=q[i],[c,d]=q[i+1],L=dist[i+1]-dist[i],u=(c-a)/L,v=(d-b)/L;
   const t=Math.max(0,Math.min(L,(x-a)*u+(z-b)*v)),X=a+u*t,Z=b+v*t,ds=(x-X)**2+(z-Z)**2;
   if(ds<dd){dd=ds;best={s:dist[i]+t,d:Math.sqrt(ds),side:(z-Z)*u-(x-X)*v,dx:u,dz:v};}
  }
  return best;
 }
 const branchPortal=branchNear(...q0[9]).s,connection=base.near(...q0[0]).s;
 const p0=base.floor(connection),p1=heightAt(...q0.at(-1))+.045;
 function branchFloor(s){
  const t=Math.max(0,Math.min(1,(s-branchPortal+7)/(total-branchPortal+7)));return p0+(p1-p0)*t*t*(3-2*t);
 }
 const branchWidthAt=s=>branchWidth+5.0*Math.max(0,Math.min(1,.35+s/7,(branchPortal-2-s)/26))+.93*Math.max(0,1-Math.abs(s-(branchPortal+20))/17);
 const branch={sample:branchSample,near:branchNear,floor:branchFloor,width:branchWidthAt,total,portal:branchPortal,join:10.0};
 const E0=base.sample(0),E1=base.sample(base.total),E2=branchSample(total),cut=[...base.cuts];
 // Remove the mistaken north façade spur and use the newly marked point instead.
 const civicExit=true;
 if(civicExit)for(let s=branchPortal-1;s<total-1.6;s+=1.1){
  const a=branchSample(s),b=branchSample(s+1.1);
  if(heightAt(a.x,a.z)-branchFloor(s)>.06)cut.push([[a.x,a.z],[b.x,b.z],branchWidth*.5-.09]);
 }
const stations=[...new Set([0,base.westApron,base.total,base.total-base.throat,base.west,base.east,...Array.from({length:Math.ceil(base.total/.68)},(_,i)=>i*.68)])].sort((a,b)=>a-b);
const branchStations=[...new Set([0,branchPortal,total,...Array.from({length:Math.ceil(total/.68)},(_,i)=>i*.68)])].sort((a,b)=>a-b);
 const apertures=[];
 function deck(s,v){const q=base.sample(s);return [q.x-q.dz*v,q.z+q.dx*v];}
 for(let i=1;i<stations.length;i++){
  const a=stations[i-1],b=stations[i],m=(a+b)*.5,p=deck(m,0);
  if(m>base.west&&m<base.east||heightAt(...p)-base.floor(m)<.035)continue;
  const w=base.width(a)*.5-.018,v=base.width(b)*.5-.018;
  apertures.push([deck(a,-w),deck(b,-v),deck(b,v),deck(a,w)]);
 }
 if(civicExit){
  const bd=(s,v)=>{const a=branchSample(s);return [a.x-a.dz*v,a.z+a.dx*v];};
  for(let i=1;i<branchStations.length;i++){
   const a=branchStations[i-1],b=branchStations[i],m=(a+b)*.5,p=bd(m,0),w=branchWidthAt(a)*.5-.025,v=branchWidthAt(b)*.5-.025;
   if(m<branchPortal-.32||m>total-.12)continue;
   apertures.push([bd(a,-w),bd(b,-v),bd(b,v),bd(a,w)]);
  }
 }
 function isCut(x,z,margin=0){
  if(x<-57-margin||x>149+margin||z<-89-margin||z>47+margin)return false;
  const n=near(x,z);
  if(n.s>base.west+.32&&n.s<base.east-.28||n.branch&&n.s-offset<branchPortal-.30||n.d>width(n.s)*.5+margin)return false;
  if(n.branch)return n.s-offset>=branchPortal-.32&&n.s-offset<=total-.12;
  const a=sample(n.s);return heightAt(a.x,a.z)-floor(n.s)>.023;
 }
 function near(x,z){
  const a=base.near(x,z);
  if(!civicExit||x<30||x>111||z>47||z<-71)return a;
  const b=branchNear(x,z);
  return b.d-branchWidthAt(b.s)*.5<a.d-base.width(a.s)*.5?{...b,s:b.s+offset,branch:true}:a;
 }
 const sample=s=>s>=offset?branchSample(s-offset):base.sample(s),floor=s=>s>=offset?branchFloor(s-offset):base.floor(s),width=s=>s>=offset?branchWidthAt(s-offset):base.width(s);
 const allowed=(x,z,pad=0)=>{const a=near(x,z);return a.d<=width(a.s)*.5-pad;};
 const under=n=>n.s>=offset?n.s-offset<branchPortal+.6:base.under(n);
 function blockedWrong(x,z,dx,dz,radius){
  if(radius<.55||x<-60||x>153||z<-90||z>46)return false;
  const n=near(x,z);
  if(n.d>width(n.s)*.5-radius-.05)return false;
  if(n.branch)return n.s-offset>total-4&&(E2.dx*dx+E2.dz*dz)<-.0003;
  return n.s>base.total-4&&n.side>.30&&(E1.dx*dx+E1.dz*dz)<-.0003;
 }
 function transitions(x,z,layer,currentY,radius,from){
  if(x<-60||x>152||z<-93||z>47)return null;
  const n=near(x,z),dx=from?x-from[0]:0,dz=from?z-from[1]:0,veh=radius>=.55;
  const a=(x-E0.x)*E0.dx+(z-E0.z)*E0.dz,b=(x-E1.x)*E1.dx+(z-E1.z)*E1.dz,c=(x-E2.x)*E2.dx+(z-E2.z)*E2.dz;
  const da=E0.dx*dx+E0.dz*dz,db=E1.dx*dx+E1.dz*dz,dc=E2.dx*dx+E2.dz*dz;
  const cap=width(n.s)*.5-radius-.05,y=floor(n.s);
  if(layer==='parking'){
   if(n.d>cap)return null;
   const ground=heightAt(x,z);
   const exitA=!veh&&n.s<2.1&&a<=.36&&da<0;
   const exitB=!n.branch&&n.s>base.total-2.1&&b>=-.36&&db>0&&(!veh||n.side>-.30);
   const exitC=!!n.branch&&n.s-offset>total-2.1&&c>=-.36&&dc>0;
   if((exitA||exitB||exitC)&&Math.abs(ground-y)<.65)return {layer:'ground',y:ground,hit:null};
   if(veh&&((n.s<2.1&&a<-.45&&da<0)||(!n.branch&&n.s>base.total-2.1&&b>.45&&db>0&&n.side<=-.30)))return null;
   return {layer:'parking',y,hit:n};
  }
  // Keep the original legal lane alignment when acquiring the east ramp.
  // The added mouth width is steering clearance, not an earlier lane handover.
  const acquireCap=veh&&!n.branch&&n.s>base.total-5.2?Math.min(cap,3.10-radius-.05):cap;
  if(layer!=='ground'||n.d>acquireCap||Math.abs(currentY-y)>=.80)return null;
  const enterA=n.s<5.2&&a>=-.17&&da>.0003;
  const enterB=!n.branch&&n.s>base.total-5.2&&b<=.17&&db<-.0003&&(!veh||n.side<.30);
  const enterC=!veh&&!!n.branch&&n.s-offset>total-5.2&&c<=.17&&dc<-.0003;
  return enterA||enterB||enterC?{layer:'parking',y,hit:n}:null;
 }
 function branchApron(x,z){
 const c=(x-E2.x)*E2.dx+(z-E2.z)*E2.dz,side=(z-E2.z)*E2.dx-(x-E2.x)*E2.dz;
 if(!civicExit||c<-2.5||c>2.5||Math.abs(side)>branch.width(total)*.5-.07)return null;
 const n=branchNear(x,z),g=heightAt(x,z),t=Math.max(0,Math.min(1,c/2.5)),y=c<0?branch.floor(n.s):branch.floor(total)*(1-t)+(g+.034)*t;
 return {y,c,side};
 }
 return {...base,sample,near,allowed,floor,width,transitions,cuts:cut,under,legs:{branch},offset,blockedWrong,civicExit,isCut,stations,branchStations,apertures,branchApron};
})();
