/* Calle Minerva 1, Pablo Iglesias, OSM w669085034.
   Public-facing elevation interpreted from the address-specific Catastro photo. */
const minervaResidence=(()=>{
 const row=D.b.find(b=>b[3]==='669085034');if(!row)return null;
 const q=row[0], k=datumOf(q), base=k.cy;
 const signed=q.reduce((n,[x,z],i)=>{const [a,b]=q[(i+1)%q.length];return n+x*b-z*a;},0),dir=Math.sign(signed)||1;
 const edges=q.map((a,i)=>{const b=q[(i+1)%q.length],L=projected(a,b),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;return {a,b,L,dx,dz,nx:dz*dir,nz:-dx*dir};});
 const e=edges[2],L=e.L,p=(u,n)=>localPt(e,u,n);
 const render=0xb77c64, shade=0x9b624e, trim=0xc6b49b, rail=0xadaca0, soffit=0x726658, glass=0x47535a, roof=0x9b8172;
 const datum= Math.min(...q.map(a=>heightAt(...a)-base))-.40, deck=8.30;
 function span(ed,a,b,lo,hi,n,color,d=.12){if(b-a>.01&&hi-lo>.01)edgeBox(color,ed,(a+b)*.5,base+(lo+hi)*.5,n,b-a,hi-lo,d);}
 const bar=(a,b,lo,hi,n,c,d)=>span(e,a,b,lo,hi,n,c,d);
 function horizontal(poly,h,label,color){
  const pos=T.ShapeUtils.triangulateShape(poly.map(([x,z])=>new T.Vector2(x,z)),[]).flatMap(f=>f.flatMap(i=>[poly[i][0],base+h,poly[i][1]]));
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();
  const o=new T.Mesh(g,new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.93}));o.name='Minerva 1 · '+label;o.castShadow=true;o.receiveShadow=true;scene.add(o);
 }
 function windowAt(u,y,w,h,n,c=glass,door=false){
  const a=u-w/2,b=u+w/2,lo=y-h/2,hi=y+h/2;
  bar(a-.06,b+.06,lo-.05,hi+.06,n,soffit,.072);
  bar(a,b,lo,hi,n+.048,c,.055);
  for(const s of [a,b,u])bar(s-.025,s+.025,lo,hi,n+.077,trim,.04);
  for(const y of door?[lo,lo+h*.24,lo+h*.48,lo+h*.73,hi]:[lo,hi])bar(a,b,y-.024,y+.024,n+.083,trim,.037);
  bar(a-.105,b+.105,lo-.075,lo-.031,n+.102,trim,.185);
 }
 for(const [i,ed] of edges.entries())if(i!==2)span(ed,0,ed.L,datum,deck,-.061,render);
 horizontal(q,deck,'cubierta de galería',roof);
 bar(0,L,datum,2.77,-.80,shade,.16);
 bar(0,L,2.76,5.75,-.05,render,.14);
 bar(0,L,5.71,deck,-1.02,shade,.14);
 for(const u of [.16,.248*L,.527*L,.798*L,L-.18]){
  bar(u-.095,u+.095,5.69,deck,-.01,trim,.28);
 }
 for(const y of [2.67,2.83,5.70,5.86,8.16,8.30])bar(0,L,y-.045,y+.045,-.035,y===2.67?soffit:trim,.46);
 for(const y of [5.98,6.17,6.38,6.61])bar(.18,L-.18,y-.021,y+.021,-.08,rail,.044);
 for(let u=.35;u<L-.25;u+=.93)bar(u-.019,u+.019,5.87,6.64,-.082,rail,.044);
 for(let u=.19;u<L-.15;u+=.145)bar(u,u+.041,8.08,8.105,-.48,soffit,.93);
 // The near end in the picture shows an approach, a light framed glazed
 // door, an adjacent horizontal aperture and a shuttered first-floor bay.
 windowAt(1.38,1.56,1.03,1.92,-.684,0x765d51,true);
 windowAt(3.43,2.01,.71,.30,-.69,glass);
 for(const y of [.68,.87,1.07,1.26])bar(2.21,6.30,y-.019,y+.019,-.075,rail,.051);
 for(const u of [2.23,4.14,6.28])bar(u-.019,u+.02,.64,1.35,-.075,rail,.047);
 windowAt(1.55,4.09,.92,1.40,.028,0xa39a89);
 windowAt(4.5,4.04,.71,1.24,.028,glass);
 for(let y=3.56;y<4.64;y+=.095)bar(1.14,1.96,y,y+.013,.114,0x938573,.011);
 // Two visible flat roof masses, separated by the lower gallery. Distance,
 // span and depth are visual estimates, not measured elevations.
 const tiers=[[.014,.284,12.76,[.079,.217]],[.44,.707,11.58,[.482,.55,.614,.668]]];
 for(const [a,b,h,windows] of tiers){
  const first=a*L,end=b*L, f=-.16,d=-4.53;
  const poly=[p(first,f),p(end,f),p(end,d),p(first,d)];
  if(poly.some(([x,z])=>!fundInside(x,z,q)))continue;
  bar(first,end,deck,h,f,render,.19);bar(first,end,deck,h,d,shade,.17);
  for(const u of [first,end])bar(u-.064,u+.064,deck,h,(f+d)*.5,shade,f-d);
  horizontal(poly,h,'remate escalonado',roof);
  for(const u of windows)windowAt(u*L,deck+(h-deck)*.57,.79,1.07,f+.124);
 }
 blocks.push({q,l:k.l,r:k.r,t:k.t,b:k.b,kind:'minerva1'});
 return {id:row[3],front:e,levels:row[5],photoVisible:{nearUpperOpenings:2,farClearUpperOpenings:3,farPartialUpperOpenings:1,knownDoorCount:1},approximate:true};
})();
