const profiles=['house','apartments','shed','institution','shops','canopy','hall','culture','mall','mcd'];
const palettes=[
 [0xbe8069,0xc3a17d,0xc5ac91,0xd1c2a7,0xb9988d,0xc5b6a4],
 [0xb4775e,0xb8886e,0xac6651,0xc7ad92,0xb7947e,0xd0c3aa],
 [0x9ca5a5,0xa7a29b,0x939fa5,0xb2b1a6,0xc1b6a1],
 [0xbb8069,0xc7b5a2,0xa6a6a2,0xc29d79],
 [0xc0ad99,0xa48174,0xbab9af],
 [0xc2bdb0,0xaba7a0,0x8c989b],
 [0xa76c57],[0xad6d57],[0xa45244],[0x77766b]
];
let rows=[],roofs=[];
const sections=new Map(), extras=new Map(), blocks=[], featured={};
const sectionName=([q])=>Math.floor(q[0][0]/365)+':'+Math.floor(q[0][1]/365);
const roofsMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.89,side:T.DoubleSide});
const wallsMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.87,side:T.DoubleSide});
const rectGLSL=`
float band(float x,float a,float b,float aa){return smoothstep(a-aa,a+aa,x)*(1.-smoothstep(b-aa,b+aa,x));}
float rr(vec2 p,vec4 rect,float aa){return band(p.x,rect.x,rect.z,aa)*band(p.y,rect.y,rect.w,aa);}
float randF(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
`;
wallsMaterial.onBeforeCompile=shader=>{
 shader.uniforms.uNight=controls.night;
 shader.vertexShader='attribute vec4 coordsF,infoF; varying vec4 pF,iF;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npF=coordsF;iF=infoF;');
 shader.fragmentShader='varying vec4 pF,iF;uniform float uNight;\n'+rectGLSL+shader.fragmentShader
 .replace('#include <color_fragment>',`#include <color_fragment>
 float x=pF.x,y=pF.y,L=pF.z,H=pF.w,Z=iF.x,floors=iF.y,seed=iF.z,front=iF.w;
 front=floor(front+.5);
 float fam=floor(front*.5);front=mod(front,2.);
 bool cov=fam==3.;
 bool covMid=fam==4.;
 bool covLine=fam==5.;
 float pitch=cov?2.54:covMid?2.8:covLine?3.7:Z<.5?mix(2.42,3.10,step(1.5,fam)):Z<1.5?mix(2.51,3.06,step(1.5,fam)):Z<2.5?6.6:Z<3.5?3.4:Z<4.5?4.6:Z<5.5?2.2:Z<6.5?3.:Z<7.5?2.9:4.7;
 float cols=max(1.,floor(L/pitch+.30));
 float xf=x/max(.01,L)*cols, yf=max(0.,y/max(.01,H-.27)*floors);
 vec2 f=fract(vec2(xf,yf));vec2 bay=floor(vec2(xf,yf));
 float aa=clamp(max(fwidth(xf),fwidth(yf))*.7,.008,.23);
 float micro=1.-smoothstep(.10,.30,max(fwidth(x),fwidth(y))*8.);
 float n=randF(floor(vec2(x,y)*29.)+seed);
 float brick=0.,coat=.91+n*.18*micro, glass=0.,frame=0.,door=0.,sill=0., panel=0.;
 if((Z<1.5&&fam!=1.)||Z>5.5){
  vec2 b=vec2(x/.27,y/.074);b.x+=mod(floor(b.y),2.)*.5;
  float mortar=smoothstep(.44,.49,max(abs(fract(b.x)-.5),abs(fract(b.y)-.5)));
  brick=(randF(floor(b)+seed)*.15-mortar*.14)*micro;
 }
 if(Z<.5){
  float asym=randF(vec2(seed,bay.x));
  glass=rr(f,vec4(.22+asym*.10,.33,.74+asym*.06,.82),aa);
  frame=rr(f,vec4(.17+asym*.10,.29,.80+asym*.06,.86),aa);
  sill=rr(f,vec4(.13,.25,.85,.30),aa);
  door=front*float(bay.y<.5)*band(x,L*.49-.61,L*.49+.61,.03)*band(y,0.,2.15,.045);
  panel=.22*band(y,.05,.6,.04);
  if(fam==1.){
   frame=max(frame,.27*band(f.x,.14,.87,aa)*band(f.y,.25,.89,aa));
   panel+=.12*band(f.y,.85,1.,aa)*step(.3,y);
  }else if(fam==2.){
   glass*=1.-.43*band(f.y,.62,.80,aa)*step(.45,randF(vec2(bay.x,seed)));
   panel+=.13*band(f.x,.015,.11,aa);
  }
 }else if(covLine){
  // The repeated brick piers and paired openings follow each local facade.
  float show=step(3.35,L), frontBay=step(10.,L);
  float inset=mix(.25,.19,frontBay);
  vec4 glazed=vec4(inset,.30,.80,.79);
  frame=show*rr(f,glazed+vec4(-.045,-.065,.047,.048),aa);
  glass=show*rr(f,glazed,aa);
  float shutter=step(.73,randF(vec2(seed,bay.x+bay.y*.23)));
  glass*=1.-.56*shutter*band(f.y,.56,.78,aa);
  sill=show*.74*rr(f,vec4(.13,.21,.87,.27),aa);
  panel=.16*band(f.y,.04,.12,aa)+.22*band(y,.05,.79,.07)
       +.18*band(y,H-.46,H-.13,.055)+.09*band(f.x,.06,.12,aa);
  door=0.;
 }else if(covMid){
  // Naranjo pilot: exposed brick and a narrow metallic frame; no survey
  // of individual openings, attic footprint, access or refurbishment.
  float show=step(2.35,L);
  glass=show*rr(f,vec4(.23,.35,.77,.78),aa);
  frame=show*rr(f,vec4(.18,.31,.82,.82),aa);
  sill=show*.65*rr(f,vec4(.16,.27,.84,.32),aa);
  panel=.12*band(f.y,.89,.98,aa)+.12*band(y,.22,.52,.06);
 }else if(cov){
  // The repeated tower pattern is drawn in each original edge's local
  // coordinates: orientation follows the mapped polygon, not world north.
  float endFace=step(7.7,L);
  float inset=mix(.25,.19,endFace);
  float bayOn=step(3.75,L);
  glass=bayOn*rr(f,vec4(inset,.36,1.-inset,.78),aa);
  frame=bayOn*rr(f,vec4(inset-.045,.32,1.-inset+.045,.81),aa);
  sill=bayOn*rr(f,vec4(inset-.079,.277,1.-inset+.079,.328),aa);
  float shutter=step(.57,randF(vec2(seed,bay.x+bay.y*1.7)));
  glass*=1.-.52*shutter*band(f.y,.60,.78,aa);
  panel=.20*band(f.y,.025,.113,aa)*step(.18,y)
       +.18*band(y,.33,.79,.055)
       +.22*band(y,H-.57,H-.20,.045);
  door=0.; // no entrance location assumed from a footprint
 }else if(Z<1.5){
  float variant=step(.49,randF(vec2(seed,bay.x)));
  glass=rr(f,mix(vec4(.17,.28,.81,.82),vec4(.22,.15,.78,.85),variant),aa);
  frame=rr(f,vec4(.13,.12,.87,.88),aa);
  sill=rr(f,vec4(.11,.14,.89,.24),aa);
  panel=.17*band(f.y,.89,.98,aa);
  if(fam==1.)panel+=.17*band(f.x,.014,.105,aa);
  if(fam==2.)sill=max(sill,.62*rr(f,vec4(.07,.12,.92,.19),aa));
  door=front*float(bay.y<.5)*band(x,L*.51-.86,L*.51+.86,.028)*band(y,0.,2.45,.04);
 }else if(Z<2.5){
  float bayOn=step(.49,randF(vec2(seed,bay.x)));
  glass=front*rr(f,vec4(.11,.66,.89,.81),aa)*bayOn;
  door=front*float(bay.y<.5)*rr(f,vec4(.13,.012,.88,.57),aa)*bayOn;
  panel=.075*band(fract(x*.95),.02,.08,.034)+.21*band(y,.04,mix(.58,1.3,step(.5,fam)),.08);
  coat*=.96+.08*cos((fam==1.?y:x)*22.)*micro;
  float rollup=band(fract(y*8.6),.06,.22,.11)*door*micro;
  panel+=.10*rollup;
 }else if(Z<4.5){
  float shop=step(3.5,Z);
  glass=rr(f,mix(vec4(.13,.25,.87,.80),vec4(.07,.10,.93,.73),shop),aa);
  frame=rr(f,vec4(.06,.09,.94,.87),aa);
  door=front*band(x,L*.45-1.08,L*.45+1.08,.04)*band(y,0.,2.42,.06);
  panel=(.16+.2*shop)*band(f.y,.76,.96,aa);
 }else if(Z<5.5){panel=.28;}
 else if(Z<6.5){
  glass=rr(f,vec4(.041,.35,.96,.77),aa);
  frame=rr(f,vec4(.018,.28,.983,.82),aa);
  panel=.44*band(f.y,.015,.25,aa);
  door=front*band(x,L*.51-1.5,L*.51+1.5,.04)*band(y,.02,2.95,.06);
  glass*=1.-.27*band(fract(y*7.),.42,.70,.11)*micro;
 }else if(Z<7.5){
  glass=rr(f,vec4(.043,.09,.96,.94),aa)*(.36+.64*front);
  frame=rr(f,vec4(.01,.05,.99,.97),aa);
  panel=.44*band(f.y,.01,.06,aa);
 }else if(Z>8.5){
  glass=rr(f,vec4(.025,.16,.97,.72),aa)*(.32+.68*front);
  frame=rr(f,vec4(.01,.115,.99,.76),aa);
  panel=.25*band(y,2.95,H-.12,.06);
 }else{
  glass=front*rr(f,vec4(.045,.15,.95,.60),aa);
  frame=front*rr(f,vec4(.02,.11,.98,.65),aa);
  door=front*band(x,L*.5-2.45,L*.5+2.45,.04)*band(y,0.,2.92,.1);
  panel=.20*band(y,.0,1.05,.04)+.26*band(y,H-.64,H-.13,.06);
 }
 float margin=band(y,.12,H-.36,.09)*band(x,.18,L-.18,.1)*step(1.34,L);
 glass*=margin;frame*=margin;door*=step(2.4,L);sill*=margin;
 float gr=randF(bay+vec2(seed*1.9,seed*.37));
 float muntin=band(fract(f.x*2.),.018,.046,aa*.9)+band(f.y,.55,.57,aa);
 vec3 g=vec3(.113,.184,.198)*(1.+.38*gr)+vec3(.033,.055,.060)*smoothstep(.24,.85,f.y);
 g*=1.-min(.3,muntin*.25);
 g+=vec3(.02,.021,.011)*step(.7,gr);
 vec3 base=diffuseColor.rgb*(coat+brick);
 base=mix(base,base*.42,panel+frame*.15);
 base=mix(base,vec3(.38,.39,.36),sill*.67);
 base=mix(base,g,glass*.92);
 base=mix(base,Z>1.5&&Z<2.5?vec3(.24,.257,.26):vec3(.084,.12,.13),door*.92);
 base=mix(base,base*.65,band(y,-1.,.23,.12)*.62);
 base=mix(base,base*.58,band(y,H-.27,H+.02,.05)*.58);
 diffuseColor.rgb=max(vec3(.001),base);
 float room=(glass+door*.28)*smoothstep(.58,.93,gr)*(.58+.42*step(3.5,Z));
 `).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 totalEmissiveRadiance+=vec3(.74,.406,.139)*uNight*room;`);
};
const rgba=(hex,v=1)=>new T.Color(hex).multiplyScalar(v);
const hashF=(x)=>{const a=Math.sin(x*97.21+51.381)*43758.56;return a-Math.floor(a);};
function projected(a,b){const x=b[0]-a[0],z=b[1]-a[1];return Math.hypot(x,z);}
function datumOf(q){const x=q.map(p=>p[0]),z=q.map(p=>p[1]);const l=Math.min(...x),r=Math.max(...x),t=Math.min(...z),b=Math.max(...z);return {l,r,t,b,cy:heightAt((l+r)*.5,(t+b)*.5)};}
function recordBox(color,x,y,z,w,h,d,angle=0){
 const boxes=extras.get(color)||[];boxes.push([x,y,z,w,h,d,angle]);extras.set(color,boxes);
}
const plazaLook=[0,0];
function localPt(e,u,v=0){return [e.a[0]+e.dx*u+e.nx*v,e.a[1]+e.dz*u+e.nz*v];}
function edgeBox(c,e,u,h,v,w,hh,d){
 const [x,z]=localPt(e,u,v);recordBox(c,x,h,z,w,hh,d,-Math.atan2(e.dz,e.dx));
}
function wallTri(a,b,c,nn,C,k){for(const [x,y,z,u,base] of [a,b,c])rows.push(x,y,z,nn[0],0,nn[1],C.r,C.g,C.b,u,y-base,k.L,k.h,k.style,k.floors,k.seed,k.front);}
function canopyLegs(e,k){
 const n=Math.max(2,Math.floor(e.L/5));
 for(let j=0;j<n;j++){
  const u=e.L*(j+.26)/n,[x,z]=localPt(e,u,-.25),low=heightAt(x,z)-.1,high=k.cy+k.h-.33;
  if(high>low+.22)edgeBox(0x909a98,e,u,(low+high)*.5,-.25,.25,high-low,.25);
 }
}
// First Covibar tower family. The reference gives an eligibility signature,
 // not replacement geometry. New candidates must match every test within the
 // pilot cluster; a wider rollout requires separately verified references.
const covibarFamily=(()=>{
 const start=performance.now(),signature=q=>{
  const lengths=q.map((a,i)=>projected(a,q[(i+1)%q.length])).sort((a,b)=>a-b);
  const area=Math.abs(q.reduce((sum,[x,z],i)=>{const [u,v]=q[(i+1)%q.length];return sum+x*v-z*u;},0))/2;
  const perimeter=lengths.reduce((a,b)=>a+b,0);
  return {lengths:lengths.map(x=>x/perimeter),area,perimeter};
 };
 const master=D.b.find(b=>b[3]==='465777450');
 const results=[],ids=new Set(),base=master&&signature(master[0]);
 if(!base)return {ids,results,elapsed:performance.now()-start};
 for(const [q,height,kind,id,profile,floors] of D.b){
  if(profile!=='apartments'||kind||D.roofTiers?.[id]||D.coreFacade?.[id])continue;
  const dl=Math.hypot((Math.min(...q.map(p=>p[0]))+Math.max(...q.map(p=>p[0])))/2+144.77,
    (Math.min(...q.map(p=>p[1]))+Math.max(...q.map(p=>p[1])))/2+731.62);
  if(dl>88)continue;
  if(floors!==10){results.push({id,floors,reason:'other-height'});continue;}
  const t=signature(q);
  const delta=t.lengths.length===base.lengths.length?t.lengths.reduce((a,b,i)=>a+Math.abs(b-base.lengths[i]),0):null;
  const same=delta!==null&&delta<.12&&Math.abs(t.area/base.area-1)<.06&&Math.abs(t.perimeter/base.perimeter-1)<.05&&height===master[1];
  results.push({id,floors,delta,area:t.area,perimeter:t.perimeter,reason:same?'family':'other-outline'});
  if(same)ids.add(id);
 }
 return {ids,results,elapsed:performance.now()-start};
})();
const naranjoPilot=new Set(['668837467','668838841']), naranjoAudit=[];
const drawnBuildings=D.b.flatMap(row=>{
 const [poly,h,k,id,profile,floors]=row, tier=D.roofTiers?.[id];
 return tier?tier.map(([q,f])=>[q,h,k,id,profile,floors,row[6],f,poly]):[row];
});
for(let idx=0;idx<drawnBuildings.length;idx++){
 const rec=drawnBuildings[idx],key=sectionName(rec);
 let target=sections.get(key);if(!target){target={walls:[],roofs:[]};sections.set(key,target);}
 rows=target.walls;roofs=target.roofs;
 const [q,oldH,kind,id,profile,sourceLevels,roofShape,cadOverride,refQ]=rec, aerialDatum=D.coreFacade?.[id],cadFloors=cadOverride||aerialDatum?.[0]||0;
 const h=cadFloors?cadFloors*(profile==='house'?2.78:2.99)+.47:oldH;
 const style=Math.max(0,profiles.indexOf(profile==='house'&&cadFloors>2?'apartments':profile)),seed=Number(id)%10007;
 if(id==='669085033'||id==='669292048'||id==='669085034')continue;
 if(['669085032','669292047','669292050','669292064'].includes(id))continue;
 if(['669292049','669292051','669292052','669292053','669292054'].includes(id))continue;
 if(['669292055','669292056','669292057','669292058','669292059','669292060'].includes(id))continue;
 if(/^669089(?:584|598|600|602|604|606|607|608|609|610)$/.test(id))continue;
 if(['170349647','100391878','100391870','1074630664','365355704','9192029'].includes(id))continue;
 if(['266311886','665712995','665713005','665714719','665714720','671056171'].includes(id))continue;
 if(kind==='metro'||kind==='h2o'||kind==='futura'||kind==='yelmo'||kind==='hall'||kind==='mall'||id==='658268332'||id==='658268328'||id==='1347995818')continue;
 if(kind==='culture'){
  const k=datumOf(q), edges=q.map((a,i)=>{const b=q[(i+1)%q.length],L=projected(a,b),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;return {a,b,L,dx,dz,nx:dz,nz:-dx,i};});
  featured.culture={...k,h,edges,q,e:edges[6],u:edges[6].L*.49};
  blocks.push({q,l:k.l,r:k.r,t:k.t,b:k.b,kind:'culture'});
  continue;
 }
 const k=datumOf(q);if(refQ)k.cy=datumOf(refQ).cy;k.h=h;k.style=style;k.floors=Math.max(1,Math.min(14,cadFloors||sourceLevels||Math.round(h/(style===2?4.8:3.0))));
 k.seed=seed*.1;
 const dir=Math.sign(q.reduce((tot,[x,z],i)=>{const [u,v]=q[(i+1)%q.length];return tot+x*v-z*u;},0))||1;
 const edges=q.map((a,i)=>{const b=q[(i+1)%q.length],L=projected(a,b),dx=(b[0]-a[0])/(L||1),dz=(b[1]-a[1])/(L||1);return {a,b,L,dx,dz,nx:dz*dir,nz:-dx*dir,i};});
 const longest=[...edges].sort((a,b)=>b.L-a.L)[0];
 const preferred={hall:1,culture:4,mall:3,mcd:2}[kind], frontEdge=preferred!=null?edges[preferred]:longest;
 let foot=k.cy;
 for(const [x,z] of q)foot=Math.min(foot,heightAt(x,z));
 for(let x=k.l;x<=k.r+3;x+=4)for(let z=k.t;z<=k.b+3;z+=4)foot=Math.min(foot,heightAt(x,z));
 foot-=.60;
 const colors=palettes[style],roofTint=aerialDatum?.[1],inCore=!!aerialDatum;
 const warm=roofTint!==null&&roofTint!==undefined&&((roofTint>>16)&255)-((roofTint>>8)&255)>10;
 const rType=hashF(seed+79),fam=inCore?(style<=1?(warm?2:rType>.50?1:0):style===2?(rType>.48?1:0):0):0;
 const shade=Math.floor(hashF(seed)*colors.length);
 const plausible=style===0?[[0xbf906f,0xb08a6b,0xb98875],[0xd0c2ae,0xcac0aa,0xd7c9ae],[0xb37f68,0xb88366,0xbd9070]]:
 style===1?[[0xb58a74,0xb88776,0xa77b68],[0xcbc4b8,0xc3b7a4,0xbdbcab],[0xb17158,0xb67e62,0xa97d65]]:
 style===2?[[0xa2a7a5,0xa9aea9,0x939fa1],[0x9ca5a5,0xa1adab,0xa8aaa3]]:null;
 const cov=covibarFamily.ids.has(id),lineal=covibarLineal.ids.get(id);
 const naranjo=naranjoPilot.has(id)&&!refQ&&!cadFloors&&profile==='apartments'&&sourceLevels===6&&h===19.1;
 if(naranjo)naranjoAudit.push({id,q,h,corners:q.length,floors:k.floors,base:k.cy});
 const wallColor=lineal?lineal.color:naranjo?(id==='668837467'?0xae745f:0xa9715b):cov?0xaf6b50:inCore&&plausible?plausible[fam][shade%3]:colors[shade];
 const topY=k.cy+h, roofHue=style<=1?(hashF(seed+86)<.55?0x946854:0x8b8580):style===2?0xa9a5a0:0xa9a29a;
 const rc=rgba(aerialDatum?.[1]??roofHue,.90+hashF(seed+88)*.19);
 const pitched=style===0&&roofShape!=='flat'&&!refQ&&q.length===4&&aerialDatum?.[2]&&edges.every(e=>e.L>=3);
 if(pitched){
  const k=edges.reduce((w,e)=>e.L>w.L?e:w,edges[0]).i,Q=[q[k],q[(k+1)%4],q[(k+2)%4],q[(k+3)%4]];
  const mid=(a,b,t)=>[mixR(a[0],b[0],t),mixR(a[1],b[1],t)];
  const rib0=mid(mid(Q[0],Q[3],.5),mid(Q[1],Q[2],.5),.18),rib1=mid(mid(Q[0],Q[3],.5),mid(Q[1],Q[2],.5),.82);
  const height=Math.min(1.65,edges[(k+1)%4].L*.18);
  const pv=(q,y)=>[q[0],y,q[1]];
  for(const tri of [[pv(Q[0],topY),pv(Q[1],topY),pv(rib1,topY+height)],[pv(Q[0],topY),pv(rib1,topY+height),pv(rib0,topY+height)],[pv(Q[2],topY),pv(Q[3],topY),pv(rib0,topY+height)],[pv(Q[2],topY),pv(rib0,topY+height),pv(rib1,topY+height)],[pv(Q[0],topY),pv(Q[3],topY),pv(rib0,topY+height)],[pv(Q[1],topY),pv(Q[2],topY),pv(rib1,topY+height)]]){
   const [a,b,c]=tri;if((b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0])>0)tri.reverse();
   for(const p of tri)roofs.push(...p,rc.r,rc.g,rc.b);
  }
 }else for(const ia of T.ShapeUtils.triangulateShape(q.map(([x,z])=>new T.Vector2(x,z)),[])){
  const [a,b,c]=ia.map(i=>q[i]);
  if((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])>0)ia.reverse();
  for(const id of ia){const [x,z]=q[id];roofs.push(x,topY,z,rc.r,rc.g,rc.b);}
 }
 for(const e of edges){
  if(e.L<.055)continue;
  const front=Number(e===frontEdge), c=rgba(wallColor,.94+hashF(seed+e.i*3)*.10);
  const edgeTop=topY;
  const yb=style===5?edgeTop-.29:foot;
  const a=[e.a[0],yb,e.a[1],0,k.cy], b=[e.b[0],yb,e.b[1],e.L,k.cy];
  const d=[e.a[0],edgeTop,e.a[1],0,k.cy], f=[e.b[0],edgeTop,e.b[1],e.L,k.cy];
  const cfg={...k,L:e.L,front:front+(lineal?5:naranjo?4:cov?3:fam)*2,h:edgeTop-k.cy,floors:k.floors};
  if(dir>0){wallTri(a,f,b,[e.nx,e.nz],c,cfg);wallTri(a,d,f,[e.nx,e.nz],c,cfg);}
  else{wallTri(a,b,f,[e.nx,e.nz],c,cfg);wallTri(a,f,d,[e.nx,e.nz],c,cfg);}
  if(style===5&&e.L>3)canopyLegs(e,k);
  if(cov&&e.L>3.75){
   for(const y of [k.cy+1.00,edgeTop-.24])edgeBox(0x935e48,e,e.L*.5,y,.022,e.L-.048,.12,.074);
  }
  // Shallow lintels/sills only on clear street-facing spans. If an edge
  // is a medianera, keep the mapped wall but do not project geometry into it.
  if(lineal&&e.L>9.6){
   const columns=Math.max(1,Math.floor(e.L/3.7+.30)), bay=e.L/columns;
   const near=D.b.filter(([other,_,kind,otherId])=>otherId!==id&&other.some(([x,z])=>x>k.l-8&&x<k.r+8&&z>k.t-8&&z<k.b+8));
   for(let j=0;j<columns;j++){
    const u=(j+.5)*bay;
    if([u-bay*.35,u,u+bay*.35].some(t=>near.some(([q])=>inside(...localPt(e,t,.42),q))))continue;
    for(let i=1;i<k.floors;i++){
     const y=k.cy+(i+.235)*(h-.27)/k.floors;
     edgeBox(0x9a8f84,e,u,y,.075,bay*.71,.095,.15);
     lineal.sills++;
    }
   }
  }
  if(!lineal&&!cov&&!naranjo&&style===1&&k.floors>1&&front&&e.L>7&&hashF(seed+4)<.60){
   const count=Math.max(2,Math.floor(e.L/2.75+.3)), step=e.L/count;
   for(let floor=1;floor<k.floors;floor++)for(let j=0;j<count;j++){
    if(hashF(seed+8+j*4)<.36)continue;
    const u=(j+.5)*step, yy=k.cy+(h-.27)/k.floors*(floor+.145);
    const w=Math.min(step*.77,2.5);
    edgeBox(0xb1a89b,e,u,yy,.46,w,.15,.95);
    edgeBox(0x4f5354,e,u,yy+.88,.91,w,.064,.06);
    for(let n=0;n<5;n++)edgeBox(0x4f5354,e,u+((n/4)-.5)*w,yy+.47,.91,.032,.8,.037);
   }
  }
 }
 if(style!==5)blocks.push({q,l:k.l,r:k.r,t:k.t,b:k.b});
 if(kind&&['hall','mall','mcd'].includes(kind))featured[kind]={e:frontEdge,edges,...k};

}
function vertexMesh(src,stride,attrs,m){
 const data=new T.InterleavedBuffer(new Float32Array(src),stride),g=new T.BufferGeometry();
 for(const [name,n,index] of attrs)g.setAttribute(name,new T.InterleavedBufferAttribute(data,n,index));
 if(!g.getAttribute('normal'))g.computeVertexNormals();
 const mesh=new T.Mesh(g,m);mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);return mesh;
}
for(const {walls,roofs} of sections.values()){
 if(walls.length)vertexMesh(walls,17,[['position',3,0],['normal',3,3],['color',3,6],['coordsF',4,9],['infoF',4,13]],wallsMaterial);
 if(roofs.length)vertexMesh(roofs,6,[['position',3,0],['color',3,3]],roofsMaterial);
}

function sign(text,e,u,y,v,w,h,fg,bg=null){
 const c=document.createElement('canvas');c.width=1024;c.height=192;
 const g=c.getContext('2d');if(bg){g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);}
 g.textAlign='center';g.textBaseline='middle';g.font='800 79px system-ui';g.fillStyle=fg;g.fillText(text,512,96,984);
 mural(c,e,u,y,v,w,h);
}
function mural(c,e,u,y,v,w,h){
 const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:tx,transparent:true,alphaTest:.1,depthWrite:true,roughness:.65,side:T.DoubleSide}));
 const [x,z]=localPt(e,u,v);m.position.set(x,y,z);
 m.rotation.y=Math.atan2(e.nx,e.nz);
 scene.add(m);
}
function addClock(e,u,y,v){
 const c=document.createElement('canvas');c.width=c.height=256;
 const g=c.getContext('2d');g.translate(128,128);
 g.beginPath();g.arc(0,0,115,0,Math.PI*2);g.fillStyle='#24282b';g.fill();
 g.beginPath();g.arc(0,0,101,0,Math.PI*2);g.fillStyle='#e7e4dc';g.fill();
 for(let i=0;i<12;i++){const a=i*Math.PI/6;g.beginPath();g.moveTo(Math.sin(a)*86,-Math.cos(a)*86);g.lineTo(Math.sin(a)*96,-Math.cos(a)*96);g.lineWidth=i%3===0?5:3;g.strokeStyle='#363838';g.stroke();}
 g.lineCap='round';for(const [a,len,w] of [[-.94,49,10],[.94,71,7]]){g.beginPath();g.moveTo(0,0);g.lineTo(Math.sin(a)*len,-Math.cos(a)*len);g.lineWidth=w;g.stroke();}
 mural(c,e,u,y,v,1.22,1.22);
}
const boxLight=0xc6beb0,brickC=0xa36652;
/*MUNICIPAL*/
/*MALL_APPLE*/
/*LORCA_SITE*/
/*VENUS_RESIDENTIAL*/
/*APOLO_RESIDENTIAL*/
/*MINERVA_RESIDENTIAL*/
/*PABLO_PILOT_MASS*/
/*PABLO_ADJACENT_MASS*/
/*PABLO_PI03_MASS*/
/*METRO_SITE*/
/*SANTA_MONICA*/
/*FUTURA_SITE*/
/*METRO_SURFACE*/
/*SPORTS_SITE*/
/*PILAR_BARDEM*/
/*COMMERCIAL_FACES*/
/*RIVAS_COMMERCIAL*/
/*SCHOOL_SITE*/
/*MCD_STREET*/
/*BELLAVISTA_SITE*/
/*PARKING_MESH*/
/*MALL_PATIO_MESH*/
for(const [color,arr] of extras){
 const m=new T.InstancedMesh(new T.BoxGeometry(1,1,1),mat(color),arr.length), o=new T.Object3D();
 arr.forEach(([x,y,z,w,h,d,a],i)=>{
  o.position.set(x,y,z);o.rotation.set(0,a,0);o.scale.set(w,h,d);o.updateMatrix();m.setMatrixAt(i,o.matrix);
 });
 m.castShadow=true;m.receiveShadow=true;scene.add(m);
}
