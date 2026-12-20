/* Calle Apolo 3, Pablo Iglesias, OSM w669292048. Only the north frontage is
   documented by the address-specific Catastro photo. No photo texture. */
const apoloResidential=(()=>{
 const row=D.b.find(b=>b[3]==='669292048');if(!row)return null;
 const q=row[0],k=datumOf(q),base=k.cy;
 const signed=q.reduce((n,[x,z],i)=>{const [a,b]=q[(i+1)%q.length];return n+x*b-z*a;},0),dir=Math.sign(signed)||1;
 const edges=q.map((a,i)=>{const b=q[(i+1)%q.length],L=projected(a,b),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;return {a,b,L,dx,dz,nx:dz*dir,nz:-dx*dir};});
 const e=edges[0],L=e.L, salmon=0xc0846d, salmonDark=0x9d6652, pier=0xc2927a, rail=0xbeb9a7, cream=0xcbbba1, shadow=0x483d38;
 const p=(u,n)=>localPt(e,u,n);
 function wall(a,b,low,high,n,col,depth=.115) {
  if(b-a>.025&&high-low>.025)edgeBox(col,e,(a+b)*.5,base+(high+low)*.5,n,b-a,high-low,depth);
 }
 function floor(q,y,col) {
  const pos=T.ShapeUtils.triangulateShape(q.map(([x,z])=>new T.Vector2(x,z)),[]).flatMap(f=>f.flatMap(i=>[q[i][0],y,q[i][1]]));
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();
  const m=new T.Mesh(g,new T.MeshStandardMaterial({color:col,side:T.DoubleSide,roughness:.92}));
  m.receiveShadow=true;m.castShadow=true;scene.add(m);
 }
 function ribbon(a,b,y,w=0.85,col=cream){wall(a,b,y-.07,y+.07,w*.23,col,w);}
 function railBand(a,b,h,n){
  for(const yy of [.17,.39,.61,.83])wall(a,b,h+yy,h+yy+.034,n,rail,.035);
  for(let u=a+.034;u<=b;u+=Math.min(1.42,(b-a)*.49))wall(u-.017,u+.017,h+.075,h+.86,n,rail,.047);
 }
 function windowAt(u,y,w,h,t,shutter=false){
  wall(u-w/2-.075,u+w/2+.075,y-h/2-.06,y+h/2+.06,t,shadow,.059);
  wall(u-w/2,u+w/2,y-h/2,y+h/2,t+.04,shutter?0xb7ad9b:0x536d78,.042);
  for(const x of [u-w/2,u+w/2]) wall(x-.023,x+.024,y-h/2,y+h/2,t+.071,cream,.048);
  wall(u-w/2-.10,u+w/2+.10,y-h/2-.065,y-h/2-.01,t+.11,cream,.24);
  if(shutter)for(let f=.17;f<h-.12;f+=.105)wall(u-w/2,u+w/2,y-h/2+f,y-h/2+f+.016,t+.068,0xa59c8b,.018);
  else wall(u-.022,u+.023,y-h/2,y+h/2,t+.075,rail,.034);
 }
 // Unseen sides retain a quiet schematic shell, inside the original footprint.
 const roof=base+7.86;
 for(let i=1;i<edges.length;i++){
  const ed=edges[i],low=Math.min(heightAt(...ed.a),heightAt(...ed.b),base)-.52;
  edgeBox(i%2?salmon:salmonDark,ed,ed.L*.5,(roof+low)*.5,-.05,ed.L,roof-low,.13);
 }
 floor(q,roof,0xb7a388);
 // First floor: alternating window treatments and pale lintel.
 const middle=[.102,.202,.298,.407,.505,.609,.707,.824,.933].map(t=>t*L);
 let at=0;
 for(const [j,u] of middle.entries()){
  const w=j>=7?1.44:j%3===0?1.03:.78;
  wall(at,u-w/2,2.52,5.08,-.061,salmon);
  wall(u-w/2,u+w/2,2.52,3.10,-.061,salmon);
  wall(u-w/2,u+w/2,4.52,5.08,-.061,salmon);
  windowAt(u,3.81,w-.08,1.42,-.22,j<7&&j%3!==1);
  if(j===1||j===3)for(let a=-.28;a<.33;a+=.125)wall(u+a,u+a+.024,3.16,4.48,-.115,rail,.033);
  at=u+w/2;
 }
 wall(at,L,2.52,5.08,-.061,salmon);
 ribbon(0,L,2.49,.95);ribbon(0,L,2.66,.94,0x776a5d);ribbon(0,L,5.10,1.04);
 // Recessed ground-level approach and terrace; no accessible interior added.
 wall(0,L,-.40,2.47,-.82,salmonDark,.19);
 wall(0,L,5.15,7.77,-.84,salmonDark,.19);
 const posts=[0,.225,.477,.729,1].map(t=>.16+t*(L-.32));
 for(const u of posts){
  wall(u-.128,u+.128,.18,2.51,.06,pier,.28);
  wall(u-.09,u+.09,5.16,7.78,.07,pier,.24);
 }
 for(let i=0;i<posts.length-1;i++){
  const a=posts[i]+.16,b=posts[i+1]-.16,u=(a+b)*.5;
  railBand(a,b,.30,.08);railBand(a,b,5.17,.25);
  wall(u-.56,u+.60,.33,2.23,-.69,0x904635,.11);
  windowAt(Math.min(b-.46,u+1.31),1.85,.85,.39,-.66,false);
  for(let s=a;s<b;s+=.11)wall(s,s+.043,7.71,7.743,-.36,0x807567,.83);
 }
 ribbon(0,L,7.83,.78);
 // Two stepped roof masses, estimated depth; clipped to the mapped outline.
 const topBlocks=[[.056,.29],[.37,.742]],tops=[];
 let upperOpenings=0;
 for(const [bi,[lo,hi]] of topBlocks.entries()){
  const A=lo*L,B=hi*L,back=-4.05,front=-.18,top=base+(bi?10.39:10.20);
  const corners=[p(A,front),p(B,front),p(B,back),p(A,back)];
  if(corners.some(([x,z])=>!fundInside(x,z,q)))continue;
  const depth=front-back;
  edgeBox(salmonDark,e,(A+B)*.5,top-.10,front-depth/2,B-A,.20,depth);
  edgeBox(salmon,e,A+.05,(top+roof)*.5,front-depth/2,.10,top-roof,depth);
  edgeBox(salmon,e,B-.05,(top+roof)*.5,front-depth/2,.10,top-roof,depth);
  edgeBox(salmonDark,e,(A+B)*.5,(top+roof)*.5,back,B-A,top-roof,.11);
  floor(corners,top+.011,0xb0987c);
  const count=bi?3:2,y=bi?9.12:9.02;let run=A;
  for(let i=0;i<count;i++){
   const u=A+(i+.50)*(B-A)/count,w=.80;
   wall(run,u-w/2,7.85,top-base,front,salmon);
   wall(u-w/2,u+w/2,7.85,y-.54,front,salmon);
   wall(u-w/2,u+w/2,y+.54,top-base,front,salmon);
   windowAt(u,y,w-.09,1.08,front-.10,i===0);
   run=u+w/2;upperOpenings++;
  }
  wall(run,B,7.85,top-base,front,salmon);
  tops.push(corners);
 }
 blocks.push({q,l:k.l,r:k.r,t:k.t,b:k.b,kind:'apoloResidential'});
 return {id:row[3],footprint:q,view:e,tops,materials:['revoco salmón','barandillas claras'],modelOpenings:middle.length,upperOpenings};
})();
