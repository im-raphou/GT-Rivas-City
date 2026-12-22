/* Broad-phase gridding only. Retain the original geometry tests and triangle order. */
const surveyOverlap=(a,b)=>a[0]<=b[2]&&b[0]<=a[2]&&a[1]<=b[3]&&b[1]<=a[3];
const surveyBounds=q=>{
 let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;
 for(const [x,z] of q){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,z);b=Math.max(b,z);}
 return [l,t,r,b];
};
function surveyGrid(cell){
 const bins=new Map(),num=x=>Math.floor(x/cell),id=(x,z)=>x+':'+z;
 function each(b,cb){
  for(let x=num(b[0]);x<=num(b[2]);x++)for(let z=num(b[1]);z<=num(b[3]);z++)cb(id(x,z));
 }
 function add(b,item){each(b,key=>{const row=bins.get(key);if(row)row.push(item);else bins.set(key,[item]);});}
 return {add,each,at:(x,z)=>bins.get(id(num(x),num(z)))||[],byKey:k=>bins.get(k)||[]};
}
function surveyFootprints(polygons){
 const lookup=surveyGrid(12);
 for(const q of polygons){const b=surveyBounds(q);lookup.add(b,[b,q]);}
 return (x,z)=>lookup.at(x,z).some(([b,q])=>x>=b[0]&&x<=b[2]&&z>=b[1]&&z<=b[3]&&fundInside(x,z,q));
}
function surveyWayMask(ways,maxExtra=0,useSquaredRoot=false){
 const lookup=surveyGrid(12);
 for(const [q,margin] of ways)for(let i=1;i<q.length;i++){
  const [x,z]=q[i-1],[X,Z]=q[i],u=X-x,v=Z-z,d=u*u+v*v||1,r=margin+maxExtra;
  const b=[Math.min(x,X)-r,Math.min(z,Z)-r,Math.max(x,X)+r,Math.max(z,Z)+r];
  lookup.add(b,[x,z,u,v,d,margin,b]);
 }
 return (x,z,extra=0)=>lookup.at(x,z).some(([a,b,u,v,d,r,B])=>{
  if(x<B[0]||x>B[2]||z<B[1]||z>B[3])return false;
  const f=clampN(((x-a)*u+(z-b)*v)/d,0,1);
  const dx=x-a-u*f,dz=z-b-v*f;
  return (useSquaredRoot?Math.sqrt(dx**2+dz**2):Math.hypot(dx,dz))<r+extra;
 });
}
const surveyedTerrainBlocks=new WeakMap();
function surveyTerrain(bounds){
 const data=[];
 for(const m of scene.children){
  if(!m.name.endsWith(' TERRAIN'))continue;
  const g=m.geometry,v=g.attributes.position,j=g.index,total=j?.count??v.count;
  if(!g.boundingBox)g.computeBoundingBox();
  const {min,max}=g.boundingBox;
  if(!surveyOverlap(bounds,[min.x,min.z,max.x,max.z]))continue;
  let blocks=surveyedTerrainBlocks.get(g);
  if(!blocks){
   blocks=[];
   // Packs of 64 contiguous triangles preserve source locality and ordering.
   for(let i=0;i<total;i+=192){
    const end=Math.min(i+192,total);
    let L=Infinity,R=-Infinity,T=Infinity,B=-Infinity;
    for(let n=i;n<end;n++){
     const ix=j?j.getX(n):n,x=v.getX(ix),z=v.getZ(ix);
     L=Math.min(L,x);R=Math.max(R,x);T=Math.min(T,z);B=Math.max(B,z);
    }
    blocks.push([L,T,R,B,i,end]);
   }
   surveyedTerrainBlocks.set(g,blocks);
  }
  for(const block of blocks){
   if(!surveyOverlap(bounds,block))continue;
   for(let i=block[4];i<block[5];i+=3){
    const a=j?j.getX(i):i,b=j?j.getX(i+1):i+1,c=j?j.getX(i+2):i+2;
    const ax=v.getX(a),bx=v.getX(b),cx=v.getX(c),az=v.getZ(a),bz=v.getZ(b),cz=v.getZ(c);
    const B=[Math.min(ax,bx,cx),Math.min(az,bz,cz),Math.max(ax,bx,cx),Math.max(az,bz,cz)];
    if(!surveyOverlap(bounds,B))continue;
    const D=(bx-ax)*(cz-az)-(bz-az)*(cx-ax);
    if(Math.abs(D)<=1e-8)continue;
    data.push({B,D,q:[[ax,az,v.getY(a)],[bx,bz,v.getY(b)],[cx,cz,v.getY(c)]]});
   }
  }
 }
 const grid=surveyGrid(16);
 data.forEach((v,i)=>grid.add(v.B,i));
 return {data, query(b){
  const found=new Set();
  grid.each(b,k=>{for(const i of grid.byKey(k))if(surveyOverlap(b,data[i].B))found.add(i);});
  return [...found].sort((a,b)=>a-b).map(i=>data[i]);
 }};
}
