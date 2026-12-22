const coreStreet=(()=>{
 const F=D.coreDetails;
 const colors={sidewalk:0xb8b5a4,curb:0x9c9b8e,mark:0xd9d8c6,steel:0x555d5b,wood:0x83684b,stone:0xb6b1a3,soil:0x8e8764};
 const bins=new Map(), ax=(x,z)=>Math.floor(x/180)+':'+Math.floor(z/180), props=new Map();
 function stash(color,q){
  const key=color+':'+ax(q[0][0],q[0][2]);let r=bins.get(key);if(!r){r={a:[],color};bins.set(key,r);}
  const [a,b,c,d]=q;r.a.push(...a,...b,...c,...a,...c,...d);
 }
 function pos(x,z,y){return [x,heightAt(x,z)+y,z];}
 const edges=q=>q.slice(1).map((b,i)=>[q[i],b]);
 function sidewalk(q,w=1.65,surface='',derived=false){
  const c=surface==='asphalt'?0x858484:derived?0xbeb9ad:surface==='paving_stones'?0xc6bba7:colors.sidewalk;
  for(const [a,b] of edges(q)){
   const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);if(len<.15)continue;
   const ex=-dz/len,ez=dx/len,n=Math.ceil(len/.94);
   // Adjacent sidewalk strips and both curb vertices share precisely the
   // same ground queries. Keep the corner path and heights unchanged.
   const cornerCache=[[],[]];
   const p=(j,o,h)=>{
    const lane=o<0?0:1, cached=cornerCache[lane][j];
    if(cached)return cached[h>.03?0:1];
    const x=a[0]+j*dx/n+o*ex,z=a[1]+j*dz/n+o*ez;
    const base=heightAt(x,z), top=curbGrid.heightNearCrossing(x,z)+.014;
    const pair=[[x,base+top,z],[x,base+.016,z]];
    cornerCache[lane][j]=pair;
    return pair[h>.03?0:1];
   };
   for(let j=1;j<=n;j++){
    const x=a[0]+(j-.5)*dx/n,z=a[1]+(j-.5)*dz/n;
    if(curbGrid.carriageway(x,z,dx,dz))continue;
    if(!derived&&x>-52&&x<-30&&z>-65&&z<-32){
     const n=parkingBase.near(x,z);
     if(n.s>parkingBase.westApron-.25&&n.s<parkingBase.west+.4&&n.d<parkingBase.width(n.s)*.5+.24)continue;
    }
    if(derived&&(mallCourtyard.contains(x,z,.15)||parking.isCut(x,z,.24)||outsideCut(x,z)||(x>-60&&x<152&&z<-21&&z>-152&&parking.near(x,z).d<3.0)))continue;
    stash(c,[p(j-1,-w/2,.081),p(j,-w/2,.081),p(j,w/2,.081),p(j-1,w/2,.081)]);
    for(const k of [-.5,.5]){
     stash(colors.curb,[p(j-1,k*w,.082),p(j,k*w,.082),p(j,k*w,.016),p(j-1,k*w,.016)]);
    }
   }
  }
 }
 function strip(x,z,dx,dz,w,len,y,c){
  const p=(u,v)=>pos(x+dx*u-dz*v,z+dz*u+dx*v,y);
  stash(c,[p(-len*.5,-w*.5),p(len*.5,-w*.5),p(len*.5,w*.5),p(-len*.5,w*.5)]);
 }
 for(const [q,surface,width,derived] of curbGrid.lists)if(derived!=='suiza-draped'&&derived!=='covibar-draped')sidewalk(q,width,surface,derived);
 function xRef(q){
  if(q.some(([x,z])=>x>-45&&x<-39&&z>-54&&z<-45))return true;
  const a=q[0],b=q.at(-1),d=Math.hypot(a[0]-b[0],a[1]-b[1]);
  for(let i=0;i<Math.ceil(d);i++){const t=i/Math.max(1,Math.ceil(d));if(parking.isCut(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,.15))return true;}
  return false;
 }
 const crossingOffsets=q=>{
  const L=projected(q[0],q.at(-1)),[x,z]=q[1]??q[0];
  // The mapped footpath includes the ramps; paint only on the roadway in Chopera.
  if(q.length===3&&x>650&&x<721&&z>-1124&&z<-1050){
   const u=projected(q[0],q[1]);
   return [-3,-2,-1,0,1,2,3].map(i=>u+i*.77);
  }
  const spans=[];for(let u=.47;u<L-.35;u+=.81)spans.push(u);
  return spans;
 };
 for(const q of F.crossings){
  const a=q[0],b=q.at(-1),len=projected(a,b);
  if(xRef(q))continue;
  if(len<2.1||len>26)continue;
  const dx=(b[0]-a[0])/len,dz=(b[1]-a[1])/len;
  for(const u of crossingOffsets(q))strip(a[0]+dx*u,a[1]+dz*u,dx,dz,2.38,.405,.039,colors.mark);
 }
 function box(c,x,y,z,w,h,d,angle=0){
  const k=c+':'+ax(x,z);let a=props.get(k);if(!a){a={color:c,p:[]};props.set(k,a);}
  a.p.push([x,y,z,w,h,d,angle]);
 }
 function fence(q,type,kind,h){
  const hi=Number.parseFloat(h)||(type==='guard_rail'?.82:type==='kerb'?.107:type==='retaining_wall'?1.1:1.31);
  for(const [a,b] of edges(q)){
   const dx=b[0]-a[0],dz=b[1]-a[1],len=projected(a,b);
   if(len<.20||len>180)continue;
   const ex=dx/len,ez=dz/len,angle=-Math.atan2(dz,dx),N=Math.ceil(len/(type==='fence'?2.75:2.4));
   if(type==='fence'||type==='wall'||type==='retaining_wall'){
    const w=type==='fence'?.10:.17,Q=[[a[0]-ez*w,a[1]+ex*w],[b[0]-ez*w,b[1]+ex*w],[b[0]+ez*w,b[1]-ex*w],[a[0]+ez*w,a[1]-ex*w]];
    blocks.push({q:Q,l:Math.min(...Q.map(v=>v[0])),r:Math.max(...Q.map(v=>v[0])),t:Math.min(...Q.map(v=>v[1])),b:Math.max(...Q.map(v=>v[1])),kind:'fence'});
   }
   for(let i=1;i<=N;i++){
    const s=(i-1)/N,t=i/N,l=len/N;
    const A=[a[0]+s*dx,a[1]+s*dz],B=[a[0]+t*dx,a[1]+t*dz],x=(A[0]+B[0])*.5,z=(A[1]+B[1])*.5,y=heightAt(x,z);
    if(type==='wall'||type==='retaining_wall'||type==='kerb'){
     box(type==='kerb'?colors.curb:colors.stone,x,y+hi*.44,z,l+.061,hi+.09,type==='kerb'?.16:.26,angle);
    }else if(type==='guard_rail'){
     const tidy=railSegment(A,B);if(!tidy)continue;
     const [a,b]=tidy,[xx,zz]=[(a[0]+b[0])*.5,(a[1]+b[1])*.5];
     box(0x9b9d98,xx,heightAt(xx,zz)+hi*.72,zz,projected(a,b)+.035,.17,.13,angle);box(colors.steel,a[0],heightAt(...a)+hi*.43,a[1],.083,hi*.90,.091,angle);
     auditRail(a,b);
    }else{
     const metal=kind==='metal_bars'?0x4e5755:0x778477;
     box(metal,A[0],heightAt(...A)+hi*.5,A[1],.077,hi,.081,angle);
     box(metal,x,y+hi*.81,z,l+.05,.046,.048,angle);box(metal,x,y+hi*.20,z,l+.05,.036,.048,angle);
     const Nbar=Math.max(1,Math.floor(l/(kind==='metal_bars'?.19:.45)));
     for(let j=1;j<Nbar;j++){const f=j/Nbar,xx=mixR(A[0],B[0],f),zz=mixR(A[1],B[1],f);
      box(metal,xx,heightAt(xx,zz)+hi*.455,zz,.017,hi*.69,.019,angle);
     }
    }
   }
  }
 }
 for(const [q,type,kind,h] of F.fences)fence(q,type,kind,h);
 for(const [q,kind] of D.coreSurvey?.pitches||[]){
  if(q.length<4||q.length>8)continue;
  const e=projected(q[0],q[1])>projected(q[1],q[2])?0:1;
  const [a,b,c,d]=[q[e],q[(e+1)%q.length],q[(e+2)%q.length],q[(e+3)%q.length]];
  const L=projected(a,b),W=projected(b,c);
  if(L<8||W<4||Math.abs(projected(d,c)-L)>L*.28||Math.abs(projected(a,d)-W)>W*.28)continue;
  const origin=[(a[0]+b[0]+c[0]+d[0])*.25,(a[1]+b[1]+c[1]+d[1])*.25];
  const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
  const map=(u,v)=>[origin[0]+u*dx-v*dz,origin[1]+u*dz+v*dx];
  const cLine=0xcdd1b7,stroke=.085, mark=(u,v,x,y)=>{
   const a=map(u,v),b=map(x,y),l=projected(a,b);if(l<.10)return;
   const sx=(b[0]-a[0])/l,sz=(b[1]-a[1])/l,n=Math.ceil(l/2.5);
   for(let j=0;j<n;j++){
    const t=(j+.5)/n;strip(mixR(a[0],b[0],t),mixR(a[1],b[1],t),sx,sz,stroke,l/n+.01,.034,cLine);
   }
  };
  const rect=(xl,zl,xr,zr)=>{mark(xl,zl,xr,zl);mark(xr,zl,xr,zr);mark(xr,zr,xl,zr);mark(xl,zr,xl,zl);};
  const u=L*.478,v=W*.469;rect(-u,-v,u,v);mark(0,-v,0,v);
  if(kind==='tennis'){
   for(const vv of [-v*.78,v*.78])mark(-u,vv,u,vv);
   for(const uu of [-u*.55,u*.55])mark(uu,-v*.78,uu,v*.78);
   mark(-u*.55,0,u*.55,0);
  }else if(kind==='soccer'||kind==='american_football'){
   for(const side of [-1,1]){
    const a=side*u,b=a-side*Math.min(15.8,u*.45);
    rect(a,-v*.62,b,v*.62);
   }
   const r=Math.min(9.0,W*.17);
   for(let i=0;i<32;i++){
    const a=i/32*Math.PI*2,b=(i+1)/32*Math.PI*2;mark(Math.sin(a)*r,Math.cos(a)*r,Math.sin(b)*r,Math.cos(b)*r);
   }
  }
 }
 function addSeat(x,z,matl,back,idx){
  const y=heightAt(x,z)+.02;
  if(matl==='concrete'&&back==='no'){
   const ang=-.37;
   box(0xb9b5a7,x,y+.31,z,1.90,.255,.53,ang);box(0xa6a394,x,y+.095,z,1.52,.23,.42,ang);
  }else{
   const ang=idx*.63,ca=Math.cos(ang),sa=Math.sin(ang);
   for(const a of [-.56,.56])box(colors.steel,x+ca*a,y+.25,z-sa*a,.075,.49,.39,ang);
   for(const v of [-.16,-.055,.052,.157])box(colors.wood,x+sa*v,y+.49,z+ca*v,1.61,.045,.089,ang);
   if(back!=='no')for(const v of [.70,.84])box(colors.wood,x+sa*.24,y+v,z+ca*.24,1.61,.09,.055,ang);
  }
 }
 F.benches.forEach(([q,t,b],i)=>addSeat(...q,t,b,i));
 for(const [x,z,L,W] of F.beds){
  const e={dx:Math.cos(.38),dz:Math.sin(.38)};const ang=-.38,y=heightAt(x,z)+.06;
  for(const v of [-W*.5,W*.5]){
   const X=x-e.dz*v,Z=z+e.dx*v;box(colors.stone,X,heightAt(X,Z)+.08,Z,L,.18,.18,ang);
  }
  for(const u of [-L*.5,L*.5]){
   const X=x+e.dx*u,Z=z+e.dz*u;box(colors.stone,X,heightAt(X,Z)+.08,Z,.18,.18,W,ang);
  }
 }
 // The low circular pool/fountain is south of the plaza, inside the mapped roundabout.
 const q=F.fountain,cX=q.reduce((u,p)=>u+p[0],0)/q.length,cZ=q.reduce((u,p)=>u+p[1],0)/q.length;
 const Y=heightAt(cX,cZ),R=q.reduce((u,p)=>u+projected(p,[cX,cZ]),0)/q.length;
 const pool=new T.Mesh(new T.CylinderGeometry(R,R,.38,48),mat(0xaca694));pool.position.set(cX,Y+.20,cZ);pool.receiveShadow=true;scene.add(pool);
 const surface=new T.Mesh(new T.CylinderGeometry(R*.94,R*.94,.034,48),new T.MeshStandardMaterial({color:0x527d74,roughness:.27,metalness:.20}));surface.position.set(cX,Y+.405,cZ);scene.add(surface);

 const signFaces=new Map();
 function roadSign(type){
  let matl=signFaces.get(type);if(matl)return matl;
  const c=document.createElement('canvas');c.width=c.height=160;const g=c.getContext('2d');
  const oct=type==='stop';g.lineJoin='round';g.beginPath();
  const shape=oct?Array.from({length:8},(_,i)=>[80+73*Math.cos((i+.5)*Math.PI/4),80+73*Math.sin((i+.5)*Math.PI/4)]):[[7,34],[153,34],[80,154]];
  for(let i=0;i<shape.length;i++)i?g.lineTo(...shape[i]):g.moveTo(...shape[i]);g.closePath();
  g.fillStyle=oct?'#ac3d32':'#f1e7d6';g.fill();g.lineWidth=oct?5:12;g.strokeStyle=oct?'#f7efe0':'#b24133';g.stroke();
  if(oct){g.fillStyle='#fff5e3';g.font='800 44px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText('STOP',80,84);}
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
  matl=new T.MeshStandardMaterial({map:tex,alphaTest:.3,transparent:false,side:T.DoubleSide,roughness:.65});
  signFaces.set(type,matl);return matl;
 }
 const stopGeo=new T.PlaneGeometry(.61,.61);
 const SG=D.coreRoadSurvey?.signs||[];
 for(const [[x,z],type] of SG){
  let near=null,dd=26;
  for(const [q,w,c,isOne] of D.coreRoadSurvey?.roads||[]){
   if(c==='service')continue;
   for(const [a,b] of edges(q)){
    const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<1)continue;
    const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(l*l))),xx=a[0]+t*dx,zz=a[1]+t*dz,dr=(xx-x)**2+(zz-z)**2;
    if(dr<dd){near={dx:dx/l,dz:dz/l,x:xx,z:zz,w,t,c,isOne};dd=dr;}
   }
  }
  if(!near)continue;
  const dir=near.isOne||near.t>.5?1:-1;
  const delta=near.w*.5+.65,xx=near.x-dir*near.dz*delta,zz=near.z+dir*near.dx*delta;
  const h=heightAt(xx,zz);box(0x92928a,xx,h+1.26,zz,.049,2.52,.049);
  const sign=new T.Mesh(stopGeo,roadSign(type));sign.position.set(xx-dir*near.dx*.033,h+2.35,zz-dir*near.dz*.033);sign.rotation.y=Math.atan2(-dir*near.dx,-dir*near.dz);scene.add(sign);
 }
 const paveMaterials=new Map(),stoneColors=new Set([0xbeb9ad,0xc6bba7,colors.sidewalk]);
 function masonryMaterial(color){
  if(!stoneColors.has(color))return mat(color);
  if(paveMaterials.has(color))return paveMaterials.get(color);
  const m=mat(color).clone();m.roughness=.91;
  m.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec2 blockXY;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nblockXY=position.xz;');
   shader.fragmentShader='varying vec2 blockXY;\nfloat cobHash(vec2 p){return fract(sin(dot(p,vec2(59.3,103.1)))*15731.74); }\n'+shader.fragmentShader
    .replace('#include <color_fragment>',`#include <color_fragment>
      vec2 uv0=mat2(.91,-.414,.414,.91)*blockXY/vec2(.255,.151);
      uv0.x+=.5*mod(floor(uv0.y),2.0);
      vec2 pix=smoothstep(.04,.31,fwidth(uv0));
      vec2 f=abs(fract(uv0)-.5);
      float joint=max(smoothstep(.44-pix.x*.20,.495+pix.x*.12,f.x),smoothstep(.425-pix.y*.20,.493+pix.y*.12,f.y));
      float relief=(1.-smoothstep(.18,.62,max(fwidth(uv0.x),fwidth(uv0.y))));
      float bevel=smoothstep(.32,.44,max(f.x,f.y))*(1.-joint);
      float grains=cobHash(floor(blockXY*95.0))-.5;
      float shade=(cobHash(floor(uv0))-.5)*.24+grains*.12;
      diffuseColor.rgb*=1.+relief*(shade+bevel*.16-joint*.42);
    `);
  };
  m.customProgramCacheKey=()=> 'rivas-masonry-v1';paveMaterials.set(color,m);return m;
 }
 // The west end of the Constitution plaza is a single pedestrian surface,
 // not separate OSM sidewalk ribbons. Keep the physical terrain, road and all
 // openings unchanged; render slabs only within the mapped square.
 // Public OpenStreetMap objects. Shape/orientation estimates are fitted without moving the node.
 const mappedFurniture=[];
 for(const [id,kind,x,z] of [['2732480690','bicin',4.84,33.17],['11494439496','bicin',54.68,-187.69],['12308286715','recicla',95.26,-94.57],['12467277129','recicla',-65.96,74.8],['13696117214','recicla',-191.95,139.47],['12468845263','recicla',-248.71,-79.4],['12467226392','canina',64.11,-232.04]]){
  const dock=kind==='bicin',bin=kind==='canina',half=dock?2.45:bin?.25:.6,depth=dock?.36:bin?.25:.45;
  const near=D.b.map(b=>b[0]).filter(q=>Math.min(...q.map(p=>p[0]))<x+3&&Math.max(...q.map(p=>p[0]))>x-3&&Math.min(...q.map(p=>p[1]))<z+3&&Math.max(...q.map(p=>p[1]))>z-3);
  function ok(X,Z){return !curbGrid.carriageway(X,Z)&&!mallCourtyard.contains(X,Z,.25)&&!parking.isCut(X,Z,.30)&&!outsideCut(X,Z)&&!near.some(q=>fundInside(X,Z,q));}
  const angles=[0,Math.PI*.5,Math.PI*.25,-Math.PI*.25],samples=Array.from({length:11},(_,i)=>half*(i/5-1));
  const angle=angles.find(a=>samples.every(u=>[-depth,0,depth].every(v=>ok(x+Math.cos(a)*u+Math.sin(a)*v,z-Math.sin(a)*u+Math.cos(a)*v))));
  if(angle===undefined)continue;
  const p=u=>[x+Math.cos(angle)*u,z-Math.sin(angle)*u];
  const part=(col,u,y,w,h,d)=>{const [X,Z]=p(u);box(col,X,heightAt(X,Z)+.032+y,Z,w,h,d,angle);};
  if(dock){
   part(0x69716c,0,.065,4.87,.13,.42);
   for(let i=0;i<10;i++){const u=(i-4.5)*.45;part(0x3e5554,u,.295,.12,.43,.24);part(0x9ca6a1,u,.525,.18,.08,.28);}
   part(0x23575d,2.18,.79,.33,1.58,.26);part(0xddd8c8,2.18,1.34,.34,.25,.28);
  }else if(bin){
   part(0x697570,0,.42,.09,.83,.09);part(0x838d88,0,.79,.37,.45,.32);part(0x333e39,0,1.022,.31,.04,.26);
  }else{
   part(0x59645f,0,.60,1.15,1.18,.85);part(0x76807a,0,1.225,1.18,.09,.88);part(0x333d38,0,1.274,.62,.018,.31);
  }
  mappedFurniture.push({id,kind,x,z,angle});
 }
 const plazaPaving=(()=>{
  const extent=[-53.6,-53.8,19.5,6.6], polygon=D.s;
  const nearby=(q)=>Math.min(...q.map(p=>p[0]))<extent[2]&&Math.max(...q.map(p=>p[0]))>extent[0]&&
   Math.min(...q.map(p=>p[1]))<extent[3]&&Math.max(...q.map(p=>p[1]))>extent[1];
  const cs=Math.cos(.38),sn=Math.sin(.38);
  const beds=F.beds.map(([x,z,l,w])=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>{
   const a=u*(l*.5+.12),b=v*(w*.5+.12);
   return [x+a*cs-b*sn,z+a*sn+b*cs];
  }));
  const excluded=[...beds,...D.p.filter(nearby),...D.b.map(b=>b[0]).filter(nearby)];
  const step=.48,vertices=[];
  const mask=new Map();
  function onPaving(x,z){
   const key=x.toFixed(5)+':'+z.toFixed(5);
   if(mask.has(key))return mask.get(key);
   let open=fundInside(x,z,polygon)&&!excluded.some(q=>fundInside(x,z,q))&&
     !curbGrid.carriageway(x,z)&&!mallCourtyard.contains(x,z,.38)&&!outsideCut(x,z);
   if(open&&z<-28){
    const ramp=parking.near(x,z);
    open=!parking.isCut(x,z,.34)&&ramp.d>=parking.width(ramp.s)*.5+.47;
   }
   // Spare the active car lane even where the width inferred by the curb grid
   // has a near-parallel pedestrian overlap.
   open=open&&!curbGrid.carriageway(x-.42,z)&&!curbGrid.carriageway(x+.42,z)&&
      !curbGrid.carriageway(x,z-.42)&&!curbGrid.carriageway(x,z+.42);
   mask.set(key,open);return open;
  }
  function add(a,b,c){
   const mx=(a[0]+b[0]+c[0])/3,mz=(a[1]+b[1]+c[1])/3;
   if(!onPaving(mx,mz)||![a,b,c].every(([x,z])=>onPaving(x,z)))return;
   for(const [x,z] of [a,b,c])vertices.push(x,heightAt(x,z)+.032,z);
  }
  for(let z=extent[1];z+step<extent[3];z+=step)for(let x=extent[0];x+step<extent[2];x+=step){
   const a=[x,z],b=[x+step,z],c=[x+step,z+step],d=[x,z+step];
   add(a,c,b); add(a,d,c);
  }
  if(!vertices.length)return null;
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.computeVertexNormals();
  // Stable world-space texture, with joint strength faded using pixel width.
  // The orthophoto is a location reference, not a texture stamped into the game.
  const matl=mat(0xc3b9a7).clone();matl.roughness=.92;
  matl.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec2 placaXY;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nplacaXY=position.xz;');
   shader.fragmentShader='varying vec2 placaXY;\nfloat slabVariation(vec2 p){return fract(sin(dot(p,vec2(79.13,112.97)))*13717.53); }\n'+shader.fragmentShader
    .replace('#include <color_fragment>',`#include <color_fragment>
      vec2 m=mat2(.924,-.382,.382,.924)*placaXY;
      vec2 p=m/vec2(.46,.29); p.x+=.5*mod(floor(p.y),2.);
      vec2 px=fwidth(p), f=abs(fract(p)-.5);
      float detail=1.-smoothstep(.15,.55,max(px.x,px.y));
      float joint=max(smoothstep(.454,.493,f.x),smoothstep(.450,.491,f.y));
      float shade=(slabVariation(floor(p))-.5)*.11;
      float grain=(slabVariation(floor(m*67.))-.5)*.068;
      diffuseColor.rgb*=1.+detail*(shade+grain-.26*joint);
    `);
  };
  matl.customProgramCacheKey=()=> 'rivas-plaza-slab-west-1';
  const o=new T.Mesh(g,matl);o.name='Plaza Constitución · losas oeste';o.receiveShadow=true;scene.add(o);
  // Fictional furniture, aligned with the paving and kept outside the public
  // through route. Reserve the full footprint plus room to pass on all sides.
  const plazaFurniture=[];
  const reserve=[[-52.05,-38.7],[-55.90,-35.28],[-45.56,-24.76],[-30.5,-25.5],[-21.5,-37],[-13.68,-48.50]];
  const clearDistance=(x,z,a,b)=>{
   const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));
   return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);
  };
  function fit(x,z,r){
   if(!onPaving(x,z)||edges(reserve).some(([a,b])=>clearDistance(x,z,a,b)<3+r)||
     F.benches.some(([[a,b]])=>Math.hypot(x-a,z-b)<2.2+r))return false;
   for(let i=0;i<16;i++){
    const a=i*Math.PI/8;
    if(!onPaving(x+r*Math.cos(a),z+r*Math.sin(a)))return false;
   }
   return plazaFurniture.every(p=>Math.hypot(x-p.x,z-p.z)>r+p.r+3);
  }
  for(const [kind,cx,cz,r] of [['bike',-43,-11,2.1],['bin',-12,-12,1.05],['bench',-35,-9,1.6],['bin',1,-36,1.05]]){
   const options=[];
   for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++)options.push([i,j]);
   options.sort((a,b)=>a[0]**2+a[1]**2-b[0]**2-b[1]**2);
   const spot=options.map(([i,j])=>[cx+i*.67,cz+j*.67]).find(([x,z])=>fit(x,z,r));
   if(!spot)continue;
   const [x,z]=spot,y=heightAt(x,z)+.032;
   plazaFurniture.push({kind,x,z,r});
   if(kind==='bike')for(const u of [-1.12,-.56,0,.56,1.12]){
    for(const t of [-.32,.32])box(0x65706e,x+u,y+.37,z+t,.065,.75,.065,0);
    box(0x76807e,x+u,y+.735,z,.065,.065,.705,0);
   }
   if(kind==='bench')addSeat(x,z,'wood','yes',0);
   const [rx,rz]=kind==='bike'?[1.16,.355]:kind==='bench'?[.81,.28]:[.24,.235];
   const q=[[x-rx,z-rz],[x+rx,z-rz],[x+rx,z+rz],[x-rx,z+rz]];
   blocks.push({...datumOf(q),q,kind:'plazaFurniture'});
   if(kind==='bin'){
    box(0x354543,x,y+.45,z,.45,.90,.44,0);
    box(0x64726c,x,y+.925,z,.48,.05,.47,0);
    box(0x1b2523,x,y+.928,z-.08,.29,.012,.14,0);
    box(0x8e9b91,x,y+.67,z+.223,.20,.035,.01,0);
   }
  }
  // Decorative walkers use verified strips of public paving, not traffic lanes.
  const people=[], pedestrianGeo=new T.BoxGeometry(1,1,1);
  function pedSafe(x,z){
   if(edges(reserve).some(([a,b])=>clearDistance(x,z,a,b)<3)||plazaFurniture.some(p=>Math.hypot(x-p.x,z-p.z)<p.r+.45)||F.benches.some(([[a,b]])=>Math.hypot(x-a,z-b)<1.6))return false;
   return [[0,0],[.4,0],[-.4,0],[0,.4],[0,-.4]].every(([u,v])=>onPaving(x+u,z+v));
  }
  const clothes=[0xb17b53,0x637c84,0x71546e,0x59644b];
  for(let z=-49;z<4&&people.length<4;z+=7){
   const len=12;
   for(let x=-48;x+len<17;x+=2){
    if(!Array.from({length:61},(_,i)=>pedSafe(x+i*.2,z)).every(Boolean))continue;
    const i=people.length, model=new T.Group(); model.name='Peatón de plaza '+(i+1);
    function part(parent,col,w,h,d,x,y,z){const m=new T.Mesh(pedestrianGeo,mat(col));m.scale.set(w,h,d);m.position.set(x,y,z);parent.add(m);}
    part(model,clothes[i],.42,.51,.24,0,1.16,0);
    part(model,[0xa97759,0x9b624c,0xc38963,0x774d38][i],.23,.25,.22,0,1.56,0);
    part(model,0x393132,.245,.095,.23,0,1.705,0);
    const limbs=[];
    for(const side of [-1,1]){
     const leg=new T.Group(),arm=new T.Group();
     leg.position.set(side*.105,.89,0);arm.position.set(side*.265,1.38,0);model.add(leg,arm);
     part(leg,0x353c44,.13,.69,.14,0,-.35,0);part(leg,0x272b2c,.14,.12,.23,0,-.73,.038);
     part(arm,clothes[i],.12,.51,.14,0,-.23,0);limbs.push(leg,arm);
    }
    people.push({model,limbs,x,z,len,t:i*3.1,speed:1.04+i*.12});scene.add(model);break;
   }
  }
  function tickPedestrians(dt,view){
   let changed=false;
   for(const p of people){
    const was=p.model.visible;
    p.model.visible=!view||Math.hypot(view.x-p.x,view.z-p.z)<230;
    changed=changed||was!==p.model.visible;
    if(!p.model.visible)continue;
    p.t=(p.t+dt*p.speed)%(2*p.len);
    const turn=p.t/p.len*Math.PI, travelled=p.len*(1-Math.cos(turn))*.5;
    const phase=Math.sin(p.t*5.7)*.30*Math.abs(Math.sin(turn));
    p.model.rotation.y=Math.sign(Math.sin(turn)||1)*Math.PI*.5;
    p.model.position.set(p.x+travelled,heightAt(p.x+travelled,p.z)+.032,p.z);
    p.limbs.forEach((g,i)=>g.rotation.x=phase*([1,-.72,-1,.72][i]));
    changed=changed||dt>0;
   }
   return changed;
  }
  tickPedestrians(0);
  return {triangles:vertices.length/9,areaM2:+(vertices.length/18*step*step).toFixed(2), furniture:plazaFurniture,pedestrianLanes:people.map(({x,z,len})=>({x,z,len})),tickPedestrians};
 })();
 // Public pedestrian OSM paths w1110827305 and w1347823600 at their existing axes.
 const pabloWalk=(()=>{
  const starts=new Map([
   ['-138.27,-22.45','1110827305'],['-103,-29.09','1347823600'],
   ['-153.72,32.9','1102984367'],['-277.68,-110.97','197955811'],
   ['-271.62,-185.42','1102984377'],['-284.59,-94.47','197955807']
  ]);
  const existing=new Set(['1110827305','1347823600']);
  const rows=D.r.filter(([q,w,t])=>t==='footway'&&q.length>1&&starts.has(q[0].join(',')));
  const insideBox=q=>Math.min(...q.map(p=>p[0]))<-88&&Math.max(...q.map(p=>p[0]))>-356&&Math.min(...q.map(p=>p[1]))<76&&Math.max(...q.map(p=>p[1]))>-189;
  const roofs=D.b.map(b=>b[0]).filter(insideBox), panels=[];
  const valid=(x,z)=>!curbGrid.carriageway(x,z)&&!parking.isCut(x,z,.2)&&!mallCourtyard.contains(x,z,.2)&&!outsideCut(x,z)&&!roofs.some(q=>fundInside(x,z,q));
  for(const [q,width] of rows){
   const osm=starts.get(q[0].join(',')),reuse=existing.has(osm);
   let painted=0,n=0,skip=0;
   for(const [a,b] of edges(q)){
    const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);if(L<.2)continue;
    const count=Math.ceil(L/.52),h=Math.min(.825,width*.49),cell=L/count;
    const pt=(s,v)=>[a[0]+(dx*s-dz*v)/L,a[1]+(dz*s+dx*v)/L];
    const p=(s,v,y)=>pos(...pt(s,v),y);
    for(let i=0;i<count;i++){
     const s=i*cell,m=s+cell*.5,e=s+cell;
     if(![s,m,e].every(u=>[-h,0,h].every(v=>{const [x,z]=pt(u,v);return valid(x,z)&&(reuse||!curbGrid.rise(x,z));}))){skip++;continue;}
     stash(0x9c988c,[p(s,-h,.028),p(e,-h,.028),p(e,h,.028),p(s,h,.028)]);
     for(let j=0;j<3;j++){
      const l=-h+j*h*2/3,r=l+h*2/3,color=[0xbab5a8,0xc0baad,0xb6b1a5][(i+j*2+n)%3];
      stash(color,[p(s+.008,l+.008,.035),p(e-.008,l+.008,.035),p(e-.008,r-.008,.035),p(s+.008,r-.008,.035)]);
     }
     painted+=cell;n++;
    }
   }
   panels.push({osm,metres:+painted.toFixed(2),panels:n,masked:skip});
  }
  return panels;
 })();
 for(const {a,color} of bins.values()){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.computeVertexNormals();const obj=new T.Mesh(g,masonryMaterial(color));if(color===colors.mark)obj.name='CORE ZEBRAS';obj.receiveShadow=true;scene.add(obj);
 }
 for(const {p,color} of props.values()){
  const m=new T.InstancedMesh(new T.BoxGeometry(1,1,1),mat(color),p.length),o=new T.Object3D();
  p.forEach(([x,y,z,w,h,d,angle],i)=>{o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.y=angle;o.updateMatrix();m.setMatrixAt(i,o.matrix);});
  m.castShadow=true;m.receiveShadow=true;scene.add(m);
 }
 return {plazaPaving,crossingOffsets,mappedFurniture,pabloWalk,sidewalks:curbGrid.lists.length,masonry:paveMaterials.size,crossings:F.crossings.length,benches:F.benches.length,fences:F.fences.length};
})();
