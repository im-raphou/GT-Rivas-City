const H=RELIEF;
/*EXPANSION_TERRAIN*/
const legacyHeight=(x,z)=>{
 const u=Math.max(0,Math.min(H.cols-1.00001,(x-H.x0)/H.step)), v=Math.max(0,Math.min(H.rows-1.00001,(z-H.z0)/H.step));
 const i=Math.floor(u),j=Math.floor(v), fx=u-i, fz=v-j, k=j*H.cols+i;
 const a=H.data[k], b=H.data[k+H.cols], c=H.data[k+H.cols+1], d=H.data[k+1];
 return (fx+fz<1?a+(d-a)*fx+(b-a)*fz:c+(b-c)*(1-fx)+(d-c)*(1-fz))*.01;
};
const expHeight=makeExpandedHeight(ELEVATION,H,legacyHeight);
const baseHeight=expHeight.get;
/*CRISTO_RELIEF*/
/*RELIEF_STEPS*/
/*ZIGURAT_SCALE*/
const heightAt=(x,z)=>zigurat.height(x,z,cristoRelief.get(x,z,baseHeight(x,z))+terrainBreak(x,z)+sportGrade(x,z));
/*CURB_PROFILE*/
/*CLARIN_STEPS*/
/*CORE_TERRAIN*/
/*PARKING_PROFILE*/
/*MALL_COURTYARD*/
/*LEVELS*/
/*METRO_BRIDGES*/
/*OUTER_BRIDGES*/
/*FUTURA_VIADUCT*/
/*PUEBLO_ACCESS*/
/*ENTRY17*/
/*RAIL_CLEARANCE*/
const orthoImg=new Image();let orthoReady=false;
orthoImg.onload=()=>{orthoReady=true;document.querySelector('#ortho').disabled=false;};
orthoImg.src='data:image/jpeg;base64,'+ORTHO;
const [left,top,right,bottom]=D.bounds;
const controls={night:{value:0}};
const walk=new Set(['footway','path','pedestrian','steps','cycleway','track']);
const atlas=document.createElement('canvas'), as=Math.min(4096,renderer.capabilities.maxTextureSize);atlas.width=atlas.height=as;
const ag=atlas.getContext('2d'), tw=(H.cols-1)*H.step, th=(H.rows-1)*H.step;
ag.scale(as/tw,as/th);ag.translate(-H.x0,-H.z0);
ag.fillStyle='#9a8d70';ag.fillRect(H.x0,H.z0,tw,th);
ag.lineJoin='round';ag.lineCap='round';
function atlasTrace(q){ag.beginPath();q.forEach(([x,z],i)=>i?ag.lineTo(x,z):ag.moveTo(x,z));}
function areaPaint(q,c){ag.fillStyle=c;atlasTrace(q);ag.closePath();ag.fill();}
function linePaint(q,w,c){ag.lineWidth=w;ag.strokeStyle=c;atlasTrace(q);ag.stroke();}
/*URBAN_COVER*/
for(const q of D.p)areaPaint(q,'rgba(96,129,75,.38)');
if(D.coreSurvey){
 const {rect,size,ground,pitches,pools}=D.coreSurvey,[x0,z0,x1,z1]=rect,[w,h]=size;
 const textureMap=document.createElement('canvas');textureMap.width=w;textureMap.height=h;
 const ctx=textureMap.getContext('2d'),img=ctx.createImageData(w,h),bytes=atob(ground);
 const classes=[[0,0,0,0],[100,130,73,230],[71,96,59,236],[141,137,94,203],[182,177,159,212],[130,131,117,185],[172,146,111,200],[89,125,133,224]];
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const n=j*w+i,[r,g,b,a]=classes[bytes.charCodeAt(n)],k=n*4;
  const edge=Math.min(1,Math.min(i,j,w-1-i,h-1-j)/35);
  img.data[k]=r;img.data[k+1]=g;img.data[k+2]=b;img.data[k+3]=a*edge;
 }
 ctx.putImageData(img,0,0);ag.drawImage(textureMap,x0,z0,x1-x0,z1-z0);
 for(const [q,kind,surface] of pitches){
  const grass=surface==='grass'||kind==='soccer'||kind==='american_football';
  const base=grass?'#51774e':kind==='tennis'?'#63838a':'#938877';
  areaPaint(q,base);
 }
 for(const q of pools){areaPaint(q,'#80aab0');linePaint([...q,q[0]],.60,'#d7d1bc');}
}
if(D.bella?.ground){
 const {origin:[x,z],size:[w,h],classes}=D.bella.ground,p=document.createElement('canvas');p.width=w;p.height=h;
 const ctx=p.getContext('2d'),img=ctx.createImageData(w,h),code=atob(classes);
 const colors=[[0,0,0,0],[138,146,101,220],[167,149,116,230],[187,176,145,220],[111,135,77,230],[91,117,65,215],[147,130,94,218]];
 for(let i=0;i<code.length;i++)img.data.set(colors[code.charCodeAt(i)],i*4);
 ctx.putImageData(img,0,0);ag.save();ag.imageSmoothingEnabled=true;ag.drawImage(p,x,z,w*2,h*2);ag.restore();
}
areaPaint(D.s,'#bdb8ab');
if(D.civicPolys){
 for(const [k,q] of Object.entries(D.civicPolys))areaPaint(q,{north:'#c6c1af',west:'#c0bba9',garden:'#698650',back:'#b4b1a3'}[k]);
}
for(const [x,z,L,W] of D.coreDetails.beds){
 const u=[Math.cos(.38),Math.sin(.38)],v=[-u[1],u[0]];
 const q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*u[0]*L*.5+b*v[0]*W*.5,z+a*u[1]*L*.5+b*v[1]*W*.5]);
 areaPaint(q,'#7f8460');
}
areaPaint(D.coreDetails.hallPark,'#96968e');
if(D.eco){
 areaPaint(D.eco.park,'#ae986f');linePaint(D.eco.walk,2.52,'#d7c6a9');linePaint(D.eco.push,2.82,'#b27d5c');
 areaPaint(D.eco.lagoon,'#83896b');
}
if(D.b.some(b=>b[2]==='metro'))areaPaint([[-39,-1328],[-22,-1332],[-12,-1324],[-14,-1301],[-29,-1293],[-38,-1300],[-46,-1318]],'#aeaaa0');
areaPaint([[-19,-57],[-10,-53],[-8,-47],[-5,-38],[-13,-42],[-21,-51]],'#b8ad96');
if(D.h2o){
 areaPaint([[1855,1463.4],[1881.7,1448.5],[1902.4,1445.6],[1915.3,1475.3],[1927.6,1486.5],[1940.7,1540.7],[1907.1,1553.9],[1896.3,1546],[1889.7,1531.3],[1876,1502.8],[1864.5,1491.6]],'#bcb8ac');
 areaPaint([[1801,1491.5],[1851.8,1470.7],[1872.8,1514.6],[1893.6,1553],[1877.7,1566.4],[1829.6,1581.9],[1802.3,1579.6]],'#727675');
 areaPaint([[1918.5,1472.8],[1995.5,1440.7],[2001,1520.3],[1944.2,1539.2]],'#727675');
}
const westKey=q=>[q.length,...[q[0],q.at(-1)].map(p=>p.join(',')).sort()].join('|');
const westSurface=new Set(Object.values(D.oeste??{}).flat().map(([id,q])=>westKey(q)));
const gradeSig=q=>westSurface.has(westKey(q));
const driving=D.r.filter(a=>!walk.has(a[2])&&!gradeSig(a[0])&&!metroBridges.hasPaint(a[0])&&!futuraViaduct.omit(a[0])&&!entry17.omit(a[0]));
for(const [q,w] of driving)linePaint(q,w+.42,'#888578');
for(const [q,w,type] of D.r)if(walk.has(type)&&!futuraViaduct.omit(q))linePaint(q,w,'#b8ab95');
for(const [q,w] of driving)linePaint(q,w,'#535965');
for(const [q,w,type] of driving){
 if(w<6.5||!['primary','secondary','tertiary','residential'].includes(type))continue;
 for(let i=1;i<q.length;i++){
  const [x,z]=q[i-1],[u,v]=q[i],l=Math.hypot(u-x,v-z);
  for(let d=5;d+2.2<l-5;d+=8)linePaint([[x+(u-x)*d/l,z+(v-z)*d/l],[x+(u-x)*(d+2.2)/l,z+(v-z)*(d+2.2)/l]],.25,'#c5bda9');
 }
}
for(const [id,q,lanes,link] of D.motorways||[]){
 if(entry17.omit(q,id))continue;
 const w=lanes*3.48+(link?1.52:3.88);
 linePaint(q,w+.19,'#797a76');linePaint(q,w,'#4e545e');
}
const roadSurvey=D.coreRoadSurvey, roadExtent=roadSurvey?.extent??[0,0,1,1];
const roadRect=new T.Vector4(roadExtent[0],roadExtent[1],roadExtent[2]-roadExtent[0],roadExtent[3]-roadExtent[1]);
const roadCanvas=document.createElement('canvas'),roadDensity=touch?2048:3072;
roadCanvas.width=roadCanvas.height=Math.min(roadDensity,renderer.capabilities.maxTextureSize);
const rCtx=roadCanvas.getContext('2d',{alpha:true});
rCtx.scale(roadCanvas.width/roadRect.z,roadCanvas.height/roadRect.w);
rCtx.translate(-roadRect.x,-roadRect.y);
rCtx.lineJoin='round';rCtx.lineCap='round';
function roadPath(q){rCtx.beginPath();for(let i=0;i<q.length;i++){const [x,z]=q[i];if(i)rCtx.lineTo(x,z);else rCtx.moveTo(x,z);}}
function roadStroke(q,w,c){roadPath(q);rCtx.lineWidth=w;rCtx.strokeStyle=c;rCtx.stroke();}
for(const [q,surface] of roadSurvey?.parking||[]){
 roadPath(q);rCtx.closePath();rCtx.fillStyle=surface==='gravel'?'#9c8c76':surface==='paving_stones'?'#a6a296':'#707476';rCtx.fill();
}
const zBins=new Map(), jointKey=(x,z)=>Math.floor(x/11)+':'+Math.floor(z/11);
for(const [q] of roadSurvey?.roads||[]){
 for(const [x,z] of [q[0],q.at(-1)]){
  const k=jointKey(x,z);if(!zBins.has(k))zBins.set(k,[]);zBins.get(k).push([x,z]);
 }
}
for(const [q,w,c] of roadSurvey?.roads||[]){
 if(gradeSig(q)||metroBridges.hasPaint(q)||futuraViaduct.omit(q)||entry17.omit(q))continue;
 const border=c==='living_street'?'#a6a18b':'#9e9d8d';
 roadStroke(q,w+.64,border);
}
for(const [q,w,c,oneway,count,surface] of roadSurvey?.roads||[]){
 if(gradeSig(q)||metroBridges.hasPaint(q)||futuraViaduct.omit(q)||entry17.omit(q))continue;
 const base=surface==='paving_stones'?'#928e80':surface==='concrete'?'#7b807f':surface==='gravel'?'#a18c70':
 c==='service'?'#686c70':c.endsWith('_link')?'#5c6166':c==='living_street'?'#777671':'#565c63';
 roadStroke(q,w,base);
}
function surfaceRoute(q){
 const sections=[];let total=0;
 for(let i=1;i<q.length;i++){const a=q[i-1],b=q[i],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<.05)continue;
  sections.push({a,dx:dx/l,dz:dz/l,l,start:total});total+=l;}
 function sample(s,v=0){
  const e=sections.find(e=>e.start+e.l>=s)||sections.at(-1); if(!e)return null;
  const u=Math.max(0,Math.min(e.l,s-e.start));return [e.a[0]+u*e.dx+v*e.dz,e.a[1]+u*e.dz-v*e.dx];
 }
 return {total,sample};
}
for(const [q,w,c,oneway,count,surface,circle] of roadSurvey?.roads||[]){
 if(gradeSig(q)||metroBridges.hasPaint(q)||futuraViaduct.omit(q)||entry17.omit(q))continue;
 if(w<6.45||c==='service'||(count===1&&oneway))continue;
 const {total,sample}=surfaceRoute(q);
 if(total<8)continue;
 const joins=p=>{
  const [x,z]=p;let r=0;
  for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
   const k=jointKey(x+u*11,z+v*11);for(const [a,b] of zBins.get(k)||[])if(Math.hypot(a-x,b-z)<1.9)r++;
  }return r;
 };
 const inset0=joins(q[0])>2?6.0:1.55, inset1=joins(q.at(-1))>2?6.0:1.55;
 const lanes=count>=2?Math.min(4,count):(!oneway&&!circle&&w>=7.0?2:0);
 if(!lanes)continue;
 for(let j=1;j<lanes;j++){
  const side=w*(j/lanes-.50);
  for(let s=inset0;s+2.6<total-inset1;s+=7.0){
   const points=[sample(s,side),sample(s+1.30,side),sample(s+2.60,side)];
   if(points.every(Boolean))roadStroke(points,.155,c==='primary'?'#e4dfc9':'#d7d4be');
  }
 }
}
const roadDetail=new T.CanvasTexture(roadCanvas);roadDetail.colorSpace=T.SRGBColorSpace;
roadDetail.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
const texture=new T.CanvasTexture(atlas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
const groundMaterial=new T.MeshStandardMaterial({map:texture,color:0xffffff,roughness:.96});
const rampBox=[-366,-15,274,188];
const cutCanvas=document.createElement('canvas');cutCanvas.width=2048;cutCanvas.height=1536;
const cutCtx=cutCanvas.getContext('2d');cutCtx.fillStyle='#000';cutCtx.fillRect(0,0,cutCanvas.width,cutCanvas.height);cutCtx.fillStyle='#fff';
for(const q of tunnelCutPolys){
 cutCtx.beginPath();q.forEach(([x,z],i)=>{const X=(x-rampBox[0])/rampBox[2]*cutCanvas.width,Z=(z-rampBox[1])/rampBox[3]*cutCanvas.height;i?cutCtx.lineTo(X,Z):cutCtx.moveTo(X,Z);});cutCtx.closePath();cutCtx.fill();
}
const rampMask=new T.CanvasTexture(cutCanvas);rampMask.generateMipmaps=false;rampMask.minFilter=T.LinearFilter;
function clipTunnelMaterial(material){
 if(material.userData.tunnelCut)return;material.userData.tunnelCut=true;
 const old=material.onBeforeCompile;
 material.onBeforeCompile=shader=>{
  old.call(material,shader);
  shader.uniforms.rampMask={value:rampMask};shader.uniforms.rampBox={value:new T.Vector4(...rampBox)};
  shader.vertexShader='varying vec3 cutXYZ;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncutXYZ=position;');
  shader.fragmentShader='varying vec3 cutXYZ; uniform vec4 rampBox; uniform sampler2D rampMask;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
  vec2 cu=(cutXYZ.xz-rampBox.xy)/rampBox.zw;
  if(cu.x>=0.&&cu.x<=1.&&cu.y>=0.&&cu.y<=1.&&texture2D(rampMask,vec2(cu.x,1.-cu.y)).r>.50) discard;`);
 };
 material.customProgramCacheKey=()=> 'rivas-tunnel-clip:'+old.toString();
}
const clarinCutBox=new T.Vector4(-471,-691,21,25);
const clarinMaskCanvas=document.createElement('canvas');clarinMaskCanvas.width=clarinMaskCanvas.height=512;
const clarinCtx=clarinMaskCanvas.getContext('2d');clarinCtx.fillStyle='#000';clarinCtx.fillRect(0,0,512,512);clarinCtx.fillStyle='#fff';
for(const q of clarinSteps.polys){
 clarinCtx.beginPath();q.forEach(([x,z],i)=>{
  const a=(x-clarinCutBox.x)*512/clarinCutBox.z,b=(z-clarinCutBox.y)*512/clarinCutBox.w;
  if(i)clarinCtx.lineTo(a,b);else clarinCtx.moveTo(a,b);
 });clarinCtx.closePath();clarinCtx.fill();
}
const clarinMask=new T.CanvasTexture(clarinMaskCanvas);clarinMask.generateMipmaps=false;clarinMask.minFilter=T.LinearFilter;
const parkingCutBox=new T.Vector4(-60,-93,215,141);
const parkingCutDoc=document.createElement('canvas');parkingCutDoc.width=1536;parkingCutDoc.height=640;
const kg=parkingCutDoc.getContext('2d');kg.fillStyle='#000';kg.fillRect(0,0,parkingCutDoc.width,parkingCutDoc.height);kg.fillStyle='#fff';
for(const q of parking.apertures){
 kg.beginPath();q.forEach(([x,z],i)=>{const a=(x-parkingCutBox.x)*parkingCutDoc.width/parkingCutBox.z,b=(z-parkingCutBox.y)*parkingCutDoc.height/parkingCutBox.w;i?kg.lineTo(a,b):kg.moveTo(a,b);});kg.closePath();kg.fill();
}
const parkingMask=new T.CanvasTexture(parkingCutDoc);parkingMask.generateMipmaps=false;parkingMask.minFilter=T.LinearFilter;
const lakeOutline=D.h2o?.lake||[];
const lakeExtent=new T.Vector4(1618,1837,118,256);
const lakeClip=document.createElement('canvas');lakeClip.width=192;lakeClip.height=416;
const lg=lakeClip.getContext('2d');lg.fillStyle='#000';lg.fillRect(0,0,lakeClip.width,lakeClip.height);
lg.fillStyle='#fff';lg.beginPath();lakeOutline.forEach(([x,z],i)=>{
 const px=(x-lakeExtent.x)/lakeExtent.z*lakeClip.width,pz=(z-lakeExtent.y)/lakeExtent.w*lakeClip.height;
 if(i)lg.lineTo(px,pz);else lg.moveTo(px,pz);
});lg.closePath();lg.fill();
const lakeMask=new T.CanvasTexture(lakeClip);lakeMask.generateMipmaps=false;lakeMask.minFilter=T.LinearFilter;
groundMaterial.onBeforeCompile=shader=>{
 shader.uniforms.clarinMask={value:clarinMask};shader.uniforms.clarinCutBox={value:clarinCutBox};
 shader.uniforms.parkingMask={value:parkingMask};shader.uniforms.parkingBox={value:parkingCutBox};
 shader.uniforms.uNight=controls.night;shader.uniforms.lakeMask={value:lakeMask};shader.uniforms.lakeBox={value:lakeExtent};shader.uniforms.roadDetail={value:roadDetail};shader.uniforms.roadBox={value:roadRect};
 shader.vertexShader='varying vec3 wP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwP=position;');
 shader.fragmentShader='varying vec3 wP; uniform float uNight; uniform sampler2D lakeMask; uniform vec4 lakeBox; uniform sampler2D roadDetail; uniform vec4 roadBox; uniform vec4 parkingBox; uniform sampler2D parkingMask; uniform sampler2D clarinMask; uniform vec4 clarinCutBox;\nfloat cutR(vec2 p,vec2 a,vec2 b){vec2 d=b-a;float k=dot(p-a,d)/dot(d,d);return length(p-a-clamp(k,0.,1.)*d);}\nfloat gHash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}\n'+shader.fragmentShader
 .replace('#include <map_fragment>',`#include <map_fragment>
 vec2 pos=wP.xz;
 vec2 stairUv=(pos-clarinCutBox.xy)/clarinCutBox.zw;
 if(all(greaterThanEqual(stairUv,vec2(0.)))&&all(lessThanEqual(stairUv,vec2(1.)))&&texture2D(clarinMask,vec2(stairUv.x,1.-stairUv.y)).r>.5)discard;
 vec2 patio=pos-vec2(${mallCourtyard.o[0]},${mallCourtyard.o[1]});
 vec2 pH=vec2(dot(patio,vec2(${mallCourtyard.ux.toFixed(7)},${mallCourtyard.uz.toFixed(7)})),dot(patio,vec2(${mallCourtyard.vx.toFixed(7)},${mallCourtyard.vz.toFixed(7)})));
 if(pH.x>${mallCourtyard.U0.toFixed(3)}&&pH.x<${mallCourtyard.U1.toFixed(3)}&&pH.y>${mallCourtyard.V0.toFixed(3)}&&pH.y<${mallCourtyard.V1.toFixed(3)})discard;
 vec2 lUv=(pos-lakeBox.xy)/lakeBox.zw;
 if(lUv.x>=0.&&lUv.x<=1.&&lUv.y>=0.&&lUv.y<=1.&&texture2D(lakeMask,vec2(lUv.x,1.-lUv.y)).r>.50)discard;
 vec2 parkUv=(pos-parkingBox.xy)/parkingBox.zw;
 if(parkUv.x>=0.&&parkUv.x<=1.&&parkUv.y>=0.&&parkUv.y<=1.&&texture2D(parkingMask,vec2(parkUv.x,1.-parkUv.y)).r>.50)discard;
 vec2 roadUv=(pos-roadBox.xy)/roadBox.zw;
 if(roadUv.x>=0.&&roadUv.x<=1.&&roadUv.y>=0.&&roadUv.y<=1.){
  vec4 rd=texture2D(roadDetail,vec2(roadUv.x,1.-roadUv.y));
  vec2 edge=min(roadUv,1.-roadUv);
  diffuseColor.rgb=mix(diffuseColor.rgb,rd.rgb,rd.a*smoothstep(.001,.030,min(edge.x,edge.y)));
 }
 vec3 c=diffuseColor.rgb;
 float asphalt=step(c.r,c.b);
 float paving=smoothstep(.012,.065,c.r-c.g)*(1.-smoothstep(.15,.26,c.g-c.b));
 float n=mix(gHash(floor(pos*26.)),gHash(floor(pos*115.)),.33);
 float dn=1.-smoothstep(.2,.8,max(length(dFdx(pos))*16.,length(dFdy(pos))*16.));
 vec2 tile=pos/vec2(.65,.46);tile.x+=mod(floor(tile.y),2.)*.5;
 vec2 f=abs(fract(tile)-.5);
 float grout=smoothstep(.444,.49,max(f.x,f.y))*(1.-smoothstep(.18,.60,max(length(dFdx(tile)),length(dFdy(tile)))));
 diffuseColor.rgb*=1.+dn*(n-.5)*(.16+.19*asphalt)-.24*paving*grout;
 diffuseColor.rgb*=1.+paving*(gHash(floor(tile))-.5)*.09*dn;
 `)
 .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 float glow=0.;
 if(uNight>.01){${(D.street?.lamp||[]).map(([x,z])=>`glow+=.20*pow(max(0.,1.-length(wP.xz-vec2(${x.toFixed(2)},${z.toFixed(2)}))/9.5),1.6);`).join('')}}
 totalEmissiveRadiance+=vec3(1.,.69,.35)*min(.32,glow)*uNight;
 `);
};
clipTunnelMaterial(groundMaterial);
// Keep the coarse IGN grid outside the work area. Subdivide only near the retaining walls
// and the flyover approaches, so the rendered mesh and collision use the same height profile.
let terrainTiles=0,gradeTiles=0;
for(let row=0;row<H.rows-1;row+=48)for(let col=0;col<H.cols-1;col+=48){
 const nx=Math.min(48,H.cols-1-col),nz=Math.min(48,H.rows-1-row),ww=nx*H.step,hh=nz*H.step,x0=H.x0+col*H.step,z0=H.z0+row*H.step;
 const patch=breaks.some(e=>x0<e.right&&x0+ww>e.left&&z0<e.bottom&&z0+hh>e.top);
 const sports=sportGrades.some(e=>x0<e.right&&x0+ww>e.left&&z0<e.bottom&&z0+hh>e.top);
 const fine=patch||x0<1748&&x0+ww>1676&&z0<45&&z0+hh>-33?5:sports?3:1,nx2=nx*fine,nz2=nz*fine,dx=H.step/fine;
 if(patch)gradeTiles++;
 const g=new T.PlaneGeometry(ww,hh,nx2,nz2);g.rotateX(-Math.PI/2);g.translate(x0+ww/2,0,z0+hh/2);
 const positions=g.attributes.position,uv=g.attributes.uv,normals=g.attributes.normal;
 for(let j=0;j<=nz2;j++)for(let i=0;i<=nx2;i++){
  const k=j*(nx2+1)+i,x=x0+i*dx,z=z0+j*dx;
  positions.setY(k,heightAt(x,z));
  uv.setXY(k,(x-H.x0)/tw,1-(z-H.z0)/th);
  const a=heightAt(x+dx,z)-heightAt(x-dx,z),b=heightAt(x,z+dx)-heightAt(x,z-dx),m=Math.hypot(a,2*dx,b);
  normals.setXYZ(k,-a/m,2*dx/m,-b/m);
 }
 g.computeBoundingSphere();const mesh=new T.Mesh(g,groundMaterial);mesh.name="CORE TERRAIN";mesh.receiveShadow=true;scene.add(mesh);terrainTiles++;
}
// Match highway verge and road surfaces to the orthographic centerlines, even under the A-3 flyover.
const mwayA=[],mwayB=[],mwayM=[],highwayPaint={hiddenMerge:0,tested:0,depth:0};
const highwayQuad=(a,p,q,r,s)=>a.push(...p,...q,...r,...p,...r,...s);
const mainNodes=new Map();
for(const [id,q,n,isRamp] of D.motorways||[])if(!isRamp){
 for(const [a,adj] of [[q[0],q[1]],[q.at(-1),q.at(-2)]]){
  const k=a.join(','),v=mainNodes.get(k)||[];
  v.push([id,n,adj[0]-a[0],adj[1]-a[1]]);mainNodes.set(k,v);
 }
}
for(const [id,q,n,isRamp] of D.motorways||[]){
 if(entry17.omit(q,id))continue;
 const {total,sample}=surfaceRoute(q),half=n*1.74+(isRamp?.76:1.75);if(total<.64)continue;
 function tie(p,q){
  const a=mainNodes.get(p.join(','))||[],dx=q[0]-p[0],dz=q[1]-p[1],L=Math.hypot(dx,dz)||1;
  const h=a.find(([k,m,x,z])=>k!==id&&(x*dx+z*dz)/(Math.hypot(x,z)*L)<-.64);
  return h?(n+h[1])*.87+1.75:half;
 }
 const west=isRamp?half:tie(q[0],q[1]),east=isRamp?half:tie(q.at(-1),q.at(-2));
 const radius=d=>d<18?mixR(west,half,smoothN(d/18)):d>total-18?mixR(east,half,smoothN((total-d)/18)):half;
 const pt=(s,l,dy)=>{const [x,z]=sample(s,l);return [x,heightAt(x,z)+dy,z];};
 const strip=(a,s,e,lo,hi,lo1,hi1,dy)=>highwayQuad(a,pt(s,lo,dy),pt(e,lo1,dy),pt(e,hi1,dy),pt(s,hi,dy));
 const competing=(p,d,margin)=>{
  const a=sample(Math.max(0,d-.45)),b=sample(Math.min(total,d+.45)),dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz)||1;
  return nearCorridors(...p,margin).some(([C,u,v])=>C.id!==id&&
   (C.type==='motor'||id==='246343687'||id==='246343613') &&
   (Math.abs((C.dx*dx+C.dz*dz)/len)<.9994||Math.abs(v)<C.half-.75));
 };
 // Paint the edge of the union, not the inner edges of overlapping ramps.
 function isCovered(s,e,side,at,w){
  highwayPaint.tested++;
  const ss=(s+e)*.5,v=at+side*.21,p=sample(ss,v);
  const a=sample(s,v),b=sample(e,v);
  if(competing(p,ss,w)||competing(a,s,w)||competing(b,e,w)){highwayPaint.hiddenMerge++;return true;}
  return false;
 }
 for(let i=0,d=0;d<total;i++,d=i*1.45){
  const end=Math.min(total,d+1.45),w=radius(d),h=radius(end),steps=Math.ceil(Math.max(w,h)*2/1.53);
  const dy=.093+Number(id)%11*.00125;
  for(let j=0;j<steps;j++)strip(mwayA,d,end,mixR(-w,w,j/steps),mixR(-w,w,(j+1)/steps),mixR(-h,h,j/steps),mixR(-h,h,(j+1)/steps),dy);
  for(const side of [-1,1]){
   const s=side*(w-.27),t=side*(h-.27);
   if(!isCovered(d,end,side,s,-.18)){
    strip(mwayM,d,end,s-.073,s+.073,t-.073,t+.073,dy+.021);
    strip(mwayB,d,end,side*w-.15,side*w+.15,side*h-.15,side*h+.15,dy-.015);
   }
  }
  for(let j=1;j<n;j++){
   const off=(j-n/2)*3.48;
   if(d%9<3.8&&(!isRamp||!competing(sample((d+end)/2,off),(d+end)/2,-.18)))strip(mwayM,d,end,off-.071,off+.071,off-.071,off+.071,dy+.027);
  }
 }
}
const expandedTerrainTiles=addExpandedTerrain(T,scene,heightAt,expHeight.core,D.bounds);
function terrainSurface(a,color){
 if(!a.length)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.computeVertexNormals();
 const l=new T.Mesh(g,mat(color));l.receiveShadow=true;scene.add(l);
}
terrainSurface(mwayA,0x535960);terrainSurface(mwayB,0x8e8d85);terrainSurface(mwayM,0xd1d0be);
