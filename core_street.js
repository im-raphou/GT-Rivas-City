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
   const p=(j,o,h)=>{const x=a[0]+j*dx/n+o*ex,z=a[1]+j*dz/n+o*ez;return pos(x,z,h>.03?curbGrid.heightNearCrossing(x,z)+.014:h);};
   for(let j=1;j<=n;j++){
    const x=a[0]+(j-.5)*dx/n,z=a[1]+(j-.5)*dz/n;
    if(curbGrid.carriageway(x,z,dx,dz))continue;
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
 for(const [q,surface,width,derived] of curbGrid.lists)sidewalk(q,width,surface,derived);
 function xRef(q){
  if(q.some(([x,z])=>x>-45&&x<-39&&z>-54&&z<-45))return true;
  const a=q[0],b=q.at(-1),d=Math.hypot(a[0]-b[0],a[1]-b[1]);
  for(let i=0;i<Math.ceil(d);i++){const t=i/Math.max(1,Math.ceil(d));if(parking.isCut(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,.15))return true;}
  return false;
 }
 for(const q of F.crossings){
  const a=q[0],b=q.at(-1),len=projected(a,b);
  if(xRef(q))continue;
  if(len<2.1||len>26)continue;
  const dx=(b[0]-a[0])/len,dz=(b[1]-a[1])/len;
  for(let u=.47;u<len-.35;u+=.81)strip(a[0]+dx*u,a[1]+dz*u,dx,dz,2.38,.405,.039,colors.mark);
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
 for(const {a,color} of bins.values()){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.computeVertexNormals();const obj=new T.Mesh(g,masonryMaterial(color));obj.receiveShadow=true;scene.add(obj);
 }
 for(const {p,color} of props.values()){
  const m=new T.InstancedMesh(new T.BoxGeometry(1,1,1),mat(color),p.length),o=new T.Object3D();
  p.forEach(([x,y,z,w,h,d,angle],i)=>{o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.y=angle;o.updateMatrix();m.setMatrixAt(i,o.matrix);});
  m.castShadow=true;m.receiveShadow=true;scene.add(m);
 }
 return {sidewalks:curbGrid.lists.length,masonry:paveMaterials.size,crossings:F.crossings.length,benches:F.benches.length,fences:F.fences.length};
})();
