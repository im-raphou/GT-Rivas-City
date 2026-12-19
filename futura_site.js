const southLandmarks=(()=>{
 const hData=D.h2o,match=id=>D.b.find(b=>b[2]===id),mall=match('h2o'),metro=match('futura');
 if(!hData||!mall||!metro)return null;
 const edge=(a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);return {a,b,L,dx:dx/L,dz:dz/L,nx:dz/L,nz:-dx/L};};
 const worldL=(p,y)=>[p[0],y,p[1]];
 const normalQ=q=>Math.sign(q.reduce((s,[x,z],i)=>{const [u,v]=q[(i+1)%q.length];return s+x*v-z*u;},0));
 const faces=q=>q.map((p,i)=>{const e=edge(p,q[(i+1)%q.length]);if(normalQ(q)<0){e.nx*=-1;e.nz*=-1;}return e;});
 function pushQuad(arr,a,b,c,d){arr.push(...a,...b,...c,...a,...c,...d);}
 function draw(a,material){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.computeVertexNormals();
  const m=new T.Mesh(g,typeof material==='number'?mat(material):material);
  m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;
 }
 function flat(q,y,c){const a=[],tri=T.ShapeUtils.triangulateShape(q.map(([x,z])=>new T.Vector2(x,z)),[]);
  for(const u of tri)for(const i of u){a.push(...worldL(q[i],typeof y==='function'?y(q[i]):y));}
  return draw(a,c);
 }
 function collision(q,kind){const xx=q.map(p=>p[0]),zz=q.map(p=>p[1]);blocks.push({q,l:Math.min(...xx),r:Math.max(...xx),t:Math.min(...zz),b:Math.max(...zz),kind});}
 const metal=0x9ca9aa,silver=0xd6dcda,dark=0x4b5556,glass=0x5c8484,walk=0xb9ad99,stone=0xafafa6,blue=0x194677;
 const lakeY=-37.58;
 const waterTime={value:0},reflectionOn={value:0},reflectionMatrix={value:new T.Matrix4()};
 const reflection=new T.WebGLRenderTarget(touch?256:512,touch?160:320,{depthBuffer:true});
 const waterMat=new T.ShaderMaterial({
  uniforms:{time:waterTime,eye:{value:new T.Vector3()},night:controls.night,mirrored:{value:reflection.texture},matrixM:reflectionMatrix,useMirror:reflectionOn},
  side:T.DoubleSide,
  vertexShader:`varying vec3 w; varying vec4 refl;uniform mat4 matrixM;
  void main(){w=(modelMatrix*vec4(position,1.)).xyz;refl=matrixM*vec4(w,1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float time,night,useMirror;uniform vec3 eye;uniform sampler2D mirrored;varying vec3 w;varying vec4 refl;
  void main(){
   vec2 p=w.xz;
   float a=sin(dot(p,vec2(.91,.42))+time*1.72),b=sin(dot(p,vec2(-.52,1.33))+time*.79),c=sin(dot(p,vec2(2.6,.59))-time*2.7);
   vec3 norm=normalize(vec3(a*.070+c*.021,1.,b*.074-c*.023));
   vec3 V=normalize(eye-w);
   float f=.24+.69*pow(1.-clamp(dot(norm,V),0.,1.),3.);
   vec3 shallow=vec3(.11,.226,.221), sky=vec3(.29,.49,.59);
   shallow=mix(shallow,vec3(.013,.076,.091),night);
   sky=mix(sky,vec3(.022,.056,.112),night);
   vec2 uv=clamp(refl.xy/max(.01,refl.w)+norm.xz*.19,vec2(.002),vec2(.998));
   vec3 mirror=texture2D(mirrored,uv).rgb;
   sky=mix(sky,mirror,useMirror*.85);
   float sheen=pow(max(0.,dot(reflect(-normalize(vec3(-.57,.67,.40)),norm),V)),86.)*(1.-night);
   vec3 co=mix(shallow,sky,f)+vec3(.44,.34,.19)*sheen+(a+b)*.005;
   gl_FragColor=vec4(max(co,0.),1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`
 });
 const water=flat(hData.lake,lakeY,waterMat);water.castShadow=false;water.receiveShadow=false;
 collision(hData.lake,'lake');
 const mirrorCam=new T.PerspectiveCamera(),clip=new T.Plane(),cv=new T.Vector4(),qv=new T.Vector4(),refEye=new T.Vector3(),refDir=new T.Vector3(),refUp=new T.Vector3();
 const bias=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);
 let lastRef=-100;
 function renderWater(view,now){
  waterTime.value=now/1000;waterMat.uniforms.eye.value.copy(view.position);
  if(view.position.y<lakeY+.06||view.position.distanceToSquared(_lakeMid)>470*470||touch){reflectionOn.value=0;return;}
  if(now-lastRef<72)return;lastRef=now;
  view.updateMatrixWorld();view.getWorldDirection(refDir);
  refEye.set(view.position.x,2*lakeY-view.position.y,view.position.z);
  refDir.y*=-1;refUp.set(0,1,0).applyQuaternion(view.quaternion);refUp.y*=-1;refUp.multiplyScalar(-1);
  mirrorCam.position.copy(refEye);mirrorCam.up.copy(refUp);mirrorCam.lookAt(refEye.clone().add(refDir));
  mirrorCam.near=view.near;mirrorCam.far=view.far;mirrorCam.projectionMatrix.copy(view.projectionMatrix);mirrorCam.updateMatrixWorld();
  reflectionMatrix.value.copy(bias).multiply(mirrorCam.projectionMatrix).multiply(mirrorCam.matrixWorldInverse);
  clip.setFromNormalAndCoplanarPoint(new T.Vector3(0,1,0),new T.Vector3(0,lakeY,0)).applyMatrix4(mirrorCam.matrixWorldInverse);
  cv.set(clip.normal.x,clip.normal.y,clip.normal.z,clip.constant);
  const el=mirrorCam.projectionMatrix.elements;
  qv.set((Math.sign(cv.x)+el[8])/el[0],(Math.sign(cv.y)+el[9])/el[5],-1,(1+el[10])/el[14]);
  cv.multiplyScalar(2/cv.dot(qv));el[2]=cv.x;el[6]=cv.y;el[10]=cv.z+1-.004;el[14]=cv.w;
  const old=renderer.getRenderTarget(),prior=sky.position.clone();water.visible=false;sky.position.copy(mirrorCam.position);
  reflection.texture.colorSpace=T.LinearSRGBColorSpace;
  try {renderer.setRenderTarget(reflection);renderer.clear();renderer.render(scene,mirrorCam);reflectionOn.value=1;}
  finally{renderer.setRenderTarget(old);water.visible=true;sky.position.copy(prior);}
 }
 const _lakeMid=new T.Vector3(1670,lakeY,1952);
 flat(hData.pier,lakeY+.52,walk);
 for(const e of faces(hData.pier)){
  if(e.L<1.6)continue;
  edgeBox(0x70685a,e,e.L*.5,lakeY+.47,0,e.L,.19,.16);
  edgeBox(0xc5c8bf,e,e.L*.5,lakeY+1.50,0,e.L,.060,.058);
  for(let u=.15;u<e.L;u+=2.1)edgeBox(0xb3b6ae,e,u,lakeY+1.01,0,.045,.95,.046);
 }
 // The west-facing "sail" is on the lake side, following the actual facade polyline.
 const [q]=mall, mallBase=-37.18, boundary=faces(q);
 collision(q,'h2o');
 const sail=q.slice(6,16),lens=[0];
 for(let i=1;i<sail.length;i++)lens.push(lens[i-1]+projected(sail[i-1],sail[i]));
 const span=lens.at(-1),topAt=(t)=>mallBase+13.95+(Math.sin(t*Math.PI)*1.03)-(t>.65?(t-.65)*2:0);
 function S(t){const u=t*span;let j=0;while(j+2<lens.length&&lens[j+1]<u)j++;
  const e=edge(sail[j],sail[j+1]);e.nx*=-1;e.nz*=-1;
  return {x:mixR(e.a[0],e.b[0],(u-lens[j])/e.L),z:mixR(e.a[1],e.b[1],(u-lens[j])/e.L),nx:e.nx,nz:e.nz};
 }
 function sailPoint(t,v,pad=0){const e=S(t),g=Math.sin(v*Math.PI)*3.25+pad;
  return [e.x+e.nx*g,mixR(mallBase+1.04,topAt(t),v),e.z+e.nz*g];
 }
 const gx=[[],[],[],[],[]], ribs=[], sill=[], roof=[];
 const shades=[0x608181,0x577779,0x638989,0x729995,0x4f6c72];
 const N=48,J=8;
 for(let i=0;i<N;i++)for(let j=0;j<J;j++){
  const t=i/N,u=(i+1)/N,a=j/J,b=(j+1)/J;
  const color=Math.abs(Math.floor(Math.sin(i*12.98+j*71.74)*776.83))%5;
  pushQuad(gx[color],sailPoint(t,a),sailPoint(u,a),sailPoint(u,b),sailPoint(t,b));
  const du=.00125,dv=.0035;
  pushQuad(ribs,sailPoint(t,a,.08),sailPoint(t+du,a,.08),sailPoint(t+du,b,.08),sailPoint(t,b,.08));
  pushQuad(ribs,sailPoint(t,a,.083),sailPoint(u,a,.083),sailPoint(u,a+dv,.083),sailPoint(t,a+dv,.083));
 }
 for(let i=0;i<N;i++){
  const t=i/N,u=(i+1)/N;
  pushQuad(ribs,sailPoint(t,.954,.09),sailPoint(u,.954,.09),sailPoint(u,1.0,.09),sailPoint(t,1.0,.09));
  pushQuad(sill,sailPoint(t,0,.13),sailPoint(u,0,.13),sailPoint(u,.045,.133),sailPoint(t,.045,.133));
 }
 for(const t0 of [.026,.485,.922])for(let j=0;j<J;j++){
  const a=j/J,b=(j+1)/J;
  pushQuad(ribs,sailPoint(t0,a,.13),sailPoint(t0+.023,a,.13),sailPoint(t0+.023,b,.13),sailPoint(t0,b,.13));
 }
 gx.forEach((g,i)=>draw(g,new T.MeshStandardMaterial({color:shades[i],roughness:.36,metalness:.24,side:T.DoubleSide})));
 draw(ribs,silver);draw(sill,dark);
 const dims=t=>t[1], yRoof=([x,z])=>mallBase+13.35+2.55*Math.cos((z-2008)/178)+Math.sin((x-1775)/150)*1.1;
 flat(q,yRoof,metal);
 for(let i=0;i<boundary.length;i++){
  const e=boundary[i];if(i>=6&&i<15)continue;
  const yi=heightAt((e.a[0]+e.b[0])*.5,(e.a[1]+e.b[1])*.5)-.25;
  const L=e.L,y1=yRoof(e.a),y2=yRoof(e.b),a=[];
  pushQuad(a,worldL(e.a,Math.min(yi,mallBase)),worldL(e.b,Math.min(yi,mallBase)),worldL(e.b,y2),worldL(e.a,y1));
  draw(a,i%2?0xa9ada7:0x9fa8a7);
  for(let u=2.2;u<L;u+=4.5)edgeBox(0x969e9b,e,u,mallBase+7,.11,.050,10.6,.045);
 }
 const marqueS=S(.41),plate=sailPoint(.41,.78,1.1),badge=edge([plate[0]-1,plate[2]+8],[plate[0]+1,plate[2]-8]);badge.nx=marqueS.nx;badge.nz=marqueS.nz;
 sign('H2O',badge,badge.L*.50,plate[1],.11,9.85,2.88,'#f3fbf9');
 for(const [x,z] of hData.bldg){
  const near=boundary.map(e=>{const f=clampN(((x-e.a[0])*e.dx+(z-e.a[1])*e.dz)/e.L,0,1);return [e,projected([x,z],localPt(e,e.L*f)),f];}).sort((a,b)=>a[1]-b[1])[0];
  const [e,,t]=near,U=e.L*t,y=heightAt(x,z)+1.62;
  edgeBox(0x536666,e,U,y,.40,6.35,3.55,.14);
  edgeBox(0x838d89,e,U,y+1.98,1.32,7.2,.26,2.60);
  for(let i=-2;i<=2;i++)edgeBox(silver,e,U+i*1.18,y,.50,.083,3.38,.10);
 }
 for(let i=0;i<N;i++){
  const t=i/N,u=(i+1)/N, A=S(t),B=S(u), e=edge([A.x,A.z],[B.x,B.z]);e.nx=A.nx;e.nz=A.nz;
  edgeBox(0xaaa18d,e,e.L*.5,mallBase+.20,5.75,e.L+.32,.37,4.7);
  if(i%2===0){edgeBox(0xbec5ba,e,e.L*.50,mallBase+1.31,7.9,.05,.97,.057);edgeBox(0xbdc1b6,e,e.L*.50,mallBase+1.76,7.9,e.L+.32,.045,.049);}
 }
 const M=metro[0],mEdges=faces(M);
 collision(M,'futura');
 // Landínez+Rey / OSM w719397715 and IGN MDT: the form encloses two different exterior grades.
 // Building proportions follow the architects' exterior photos and SW elevation, not surveyed altimetry.
 const front=edge(M[4],M[0]);
 const [fx,fz]=hData.futuraDoor;
 const upper=heightAt(1941,1480)-.12, lower=heightAt(1889,1527)+.09;
 const portalDatum=heightAt(1883.69,1498.87)+.14;
 const top=upper+6.05, soffit=upper+2.90, darkBase=0x62615b;
 const cladding=[0xd6d9d8,0xe3e5e3,0xdcdfde], steel=0x7d8a8d, truss=0x374649;
 const G=[0x4f7075,0x597c81,0x51767d,0x63858b,0x6a8a8a];
 const roofInner=M.map(([x,z])=>[x+(1916-x)*.008,z+(1514-z)*.008]);
 flat(roofInner,top-.10,0x979e9a);
 function band(e,u0,u1,y0,y1,v,c){if(y1>y0&&u1>u0)edgeBox(c,e,(u0+u1)/2,(y0+y1)/2,v,u1-u0,y1-y0,.16);}
 function glassRun(e,a,b,floor,height,idx){
   const count=Math.ceil((b-a)/2.40);
   for(let j=0;j<count;j++){
    const u=a+(b-a)*j/count, v=a+(b-a)*(j+1)/count;
    band(e,u+.028,v-.028,floor+.19,height,.006,G[(j*3+idx)%G.length]);
    edgeBox(steel,e,u,(floor+.16+height)/2,.095,.051,height-floor-.16,.055);
    // Fine seams, lower reflection strip and visible upper structure rather than an opaque blue slab.
    band(e,u+.04,v-.04,floor+.25,floor+.38,.10,0x76908e);
    band(e,u+.036,v-.036,floor+1.86,floor+1.909,.10,0x6e8283);
   }
   band(e,a,b,floor+.02,floor+.19,.07,0x343d3d);
   band(e,a,b,height-.15,height,.12,0x566268);
 }
 for(let i=0;i<mEdges.length;i++){
   const e=mEdges[i],isWest=i===3,isSouth=i===1||i===2;
   // On the southwest side the tall aluminium screen drops to the lower level on its south half.
   const deep=isWest?[0,e.L*.53]:isSouth?[0,e.L]:null;
   const faceEntry=i===4||i===5;const floor=isWest||isSouth?lower:faceEntry?portalDatum:upper;
   const limit=deep?(isWest?deep[1]:e.L):0;
   if(deep)glassRun(e,deep[0],deep[1],floor,upper-2.23,i);
   if(i===4)glassRun(e,limit,e.L-2.67,floor,soffit-.12,i);else if(i===5)glassRun(e,2.67,e.L,floor,soffit-.12,i);else if(limit<e.L)glassRun(e,limit,e.L,floor,soffit-.12,i);
   band(e,0,e.L,Math.min(lower-1.6,floor-1.4),floor,.005,darkBase);
   if(i>=4){ // Concrete retaining front visible only where natural north grade cuts down.
    for(let w=.22;w<e.L;w+=3.18){
     const w2=Math.min(e.L,w+3.12);
     band(e,w,w2,Math.min(lower-1.2,floor-1.30),floor-.055,.093,(Math.floor(w*10)%2)?0x76736b:0x716e65);
     band(e,w,w2,floor-.31,floor-.25,.117,0x959184);
    }
   }
   for(let j=0;j<7;j++){
    const y=top-.18-j*.458;
    edgeBox(cladding[j%3],e,e.L*.5,y,.64,e.L+.23,.285,.28);
   }
   // On the entrance frontage the aluminum screen extends down to just over
   // the blue/magenta nameplate, closing the apparent gap above the glass portal.
   if(faceEntry)for(let j=7;j<18;j++){
    const y=top-.18-j*.458;
    if(y<portalDatum+3.53)break;
    edgeBox(cladding[j%3],e,e.L*.5,y,.64,e.L+.21,.285,.28);
   }
   if(deep)for(let j=7;j<18;j++){
    const y=top-.18-j*.458;
    if(y<upper-2.31)break;
    edgeBox(cladding[j%3],e,(deep[0]+deep[1])*.5,y,.64,deep[1]-deep[0],.285,.28);
   }
   for(let u=.46;u<e.L;u+=2.63){
    edgeBox(truss,e,u,(top+soffit)*.5,.51,.092,top-soffit,.18);
    if(deep&&u<deep[1])edgeBox(truss,e,u,(soffit+upper-2.41)*.5,.51,.092,soffit-upper+2.41,.18);
    edgeBox(0x69787b,e,u,soffit+.014,.32,.147,.10,1.30);
   }
   band(e,0,e.L,soffit-.095,soffit+.021,.44,0x39464a);
 }
 // Access façade is aimed normal to the mapped entrance, never tangent to the north façade.
 const fu=(fx-front.a[0])*front.dx+(fz-front.a[1])*front.dz;
 const base=portalDatum,w=5.24;
 for(let j=0;j<4;j++){
  const a=fu-w*.5+j*w*.25,b=fu-w*.5+(j+1)*w*.25;
  band(front,a+.035,b-.035,base+3.34,soffit-.15,-.04,0x53727a);
  if(soffit-.1>base+3.34)edgeBox(0x788589,front,a,((base+3.34)+(soffit-.1))*.5,.018,.060,soffit-.1-(base+3.34),.09);
 }

 edgeBox(0x253438,front,fu,base+1.54,-.74,w+.16,3.10,.19);
 edgeBox(0x6d7777,front,fu,base+.075,-.25,w,.14,.97);
 for(const a of [-1,1]){
  edgeBox(0x6f7a7c,front,fu+a*w*.49,base+1.46,-.25,.126,2.90,.84);
  for(const u of [.57,1.76])edgeBox(0x4a6970,front,fu+a*u,base+1.42,-.49,1.11,2.68,.083);
 }
 for(const u of [-2.57,-1.15,0,1.15,2.57])edgeBox(0x8a9a9c,front,fu+u,base+1.42,-.42,.066,2.70,.107);
 edgeBox(0x263839,front,fu,base+2.80,-.31,w+.10,.14,.72);
 edgeBox(0x205485,front,fu,base+3.03,.026,w+.04,.41,.11);
 edgeBox(0x9f2192,front,fu,base+3.272,.028,w+.04,.075,.113);
 sign('Rivas Futura',front,fu,base+3.034,.095,w-.21,.38,'#ffffff');
 const paved=0xa9a7a0, coping=0xbcbab1, riser=0x85857f, walks=[];
 // Tessellate draped plazas; single huge flat triangles would cut through the MDT.
 function draped(q,color){
  const pos=[];
  function tris(a,b,c,detail=0){
   if(detail<5&&Math.max(projected(a,b),projected(b,c),projected(c,a))>3.7){
    const mid=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2],ab=mid(a,b),bc=mid(b,c),ca=mid(c,a);
    tris(a,ab,ca,detail+1);tris(ab,b,bc,detail+1);tris(ca,bc,c,detail+1);tris(ab,bc,ca,detail+1);
   }else for(const p of [a,b,c])pos.push(...worldL(p,heightAt(...p)+.035));
  }
  for(const u of T.ShapeUtils.triangulateShape(q.map(([x,z])=>new T.Vector2(x,z)),[]))tris(...u.map(i=>q[i]));
  const m=draw(pos,new T.MeshStandardMaterial({color,roughness:.93,side:T.DoubleSide}));m.castShadow=false;
 }
 draped([[1864.2,1473.4],[1879.3,1468.2],[1894.9,1474.0],[1901.5,1484.5],[1887.35,1491.05],[1912.9,1550.2],[1904.3,1554.3],[1888.5,1548.9],[1871.5,1509.9],[1863.3,1491.0]],paved);
 draped([[1920.8,1476.7],[1930.9,1472.4],[1933.4,1478.2],[1952.6,1524.1],[1948.9,1537.8],[1944.8,1537.0]],0xa7a7a0);
 // Several sloped portal approach decks share original, unchanged terrain at their free ends.
 const decks=[];
 function deck(name,e,a,b,c,d,ya,yb,finish=paved){
  const pt=(u,v)=>localPt(e,u,v),h=u=>mixR(ya,yb,(u-a)/(b-a));
  const q=[pt(a,c),pt(b,c),pt(b,d),pt(a,d)], pos=[];
  pushQuad(pos,worldL(q[0],ya),worldL(q[1],yb),worldL(q[2],yb),worldL(q[3],ya));
  draw(pos,new T.MeshStandardMaterial({color:finish,roughness:.88,side:T.DoubleSide})).castShadow=false;
  for(let i=0;i<4;i++){
   const j=(i+1)%4,[p,k]=[q[i],q[j]], [A,B]=[i===0||i===3?ya:yb,j===0||j===3?ya:yb], side=[];
   pushQuad(side,worldL(p,Math.min(A-.06,heightAt(...p)-.10)),worldL(k,Math.min(B-.06,heightAt(...k)-.10)),worldL(k,B),worldL(p,A));
   draw(side,new T.MeshStandardMaterial({color:riser,roughness:.93,side:T.DoubleSide}));
  }
  walks.push({name,e,a,b,c,d,ya,yb});decks.push(q);
 }
 // Main outside stair aligned to mapped w664094087, with a folded concrete cheek and paired rails.
 const se=edge(hData.stationApproaches[1][1],hData.stationApproaches[1][0]);
 const foot=heightAt(...se.b)+.08, stairY=portalDatum-.015, stepN=Math.max(8,Math.min(28,Math.round((stairY-foot)/.16))), first=4.8, last=se.L-2.0, tread=(last-first)/stepN, ys=u=>mixR(stairY,foot,clampN((u-first)/(last-first),0,1));
 deck('stair upper landing',se,-.012,first,-4.35,4.35,stairY,stairY,coping);
 for(let j=0;j<stepN;j++){
  const u=first+j*tread, y=stairY-(j+1)*(stairY-foot)/stepN;
  edgeBox(j%2?0xb7b5ab:0xbdbab0,se,u+tread/2,y-.09,0,tread+.009,.18,8.7);
 }
 walks.push({name:'stairs',e:se,a:first,b:last,c:-4.35,d:4.35,ya:stairY,yb:foot});
 deck('stair foot',se,last,se.L+.65,-4.35,4.35,foot,foot);
 function slant(p,y,q,h,r,c){
  const a=new T.Vector3(p[0],y,p[1]),b=new T.Vector3(q[0],h,q[1]),v=b.clone().sub(a);
  const m=new T.Mesh(new T.CylinderGeometry(r,r,v.length(),6),mat(c));m.position.copy(a).lerp(b,.5);
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());m.castShadow=true;scene.add(m);
 }
 for(const v of [-4.18,-.045,4.18]){
  slant(localPt(se,first,v),stairY+.93,localPt(se,last,v),foot+.93,.033,0x868c8b);
  for(let u=first;u<=last+.2;u+=2.15)edgeBox(0x818787,se,u,ys(u)+.47,v,.044,.94,.045);
  if(Math.abs(v)>4){
   const pa=localPt(se,first,v),pb=localPt(se,last,v),side=[];
   pushQuad(side,worldL(pa,heightAt(...pa)-.09),worldL(pb,heightAt(...pb)-.09),worldL(pb,foot+.19),worldL(pa,stairY+.32));
   draw(side,new T.MeshStandardMaterial({color:riser,roughness:.93,side:T.DoubleSide}));
  }
 }
 // The main stair joins the open elevated forecourt. East-side incline reaches the car park;
 // access is exterior only. Do not add a collision blanket across the lower plaza.
 function walkLeg(name,a,b,y0,y1,c,d){const e=edge(a,b);deck(name,e,-.16,e.L+.16,c,d,y0,y1,coping);}
 const n0=[1886.22,1490.19],n1=[1903.15,1482.76],n2=[1907.8,1480.73],n3=[1921.89,1474.59],n4=[1918.12,1465.24];
 const near=[1882.10,1495.00];
 walkLeg('stairs continuation',se.a,near,stairY,portalDatum,-2.36,2.36);
 walkLeg('west landing',near,n0,portalDatum,portalDatum,-2.36,2.36);
 walkLeg('shared forecourt',n0,n1,portalDatum,portalDatum,-1.96,6.8);
 walkLeg('portal threshold landing',n1,n2,portalDatum,portalDatum,-1.98,7.2);
 walkLeg('east departure',n2,n3,portalDatum,heightAt(...n3)+.04,-1.6,2.65);
 walkLeg('east footway',n3,n4,heightAt(...n3)+.04,heightAt(...n4)+.04,-1.65,1.65);
 const west=[n0,[1882.99,1483.10],[1868.98,1469.30],[1865.02,1470.78],[1861.96,1472.08]];
 for(let j=1;j<west.length;j++){
  const a=west[j-1],b=west[j],aY=j===1?portalDatum:heightAt(...a)+.045;
  walkLeg('west footway',a,b,aY,heightAt(...b)+.045,-1.42,1.42);
 }
 const backApproach=edge(hData.stationApproaches[0][1],hData.stationApproaches[0][0]);
 const backLow=heightAt(...backApproach.b)+.043;
 for(let j=0;j<9;j++){
  const u=(j+.5)*backApproach.L/9;
  edgeBox(0xb1b1a7,backApproach,u,mixR(heightAt(...backApproach.a)+.21,backLow,j/8)-.09,0,backApproach.L/9+.008,.19,2.45);
 }
 // Mesh and navigation share the same exterior datum; cars and train have no new route.
 function walkingY(x,z){
  if(x<1858||x>1934||z<1458||z>1527)return null;
  let height=null;
  for(const d of walks){
   const dx=x-d.e.a[0],dz=z-d.e.a[1],u=dx*d.e.dx+dz*d.e.dz,v=dx*d.e.nx+dz*d.e.nz;
   if(u<d.a-.02||u>d.b+.02||v<d.c||v>d.d)continue;
   const y=d.name==='stairs'?ys(first+(Math.floor((u-first)/tread)+1)*tread):mixR(d.ya,d.yb,clampN((u-d.a)/(d.b-d.a),0,1));
   height=Math.max(height??-Infinity,y,heightAt(x,z));
  }
  return height;
 }
 // Blue Metro pylon, used as an approach landmark, with a geometrically drawn diamond.
 const pylon=edge([1873.80,1479.63],[1874.88,1479.16]), py=heightAt(1874.34,1479.4), pm=pylon.L*.5;
 edgeBox(0x13569d,pylon,pm,py+5.34,0,1.16,10.68,1.16);
 edgeBox(0xe4e5e0,pylon,pm,py+.84,0,1.19,.25,1.19);
 edgeBox(0x2d83bc,pylon,pm,py+9.34,0,1.19,.31,1.19);
 for(let j=1;j<=6;j++)edgeBox(0x266caf,pylon,pm,py+j*1.38,0,1.17,.028,1.17);
 const logo=document.createElement('canvas');logo.width=logo.height=128;
 const lc=logo.getContext('2d');lc.translate(64,64);lc.fillStyle='#bd2534';lc.rotate(Math.PI/4);lc.fillRect(-34,-34,68,68);lc.rotate(-Math.PI/4);
 lc.fillStyle='#fafdfb';lc.fillRect(-33,-12,66,24);lc.fillStyle='#1f4284';lc.font='bold 17px sans-serif';lc.textAlign='center';lc.textBaseline='middle';lc.fillText('Metro',0,1);
 mural(logo,pylon,pm,py+8.78,.602,1.15,1.15);
 const otherPylon={...pylon,nx:-pylon.nx,nz:-pylon.nz};
 mural(logo,otherPylon,pm,py+8.78,.602,1.15,1.15);
 const lift=hData.lift,L=faces(lift),ly=heightAt(lift[2][0],lift[2][1])+.11;
 collision(lift,'futuraLift');
 for(const e of L){
  glassRun(e,0,e.L,ly,ly+2.92,1);
  edgeBox(0x3d4d52,e,.08,ly+1.48,.13,.115,2.95,.145);
  edgeBox(0x7d9092,e,e.L*.5,ly+2.96,.14,e.L+.19,.13,.19);
 }
 flat(lift,ly+3.11,0x9ca5a3);
 return {renderWater,waterCenter:_lakeMid,visitH2O:[1628,1926.8],h2oLooking:[1741,1951],visitFutura:[1901.75,1479.10],futuraLooking:[1903.83,1484.2],visitFuturaLift:[1851.2,1468.7],futuraLiftLooking:[1857.2,1466.1],walkingY,
  futura:{upper,lower,top,soffit,portalDatum,door:[fx,fz],stairFoot:[...se.b,foot],stairTop:[...se.a,stairY],platforms:decks.length}};
})();
