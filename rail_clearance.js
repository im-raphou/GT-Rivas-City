/* Screened roadside barriers: no guard rail inside a travel lane or across a merge. */
const railAudit={shifted:0,skipped:0,kept:0,generated:0,points:[]};
const corridorRows=[];
function addCorridors(q,half,type,id){
 for(let i=1;i<q.length;i++){
  const a=q[i-1],b=q[i],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
  if(l<.10)continue;
  corridorRows.push({a,b,dx:dx/l,dz:dz/l,l,half,type,id,x0:Math.min(a[0],b[0])-half-5,x1:Math.max(a[0],b[0])+half+5,z0:Math.min(a[1],b[1])-half-5,z1:Math.max(a[1],b[1])+half+5});
 }
}
for(const [id,q,n,isRamp] of D.motorways||[])addCorridors(q,n*1.74+(isRamp?.79:1.75),'motor',id);
for(const [g,arr] of Object.entries(D.oeste??{}))if(g!=='westTie')for(const [id,q,n] of arr)addCorridors(q,n*1.63+.58,'ramp',id);
function nearCorridors(x,z,m=0){
 let out=[];
 for(const a of corridorRows){
  if(x<a.x0||x>a.x1||z<a.z0||z>a.z1)continue;
  const u=(x-a.a[0])*a.dx+(z-a.a[1])*a.dz;
  if(u<-.31||u>a.l+.31)continue;
  const v=(z-a.a[1])*a.dx-(x-a.a[0])*a.dz;
  if(Math.abs(v)<a.half+m)out.push([a,u,v]);
 }
 return out;
}
function railSegment(A,B){
 const tests=(a,b)=>Array.from({length:7},(_,i)=>[mixR(a[0],b[0],i/6),mixR(a[1],b[1],i/6)]);
 const pts=tests(A,B),all=pts.flatMap(([x,z])=>nearCorridors(x,z,.22));
 if(!all.length)return [A,B];
 const middle=pts[3],source=nearCorridors(...middle,.22)[0]??all.sort((a,b)=>Math.abs(a[2])-Math.abs(b[2]))[0];
 const [a,u,v]=source,side=Math.sign(v)||1;
 for(const k of [.52,.75,.98,1.26]){
  const off=(a.half+k-Math.abs(v))*side;
  if(Math.abs(off)>3.10)continue;
  const move=p=>[p[0]-a.dz*off,p[1]+a.dx*off],U=move(A),V=move(B);
  if(tests(U,V).every(([x,z])=>!nearCorridors(x,z,.26).length)){railAudit.shifted++;return [U,V];}
 }
 railAudit.skipped++;return null;
}
function auditRail(A,B,generated=false){
 railAudit[generated?'generated':'kept']++;for(let i=0;i<5;i++)railAudit.points.push([mixR(A[0],B[0],i*.25),mixR(A[1],B[1],i*.25)]);
}
