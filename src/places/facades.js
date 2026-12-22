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
 bool rowHouse=fam>=6.;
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
 if(rowHouse){
  float visible=step(fam,7.);
  float styleVariation=step(.49,randF(vec2(seed,bay.x)));
  vec4 glazed=mix(vec4(.22,.37,.77,.82),vec4(.27,.34,.72,.81),styleVariation);
  glass=visible*rr(f,glazed,aa);
  frame=visible*rr(f,glazed+vec4(-.05,-.055,.052,.045),aa);
  sill=visible*rr(f,vec4(.16,.27,.84,.33),aa);
  float shutters=step(.63,randF(vec2(seed,bay.x)));
  glass*=1.-.72*shutters*band(f.y,.63,.82,aa);
  panel=.17*band(y,.05,.51,.05)+.12*band(y,H-.31,H-.12,.04);
  door=0.; // entrances were not verified and are not represented
 }else if(Z<.5){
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
/* Roof silhouettes traced from IGN PNOA (local reference in historial).
   Relative relief is deliberately modest: imagery alone does not give heights.
   Only w668837467, using the existing facade geometry buffer and base height. */
let cirueloRoofAudit=null;
function monteCirueloRoof(q,y){
 const [E,N,a,b,c,d]=CITYWIDE.georef,det=a*d-b*c;
 const img=(u,v)=>{const U=453443+u/6-E,V=4468131-v/6-N;return [(U*d-V*c)/det,(V*a-U*b)/det];};
 const mapped=[
  ['terracota',[[535,435],[552,440],[545,463],[528,459]],.64],
  ['terracota',[[503,568],[523,574],[515,603],[495,598]],.72],
  ['terracota',[[216,655],[242,661],[235,686],[209,680]],.51],
  ['terracota',[[341,691],[368,697],[363,711],[337,705]],.62],
  ['terracota',[[461,720],[489,726],[484,744],[456,738]],.66],
  ['terracota',[[608,723],[620,726],[617,741],[605,738]],.50],
  ['terracota',[[601,743],[627,750],[622,765],[596,759]],.65],
  ['terracota',[[309,843],[327,848],[321,869],[303,864]],.74],
  ['terracota',[[281,978],[305,985],[302,995],[278,990]],.50],
  ['patio',[[337,716],[352,719],[349,731],[334,728]],.43],
  ['patio',[[472,700],[489,704],[486,715],[469,712]],.43],
  ['patio',[[291,900],[307,903],[298,938],[282,934]],.48],
 ];
 const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 const push=(p,h,c)=>roofs.push(p[0],h,p[1],c.r,c.g,c.b);
 const paint=(z,h,c)=>{
  for(const ids of T.ShapeUtils.triangulateShape(z.map(p=>new T.Vector2(...p)),[])){
   const t=ids.map(i=>z[i]);if(cross(...t)>0)t.reverse();
   for(const p of t)push(p,h,c);
  }
 };
 const flank=(q,y0,y1,c)=>{
  for(const [i,p] of q.entries()){
   const r=q[(i+1)%q.length];
   for(const [a,y] of [[p,y0],[r,y0],[r,y1],[p,y0],[r,y1],[p,y1]])push(a,y,c);
  }
 };
 paint(q,y,rgba(0xb7ad94));
 let skipped=0;const parts=[];
 for(const [kind,v,rise] of mapped){
  const ring=v.map(p=>img(...p)),mid=[0,1].map(k=>ring.reduce((s,p)=>s+p[k]/ring.length,0));
  const probes=[...ring,mid,...ring.map((p,i)=>p.map((x,k)=>(x+ring[(i+1)%ring.length][k])*.5))];
  if(!probes.every(p=>inside(...p,q))){skipped++;continue;}
  if(kind==='terracota'){
   flank(ring,y,y+rise,rgba(0x9a8b77));paint(ring,y+rise,rgba(0x8c6255));
  }else{
   const inner=ring.map(p=>p.map((x,k)=>mid[k]+(x-mid[k])*.71));
   flank(ring,y,y+rise,rgba(0xb6aca0));flank(inner,y+.035,y+rise,rgba(0x8b7e6a));
   paint(inner,y+.035,rgba(0x595951));
   for(const [i,p] of ring.entries()){
    const n=(i+1)%ring.length;
    paint([p,ring[n],inner[n],inner[i]],y+rise,rgba(0xc8beac));
   }
  }
  parts.push({kind,ring,mid,rise});
 }
 return {q,y,parts,skipped,ref:'IGN PNOA'};
}
const naranjoPilot=new Set(['668837467','668838841']), naranjoAudit=[];
function zarzuelaRoof(q,edges,profile,topY,rc,dir,k,h,wallColor){
  const rY=p=>topY+zarzuelaHouses.ridgeY(profile,p);
  for(const side of [-1,1]){
   const polygon=zarzuelaHouses.clip(q,profile,side);
   for(const tri of T.ShapeUtils.triangulateShape(polygon.map(p=>new T.Vector2(...p)),[])){
    const [a,b,c]=tri.map(i=>polygon[i]),area=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
    if(Math.abs(area)<1e-5)continue;
    if(area>0)tri.reverse();
    for(const i of tri){const p=polygon[i];roofs.push(p[0],rY(p),p[1],rc.r,rc.g,rc.b);}
    profile.triangles++;
   }
  }
  for(const e of edges){
   if(e.L<.055)continue;
   const v=profile.cross(e.a)-profile.mid,w=profile.cross(e.b)-profile.mid,steps=v*w<0?[0,v/(v-w),1]:[0,1];
   const cfg={...k,L:e.L,front:16,h,floors:k.floors};
   for(let j=1;j<steps.length;j++){
    const u=steps[j-1]*e.L,t=steps[j]*e.L,p=localPt(e,u),q=localPt(e,t);
    const a=[p[0],topY-.015,p[1],u,k.cy],b=[q[0],topY-.015,q[1],t,k.cy],
          c=[p[0],rY(p),p[1],u,k.cy],d=[q[0],rY(q),q[1],t,k.cy],normal=[e.nx,e.nz],color=rgba(wallColor);
    if(dir>0){wallTri(a,d,b,normal,color,cfg);wallTri(a,c,d,normal,color,cfg);}
    else{wallTri(a,b,d,normal,color,cfg);wallTri(a,d,c,normal,color,cfg);}
   }
  }
}
const casasRomanasAudit=new Map(),almendrosAudit=[],almendrosColliders=new Set();
const drawnBuildings=D.b.flatMap(row=>{
 const [poly,h,k,id,profile,floors]=row, tier=casasRomanasSurvey[id]?.tiers||D.roofTiers?.[id]||gavilanesTierFit[id]?.map(([f,p])=>[p,f])||almendrosBodies[id]?.[1].map(([f,p])=>[p||poly,f]);
 return tier?tier.map(([q,f])=>[q,h,k,id,profile,floors,row[6],f,poly]):[row];
});
for(let idx=0;idx<drawnBuildings.length;idx++){
 const rec=drawnBuildings[idx],key=sectionName(rec);
 let target=sections.get(key);if(!target){target={walls:[],roofs:[]};sections.set(key,target);}
 rows=target.walls;roofs=target.roofs;
 const [q,oldH,kind,id,profile,sourceLevels,roofShape,cadOverride,refQ]=rec, aerialDatum=D.coreFacade?.[id],cadFloors=cadOverride||aerialDatum?.[0]||0;
 const zr=zarzuelaHouses.ids.get(id);
 const casas=casasRomanasSurvey[id];
 const ghTier=gavilanesTierFit[id],alm=almendrosBodies[id];
 const h=alm?cadOverride*2.78+.40:ghTier?oldH+(cadOverride-sourceLevels)*2.78:zr?.levels?zr.levels*2.83+.47:cadFloors?cadFloors*(profile==='house'?2.78:2.99)+.47:oldH;
 const style=Math.max(0,profiles.indexOf(!alm&&!casas&&profile==='house'&&cadFloors>2?'apartments':profile)),seed=Number(id)%10007;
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
 const k=datumOf(q);if(refQ)k.cy=datumOf(refQ).cy;k.h=h;k.style=style;k.floors=Math.max(1,Math.min(14,zr?.levels||cadFloors||sourceLevels||Math.round(h/(style===2?4.8:3.0))));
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
 const almNorth=alm?.[0].startsWith('bohemios'), almMain=alm?.[0].endsWith('-principal'), almEast=alm?.[0].includes('-higuera-');
 // Three parallel/orthogonal streets are not one facade orientation.
 const southeastPalette={
  'sureste-alamos-principal':{wall:0xbaaa96,roof:[0xbfb5aa,0xa59988,0xb6aca1]},
  'sureste-azahar-principal':{wall:0xc2b6a0,roof:[0xc1b8ab,0xaa9e91,0xaea49a]},
  'sureste-fresno-principal':{wall:0xb8a58d,roof:[0xb1aba3,0x97928b,0xb8aa98]},
 }[alm?.[0]];
 const almAxis=alm?.[2]||(almNorth?(alm[0]==='bohemios-oeste'?[-.878,.475]:[.868,-.495]):almEast?[-.569,-.822]:[-.447,-.894]);
 const gh=(!refQ||ghTier)&&!zr&&!casas&&style===0&&gavilanesRoofFamilies[id]?.[3]===sourceLevels?gavilanesRoofFamilies[id]:null;
 const pairRoof=style===0&&!refQ&&!zr&&!casas&&!gh?pareadoRoofProfile(id,q):null;
 const wallColor=pairRoof?.wall??southeastPalette?.wall??(alm?(almMain?(almEast?0xbba58e:0xc0ad96):almNorth?0xb7ac9a:0xbbad9b):gh?(gh[2]==='warm'?0xb79580:0xc2b39f):casas?casas.wall:zr?zr.wall:lineal?lineal.color:naranjo?(id==='668837467'?0xae745f:0xa9715b):cov?0xaf6b50:inCore&&plausible?plausible[fam][shade%3]:colors[shade]);
 const topY=k.cy+h, roofHue=style<=1?(hashF(seed+86)<.55?0x946854:0x8b8580):style===2?0xa9a5a0:0xa9a29a;
 const rc=rgba(casas?.roof??zr?.roof??aerialDatum?.[1]??roofHue,.90+hashF(seed+88)*.19);
 const pitched=style===0&&roofShape!=='flat'&&!refQ&&q.length===4&&aerialDatum?.[2]&&edges.every(e=>e.L>=3);
 if(id==='668837467'&&!refQ){cirueloRoofAudit=monteCirueloRoof(q,topY);}
 else if(pairRoof){pairRoof.render(roofs);pareadosSurAudit.push(pairRoof);}
 else if(alm){
  const tones=southeastPalette?.roof??(almMain?(almEast?[0xc5b9a7,0xa79784,0xb7a995]:[0xc8beac,0xb2a28f,0xbeb3a4]):almNorth?[0xb3a99a,0x948b80,0xa99f8d]:[0xc4b49f,0xada08f,0xb3a797]);
  const roof=almMain?gavilanesCover([alm[0],almAxis,'sand'],q,topY,seed,roofs,T,refQ,k.floors,tones):flatAlmendrosCover(q,topY,seed,roofs,tones[seed%3]);
  almendrosAudit.push({id,q,original:refQ,h,base:k.cy,y:topY,levels:k.floors,style,group:alm[0],axis:almAxis,faces:roof.faces});
 }else if(gh){
  gavilanesRoofAudit.push({id,h,original:refQ||q,...gavilanesCover(gh,q,topY,seed,roofs,T,refQ||q,k.floors)});
 }else if(zr?.upper){
  // The mapped OSM envelope still provides the two-storey base and the
  // collision. The clipped cadastral area only adds the upper volume.
  for(const tri of T.ShapeUtils.triangulateShape(q.map(p=>new T.Vector2(...p)),[])){
   const [a,b,c]=tri.map(i=>q[i]);
   if((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])>0)tri.reverse();
   for(const i of tri){const [x,z]=q[i];roofs.push(x,topY,z,rc.r,rc.g,rc.b);}
   zr.triangles++;
  }
  const u=zr.upper,udir=Math.sign(u.reduce((s,[x,z],i)=>{const [a,b]=u[(i+1)%u.length];return s+x*b-z*a;},0))||1;
  const ue=u.map((a,i)=>{const b=u[(i+1)%u.length],L=projected(a,b),dx=(b[0]-a[0])/(L||1),dz=(b[1]-a[1])/(L||1);return {a,b,L,dx,dz,nx:dz*udir,nz:-dx*udir};});
  const heights=u.map(zr.cross),lo=Math.min(...heights),hi=Math.max(...heights),top=topY+2.83;
  const profile={...zr,lo,hi,mid:(lo+hi)*.5,rise:Math.max(.35,Math.min(1.15,(hi-lo)*.157)),triangles:0};
  for(const e of ue){
   if(e.L<.055)continue;
   const C=rgba(wallColor),n=[e.nx,e.nz],a=[e.a[0],topY-.018,e.a[1],0,topY],
       b=[e.b[0],topY-.018,e.b[1],e.L,topY],c=[e.a[0],top,e.a[1],0,topY],d=[e.b[0],top,e.b[1],e.L,topY];
   const front=e.L>2.65&&Math.abs(e.nx*zr.nx+e.nz*zr.nz)>.64;
   const cfg={...k,L:e.L,h:2.83,floors:1,front:front?(zr.which==='east'?14:12):16};
   if(udir>0){wallTri(a,d,b,n,C,cfg);wallTri(a,c,d,n,C,cfg);}
   else{wallTri(a,b,d,n,C,cfg);wallTri(a,d,c,n,C,cfg);}
  }
  zarzuelaRoof(u,ue,profile,top,rc,udir,{...k,cy:topY},2.83,wallColor);
  zr.upperTriangles=profile.triangles;
 }else if(zr){
  zarzuelaRoof(q,edges,zr,topY,rc,dir,k,h,wallColor);
 }else if(pitched){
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
  if(pairRoof){
   const S=pairRoof.cuts(e.a,e.b),axis=pairRoof.axis;
   const facade=e.L>2.55&&Math.abs(e.nx*axis[0]+e.nz*axis[1])<.56;
   const f={...k,L:e.L,front:front+2*(facade?(pairRoof.tone==='terracotta'?7:6):8),
       h:Math.max(1.7,pairRoof.y-k.cy),floors:pairRoof.levels||k.floors};
   for(let j=1;j<S.length;j++){
    const u=S[j-1],v=S[j],A=[e.a[0]+(e.b[0]-e.a[0])*u,e.a[1]+(e.b[1]-e.a[1])*u],
       B=[e.a[0]+(e.b[0]-e.a[0])*v,e.a[1]+(e.b[1]-e.a[1])*v];
    const a=[A[0],foot,A[1],u*e.L,k.cy], b=[B[0],foot,B[1],v*e.L,k.cy];
    const d=[A[0],pairRoof.h(A),A[1],u*e.L,k.cy], x=[B[0],pairRoof.h(B),B[1],v*e.L,k.cy];
    if(dir>0){wallTri(a,x,b,[e.nx,e.nz],c,f);wallTri(a,d,x,[e.nx,e.nz],c,f);}
    else{wallTri(a,b,x,[e.nx,e.nz],c,f);wallTri(a,x,d,[e.nx,e.nz],c,f);}
   }
   continue;
  }
  const edgeTop=topY;
  const yb=style===5?edgeTop-.29:foot;
  const a=[e.a[0],yb,e.a[1],0,k.cy], b=[e.b[0],yb,e.b[1],e.L,k.cy];
  const d=[e.a[0],edgeTop,e.a[1],0,k.cy], f=[e.b[0],edgeTop,e.b[1],e.L,k.cy];
  const exposed=zr&&e.L>3.0&&Math.abs(e.nx*zr.nx+e.nz*zr.nz)>.64;
  if(zr&&exposed)zr.visible++;
  if(zr&&!exposed)zr.shared++;
  const cfg={...k,L:e.L,front:front+(alm?(almMain&&e.L>3&&Math.abs(e.nx*almAxis[0]+e.nz*almAxis[1])>.68?6:8):gh?(e.L>3&&Math.abs(e.nx*gh[1][0]+e.nz*gh[1][1])>.68?(gh[2]==='warm'?7:6):8):zr?(exposed?(zr.which!=='east'?6:7):8):lineal?5:naranjo?4:cov?3:fam)*2,h:edgeTop-k.cy,floors:k.floors};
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
 if(alm){
  if(!almendrosColliders.has(id)){
   const o=datumOf(refQ);blocks.push({q:refQ,l:o.l,r:o.r,t:o.t,b:o.b});
   almendrosColliders.add(id);
  }
 }else if(ghTier){
  if(!gavilanesColliderAdded.has(id)){
   const o=datumOf(refQ);blocks.push({q:refQ,l:o.l,r:o.r,t:o.t,b:o.b});
   gavilanesColliderAdded.add(id);
  }
 }else if(casas){
  const first=!casasRomanasAudit.has(id);
  if(first){const outline=datumOf(refQ);blocks.push({q:refQ,l:outline.l,r:outline.r,t:outline.t,b:outline.b});
   casasRomanasAudit.set(id,{q:refQ,tiers:[],fallback:oldH});}
  casasRomanasAudit.get(id).tiers.push({floor:cadFloors,h,vertices:q.length});
 }else if(style!==5)blocks.push({q,l:k.l,r:k.r,t:k.t,b:k.b});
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
// Static facade details: keep every instance and use standard frustum culling
// on spatial batches instead of submitting a district-wide batch for one visible box.
// Coordinates are world-space, so tile membership never clips the actual geometry.
{
 const tileSize=240, geometry=new T.BoxGeometry(1,1,1), o=new T.Object3D();
 for(const [color,arr] of extras){
  let partitions=null;
  if(arr.length>=4096){
   let minX=Infinity,maxX=-Infinity,minZ=Infinity,maxZ=-Infinity;
   for(const [x,,z] of arr){minX=Math.min(minX,x);maxX=Math.max(maxX,x);minZ=Math.min(minZ,z);maxZ=Math.max(maxZ,z);}
   if(Math.max(maxX-minX,maxZ-minZ)>500){
    partitions=new Map();
    for(const row of arr){
     const key=Math.floor(row[0]/tileSize)+':'+Math.floor(row[2]/tileSize);
     let bucket=partitions.get(key);if(!bucket)partitions.set(key,bucket=[]);
     bucket.push(row);
    }
   }
  }
  for(const [key,bucket] of partitions||[['all',arr]]){
   const m=new T.InstancedMesh(geometry,mat(color),bucket.length);
   m.name='FACADE DETAIL '+color+' '+key;
   bucket.forEach(([x,y,z,w,h,d,a],i)=>{
    o.position.set(x,y,z);o.rotation.set(0,a,0);o.scale.set(w,h,d);o.updateMatrix();m.setMatrixAt(i,o.matrix);
   });
   m.castShadow=true;m.receiveShadow=true;
   // Three computes this from every transformed box, including overhanging balconies.
   m.computeBoundingSphere();scene.add(m);
  }
 }
}
