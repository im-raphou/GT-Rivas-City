// Auditorio Pilar Bardem, public exterior. OSM w266311886 + PNOA plan;
// white fly tower, terracotta secondary volumes and steel work drawn from reference photos.
const pilarBardem=(()=>{
 const q=D.b.find(r=>r[3]==='266311886')?.[0];
 if(!q||q.length<13)return null;
 const datum=datumOf(q),Y=datum.cy;
 const C={plane:0xeee8d8,planeShade:0xe6e1d3,pale:0xd9d3c7,seam:0xc9c3b4,cap:0xd2cfc0,
  clay:0xb76e51,darkClay:0xa46048,roof:0x8c8173,rail:0x544e49,dark:0x413b39,
  trim:0x9b9690,black:0x303b40,red:0x7d263c};
 const edge=(a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;return {a,b,L,dx,dz,nx:dz,nz:-dx};};
 const east=edge(q[0],q[1]),south=edge(q[0],q.at(-1)), at=(u,v)=>[q[0][0]+east.dx*u+south.dx*v,q[0][1]+east.dz*u+south.dz*v];
 const edges=poly=>poly.map((a,i)=>edge(a,poly[(i+1)%poly.length]));
 const quad=(u,v,a,b)=>[at(u,v),at(a,v),at(a,b),at(u,b)];
 function slab(poly,h,c){
  const tri=T.ShapeUtils.triangulateShape(poly.map(([x,z])=>new T.Vector2(x,z)),[]);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(tri.flatMap(v=>v.flatMap(i=>[poly[i][0],Y+h,poly[i][1]])),3));
  g.computeVertexNormals();const m=new T.Mesh(g,mat(c));m.castShadow=true;m.receiveShadow=true;scene.add(m);
 }
 function shell(poly,bot,top,c,roof,trim=null){
  for(const e of edges(poly)){
   const base=bot===null?Math.min(heightAt(...e.a),heightAt(...e.b),Y)-Y-.35:bot;
   edgeBox(c,e,e.L/2,Y+(top+base)/2,-.08,e.L+.02,top-base,.17);
   if(trim)edgeBox(trim,e,e.L/2,Y+top-.14,.03,e.L,.26,.26);
  }
  slab(poly,top,roof);
 }
 // Continuous street-level cream pedestal wraps the chamfered eastern part.
 shell(q,null,5.08,C.pale,C.cap);
 for(const e of edges(q))if(e.L>3)for(let y=.46;y<5.05;y+=.57)edgeBox(C.seam,e,e.L/2,Y+y,.018,e.L,.016,.034);
 // The higher volume fronts the roundabout and remains off the adjacent school footprint.
 const tower=quad(.04,.04,17.92,16.10);
 const wings=[quad(17.92,.93,35.35,15.10),quad(1.12,16.10,25.22,29.03)];
 for(let j=0;j<wings.length;j++){
  const p=wings[j],top=j?10.95:11.85;shell(p,5.06,top,j?C.darkClay:C.clay,C.roof,C.roof);
  for(const e of edges(p))for(let y=5.28;y<top;y+=.17)
   edgeBox(y%1<.15?0xb37c63:0xab7359,e,e.L/2,Y+y,.014,e.L,.014,.032);
 }
 shell(tower,null,20.45,C.plane,C.cap,0xa9a69a);
 const side=edges(tower), north=side[0],west=side[3];
 for(const k of [north,west]){
  for(const h of [6.8,11.27,15.80])edgeBox(C.seam,k,k.L*.5,Y+h,.018,k.L,.015,.029);
 }
 // White vertical buttresses and occasional low slots are characteristic of the cream plinth.
 for(const k of [north,west])for(const u of [k===north?6.6:k.L-6.1]){
  edgeBox(C.planeShade,k,u,Y+2.55,.61,1.53,5.1,1.30);
  for(let h=.49;h<5;h+=.57)edgeBox(C.seam,k,u,Y+h,1.27,1.52,.012,.028);
 }
 for(const [k,u,w,h] of [[north,12.7,2.38,2.61],[west,8.0,2.56,2.78]]){
  edgeBox(C.dark,k,u,Y+h*.5,.034,w,h,.067);
  edgeBox(C.trim,k,u,Y+h+.06,.067,w+.17,.12,.099);
  edgeBox(0x756963,k,u,Y+h*.53,.082,.021,h,.072);
 }
 // Shape closely follows the three raised, wraparound corner platforms and ladder cages.
 const metal=(k,u,y,v,w,h,d)=>edgeBox(C.rail,k,u,Y+y,v,w,h,d);
 function platform(k,a,b,y){
  metal(k,(a+b)*.5,y,1.06,b-a,.24,2.12);
  for(const h of [.31,.59,.87,1.15])metal(k,(a+b)*.5,y+h,2.10,b-a,.036,.048);
  for(let i=0;i<5;i++){
   const u=a+(b-a)*i/4;metal(k,u,y+.618,2.10,.049,1.21,.059);
  }
  for(const u of [a,b]){
   for(const h of [.31,.59,.87,1.15])metal(k,u,y+h,1.05,.040,.035,2.14);
   metal(k,u,y-.173,.36,.19,.28,.69);
  }
 }
 for(const y of [10.33,15.32,17.76]){
  platform(north,-2.10,3.8,y);
  platform(west,west.L-3.75,west.L,y);
  edgeBox(0xc0ad9e,west,west.L-1.37,Y+y+1.09,.046,1.02,2.12,.091);
  edgeBox(C.rail,west,west.L-1.54,Y+y+1.04,.101,.22,.034,.052);
 }
 // Ladder frames, safety cages, pipes, rooftop steel rail and aerials.
 for(const [k,u] of [[north,3.16],[west,west.L-3.11]]){
  for(const d of [-.29,.29])for(const v of [.175,.64])metal(k,u+d,17.12,v,.045,7.77,.062);
  for(let i=0;i<24;i++){
   const h=13.24+.32*i;
   metal(k,u,h,.18,.61,.039,.037);
   if(i%3===0){metal(k,u,h,.64,.59,.036,.037);
    for(const d of [-.30,.30])metal(k,u+d,h,.42,.04,.038,.47);}
  }
 }
 for(const [k,u] of [[north,4.14],[west,west.L-3.0]]){
  metal(k,u,7.94,.09,.102,15.48,.10);
  for(let i=0;i<15;i++)edgeBox(C.trim,k,u,Y+.63+i,.145,.16,.046,.066);
 }
 for(const k of side){
  for(const h of [.28,.58])metal(k,k.L/2,20.45+h,-.15,k.L-.30,.040,.044);
  for(let i=0;i<9;i++)metal(k,.16+(k.L-.32)*i/8,20.74,-.15,.048,.64,.047);
 }
 for(const [u,v,h] of [[1.50,1.61,4.72],[2.61,1.77,3.75],[.56,2.82,3.98]]){
  const [x,z]=at(u,v);
  recordBox(C.trim,x,Y+20.4+h/2,z,.085,h,.084);
  recordBox(C.trim,x,Y+20.40+h*.78,z,1.19,.045,.045,-.22);
  for(let i=0;i<6;i++)recordBox(C.trim,x+(i-2.5)*.177,Y+20.40+h*.78,z,.026,.032,.42,-.22);
 }
 const c=document.createElement('canvas');c.width=1024;c.height=272;
 const ctx=c.getContext('2d');ctx.fillStyle='#28323b';ctx.textBaseline='middle';
 ctx.font='800 115px system-ui';ctx.fillText('Pilar Bardem',8,116,785);
 ctx.font='800 51px system-ui';ctx.fillText('AUDITORIO MUNICIPAL',15,210,775);
 ctx.fillStyle='#8c2c45';ctx.strokeStyle='#4a253a';ctx.lineWidth=7;
 for(const poly of [[[802,75],[896,37],[876,120],[804,225]],[[876,120],[912,69],[989,125],[804,225]],[[989,125],[1008,159],[1018,233],[804,225]]]){
  ctx.beginPath();poly.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();ctx.stroke();
 }
 mural(c,north,10.96,Y+15.35,.04,11.94,3.17);
 blocks.push({q,l:datum.l,r:datum.r,t:datum.t,b:datum.b,kind:'pilarBardem'});
 return {id:'266311886', view:[133,-51], focus:[151,-28], tower:20.45,ledges:3};
})();
