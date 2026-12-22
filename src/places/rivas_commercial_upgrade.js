// Reference-driven commercial architecture (no photo textures).
// Decathlon: official address/store page and PNOA / OSM w170349647, main door n near [1583.42,2273.42].
// Leroy + Mediamarkt/Conforama: parquerivasfutura.com/el-parque/ public tenant plan;
// Sediasa: Sediasa + Ayuntamiento public exterior photos; w1074630664 is building, not site w978781920.
// Nike: official Nike Factory Store Madrid H2O exterior photo; polygon w365355704.
const rivasCommercial=(()=>{
 const defs={
  '170349647':{kind:'decathlon',name:'Decathlon Rivas',h:10.35},
  '100391878':{kind:'leroy',name:'Leroy Merlin',h:9.55},
  '100391870':{kind:'park',name:'Parque Comercial Rivas Futura',h:8.95},
  '1074630664':{kind:'factory',name:'Sediasa',h:11.05},
  '365355704':{kind:'nike',name:'Nike Factory Store',h:6.18},
 };
 const done={};
 const material={
  decathlon:[0xd1d4d0,0xe3e3da,0x919a9b],leroy:[0x909a96,0xa8afaa,0x666d64],
  park:[0x939d9c,0xaeb4ad,0x687473],factory:[0xc0c6c1,0xd3d5ca,0x869390],nike:[0x3c474b,0x626e71,0x424e53]
 };
 const v=(p,y)=>[p[0],y,p[1]];
 function surface(q,y,tone){
  const tri=T.ShapeUtils.triangulateShape(q.map(([x,z])=>new T.Vector2(x,z)),[]);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(tri.flatMap(vv=>vv.flatMap(i=>v(q[i],y))),3));g.computeVertexNormals();
  const mesh=new T.Mesh(g,mat(tone));mesh.receiveShadow=mesh.castShadow=true;scene.add(mesh);
 }
 function edgeList(q){
  const dir=Math.sign(q.reduce((s,[x,z],i)=>{const [u,v]=q[(i+1)%q.length];return s+x*v-z*u;},0))||1;
  return q.map((a,i)=>{const b=q[(i+1)%q.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;return {a,b,L,dx,dz,nx:dz*dir,nz:-dx*dir,i};});
 }
 function join(e,f){
  const a=e.a,b=f.b,L=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
  return {a,b,L,dx,dz,nx:Math.sign(e.nx*e.dz||1)*dz,nz:Math.sign(e.nz*e.dx||1)*dx};
 }
 function inPoly([x,z],q){
  let test=false;for(let i=0,j=q.length-1;i<q.length;j=i++){const [a,b]=q[i],[c,d]=q[j];if((b>z)!=(d>z)&&x<(c-a)*(z-b)/(d-b)+a)test=!test;}return test;
 }
 const midpoint=(e)=>localPt(e,e.L*.5);
 function roofLimits(q,e,ts,ns){
  return ts.every(t=>ns.every(n=>inPoly(localPt(e,t,n),q)));
 }
 function pane(e,u,y,n,w,h,color=0x516e75,door=false){
  edgeBox(0x9ca7a5,e,u,y,n,w+.14,h+.15,.14);
  edgeBox(color,e,u,y,n+.103,w,h,.082);
  const N=Math.max(2,Math.round(w/(door?1.13:1.75)));
  for(let i=0;i<=N;i++)edgeBox(0x4b5759,e,u+w*(i/N-.5),y,n+.16,.062,h+.06,.071);
  edgeBox(0x6f858b,e,u,y+h*.32,n+.165,w,.058,.061);
  if(door){
   edgeBox(0x95a3a2,e,u,y-.420,n+.188,Math.min(w*.74,1.66),.044,.045);
   edgeBox(0x96a8a6,e,u,y-.580,n+.180,w,.085,.043);
  }
 }
 function chute(q,e,u,yTop,w,n,dx){
  const [x,z]=localPt(e,u,n),angle=-Math.atan2(e.dz,e.dx);
  if(!roofLimits(q,e,[u-w*.502,u+w*.502],[n-dx*.506,n+dx*.506]))return;
  recordBox(0x899490,x,yTop+.19,z,w,.36,dx,angle);
  recordBox(0x536d78,x,yTop+.401,z,w-.19,.071,dx-.21,angle);
  for(let j=0;j<=5;j++)edgeBox(0xa3adaa,e,u+w*(j/5-.5),yTop+.43,n,.051,.041,dx-.095);
 }
 function shell(q,es,base,top,kind){
  const [wall,roof,baseC]=material[kind];
  for(const e of es){
   const f=Math.min(base-.53,heightAt(...e.a)-.22,heightAt(...e.b)-.22,heightAt(...midpoint(e))-.23);
   edgeBox(wall,e,e.L*.5,(top+f)*.5,-.103,e.L+.04,top-f,.23);
   edgeBox(baseC,e,e.L*.5,base+.43,.024,e.L,.85,.058);
   edgeBox(roof,e,e.L*.5,top-.10,.009,e.L+.075,.26,.23);
   for(let u=1.36;u<e.L-.3;u+=kind==='factory'?4.15:2.74)
    edgeBox(kind==='factory'?0x9ca9a6:kind==='nike'?0x4b5c5f:0x758380,e,u,base+(top-base)*.55,.026,.022,(top-base)*.83,.028);
  }
  surface(q,top-.09,roof);
 }
 function plate(e,u,y,w,h,tone,text,fg='#faf9ed'){
  edgeBox(tone,e,u,y,.185,w,h,.27);
  if(text)sign(text,e,u,y,.337,w*.93,h*.84,fg);
 }
 // Terrain-draped frontage strips replace grass only on actual public aprons.
 function apron(e,minU,maxU,depth,col,lift=.082,start=.19){
  const n=Math.max(2,Math.ceil((maxU-minU)/3)),m=Math.ceil(depth/2.5),p=[];
  const xyz=(i,j)=>{const a=localPt(e,minU+(maxU-minU)*i/n,start+depth*j/m);return v(a,heightAt(...a)+lift);};
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   const a=xyz(i,j),b=xyz(i+1,j),c=xyz(i+1,j+1),d=xyz(i,j+1);p.push(...a,...b,...c,...a,...c,...d);
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,mat(col));mesh.receiveShadow=true;scene.add(mesh);
 }
 function canopy(e,u,y,w,n=1.55,d=3.10){
  edgeBox(0x596668,e,u,y,n,w,.24,d);
  edgeBox(0xafb7b2,e,u,y-.092,n+d*.5,w,.13,.20);
  for(let i=0;i<=Math.max(1,Math.floor(w/9));i++){
   const j=Math.max(1,Math.floor(w/9)),k=u+(i/j-.5)*(w-.41),p=n+d*.5-.36,[x,z]=localPt(e,k,p);
   const pY=heightAt(x,z);
   if(y>pY+.4)edgeBox(0x768783,e,k,(pY+y)*.5,p,.19,y-pY,.19);
  }
 }
 function getLocal(e,u){const p=localPt(e,u,.12);return heightAt(...p);}
 for(const [id,d] of Object.entries(defs)){
  const row=D.b.find(b=>b[3]===id);if(!row)continue;
  const q=row[0],a=datumOf(q),base=a.cy,top=base+d.h,es=edgeList(q);
  blocks.push({q,l:a.l,r:a.r,t:a.t,b:a.b,kind:d.kind});
  shell(q,es,base,top,d.kind);
  let loc=null;
  if(d.kind==='decathlon'){
   // Mapped main entrance is the actual break q[3]. Stitch collinear eastern facade
   // across the store instead of hanging the sign on the side of another unit.
   const e=join(es[1],es[3]),doorQ=q[3];
   const u=(doorQ[0]-e.a[0])*e.dx+(doorQ[1]-e.a[1])*e.dz, g=getLocal(e,u);loc=localPt(e,u,21);
   // Portal, no continuous red wrap: pale sheet-metal units flank a terracotta
   // lintel and three shopfront bays. Actual door remains on the original edge.
   edgeBox(0x9b4537,e,u,g+6.60,.48,25.9,5.25,.84);
   for(let j=-5;j<=5;j++)edgeBox(0x753a32,e,u+j*2.15,g+6.60,.913,.038,5.17,.024);
   for(let j=-1;j<=1;j++)edgeBox(0x773c34,e,u,g+6.54+j*1.30,.92,25.84,.041,.021);
   edgeBox(0x286399,e,u+.99,g+7.13,1.037,20.6,3.54,.21);
   const cv=document.createElement('canvas');cv.width=1024;cv.height=180;const cx=cv.getContext('2d');
   cx.fillStyle='#f8fbff';cx.font='bold 119px Arial,sans-serif';cx.textAlign='center';cx.fillText('DECATHLON',510,126,963);
   cx.font='35px Arial,sans-serif';cx.textAlign='right';cx.fillText('Rivas',976,162);
   mural(cv,e,u+.99,g+7.11,1.15,20.08,3.29);
   for(const [i,du] of [-7.93,0,7.93].entries()){
    edgeBox(0x4d5659,e,u+du,g+1.98,.150,7.65,4.0,.29);
    pane(e,u+du,g+1.49,.33,6.65,2.77,0x465e67,i===1);
    edgeBox(0x585f60,e,u+du,g+3.46,.466,6.66,.645,.24);
    for(let k=0;k<4;k++)edgeBox(0x404a4d,e,u+du,g+3.25+k*.127,.593,6.60,.022,.021);
   }
   for(const du of [-12.28,-4.01,4.01,12.28])edgeBox(0x777e81,e,u+du,g+1.98,.283,.43,3.95,.72);
   for(const q of [-1,1])edgeBox(0xb4bab8,e,u+q*28.1,g+6.18,.11,27.0,2.23,.20);
   loc=localPt(e,u,16.9);
   // Ventilation housings are matched to visible PNOA roof housings.
   for(const [u,n] of [[121.62,-64.71],[120.86,-43.14],[120.81,-19.42],[84,-9.15],[39.35,-6.68]])chute(q,e,u,top,5.70,n,4.2);
  }else if(d.kind==='leroy'){
   const e=join(es[1],es[2]),u=e.L*.47,g=getLocal(e,u);loc=localPt(e,u,29);
   for(let i=0;i<5;i++){
    const u=e.L*(i+.50)/5;
    const ground=getLocal(e,u);
    edgeBox(0x54645d,e,u,ground+3.18,.084,e.L/5-.28,5.78,.13);
    pane(e,u,ground+1.79,.149,e.L/5-1.10,3.35,0x3d5a5a,i===2);
   }
   canopy(e,u,g+4.23,Math.min(96,e.L-3),1.75,3.55);
   apron(e,u-49,u+49,4.84,0xc0b9a7,.12);
   plate(e,u,g+6.90,31.0,3.34,0x2d8d69,'LEROY MERLIN');
   for(let n=0;n<6;n++)for(const r of [-12,-28,-46])chute(q,e,16+n*24,top,8.6,r,2.21);
  }else if(d.kind==='park'){
   // Anchored to MediaMarkt and Conforama POIs inside the shared north block;
   // these are the two storefronts facing the parking court, not on the road behind.
   const e=es[9];loc=localPt(e,e.L*.53,22);
   apron(e,.51,e.L-.44,5.45,0xb8b3a5,.122);
   for(const [t,name,paint] of [[.27,'Conforama',0x943236],[.74,'MediaMarkt',0x9e3434]]){
    const u=t*e.L,g=getLocal(e,u);
    pane(e,u,g+1.65,.13,e.L*.35,3.16,0x425b60,true);
    canopy(e,u,g+3.81,e.L*.39,1.48,3.13);
    plate(e,u,g+6.39,e.L*.33,2.74,paint,name);
   }
   for(const k of [10,11,12,13,14,15]){
    const f=es[k];
    for(let j=0;j<Math.ceil(f.L/13.8);j++){
     const N=Math.ceil(f.L/13.8),u=(j+.50)*f.L/N,yg=getLocal(f,u),w=f.L/N-1.16;
     if(w>2.65){
      pane(f,u,yg+1.82,.111,w,3.48,0x486369,j%2===0);
      plate(f,u,yg+4.34,w,1.38,[0x777e70,0x586b72,0x785458,0x475b62][(k+j)%4],null);
     }
    }
   }
   for(const [n,k,u,col,w] of [['adidas',11,14.4,0x333d41,9.84],['Ahorramás',15,11.3,0x2e7a70,11.25]]){
    const f=es[k],yg=getLocal(f,u);plate(f,u,yg+5.13,w,1.76,col,n);
   }
   for(let n=0;n<6;n++)for(const r of [-13,-26,-51])chute(q,e,8+n*13,top,7.5,r,1.72);
  }else if(d.kind==='factory'){
   const e=es[0],u=e.L*.55,g=getLocal(e,u);loc=localPt(e,u,26);
   // Continuous white insulated siding, green-sided office emphasis and a distinct
   // loading frontage. Roof panels are geometry, not an aerial image.
   plate(e,u,g+8.54,16.9,2.04,0xd0d5c9,'SEDIASA','#477456');
   apron(e,.3,e.L-.3,9.7,0xa6ada4,.105);
   for(let n=0;n<8;n++){
    const p=(n+.55)*e.L/8,bot=getLocal(e,p);
    edgeBox(0x445257,e,p,bot+1.86,.137,3.67,3.03,.22);
    edgeBox(0x61716d,e,p,bot+1.73,.272,3.07,2.78,.058);
    for(let i=0;i<5;i++)edgeBox(0x526561,e,p,bot+.60+.5*i,.308,3.06,.051,.035);
    edgeBox(0xb7b9af,e,p,bot+.22,.31,3.59,.18,.96);
    edgeBox(0x88948e,e,p,bot+3.55,.27,3.42,.19,.63);
   }
   const office=es[24],ou=office.L*.47,oy=getLocal(office,ou);
   edgeBox(0x537a5b,office,ou,oy+3.73,.086,office.L*.36,6.85,.17);
   pane(office,ou,oy+1.87,.22,office.L*.33,2.98,0x496a6d,true);
   pane(office,ou,oy+4.75,.22,office.L*.33,2.20,0x577581,false);
   const ang=-Math.atan2(e.dz,e.dx);
   for(let n=0;n<8;n++)for(let r=0;r<5;r++){
    const u=7.65+n*9.34,k=-12-r*12;
    if(!roofLimits(q,e,[u-4.1,u+4.1],[k-2.67,k+2.67]))continue;
    const [x,z]=localPt(e,u,k);
    recordBox(0x344c61,x,top+.137,z,8.05,.105,4.52,ang);
    for(let i=-1;i<=1;i++)edgeBox(0x68767f,e,u+i*2.0,top+.198,k,.044,.035,4.49);
   }
  }else{
   // Nike’s curved dark shell uses glazing along the public promenade only.
   // Replace the previous stock sign/facade for this one footprint.
   const look=[1661,2076];
   const selected=es.filter(e=>e.L>3).filter(e=>{
    const [x,z]=midpoint(e),N=(look[0]-x)*e.nx+(look[1]-z)*e.nz;
    return N/Math.hypot(x-look[0],z-look[1])>.28;
   });
   const e=selected.slice().sort((a,b)=>b.L-a.L)[0]||es[15],u=e.L*.50,g=getLocal(e,u);loc=localPt(e,u,18);
   for(const f of selected){
    const y=getLocal(f,f.L*.5);
    pane(f,f.L*.5,y+2.59,.109,f.L-.092,4.56,0x48616a,f===e);
    edgeBox(0x293a41,f,f.L*.5,y+4.68,.209,f.L-.06,.72,.24);
    edgeBox(0x586775,f,f.L*.5,y+5.52,.40,f.L+.07,.175,.84);
   }
   const cv=document.createElement('canvas');cv.width=684;cv.height=208;const cx=cv.getContext('2d');
   cx.fillStyle='#ff8055';cx.beginPath();cx.moveTo(36,102);cx.bezierCurveTo(8,157,49,185,99,174);cx.lineTo(646,23);
   cx.lineTo(145,133);cx.bezierCurveTo(69,147,58,125,36,102);cx.fill();
   mural(cv,e,u,g+4.72,.369,Math.min(e.L*.81,9.25),1.53);
  }
  done[id]={name:d.name,h:d.h,look:loc,...d.kind==='decathlon'?{footprint:q,portal:q[3]}:{}};
 }
 return done;
})();
