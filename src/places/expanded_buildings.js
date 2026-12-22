/* Lightweight measured OSM footprints. Heights without applicable OSM attributes are estimates. */
const expansionBuildings=(()=>{
 // CV-B01: repeated modules of the same Regenta block; the elbow and
 // short cap are not regular modules. Retain the survey polygon per piece.
 const regentaCandidates=new Set(['594718511','594718512','594718513','594718514','594718515']);
 const regentaFamily={accepted:[],excluded:[]};
 // CV-B02: two offset-end modules at the west side of Regenta. Short cap,
 // crossbar and irregular corner are not repeats of this footprint.
 const westRegentaCandidates=new Set(['594718516','594718518','594718519','594718520','594718521']);
 const westRegentaFamily={accepted:[],excluded:[]};
 const regentaArea=q=>Math.abs(q.reduce((a,[x,z],i)=>{
  const [u,v]=q[(i+1)%q.length];return a+x*v-z*u;
 },0))/2;
 const tiles=new Map(),palettes={
  apartments:[0xb3917c,0xa96e58,0xb57d64,0xc0ad95,0xbba599,0xad8171],
  house:[0xd0b79e,0xc49679,0xd3c4ae,0xc69580,0xc3ac91,0xcca57b],
  institution:[0xb09e8b,0xadaea6],shed:[0xa0a5a1,0x969b98],shops:[0xacaead,0xc3b9a2],canopy:[0xb0aaa2]
 };
 const wall=new T.MeshStandardMaterial({vertexColors:true,roughness:.89,side:T.DoubleSide});
 const roof=new T.MeshStandardMaterial({vertexColors:true,roughness:.98,side:T.DoubleSide});
 wall.onBeforeCompile=shader=>{
  shader.vertexShader='attribute vec3 facade; varying vec3 vLocal;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLocal=facade;');
  shader.fragmentShader='varying vec3 vLocal;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 grids=vLocal.xy;vec2 f=fract(grids);vec2 dv=max(vec2(.01),fwidth(grids));
   vec2 bay=floor(grids);float r=fract(sin(dot(bay+vec2(floor(vLocal.z)*.43,0.),vec2(12.9898,78.233)))*43758.5453);
   float type=floor(vLocal.z+.125),hasWindows=clamp((vLocal.z-type)*2.,0.,1.);
   float modern=step(1.5,type),jam=modern*step(.55,fract(bay.x*.333));
   float aa=1.-smoothstep(.21,.98,max(dv.x,dv.y));
   vec2 low=vec2(.23+jam*.09,.24+modern*.055),high=vec2(.77-jam*.085,.81);
   vec2 taper=smoothstep(low-dv*.6,low+vec2(.038,.042)+dv*.6,f)*(1.-smoothstep(high-vec2(.04,.04)-dv*.5,high+dv*.5,f));
   float mixWin=taper.x*taper.y*hasWindows*aa;
   vec2 band=smoothstep(low-vec2(.07),low,f)*(1.-smoothstep(high,high+vec2(.07),f));
   diffuseColor.rgb*=1.-aa*.12*band.x*band.y*(1.-step(7.5,type))+aa*modern*.057*(2.*step(.33,fract(bay.x*.333))-1.)*(1.-step(7.5,type));
   diffuseColor.rgb*=1.-aa*.12*(1.-smoothstep(.025,.061,f.y));
   vec3 tint=mix(vec3(.096,.132,.148),vec3(.205,.251,.254),r*.75+smoothstep(.62,.85,f.y)*.25);
   float mullion=1.-smoothstep(.015,.045,abs(f.x-.5));
   tint=mix(tint,vec3(.30,.30,.275),mullion*.53);
   if(type>7.5){
    vec2 grid=vec2(grids.x*13.,grids.y*40.);grid.x+=mod(floor(grid.y),2.)*.5;
    float grain=1.-smoothstep(.15,.55,max(fwidth(grid.x),fwidth(grid.y)));
    diffuseColor.rgb*=1.-.15*grain*smoothstep(.43,.5,max(abs(fract(grid.x)-.5),abs(fract(grid.y)-.5)));
    mixWin=0.;
   }else if(type>6.5){
    vec2 grid=vec2(grids.x*12.,grids.y*40.);grid.x+=mod(floor(grid.y),2.)*.5;
    float crisp=1.-smoothstep(.20,.75,max(fwidth(grid.x),fwidth(grid.y)));
    diffuseColor.rgb*=1.-.15*crisp*smoothstep(.43,.5,max(abs(fract(grid.x)-.5),abs(fract(grid.y)-.5)));
    float liner=(1.-smoothstep(.045,.07,f.y))*hasWindows;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.54,.433),liner*.61);
    vec2 k0=vec2(.21,.29),k1=vec2(.79,.80);
    vec2 k=smoothstep(k0-dv,k0+dv,f)*(1.-smoothstep(k1-dv,k1+dv,f));
    mixWin=k.x*k.y*hasWindows*aa;
    tint=mix(vec3(.105,.139,.149),vec3(.47,.415,.33),.7*(1.-smoothstep(.013,.04,abs(f.x-.5))));
   }else if(type>5.5){
    float fascia=1.-smoothstep(.07,.14,min(f.y,1.-f.y));
    float ledge=smoothstep(.15,.21,f.y)*(1.-smoothstep(.44,.49,f.y));
    float seam=1.-smoothstep(.009,.027,abs(f.x-.5));
    float glazing=smoothstep(.10,.17,f.x)*(1.-smoothstep(.83,.90,f.x))*smoothstep(.43,.50,f.y)*(1.-smoothstep(.86,.91,f.y));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.625,.585),fascia*.83);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.35,.394,.387),ledge*.82*hasWindows*aa);
    mixWin=glazing*hasWindows*aa;
    tint=mix(vec3(.103,.163,.189),vec3(.31,.36,.33),seam*.62);
   }else if(type>4.5){
    vec2 uv=vec2(grids.x*13.,grids.y*41.); uv.x+=mod(floor(uv.y),2.)*.5;
    float grain=1.-smoothstep(.15,.55,max(fwidth(uv.x),fwidth(uv.y)));
    diffuseColor.rgb*=1.-.15*grain*smoothstep(.43,.5,max(abs(fract(uv.x)-.5),abs(fract(uv.y)-.5)));
    vec2 p1=vec2(.26+step(.68,r)*.12,.24),p2=vec2(.74-step(.68,r)*.12,.78);
    vec2 opening=smoothstep(p1-dv,p1+dv,f)*(1.-smoothstep(p2-dv,p2+dv,f));
    mixWin=opening.x*opening.y*hasWindows*aa;
    vec2 frame=smoothstep(p1-.026-dv,p1-.026+dv,f)*(1.-smoothstep(p2+.026-dv,p2+.026+dv,f));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.39,.34,.28),frame.x*frame.y*.48*hasWindows*aa);
    tint=mix(tint,vec3(.27,.29,.26),.64*(1.-smoothstep(.012,.036,abs(f.x-.5))));
   }else if(type>3.5){
    vec2 uv=vec2(grids.x*9.,grids.y*40.);
    uv.x+=mod(floor(uv.y),2.)*.5;
    float joints=smoothstep(.43,.50,max(abs(fract(uv.x)-.5),abs(fract(uv.y)-.5)));
    float crisp=1.-smoothstep(.2,.8,max(fwidth(uv.x),fwidth(uv.y)));
    diffuseColor.rgb*=1.-.17*joints*crisp-.12*(1.-smoothstep(0.,.04,min(f.y,1.-f.y)));
    vec2 reg0=vec2(.24,.33),reg1=vec2(.76,.80);
    vec2 opening=smoothstep(reg0-dv,reg0+dv,f)*(1.-smoothstep(reg1-dv,reg1+dv,f));
    mixWin=opening.x*opening.y*hasWindows*aa;
    tint=mix(tint,vec3(.30,.29,.26),.55*(1.-smoothstep(.013,.052,abs(f.x-.5))));
   }
   diffuseColor.rgb=mix(diffuseColor.rgb,tint,mixWin*.86);
  `);
 };
 wall.customProgramCacheKey=()=> 'rivas-outskirts-v92';
 const emit=(g,p,y,c,u=0,v=0,w=0)=>{g.p.push(p[0],y,p[1]);g.c.push(c.r,c.g,c.b);if(g.a)g.a.push(u,v,w);};
 const pitched=[];
 const putRoof=(A,q,y,color,fit,holes=[])=>{const tris=T.ShapeUtils.triangulateShape(q.map(([x,z])=>new T.Vector2(x,z)),holes.map(r=>r.map(([x,z])=>new T.Vector2(x,z))));
  const all=holes.length?[...q,...holes.flat()]:q;
  if(!fit){for(const t of tris)for(const i of t)emit(A.roofs,all[i],y,color);return;}
  pitched.push(fit);
  for(const t of tris)for(const sign of [-1,1]){
   const poly=fit.clip(t.map(i=>q[i]),sign);
   const tone=new T.Color(0x9d715b).multiplyScalar((sign<0?.91:1.04)*(1+((Number(fit.id)%5)-2)*.012));
   for(let j=1;j<poly.length-1;j++){
    const face=[poly[0],poly[j],poly[j+1]];
    if(regentaArea(face)<1e-8)continue;
    for(const p of face)emit(A.roofs,p,fit.roofY(p),tone,fit.along(p),fit.signed(p),1);
   }
  }
 };
 const gable=(A,a,b,y,fit,col,k,shift=p=>p)=>{
  if(!fit)return;
  const edge=[a,...(fit.signed(a)*fit.signed(b)<-1e-10?[fit.seam(a,b)]:[]),b];
  for(let j=1;j<edge.length;j++){
   const p=edge[j-1],q=edge[j],yp=fit.roofY(p),yq=fit.roofY(q);
   if(Math.max(yp,yq)<y+1e-6)continue;
   for(const [v,h] of [[p,y],[q,y],[q,yq],[p,y],[q,yq],[p,yp]])emit(A.walls,shift(v),h,col,0,0,k);
  }
 };
 roof.onBeforeCompile=shader=>{
  shader.vertexShader='attribute vec3 facade; varying vec3 vRoof;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRoof=facade;');
  shader.fragmentShader='varying vec3 vRoof;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   if(vRoof.z>1.5){
    vec2 grid=vec2(vRoof.x*1.63,vRoof.y*2.7);
    float aa=1.-smoothstep(.19,.82,max(fwidth(grid.x),fwidth(grid.y)));
    float j=smoothstep(.43,.5,max(abs(fract(grid.x)-.5),abs(fract(grid.y)-.5)));
    diffuseColor.rgb*=1.-aa*j*.11;
   }else if(vRoof.z>.5){
    vec2 grid=vec2(vRoof.x*4.,abs(vRoof.y)*3.1);
    float aa=1.-smoothstep(.15,.80,max(fwidth(grid.x),fwidth(grid.y)));
    float joints=smoothstep(.35,.50,abs(fract(grid.y)-.5));
    float arc=cos(fract(grid.x+mod(floor(grid.y),2.)*.5)*6.283);
    diffuseColor.rgb*=1.+aa*(arc*.055-joints*.11);
   }
  `);
 };
 let rendered=0,bSize=0,griselda=null;const revised=[],stepped=[],surveyedMass=[],lunaVoids=[],levanteRoofs=[];
 const venueHuts=new Set(['221796000','221796001','221796002','221796003','221796004','221796005','221796006','1375201377']);
 const fairPavilions=new Set(['564582087','664125785','691892055','691892063','1348747744','1348747745','1348747746','1348747747','1348747748']);
 const fairMass=[];
 const covibarSand136=new Set(["1338086653","1338241248","1338241249","1338241252","1338241253","1338241256","1338241257","1338241260","1338241261","1338241265","1338241266","1338241269","1338241270","1338241273","1338241276","1338241277","1338241280","1338241293","1338241296","1338241297","1338241300","1338241301","1338241304","1338241305","1338241308","1338855539","1338855540","1338855543","1338855544","1338855547","1338855548","1338855551","1338855552","1338855555","1338855556","1339266170","1339266173","1339266174","1339266177","1339266178","1339266181","1339266182","1339266183","1339266186","1339266189","1339266190","1342197782","1342197783","1342197786","1342197787","1342197789","1342197790","1342197796","1342197799","1342197800","1342197802","1342197812","1342197815","1342197816","1342197818","1342197821","1342197822"]);
 const covibarSlate136=new Set(['1469009556','1469009558','1469009565']);

 const detailedFootprints=new Set(["454589732","454589733","368076271","411059367","1082730039"]);
 // PNOA roof-tone groups at the northern residential rows. Heights are
 // updated only where the DGC partition is well aligned with the OSM footprint.
 const northMass=[],northToneOnly=[],complexMass=[],residentialMass=[],residentialSouthMass=[],residentialDistinct=[];
 const partijaToneIds=new Set(['1035456607', '1035456608', '1105872721', '1105872750', '512632097', '512632102', '1035284673', '1035284674', '1035284675', '1035284678', '1035284679', '1035456604', '1105872579', '1105872583', '1105872603', '1105872627', '1105872673', '1105872689', '1105872698', '1105872709', '1105916387']),partijaTones=[]; // sand-toned flat terraces visible in IGN PNOA, height unchanged
 const southToneIds={"1120352716":"grafito","1120352723":"grafito","1120352736":"grafito","1120352737":"grafito","1120352751":"grafito","1120352755":"grafito","1120352771":"grafito","1120352789":"grafito","1120352794":"grafito","1120352812":"grafito","1120352820":"grafito","1120352831":"grafito","1120352836":"grafito","1120352869":"grafito","1120352871":"grafito","1120352881":"grafito","1120352896":"grafito","1120352909":"grafito","1120352911":"grafito","1120352931":"grafito","1120352940":"grafito","1120352954":"grafito","1120352959":"grafito","1120352961":"grafito","1120352972":"grafito","450032792":"claro","450032794":"claro","337283008":"grafito","450031297":"grafito","1215806232":"arena"},southToneOnly=[]; // visible same-family terrace tones; no change to heights
 const clarinToneOnly=[];
 const distinctRoofIds=new Set(Object.values(residentialDuplicateData).flatMap(d=>d.children));
 const northRoof={grafito:0x59636b,claro:0xb1b1a9,teja:0xa07559,arena:0xb1a58f};
 const northWall={grafito:[0xc3b9a7,0xc0b7a9,0xc6bdae],claro:[0xc7c0b2,0xc0bbaa,0xcac1b2],teja:[0xc3a88a,0xc5ac91,0xbfaa92]};
 const puebloRows=[],puebloMass=[],puebloReplaced=new Set(Object.values(puebloCasasData).flatMap(f=>f.replace));
 // DGC parts describe ground-plan volumes rather than the perspective
 // displaced roof outlines traced in OSM. Replace the two mapped rows
 // as a group; never render both. Actual level heights are estimated.
 const puebloInner=(x,z,q)=>{
  let found=false;for(let i=0,j=q.length-1;i<q.length;j=i++){const [a,b]=q[i],[c,d]=q[j];if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)found=!found;}return found;
 };
 for(const [family,{replace,parts}] of Object.entries(puebloCasasData)){
  puebloRows.push({family,replace,parts:parts.length});
  const spans=parts.map(([floors,q],index)=>{const d=datumOf(q);return {index,floors,q,d,roofY:d.cy+floors*2.85+.36};});
  for(const entry of spans){
   const {index,floors,q,d,roofY}=entry,cx=(d.l+d.r)/2,cz=(d.t+d.b)/2,k=(Math.floor(cx/440))+':'+(Math.floor(cz/440));
   const A=tiles.get(k)||{walls:{p:[],c:[],a:[]},roofs:{p:[],c:[],a:[]}};
   const shade=(Math.sin(cx*.45+cz*.76)+1)*.025+.97;
   const C=new T.Color(floors===1?0xc1ac92:family==='oeste'?0xc5ac91:0xc9bdab).multiplyScalar(shade);
   const R=new T.Color(floors===1?0xb7a58d:floors===3?0xb4a38c:0xb8b09e).multiplyScalar(shade);
   putRoof(A,q,roofY,R,null);
   const winding=Math.sign(q.reduce((sum,[x,z],i)=>{const [u,v]=q[(i+1)%q.length];return sum+(x-q[0][0])*(v-q[0][1])-(z-q[0][1])*(u-q[0][0]);},0));
   let exposed=0,shared=0;
   for(let j=0;j<q.length;j++){
    const a=q[j],b=q[(j+1)%q.length],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);
    if(L<.05)continue;
    const nx=dz*winding/L,nz=-dx*winding/L;
    // Split at coinciding vertices of adjacent cadastral parts. Shared
    // faces start at the neighboring roof instead of the street level.
    const all=[0,1];
    const neighbors=spans.filter(s=>s!==entry&&s.d.l<=Math.max(a[0],b[0])+.04&&s.d.r>=Math.min(a[0],b[0])-.04&&s.d.t<=Math.max(a[1],b[1])+.04&&s.d.b>=Math.min(a[1],b[1])-.04);
    for(const n of neighbors)for(const p of n.q){
     const u=((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(L*L);
     if(u>.00001&&u<.99999&&Math.abs((p[0]-a[0])*nx+(p[1]-a[1])*nz)<.025)all.push(u);
    }
    all.sort((a,b)=>a-b);
    const cuts=all.filter((t,i)=>!i||t-all[i-1]>1e-5),col=C.clone().multiplyScalar(.92+(j%4)*.03);
    for(let i=1;i<cuts.length;i++){
     const start=cuts[i-1],end=cuts[i],M=(start+end)*.5;
     const at=t=>[a[0]+t*dx,a[1]+t*dz],p=at(start),r=at(end),m=at(M);
     const companion=neighbors.filter(n=>puebloInner(m[0]+nx*.035,m[1]+nz*.035,n.q)).reduce((h,n)=>Math.max(h,n.roofY),-Infinity);
     if(companion>=roofY-.015){shared++;continue;}
     const G0=Math.max(companion,Math.min(heightAt(...p)-.20,roofY-.20)),G1=Math.max(companion,Math.min(heightAt(...r)-.20,roofY-.20));
     const len=L*(end-start),un=Math.max(1,Math.floor(L/3.2+.22)),blank=Number.isFinite(companion)||floors===1||len<2.1;
     const V=h=>Math.max(0,floors-(roofY-h)/2.85);
     for(const [pt,y,u,v] of [[p,G0,start*un,V(G0)],[r,G1,end*un,V(G1)],[r,roofY,end*un,floors],[p,G0,start*un,V(G0)],[r,roofY,end*un,floors],[p,roofY,start*un,floors]])
      emit(A.walls,pt,y,col,u+.011,v,blank?8:5.5);
     exposed++;
    }
   }
   tiles.set(k,A);
   blocks.push({q,l:d.l,r:d.r,t:d.t,b:d.b,kind:'expansionBuilding'});
   puebloMass.push({family,index,q,floors,roofY,base:d.cy,shared,exposed});
  }
 }
 for(const [q,height,kind,id,profile,floors] of EXPANSION.b){
  if(puebloReplaced.has(id)){const d=datumOf(q);rendered++;bSize+=(d.r-d.l)*(d.b-d.t);continue;}
  if(q.length<3||q.length>180||id==='221795999'||id==='445288558')continue;  // Permanent base behind the temporary stage is modeled with the venue, not as housing.
  // The mapped Regenta outline is exactly the union of ten surveyed parts.
  // Keep the original collision outline but do not render its coplanar
  // walls or the extra 8.5 m roof underneath the four-storey modules.
  if(detailedFootprints.has(id)){blocks.push({...datumOf(q),q,kind:"expansionBuilding"});continue;}
  if(id==='101623432'){
   const d=datumOf(q);
   blocks.push({q,l:d.l,r:d.r,t:d.t,b:d.b,kind:'expansionBuilding'});
   continue;
  }
  const venueHut=venueHuts.has(id);
  const area=regentaCandidates.has(id)?regentaArea(q):0;
  const regenta=area>=365&&area<=403&&q.length===5&&floors===4&&profile==='apartments'&&height===12.9;
  if(area)(regenta?regentaFamily.accepted:regentaFamily.excluded).push({id,area,floors,corners:q.length});
  const westArea=westRegentaCandidates.has(id)?regentaArea(q):0;
  const westRegenta=westArea>=405&&westArea<=418&&q.length===7&&floors===4&&profile==='apartments'&&height===12.9;
  if(westArea)(westRegenta?westRegentaFamily.accepted:westRegentaFamily.excluded).push({id,area:westArea,floors,corners:q.length});
  const d=datumOf(q),cx=(d.l+d.r)/2,cz=(d.t+d.b)/2,k=(Math.floor(cx/440))+':'+(Math.floor(cz/440));
  const A=tiles.get(k)||{walls:{p:[],c:[],a:[]},roofs:{p:[],c:[],a:[]}};
  const low=analyzedLowFloors[id]||0,high=surveyedHighFloors[id]||0,lunaLevels=lunaCourtyardFloors[id]||0;
  const colors=palettes[low?'house':profile]||palettes.house,seed=Number(id)%10007||1;
  const typical=profile==='shed'?2:profile==='shops'?3:1;
  const H=venueHut?2.65:fairPavilions.has(id)?3.45:low?low*2.85+.31:high?high*2.95+.31:lunaLevels?lunaLevels*2.95+.31:Math.max(2.5,height),Y=d.cy+H;
  const width=low?low===1?2.8:3.35:Math.max(2.6,Math.min(5.2,H*.43)),storeys=low||high||lunaLevels||Math.max(1,floors||Math.round(height/2.95));
  if(high)surveyedMass.push({id,q,oldH:height,newH:H,storeys,roofY:Y});
  if(low)revised.push({id,q,oldH:height,newH:H,storeys,roofY:Y});
  const nearPueblo=cz>2900&&cx>2200&&cx<2850;
  const puebloPalette=[0xd9cdb7,0xcdbea1,0xded7c7,0xc1a586,0xb8856d,0xcbb99d];
  const color=new T.Color(venueHut?0xb7b8ad:fairPavilions.has(id)?0xc7b99f:regenta?0xad6e56:westRegenta?0xa96d57:nearPueblo?puebloPalette[Math.abs(seed)%puebloPalette.length]:colors[Math.abs(seed)%colors.length]),extent=(d.r-d.l)*(d.b-d.t);
  const textureGroup=low?5:(regenta||westRegenta)?4:profile==='apartments'?2+(seed%2===0?1:0):profile==='house'?1:0;
  const cRoof=new T.Color(distinctRoofIds.has(id)?0x59636b:partijaToneIds.has(id)?0xb1a58f:southToneIds[id]?northRoof[southToneIds[id]]:clarinRoofToneData[id]?0xaa6c5a:covibarNorthData[id]?northRoof[covibarNorthData[id].tone]:covibarSand136.has(id)?0xbdb6a6:venueHut?0x888c85:fairPavilions.has(id)?0xb9ae98:profile==='shed'||profile==='shops'||profile==='canopy'?0x999e9c:nearPueblo||profile==='house'?0xa0715e:0xa09383);
  if(profile!=='canopy')blocks.push({q,l:d.l,r:d.r,t:d.t,b:d.b,kind:'expansionBuilding'});
  if(residentialDuplicateData[id]){rendered++;bSize+=extent;continue;}
  if(distinctRoofIds.has(id))residentialDistinct.push({id,q,y:Y,tone:'grafito'});
  if(fairPavilions.has(id))fairMass.push({id,q,y:Y});
  if(id==='2657417'){
   griselda=buildGriselda(A,q,Y,emit,regentaArea);
   tiles.set(k,A);rendered++;bSize+=extent;continue;
  }
  const isComplex=!!covibarComplexData[id],isSouth=!!residentialSouthData[id],isResidential=!!residentialTierData[id]||isSouth,nord=covibarNorthData[id]||covibarComplexData[id]||residentialTierData[id]||residentialSouthData[id];
  if(nord?.parts.length){
   const storeyHeight=isResidential?2.95:2.85;
   const spans=nord.parts.map(([floors,rings,tone],index)=>({index,floors,rings,tone,b:[Math.min(...rings[0].map(p=>p[0])),Math.min(...rings[0].map(p=>p[1])),Math.max(...rings[0].map(p=>p[0])),Math.max(...rings[0].map(p=>p[1]))],roofY:d.cy+floors*storeyHeight+.31}));
   const inRings=(x,z,rings)=>puebloInner(x,z,rings[0])&&!rings.slice(1).some(p=>puebloInner(x,z,p));
   const stem=isResidential?color.clone():new T.Color(northWall[nord.tone][Math.abs(seed)%3]);
   for(const entry of spans){
    const {index,floors,rings,roofY}=entry;
    const tierTone=isResidential?(northRoof[entry.tone||nord.tone]??cRoof.getHex()):isComplex&&floors<=2?0xb1b1a9:northRoof[nord.tone];
    const rc=new T.Color(tierTone).multiplyScalar(.96+(seed%7)*.006);
    putRoof(A,rings[0],roofY,rc,null,rings.slice(1));
    let shared=0,exposed=0;
    for(const [ring,poly] of rings.entries()){
     const winding=Math.sign(poly.reduce((sum,[x,z],i)=>{const [u,v]=poly[(i+1)%poly.length];return sum+(x-poly[0][0])*(v-poly[0][1])-(z-poly[0][1])*(u-poly[0][0]);},0))*(ring? -1:1);
     for(let j=0;j<poly.length;j++){
      const a=poly[j],b=poly[(j+1)%poly.length],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);if(L<.025)continue;
      const nx=dz*winding/L,nz=-dx*winding/L,all=[0,1];
      const neighbors=spans.filter(s=>s!==entry&&s.b[0]<=Math.max(a[0],b[0])+.04&&s.b[2]>=Math.min(a[0],b[0])-.04&&s.b[1]<=Math.max(a[1],b[1])+.04&&s.b[3]>=Math.min(a[1],b[1])-.04);
      for(const n of neighbors)for(const r of n.rings)for(const p of r){
       const u=((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(L*L);
       if(u>.00001&&u<.99999&&Math.abs((p[0]-a[0])*nx+(p[1]-a[1])*nz)<.014)all.push(u);
      }
      all.sort((a,b)=>a-b);const cuts=all.filter((t,i)=>!i||t-all[i-1]>1e-5),col=stem.clone().multiplyScalar(.93+(j%4)*.025);
      for(let k=1;k<cuts.length;k++){
       const start=cuts[k-1],end=cuts[k],M=(start+end)*.5;
       const at=t=>[a[0]+t*dx,a[1]+t*dz],p=at(start),r=at(end),m=at(M);
       const companion=neighbors.filter(n=>inRings(m[0]+nx*.018,m[1]+nz*.018,n.rings)).reduce((h,n)=>Math.max(h,n.roofY),-Infinity);
       if(companion>=roofY-.015){shared++;continue;}
       const G0=Math.max(companion,Math.min(heightAt(...p)-.20,roofY-.20)),G1=Math.max(companion,Math.min(heightAt(...r)-.20,roofY-.20));
       const len=L*(end-start),un=Math.max(1,Math.floor(L/3.05+.19)),blank=Number.isFinite(companion)||len<1.6;
       const V=h=>Math.max(0,floors-(roofY-h)/storeyHeight);
       for(const [pt,y,u,v] of [[p,G0,start*un,V(G0)],[r,G1,end*un,V(G1)],[r,roofY,end*un,floors],[p,G0,start*un,V(G0)],[r,roofY,end*un,floors],[p,roofY,start*un,floors]])
        emit(A.walls,pt,y,col,u+.011,v,blank?8:isResidential?(floors>=3?2.5+(seed%2):5.5):5.5);
       exposed++;
      }
     }
    }
    entry.shared=shared;entry.exposed=exposed;
   }
   (isSouth?residentialSouthMass:isResidential?residentialMass:isComplex?complexMass:northMass).push({id,q,base:d.cy,spans,tone:nord.tone,group:nord.group,...(isResidential?{originalRoof:cRoof.getHex()}:{} )});tiles.set(k,A);rendered++;bSize+=extent;continue;
  }
  if(nord)northToneOnly.push({id,q,y:Y,tone:nord.tone,group:nord.group});
  const lev=levanteRoofPlan(id,q),roofProfiles=[];
  const parts=lowTierFit[id];
  if(parts?.length===2){
   const spans=parts.map(([floors,p])=>({floors,p,roofY:d.cy+floors*2.85+.31}));
   const seedTone=new T.Color(palettes.house[Math.abs(seed)%palettes.house.length]);
   for(const [j,{p,floors,roofY}] of spans.entries()){
    const rc=new T.Color(covibarSand136.has(id)?(floors===1?0xb7af9c:0xbdb6a6):covibarSlate136.has(id)?(floors===1?0x666d72:0x545e68):floors===1?0x9b806e:0xa27460).multiplyScalar(.96+(seed%13)*.005);
    const fit=floors===Math.max(...spans.map(s=>s.floors))?enebroRoofFit(id,p,roofY):null;
    if(lev)roofProfiles.push({p,y:roofY,...lev.fill(A,p,roofY,emit,regentaArea)});else putRoof(A,p,roofY,rc,fit);
    const companion=spans[1-j];
    const winding=Math.sign(p.reduce((u,[x,z],i)=>{const [w,k]=p[(i+1)%p.length];return u+(x-p[0][0])*(k-p[0][1])-(z-p[0][1])*(w-p[0][0]);},0));
    for(let i=0;i<p.length;i++){
     const a=p[i],b=p[(i+1)%p.length],L=Math.hypot(a[0]-b[0],a[1]-b[1]);if(L<.05)continue;
     const near=(P,q)=>q.some((u,k)=>{
      const v=q[(k+1)%q.length],x=v[0]-u[0],z=v[1]-u[1],t=Math.max(0,Math.min(1,((P[0]-u[0])*x+(P[1]-u[1])*z)/(x*x+z*z||1)));
      return Math.hypot(P[0]-u[0]-x*t,P[1]-u[1]-z*t)<.009;
     });
     const mid=[(a[0]+b[0])*.5,(a[1]+b[1])*.5],normal=[(b[1]-a[1])*winding/L,(a[0]-b[0])*winding/L];
     const shifted=(p,n)=>[p[0]+normal[0]*n,p[1]+normal[1]*n];
     const shared=!near(mid,q);
     if(shared&&roofY<companion.roofY)continue;
     const ga=shared?companion.roofY:Math.min(heightAt(...a)-.20,roofY-.20),gb=shared?companion.roofY:Math.min(heightAt(...b)-.20,roofY-.20);
     const un=Math.max(1,Math.floor(L/3.05+.19)),col=(lev?.base||seedTone).clone().multiplyScalar(.91+(i%5)*.032);
     for(const [pt,y,u,v] of [[a,ga,0,0],[b,gb,un,0],[b,roofY,un,floors],[a,ga,0,0],[b,roofY,un,floors],[a,roofY,0,floors]])
      emit(A.walls,shifted(pt,-.013),y,col,u+.011,v,lev?(shared?7:lev.wall(a,b)):(shared||L<=1.65?5:5.5));
     gable(A,a,b,roofY,fit,col,5,p=>shifted(p,-.013));
    }
   }
   if(lev)levanteRoofs.push({id,q,family:lev.family,roofProfiles});
   stepped.push({id,q,spans,base:d.cy});tiles.set(k,A);rendered++;bSize+=extent;continue;
  }
  const fit=enebroRoofFit(id,q,Y);
  for(let i=0;i<q.length;i++){
   const a=q[i],b=q[(i+1)%q.length],L=Math.hypot(a[0]-b[0],a[1]-b[1]);if(L<.12)continue;
   const G0=Math.min(heightAt(...a)-.20,Y-.24),G1=Math.min(heightAt(...b)-.20,Y-.24),un=Math.max(1,Math.floor(L/(regenta?2.75:westRegenta?2.81:width+typical*.14)+.15));
   const part=(lev?.base||color).clone().multiplyScalar(.92+(i%5)*.032),haveWindows=!venueHut&&!fairPavilions.has(id)&&profile!=='shed'&&profile!=='canopy'&&L>1.65?1:0;
   for(const [p,y,u,v] of [[a,G0,0,0],[b,G1,un,0],[b,Y,un,storeys],[a,G0,0,0],[b,Y,un,storeys],[a,Y,0,storeys]])
    emit(A.walls,p,y,part,u+.011,v,lev?lev.wall(a,b):textureGroup+haveWindows*.5);
   gable(A,a,b,Y,fit,part,textureGroup);
  }
  const voids=lunaHoles[id];
  if(lev){roofProfiles.push({p:q,y:Y,...lev.fill(A,q,Y,emit,regentaArea)});levanteRoofs.push({id,q,family:lev.family,roofProfiles});}
  else {putRoof(A,q,Y,cRoof,fit,voids);if(partijaToneIds.has(id))partijaTones.push({id,q,y:Y,fit:!!fit});if(southToneIds[id])southToneOnly.push({id,q,y:Y,tone:southToneIds[id],fit:!!fit});if(clarinRoofToneData[id])clarinToneOnly.push({id,q,y:Y,tone:clarinRoofToneData[id],fit:!!fit});}
  if(voids)lunaVoids.push(buildLunaVoids(A,id,q,voids,Y,storeys,emit,color));
  tiles.set(k,A);rendered++;bSize+=extent;
 }
 for(const V of tiles.values())for(const [G,m] of [[V.walls,wall],[V.roofs,roof]]){
  if(!G.p.length)continue;
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(G.p,3));g.setAttribute('color',new T.Float32BufferAttribute(G.c,3));
  if(G.a)g.setAttribute('facade',new T.Float32BufferAttribute(G.a,3));
  g.computeVertexNormals();g.computeBoundingSphere();const ob=new T.Mesh(g,m);ob.name=m===roof?'Expansion · roofs':'Expansion · walls';ob.receiveShadow=true;scene.add(ob);
 }
 return {partijaTones,southToneOnly,clarinToneOnly,northMass,northToneOnly,complexMass,residentialMass,residentialSouthMass,residentialDistinct,puebloRows,puebloMass,puebloReplaced,fairMass,rendered,tiles:tiles.size,areaBoundingM2:Math.round(bSize),regentaFamily,westRegentaFamily,revised,stepped,pitched,surveyedMass,griselda,lunaVoids,levanteRoofs};
})();
