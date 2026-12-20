/* PI-03 · six cadastral/OSM footprints, preliminary Pablo Iglesias typology.
   Galleries and crown forms are a family-level interpretation, not surveyed
   elevations. See pruebas/PABLO-PI03.md; no addresses or doorways inferred. */
const pabloPi03Mass=(()=>{
 const defs=[
  ['669292055',1,5,0xc18975,[[.073,.226],[.304,.454],[.560,.749],[.808,.941]]],
  ['669292056',2,0,0xbc826e,[[.078,.255],[.348,.485],[.563,.713],[.803,.936]]],
  ['669292057',5,1,0xb47c6d,[[.106,.267],[.327,.478],[.605,.762],[.821,.949]]],
  ['669292058',2,0,0xbe8471,[[.067,.247],[.325,.473],[.548,.724],[.781,.928]]],
  ['669292059',1,5,0xbd8974,[[.105,.368],[.584,.859]]],
  ['669292060',5,1,0xb87766,[[.154,.395],[.615,.893]]],
 ];
 const chunks=new Map(),reports=[];
 const roof=0xa68c7f,base=0xa27062,plaster=0xc6b59e,steel=0x9d9f96;
 const recess=0x775347,lining=0x816c5c,glass=0x587079,blind=0xa3967d,dark=0x6a534b;
 const winding=p=>Math.sign(p.reduce((a,[x,z],i)=>{const [u,v]=p[(i+1)%p.length];return a+x*v-z*u;},0))||1;
 function edge(p,i){
  const a=p[i],b=p[(i+1)%p.length],L=projected(a,b),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L,s=winding(p);
  return {a,b,L,dx,dz,nx:dz*s,nz:-dx*s};
 }
 function emit(col,p){
  if(!chunks.has(col))chunks.set(col,[]);
  chunks.get(col).push(...p.flat());
 }
 function face(col,A,B,C,D,nx,ny,nz){
  const u=B.map((v,i)=>v-A[i]),v=C.map((v,i)=>v-A[i]);
  if((u[1]*v[2]-u[2]*v[1])*nx+(u[2]*v[0]-u[0]*v[2])*ny+(u[0]*v[1]-u[1]*v[0])*nz<0)emit(col,[D,C,B,D,B,A]);
  else emit(col,[A,B,C,A,C,D]);
 }
 function flat(p,y,col){
  const xy=p.map(a=>new T.Vector2(...a));
  for(const ids of T.ShapeUtils.triangulateShape(xy,[])){
   const [a,b,c]=ids.map(i=>p[i]);
   if((b[0]-a[0])*(c[1]-a[1])>(b[1]-a[1])*(c[0]-a[0]))ids.reverse();
   emit(col,ids.map(i=>[p[i][0],y,p[i][1]]));
  }
 }
 function wall(e,low,top,col){
  const [x,z]=e.a,[u,v]=e.b,[a,b]=typeof low==='function'?[low(e.a),low(e.b)]:[low,low];
  face(col,[x,a,z],[u,b,v],[u,top,v],[x,top,z],e.nx,0,e.nz);
 }
 function tier(q,e,a,b,inset,depth){
  const p=[localPt(e,a,-inset),localPt(e,b,-inset),localPt(e,b,-inset-depth),localPt(e,a,-inset-depth)];
  return p.every((v,i)=>Array.from({length:11},(_,n)=>n/10).every(t=>{
   const w=p[(i+1)%p.length];
   return fundInside(mixR(v[0],w[0],t),mixR(v[1],w[1],t),q);
  }))?p:null;
 }
 for(const [id,front,back,color,tiers] of defs){
  const row=D.b.find(b=>b[3]===id);if(!row)continue;
  const [q]=row,k=datumOf(q),Y=k.cy;
  const levels=Number(D.coreFacade?.[id]?.[0]||row[5]);
  if(!(levels>0))continue;
  const view=edge(q,front),rear=edge(q,back),L=view.L,short=L<22;
  const deck=Y+7.82,upper=Y+levels*2.88+.20,ledge=Y+5.23;
  const s=Math.min(.87,.037*L),t=L-s,depth=short?.88:1.04;
  const low=p=>Math.min(Y-.39,heightAt(...p)-.30);
  function piece(e,u,h,n,w,hh,d,c){if(w>.012&&hh>.012)edgeBox(c,e,u,h,n,w,hh,d);}
  const band=(a,b,h,hh,n,c,d)=>piece(view,(a+b)*.5,h,n,b-a,hh,d,c);
  const local=(u,n,y)=>{const [a,b]=localPt(view,u,n);return [a,y,b];};
  function opening(e,u,y,w,shutter=false){
   piece(e,u,y,.046,w+.08,1.08,.085,dark);
   piece(e,u,y,.095,w-.04,.98,.050,shutter?blind:glass);
   piece(e,u,y,.132,.029,1.05,.045,plaster);
   piece(e,u,y-.547,.131,w+.104,.062,.157,plaster);
   if(shutter)for(let f=-.36;f<.47;f+=.094)piece(e,u,y+f,.129,w-.06,.010,.025,lining);
  }
  for(let i=0;i<q.length;i++){
   const e=edge(q,i);if(e.L<.015)continue;
   if(i!==front){
    wall(e,low,deck,color);
    if(i===back){
     for(const h of [2.67,5.25])piece(e,e.L*.5,Y+h,0,e.L-.036,.087,.131,plaster);
     const rhythm=short?4:8;
     for(let j=0;j<rhythm;j++)for(const h of [3.81,6.45])
      opening(rear,(j+.51)*rear.L/rhythm,Y+h,j%3===0?1.04:.75,(j+(h>5?1:0))%4===0);
    }
    continue;
   }
   wall(e,low,ledge,color);
   face(recess,local(s,-depth,ledge),local(t,-depth,ledge),local(t,-depth,deck),local(s,-depth,deck),view.nx,0,view.nz);
   face(lining,local(s,0,deck),local(t,0,deck),local(t,-depth,deck),local(s,-depth,deck),0,-1,0);
   face(color,local(0,0,ledge),local(s,0,ledge),local(s,0,deck),local(0,0,deck),view.nx,0,view.nz);
   face(color,local(t,0,ledge),local(L,0,ledge),local(L,0,deck),local(t,0,deck),view.nx,0,view.nz);
   for(const [u,sign] of [[s,1],[t,-1]])face(base,local(u,0,ledge),local(u,-depth,ledge),local(u,-depth,deck),local(u,0,deck),view.dx*sign,0,view.dz*sign);
   for(const y of [Y+2.60,ledge,deck])band(.015,L-.015,y,.101,0,plaster,.18);
   const bays=short?2:4;
   for(let j=0;j<=bays;j++){
    const u=s+(t-s)*j/bays;
    band(u-.066,u+.066,(ledge+deck)*.5,deck-ledge,-.018,plaster,.172);
   }
   for(const y of [.18,.43,.70,.91])band(s,t,ledge+y,.029,-.03,steel,.037);
   for(let u=s;u<t-.08;u+=1.17)band(u-.019,u+.019,ledge+.49,.95,-.03,steel,.038);
   for(let u=s+.12;u<t-.10;u+=.34)band(u-.022,u+.022,deck-.036,.033,-depth*.51,lining,depth*.96);
   const n=short?4:8;
   for(let j=0;j<n;j++)opening(view,(j+.52)*L/n,Y+3.89,j%4===1?1.09:.83,(j+short)%4===1);
  }
  flat(q,deck,roof);
  const modules=[];
  for(const [i,[start,end]] of tiers.entries()){
   let p=null;
   for(const margin of [1.32,1.66,2.14]){
    p=tier(q,view,start*L,end*L,margin,short?3.73:4.08);
    if(p)break;
   }
   if(!p)continue;
   const h=upper-[.46,.83,.31,.69][i];
   p.forEach((v,j)=>wall(edge(p,j),deck-.025,h,color));
   flat(p,h,roof);
   const e=edge(p,0);
   for(const u of [.31,.71]){
    piece(e,u*e.L,h-1.10,.046,.74,.91,.085,dark);
    piece(e,u*e.L,h-1.10,.109,.62,.80,.058,glass);
    piece(e,u*e.L,h-1.51,.125,.79,.064,.136,plaster);
   }
   modules.push({points:p,height:h});
  }
  blocks.push({q,l:k.l,r:k.r,t:k.t,b:k.b,kind:'pi03-'+id});
  reports.push({id,q,view,rear,levels,modules,compact:short,evidence:'cartographic footprint/level; inferred elevations'});
 }
 for(const [color,p] of chunks){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();
  const o=new T.Mesh(g,new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.94}));o.name='Pablo Iglesias · PI-03';o.receiveShadow=true;o.castShadow=true;scene.add(o);
 }
 return reports;
})();
