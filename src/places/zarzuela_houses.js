/* The IGN PNOA aerial shows two continuous pitched-roof rows. The
   OpenStreetMap polygons and mapped levels remain the source of the shells.
   Elevations, finish and window details are illustrative, not surveyed. */
const zarzuelaHouses=(()=>{
 const west='679 680 681 688 691 694 697 699 703 705'.split(' ').map(s=>'1336850'+s);
 // The third row is intentionally separated by a pedestrian passage.
 // Counts below require >= 96% single-level footprint overlap in municipal BU.
 const northFloors=Object.freeze({
  '1336850715':3,'1336850717':3,'1336850718':3,'1336850719':2,
  '1336850720':3,'1336850724':3,'1336850725':3,'1336850726':3
 });
 const north=[...Object.keys(northFloors),...['721','722','723','727'].map(x=>'1336850'+x).filter(id=>zarzuelaThirdStoreys[id])];
 const checkedFloors={...northFloors,'1336850679':3,'1336850680':2,'1336850688':3,'1336850697':3,
  '941049147':3,'941049148':3,'941049149':3,'941049150':3,'941049151':3,'941049152':3,
  '941049154':3,'941049157':3,'941049159':3};
 const east=Array.from({length:13},(_,i)=>'941049'+(147+i));
 const ids=new Map();
 for(const [which,expected] of [['west',west],['east',east],['north',north]]){
  const row=D.b.filter(([q,h,k,id,t,n,roof])=>expected.includes(id)&&!k&&t==='house'&&(n===2||(which==='north'&&(northFloors[id]||zarzuelaThirdStoreys[id])))&&!roof&&!D.roofTiers?.[id]&&!D.coreFacade?.[id])
   .map(([q,h,k,id])=>({q,id,h,x:q.reduce((s,p)=>s+p[0],0)/q.length,z:q.reduce((s,p)=>s+p[1],0)/q.length})).sort((a,b)=>a.z-b.z);
  for(let i=0;i<row.length;i++){
   const a=row[Math.max(0,i-1)],b=row[Math.min(row.length-1,i+1)],el=row[i],lx=b.x-a.x,lz=b.z-a.z,L=Math.hypot(lx,lz);
   if(L<1||el.q.length<4||el.q.length>8)continue;
   const nx=lz/L,nz=-lx/L,cross=([x,z])=>(x-el.x)*nx+(z-el.z)*nz;
   const lo=Math.min(...el.q.map(cross)),hi=Math.max(...el.q.map(cross)),mid=(lo+hi)*.5;
   if(hi-lo<5||hi-lo>15)continue;
   const roof=(which!=='east'?[0x878077,0x928981,0x9b8b7b]:[0x96735d,0x9c765d,0xa07a63])[i%3];
   const wall=(which!=='east'?[0xba9d85,0xbd9e84,0xc0a58b]:[0xbd9076,0xc69b81,0xc8a089])[i%3];
   ids.set(el.id,{which,levels:zarzuelaThirdStoreys[el.id]?2:checkedFloors[el.id]||null,upper:zarzuelaThirdStoreys[el.id]||null,upperTriangles:0,cross,mid,lo,hi,roof,wall,nx,nz,rise:Math.min(1.34,(hi-lo)*.157),visible:0,triangles:0,shared:0});
  }
 }
 function ridgeY(r,p){return r.rise*Math.max(0,1-Math.abs(r.cross(p)-r.mid)/((r.hi-r.lo)*.5));}
 function clip(q,r,dir){
  const side=p=>(r.cross(p)-r.mid)*dir, out=[];
  for(let i=0;i<q.length;i++){
   const a=q[i],b=q[(i+1)%q.length],v=side(a),w=side(b);
   if(v>=0)out.push(a);
   if(v*w<0){const t=v/(v-w);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);}
  }
  return out;
 }
 return {ids,ridgeY,clip};
})();
