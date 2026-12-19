// Rivas Centro façade and terrace detail, drawn from supplied 3D viewpoints.
// OSM outline preserved, no screenshots/textures embedded, no navigation changes.
const mallApple=(()=>{
 const q=D.b.find(b=>b[2]==='mall')?.[0];
 if(!q||q.length<43)return null;
 const roll=Math.sign(q.reduce((sum,[x,z],i)=>{const [a,b]=q[(i+1)%q.length];return sum+x*b-z*a;},0));
 const edge=(a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;return {a,b,L,dx,dz,nx:dz*roll,nz:-dx*roll};};
 const E=q.map((p,i)=>edge(p,q[(i+1)%q.length])),M=heightAt(15,-43)-.15,H=M+9.98;
 const c={red:0x874c46,red2:0x783c39,gray:0x898e90,blue:0x526d7c,westUpper:0x687d86,post:0xaeb4b1,
  dark:0x49575a,glass:0x4c676d,shadow:0x3e4544,paver:0xb4a38d,edge:0x9ca5a5};
 const panel=(e,a,b,lo,hi,color,n=.43,depth=.058)=>{if(b-a>.025&&hi-lo>.025)edgeBox(color,e,(a+b)*.5,M+(lo+hi)*.5,n,b-a,hi-lo,depth);};
 const branch=[2,3,4], step=[.0,.0,.13,.31,.52,.76,.96,1.00], sum=branch.reduce((t,i)=>t+E[i].L,0);
 const bounds=step.map(a=>a*sum);
 function cutPanels(e,a,b,l,h,col){
  panel(e,a,b,l,h,col);
  for(let u=Math.ceil((a+.18)/2.24)*2.24;u<b-.08;u+=2.24)panel(e,u,u+.012,l+.025,h-.025,col===c.red?0x743f3d:0x777e81,.464,.014);
 }
 let walked=0;
 for(const i of branch){
  const e=E[i],next=walked+e.L;
  for(let j=0;j<bounds.length-1;j++){
   const L=Math.max(walked,bounds[j])-walked,R=Math.min(next,bounds[j+1])-walked;
   if(R<=L)continue;
   const breaks=[9.92,9.92,9.38,8.48,7.23,6.12,4.76];
   cutPanels(e,L,R,4.43,breaks[j],c.red);
   cutPanels(e,L,R,breaks[j],9.92,c.gray);
  }
  panel(e,0,e.L,4.27,4.42,0x684d45,.405,.16);
  panel(e,0,e.L,9.88,10.03,c.edge,.45,.20);
  walked=next;
 }
 // West frontage faces the avenue; strong blue-grey cladding with the blank grey billboard
 // above the recess as visible in the reference. The shorter red strip wraps SW into the plaza.
 for(const i of [0,1]){
  const e=E[i],red=i===1?e.L-7.9:e.L;
  cutPanels(e,0,red,4.40,9.90,c.blue);
  cutPanels(e,red,e.L,4.40,9.90,c.red);
  panel(e,0,e.L,9.85,10.03,c.edge,.43,.20);
  panel(e,0,e.L,4.34,4.67,0x596668,.46,.12);
  for(let u=2.2,i=0;u<e.L-2.0;u+=3.02,i++){
   const [x,z]=localPt(e,u,.48),y=heightAt(x,z);
   edgeBox([0x4e8794,0xa97f57,0xa65252,0xc0ad68,0x52859b,0x874b5a][i%6],e,u,y+.345,.47,2.60,.52,.070);
  }
 }
 const west=E[0];
 panel(west,west.L*.15,west.L*.72,6.67,10.75,0x929998,.81,.56);
 panel(west,west.L*.15,west.L*.72,10.66,10.77,0xc0c4bd,1.0,.18);
 panel(west,west.L*.15,west.L*.72,6.55,6.73,c.dark,.79,.64);
 // Not photos: shop signs and neutral advert panels are composed from lettering and flat shapes.
 const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
 const branding=canvas(1536,256),g=branding.getContext('2d');g.textBaseline='middle';
 g.fillStyle='#eeeae2';g.font='800 180px system-ui';g.fillText('Rivas',14,130,635);
 const spacing=g.measureText('Rivas').width;
 g.font='400 170px system-ui';g.fillStyle='#d3d9d4';g.fillText('centro',spacing+17,132,885);
 g.fillStyle='#b9a675';g.beginPath();g.moveTo(270,78);g.lineTo(307,120);g.lineTo(333,66);g.lineTo(307,155);g.closePath();g.fill();
 const w=E[2];
 mural(branding,w,w.L*.632,M+7.74,.503,15.2,2.52);
 // A second span continues across the next panel only where the actual big sign width allows;
 // signs shared on perpendicular faces refer to the same corner approach.
 function alcampo(e,u,y,n,size=1){
  const board=canvas(768,176),p=board.getContext('2d');
  p.fillStyle='#aa3537';p.fillRect(0,0,768,176);p.strokeStyle='#d99278';p.lineWidth=10;p.strokeRect(7,7,754,162);
  p.fillStyle='#faf0df';p.font='800 85px system-ui';p.textBaseline='middle';p.fillText('Alcampo',33,80,559);
  p.font='680 33px system-ui';p.fillText('SUPERMERCADO',429,118,314);
  mural(board,e,u,y,n,5.08*size,1.17*size);
 }
 alcampo(w,3.8,M+8.94,.496);alcampo(E[1],E[1].L-3.68,M+8.89,.496);
 sign('TEDi',w,2.63,M+7.84,.499,1.86,.68,'#e0c369','#367281');
 sign('VIVAGYM',w,5.35,M+7.84,.499,2.78,.68,'#f1e7db','#a9564b');
 const brand=canvas(480,224),k=brand.getContext('2d');
 k.fillStyle='#b74040';k.beginPath();k.moveTo(190,193);k.lineTo(240,15);k.lineTo(290,193);k.lineTo(251,163);k.lineTo(227,163);k.closePath();k.fill();
 k.fillStyle='#ece8df';k.fillRect(223,125,34,13);mural(brand,w,.54,H+.65,.32,2.32,1.19);
 // Recessed terraces remain visually open: posts and shade blades only, no collision.
 function foot(e,u,v){const [x,z]=localPt(e,u,v);return {x,z,y:heightAt(x,z)};}
 function mast(e,u,height){const f=foot(e,u,2.28);edgeBox(c.post,e,u,f.y+height*.5,2.28,.127,height,.143);
  edgeBox(c.post,e,u,f.y+height-.08,1.36,.138,.119,2.02);
  edgeBox(c.dark,e,u,f.y+.08,2.28,.36,.15,.38);
  return f.y+height;
 }
 function rail(e,a,b,n,y){
  for(const off of [.42,.97])edgeBox(0x9ca7a4,e,(a+b)*.5,y+off,n,b-a,.046,.048);
  for(let u=a+.11;u<b;u+=1.46)edgeBox(0x8e9c98,e,u,y+.50,n,.045,.995,.053);
 }
 for(const i of [2,3,4]){
  const e=E[i];
  for(let u=2.0;u<e.L-1;u+=5.82){
   if(i===3&&u>e.L-6||i===4&&u<3.6||i===2&&u>e.L-7.4)continue; // existing pDoor and Bambú approaches stay open
   const y=mast(e,u,5.12);
   if(u+5.68<e.L-1)edgeBox(0xa6adab,e,u+2.86,y-.27,2.28,5.72,.092,.073);
  }
  const ends=i===3?[[1.2,e.L-8.6]]:i===4?[[4.2,e.L-1.10]]:[[1.25,e.L-10.0]];
  for(const [a,b] of ends){
   const f=foot(e,(a+b)*.5,2.08),w=b-a;
   edgeBox(c.paver,e,(a+b)*.5,f.y+.09,2.09,w,.17,2.51);
   // short pale rooflets rather than one opaque blanket; slope is visible at street level.
   for(let u=a+.7;u<b-1;u+=4.13){
    const zz=foot(e,u,2.1).y;
    edgeBox(i===2?0xa58669:0xaebabb,e,u+.63,zz+3.00,1.88,2.65,.15,2.89);
    edgeBox(c.post,e,u+.63,zz+2.98,3.31,2.67,.105,.115);
   }
   if(i===2)rail(e,a+.12,Math.min(b,a+5.7),3.12,f.y+.13);
  }
 }
 // Flat cover and paved roof edge remain untouched; the following raised parapets are inset.
 for(const i of [0,1,2,3,4,6,7,8,19,23,27,29,33,35,42]){
  const e=E[i];
  edgeBox(0xadb2ad,e,e.L*.5,H+.32,-.61,e.L,.62,.23);
  edgeBox(0xbfc4bf,e,e.L*.5,H+.642,-.61,e.L,.066,.31);
 }
 const roofEast=E[3],v=(u,n)=>localPt(roofEast,u,n);
 for(const [u,n] of [[5.3,-13.7],[10.8,-13.7],[16.4,-13.7],[21.5,-13.7],[5.3,-18.5],[10.8,-18.5],[16.4,-18.5],[21.5,-18.5]]){
  const [x,z]=v(u,n);
  recordBox(0x727d7b,x,H+.43,z,4.80,.78,1.27,-Math.atan2(roofEast.dz,roofEast.dx));
  recordBox(0x415558,x,H+.84,z,4.36,.085,1.04,-Math.atan2(roofEast.dz,roofEast.dx));
  for(let i=0;i<5;i++)edgeBox(0x949e9d,roofEast,u+(i-2)*.84,H+.89,n,.051,.035,1.05);
 }
 // The mapped attached west unit (w669596552) otherwise reads as a beige house.
 // Skin its existing footprint without moving walls or covering the pedestrian access.
 const unit=D.b.find(b=>b[3]==='669596552')?.[0];
 if(unit?.length){
  const rs=Math.sign(unit.reduce((sum,[x,z],i)=>{const [a,b]=unit[(i+1)%unit.length];return sum+x*b-z*a;},0));
  const uw=edge(unit[1],unit[2]);if(rs!==roll){uw.nx*=-1;uw.nz*=-1;}
  const uy=datumOf(unit).cy, cc=canvas(320,144), cg=cc.getContext('2d');
  cg.fillStyle='#809b9d';cg.fillRect(0,0,320,144);
  cg.fillStyle='#d2c0a2';cg.fillRect(7,8,306,126);
  cg.fillStyle='#a65f56';cg.fillRect(16,14,126,113);
  cg.fillStyle='#d3b88a';cg.fillRect(150,14,152,113);
  cg.fillStyle='#f0dbc1';
  for(let i=0;i<5;i++)cg.fillRect(169,31+i*15,106-i*7,4);
  edgeBox(0x543b3b,uw,uw.L*.5,uy+1.50,.125,uw.L,2.92,.17);
  edgeBox(0x637578,uw,uw.L*.5,uy+3.03,.22,uw.L,.30,.34);
  for(let i=0;i<6;i++){
   const u=(i+.5)*uw.L/6,[x,z]=localPt(uw,u,.22),y=heightAt(x,z);
   edgeBox(0x33474b,uw,u,uy+.91,.234,uw.L/6-.20,1.63,.080);
   edgeBox(0xa6afaa,uw,u-uw.L/12,uy+1.52,.244,.065,2.89,.20);
   mural(cc,uw,u,uy+2.42,.281,uw.L/6-.34,1.03);
   edgeBox([0x4e8794,0xa97f57,0xa65252][i%3],uw,u,y+.19,.284,uw.L/6-.10,.29,.12);
  }
 }
 return {plaza:'stepped red/grey',west:'blue-grey',photoRef:'IMG_2886 / IMG_2887',modelDoorsUnchanged:true};
})();
