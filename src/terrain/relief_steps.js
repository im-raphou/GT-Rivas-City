/* Local breaks following the actual retaining-wall path at Fundición and the
 mapped low fence/upper walkway along the service courtyard, never random cliffs.
 The IGN grid is the base. Narrow transition widths are interpreted from aerials. */
const breaks=[];
function terrainEdge(a,b,high,cut,reach,onset=0){
 const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);
 if(L<.3)return;
 breaks.push({a,b,dx:dx/L,dz:dz/L,L,high,cut,reach,onset,left:Math.min(a[0],b[0])-reach,right:Math.max(a[0],b[0])+reach,top:Math.min(a[1],b[1])-reach,bottom:Math.max(a[1],b[1])+reach});
}
const funda=D.interchange.retaining;
terrainEdge(funda[0],funda[1],1,1.42,5.6);
terrainEdge(funda[1],funda[2],1,1.18,4.0);
terrainEdge(funda[2],funda[3],1,1.42,5.1);
function terrainBreak(x,z){
 let delta=0;
 for(const e of breaks){
  if(x<e.left||x>e.right||z<e.top||z>e.bottom)continue;
  const u=(x-e.a[0])*e.dx+(z-e.a[1])*e.dz,v=((z-e.a[1])*e.dx-(x-e.a[0])*e.dz)*e.high;
  if(u<-.50||u>e.L+.50||Math.abs(v)>e.reach)continue;
  const end=Math.min(1,(u+.5)/1.52,(e.L+.50-u)/1.52), rel=Math.min(1,Math.abs(v)/.32),fall=1-Math.max(0,(Math.abs(v)-.32)/(e.reach-.32));
  const amount=e.cut*.5*Math.sign(v)*rel*fall*end;
  if(Math.abs(amount)>Math.abs(delta))delta=amount;
 }
 return delta;
}
const sportGrades=(D.sportGrades||[]).map(([id,q,y,margin])=>({id,q,y,margin,left:Math.min(...q.map(a=>a[0]))-margin,right:Math.max(...q.map(a=>a[0]))+margin,top:Math.min(...q.map(a=>a[1]))-margin,bottom:Math.max(...q.map(a=>a[1]))+margin}));
// Outside the combined bounds, every original polygon would be rejected.
const sportBounds561=sportGrades.reduce((b,p)=>[Math.min(b[0],p.left),Math.min(b[1],p.top),Math.max(b[2],p.right),Math.max(b[3],p.bottom)],[Infinity,Infinity,-Infinity,-Infinity]);
function sportGrade(x,z){
 if(x<sportBounds561[0]||x>sportBounds561[2]||z<sportBounds561[1]||z>sportBounds561[3])return 0;
 let amount=0;
 for(const p of sportGrades){
  if(x<p.left||x>p.right||z<p.top||z>p.bottom)continue;
  let isInside=false,min=10000;
  for(let i=0,j=p.q.length-1;i<p.q.length;j=i++){
   const [a,b]=p.q[j],[c,d]=p.q[i];
   if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)isInside=!isInside;
   const dx=c-a,dz=d-b,t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)));
   const rr=(x-a-t*dx)**2+(z-b-t*dz)**2;if(rr<min)min=rr;
  }
  if(isInside)return p.y-baseHeight(x,z);
  if(min<p.margin*p.margin){
   const f=Math.max(0,(1-Math.sqrt(min)/p.margin))**1.65,val=(p.y-baseHeight(x,z))*f;
   if(Math.abs(val)>Math.abs(amount))amount=val;
  }
 }
 return amount;
}
