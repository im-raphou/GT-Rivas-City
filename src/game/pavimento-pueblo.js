if(mobileLite) await liteYield('Preparando plazas y equipamientos…');
/* Exterior paving at Wenceslao García. IGN PNOA normalised geometry, no image asset. */
const puebloPaving=(()=>{
 if(greenBake363&&['GRN5','GRN6','GRN7','GRN8','GRN9'].includes(globalThis.__RIVAS_GREEN_MANIFEST__.schema)){
  const records=globalThis.__RIVAS_GREEN_MANIFEST__.records,pub=records.find(r=>r.key==='puebloPaving'),cg=records.find(r=>r.key==='casaGrande');
  if(!pub||!cg||pub.trees.length!==30||pub.goals.length!==4)throw Error('Pueblo source metadata mismatch');
  const info=greenStream363.group('puebloPaving',{features:{},axes:pub.axes,crowns:[],curbs:[]},pub.label),casa=greenStream363.group('casaGrande',{features:{},axes:[],crowns:[],curbs:[]},cg.label);
  const meshes=Object.entries(info.meshes).filter(([k])=>k!=='seto deportivo').map(([,m])=>m);
  return {meshes,measure:pub.stats,kept:[],axes:pub.axes,trees:pub.trees,fields:pub.fields,practice:pub.practice,pitchSize:pub.pitchSize,neighborhood:pub.neighborhood,sportsApron:pub.sportsApron,sportTrees:pub.sportTrees,greenScreen:pub.greenScreen,goals:pub.goals,goalBars:pub.goalBars,bars:casa.meshes['marcos de portería'],nets:casa.meshes['redes de portería'],terrace:casa.meshes['graderío bajo'],stand:{...cg.stand,cover:casa.meshes['cubierta de grada'],supportMesh:casa.meshes['pilares de grada']}};
 }

 const [E,N,a,b,c,d]=CITYWIDE.georef,det=a*d-b*c;
 const img=(x,y)=>{const u=455728+x/6-E,v=4464380-y/6-N;return [(u*d-v*c)/det,(v*a-u*b)/det];};
 const apron=[[471,374],[496,375],[519,382],[542,378],[561,376],[586,366],[603,365],[606,369],[592,383],[566,393],[546,398],[528,408],[506,421],[489,426],[481,409]].map(p=>img(...p));
 // Visible bay strips; preserve the service aisles already in the game.
 const parking=[
  [[290,71],[312,61],[344,128],[353,157],[365,185],[380,218],[368,226],[353,218],[339,184],[325,155]],
  [[400,126],[425,111],[442,143],[467,186],[449,197],[430,177],[416,153]],
  [[512,109],[536,98],[548,120],[566,164],[556,178],[542,185],[523,145]],
  [[502,323],[526,313],[549,304],[570,297],[594,285],[609,286],[625,308],[609,321],[569,338],[524,351]],
 ].map(q=>q.map(p=>img(...p)));
 const gardens=[
  [[534,409],[567,403],[600,394],[638,379],[669,370],[695,368],[699,377],[676,389],[653,406],[618,431],[583,455],[552,481],[521,497],[518,480],[520,455]],
  [[590,201],[617,194],[634,205],[654,229],[651,248],[636,260],[612,266],[592,252],[584,229]],
 ].map(q=>q.map(p=>img(...p)));
 // Centre of visually separable crowns in the same 6 px/m orthophoto; radius and height estimated.
 const crowns=[
  [278,38,2.2,5.3],[347,24,2.1,5.6],[359,90,2.7,6.6],[394,112,2.9,7.2],
  [421,68,2.6,6.0],[505,75,2.4,6.2],[577,111,2.6,6.8],[612,164,2.8,7.2],
  [561,216,2.9,7.3],[608,220,3.8,9.0],[639,242,3.4,8.0],[668,272,4.0,9.6],
  [440,220,3.1,7.8],[435,259,3.6,8.5],[481,271,3.5,8.1],[470,295,2.4,6.6],
  [603,384,3.9,8.7],[651,406,3.0,7.4],[577,444,4.1,9.2],[535,480,3.3,8.2],
  [512,501,2.8,6.8],[376,575,2.8,7.0],[383,620,3.2,8.0],
 ];
 // Casa Grande: turf corners, inset playing rectangles and training strip from IGN
 // EPSG:25830 BBOX 455775,4464280,456155,4464580 (4 px/m). No ortho pixels rendered.
 const sportImg=(x,y)=>{const u=455775+x/4-E,v=4464580-y/4-N;return [(u*d-v*c)/det,(v*a-u*b)/det];};
 const fields=[
  {turf:[[175,585],[535,404],[648,622],[289,811]],play:[[186,590],[533,415],[640,621],[292,800]]},
  {turf:[[306,849],[673,667],[798,891],[427,1074]],play:[[319,849],[669,677],[785,889],[434,1059]]},
 ].map(f=>Object.fromEntries(Object.entries(f).map(([k,q])=>[k,q.map(p=>sportImg(...p))])));
 const practice=[[115,603],[151,585],[211,697],[173,719]].map(p=>sportImg(...p));
 const courts=[];
 function footballMarkings(q){
  const [a,b,c,d]=q,W=(projected(a,b)+projected(c,d))/2,H=(projected(a,d)+projected(b,c))/2;
  const point=(u,v)=>[0,1].map(k=>mixR(mixR(a[k],b[k],u/W),mixR(d[k],c[k],u/W),v/H));
  function line(a,b){
   const w=.063,len=Math.hypot(b[0]-a[0],b[1]-a[1]);if(len<.02)return;
   const dx=(b[0]-a[0])/len*w,dy=(b[1]-a[1])/len*w;
   courts.push([[a[0]-dy,a[1]+dx],[b[0]-dy,b[1]+dx],[b[0]+dy,b[1]-dx],[a[0]+dy,a[1]-dx]].map(p=>point(...p)));
  }
  function poly(q){for(let i=1;i<q.length;i++)line(q[i-1],q[i]);}
  poly([[0,0],[W,0],[W,H],[0,H],[0,0]]);
  line([W/2,0],[W/2,H]);
  const arc=(u,v,r,from,to,n)=>poly(Array.from({length:n+1},(_,i)=>[u+r*Math.cos(mixR(from,to,i/n)),v+r*Math.sin(mixR(from,to,i/n))]));
  arc(W/2,H/2,9.15,0,Math.PI*2,36);
  for(const e of [0,1]){
   const x=e*W,F=u=>x+(e?-u:u);
   for(const [length,half] of [[16.5,20.16],[5.5,9.16]])poly([[x,H/2-half],[F(length),H/2-half],[F(length),H/2+half],[x,H/2+half]]);
   const angle=Math.acos(5.5/9.15);
   arc(F(11),H/2,9.15,e?Math.PI-angle:-angle,e?Math.PI+angle:angle,14);
  }
  return {W,H};
 }
 const pitchSize=fields.map(f=>footballMarkings(f.play));
 // Casa Grande neighbourhood courts, Calle Suiza: three visible colour bands
 // on a continuous slab. Only individual markings legible in the orthophoto.
 const neighborhood=[
  [[121,282],[192,248],[276,400],[200,437]],
  [[192,248],[326,177],[408,332],[276,400]],
  [[326,177],[398,141],[477,292],[408,332]],
 ].map(q=>q.map(p=>sportImg(...p)));
 const traces=[
  [[345,188],[384,167],[449,290],[410,311]],
  [[365,226],[403,207]],[[390,272],[429,252]],
  [[239,337],[268,323]],[[284,290],[316,274]],
 ];
 const faint=[];
 for(const q of traces)for(let i=1;i<q.length;i++){
  const a=sportImg(...q[i-1]),b=sportImg(...q[i]),len=projected(a,b);
  const x=(b[0]-a[0])*.055/len,z=(b[1]-a[1])*.055/len;
  faint.push([[a[0]-z,a[1]+x],[b[0]-z,b[1]+x],[b[0]+z,b[1]-x],[a[0]+z,a[1]-x]]);
 }
 const paths=[
  [[2321.17,3050.59],[2333.85,3037.81],[2339.37,3033.1],[2345.35,3028.15],[2352.63,3024.29],[2358.49,3021.51],[2362.01,3019.12],[2362.7,3017.07],[2362.88,3015.48],[2362.03,3013.29],[2359.34,3010.94],[2356.77,3009.17],[2352.87,3007.39]],
  [[2348.85,2984.9],[2358.56,2996.16],[2369.89,3009.24],[2374.54,3012.79],[2385.82,3021.45],[2389.74,3023.72],[2394.97,3024.69]],
 ];
 // Road edges and track clearance are negative masks; no edits to driving geometry.
 const drive=/^(primary|secondary|tertiary|residential|unclassified|living_street|service|motorway|.*_link)$/;
 const area=[2271,2750,2497,3068],lanes=[],walks=[];
 for(const [q,w,k] of D.r)for(let j=1;j<q.length;j++){
  const r=[q[j-1],q[j]];if(!surveyIntersects783(area,r))continue;
  if(drive.test(k))lanes.push([r,w*.5+.20]);
  else if(/^(footway|pedestrian|path|steps|cycleway)$/.test(k))walks.push([r,w*.5+.25]);
 }
 const roadMask=surveyWayMask(lanes), railMask=surveyWayMask(puebloMetroData.extension.map(q=>[q,3.8]));
 const excluded=(x,z)=>roadMask(x,z)||railMask(x,z)||!clear(x,z);
 // The light strip and the west service edge are distinct paved surfaces.
 const sportsApron=[
  [[290,813],[648,625],[670,663],[307,845]],
  [[174,721],[211,703],[288,823],[307,853],[264,874]],
 ].map(q=>q.map(p=>sportImg(...p)));
 const pitchMargin=q=>surveyWayMask([q.map(p=>p).concat([q[0]])].map(r=>[r,.44]));
 const pitchEdge=fields.map(f=>pitchMargin(f.turf)).concat([pitchMargin(practice)]);
 const offPitches=(x,z)=>!pitchEdge.some(f=>f(x,z))&&![...fields.map(f=>f.turf),practice].some(q=>inside(x,z,q));
 const groups={acceso:[apron],aceras:[],estacionamiento:parking,verde:gardens,cesped:fields.map(f=>f.turf).concat([practice]),lineas:courts,barrioRojo:[neighborhood[0],neighborhood[2]],barrioVerde:[neighborhood[1]],barrioMarcas:faint,gradaPavimento:sportsApron},axes=[],meshes=[],measure={},kept=[];
 for(const q of paths)for(let i=1;i<q.length;i++){
  const a=q[i-1],b=q[i],len=projected(a,b);
  const x=(b[0]-a[0])/len,z=(b[1]-a[1])/len,w=.97;
  const offset=(p,k)=>[p[0]-z*k*w,p[1]+x*k*w];
  groups.aceras.push([offset(a,-1),offset(b,-1),offset(b,1),offset(a,1)]);
  if(i<q.length-1){
   const f=q[i+1],m=projected(b,f),dx=(f[0]-b[0])/m,dz=(f[1]-b[1])/m;
   for(const e of [-1,1])groups.aceras.push([b,offset(b,e),[b[0]-dz*w*e,b[1]+dx*w*e]]);
  }
  axes.push({a,b,len});
 }
 const surveyedPaths=surveyWayMask(paths.map(q=>[q,1.10]));
 const terrain=surveyTerrain(surveyBounds(Object.values(groups).flat(2)));
 const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),mix=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
 function terrainClip(poly,t){
  for(let i=0;i<3;i++){
   const k=[],A=t.q[i],B=t.q[(i+1)%3];if(!poly.length)break;
   let p=poly.at(-1),v=cross(A,B,p)*Math.sign(t.D);
   for(const s of poly){const w=cross(A,B,s)*Math.sign(t.D);
    if((v>=0)!==(w>=0)){const f=v/(v-w);k.push([mixR(p[0],s[0],f),mixR(p[1],s[1],f)]);}
    if(w>=0)k.push(s);p=s;v=w;
   }
   poly=k;
  }
  return poly;
 }
 const colors={acceso:0xa6a7a5,aceras:0xb4bbb7,estacionamiento:0xa37e71,verde:0x7d895e,cesped:0x426950,lineas:0xd9e1d3,barrioRojo:0x9b6b5b,barrioVerde:0x879785,barrioMarcas:0xc2b7ab,gradaPavimento:0xa8a497};
 for(const [name,polys] of Object.entries(groups)){
  const verts=meshWriteArray(),lift=({acceso:.077,aceras:.105,estacionamiento:.062,verde:.048,cesped:.061,lineas:.085,barrioRojo:.060,barrioVerde:.060,barrioMarcas:.084,gradaPavimento:.081})[name];
  let m2=0;
  function paint(a,b,c,level,t){
   const g=[(a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3],u=mix(a,b),v=mix(b,c),w=mix(c,a);
   const area=Math.abs(cross(a,b,c))*.5;if(area<.002)return;
   // Small triangles at banks and road margins; fewer triangles on clear ground.
   const bad=[a,b,c,u,v,w,g].map(p=>excluded(...p)||(name==='gradaPavimento'&&!offPitches(...p))||(['estacionamiento','verde'].includes(name)&&(inside(...p,apron)||surveyedPaths(...p)))),width=Math.max(projected(a,b),projected(b,c),projected(c,a));
   if(level>0&&width>.48&&(bad.some(Boolean)||width>2.2)){
    if(bad.every(Boolean)&&level<=2)return;
    for(const f of [[a,u,w],[u,b,v],[w,v,c],[u,v,w]])paint(...f,level-1,t);
    return;
   }
   if(bad.some(Boolean))return;
   const [[ax,az,ay],[bx,bz,by],[cx,cz,cy]]=t.q,A=[ax,az],B=[bx,bz],C=[cx,cz];
   const p=[a,b,c].map(k=>[k[0],ay+(by-ay)*cross(A,k,C)/t.D+(cy-ay)*cross(A,B,k)/t.D+lift,k[1]]);
   if(cross(a,b,c)>0)verts.push(...p[0],...p[2],...p[1]);
   else verts.push(...p[0],...p[1],...p[2]);
   m2+=area;if(collectSamples395){kept.push({name,x:g[0],z:g[1],y:p.reduce((s,q)=>s+q[1]/3,0)});}else skippedSample395("pavimento-pueblo");
  }
  for(const q of polys)for(const indices of T.ShapeUtils.triangulateShape(q.map(([x,z])=>new T.Vector2(x,z)),[])){
   const r=indices.map(i=>q[i]);
   for(const t of terrain.query(surveyBounds(r))){
    const polygon=terrainClip(r,t);
    for(let i=1;i<polygon.length-1;i++)paint(polygon[0],polygon[i],polygon[i+1],5,t);
   }
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',positionAttribute(verts));geo.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({color:colors[name],roughness:.98,side:T.DoubleSide});
  const finish=name==='verde'||name==='cesped'?'gravel':(name==='lineas'||name.startsWith('barrio'))?null:'pavers';if(finish){mat.onBeforeCompile=makeRoadFinish(finish);mat.customProgramCacheKey=()=> 'pueblo-'+finish;}
  const mesh=new T.Mesh(geo,mat);mesh.name='Metro Pueblo · '+name;mesh.receiveShadow=true;scene.add(mesh);meshes.push(mesh);measure[name]=m2;
 }
 const walkMask=surveyWayMask(walks), trees=[],shade=new T.Color(),sprite=new T.Object3D();
 const treeSafe=(x,z)=>!excluded(x,z)&&!walkMask(x,z)&&!surveyedPaths(x,z)&&!inside(x,z,apron)&&
   Math.hypot(x-puebloMetroSite.door[0],z-puebloMetroSite.door[1])>5.0&&
   Math.hypot(x-puebloMetroSite.loc[0],z-puebloMetroSite.loc[1])>4.0;
 for(const [px,py,r,h] of crowns){
  const [x,z]=img(px,py);
  if(![[0,0],[.4,0],[-.4,0],[0,.4],[0,-.4]].every(([u,v])=>treeSafe(x+u,z+v)))continue;
  if(trees.some(t=>Math.hypot(x-t.x,z-t.z)<2.1))continue;
  trees.push({x,y:heightAt(x,z),z,r,h});
 }
 // Screen of vegetation seen between the courts and the football grounds.
 // The continuous canopy is reconstructed as a hedge, without guessing species.
 const hedgeAxis=[[201,449],[274,415],[339,383],[408,347],[463,320]].map(p=>sportImg(...p));
 const greenScreen=[],avoidSports=[...neighborhood,...fields.map(f=>f.turf)];
 for(let i=1;i<hedgeAxis.length;i++){
  const a=hedgeAxis[i-1],b=hedgeAxis[i],len=projected(a,b),count=Math.ceil(len/1.48);
  for(let j=0;j<count;j++){
   const k=(j+.5)/count,x=mixR(a[0],b[0],k),z=mixR(a[1],b[1],k);
   if(!treeSafe(x,z)||[[0,0],[1.08,0],[-1.08,0],[0,1.08],[0,-1.08]].some(([u,v])=>avoidSports.some(q=>inside(x+u,z+v,q))))continue;
   greenScreen.push({x,y:heightAt(x,z),z});
  }
 }
 // Individual crowns on the narrow east verge and along the south perimeter.
 // The footprint of a canopy is not the measured position of the trunk.
 const sportCrowns=[
  [584,435,2.4,6.1],[637,529,3.8,8.3],[677,614,3.4,7.6],
  [714,687,2.8,6.9],[751,754,2.7,7.1],[781,814,2.9,6.9],
  [795,849,2.7,6.5],[787,906,2.6,6.3],[781,921,2.5,6.0],
  [752,939,2.6,6.1],[727,946,3.1,7.5],[701,966,3.0,7.3],
  [677,977,2.7,6.7],[651,990,2.8,7.0],[627,1005,2.9,7.1],
  [606,1014,3.0,7.1],[583,1027,2.7,6.6],[558,1038,2.8,6.9],
  [536,1047,2.8,6.8],[510,1059,2.9,7.2],[489,1069,2.6,6.4],
 ];
 const securedSportTree=(x,z)=>treeSafe(x,z)&&offPitches(x,z)&&!sportsApron.some(q=>inside(x,z,q))&&
    !neighborhood.some(q=>inside(x,z,q));
 const sportTrees=[];
 for(const [px,py,r,h] of sportCrowns){
  const [x,z]=sportImg(px,py);
  if(![[0,0],[.48,0],[-.48,0],[0,.48],[0,-.48]].every(([u,v])=>securedSportTree(x+u,z+v)))continue;
  if(trees.some(t=>Math.hypot(x-t.x,z-t.z)<3.15)||greenScreen.some(t=>Math.hypot(x-t.x,z-t.z)<2.7))continue;
  const row={x,y:heightAt(x,z),z,r,h,sport:true};
  sportTrees.push(row);trees.push(row);
 }
 const bark=new T.InstancedMesh(new T.CylinderGeometry(.63,1,1,7),new T.MeshStandardMaterial({color:0x6f5842,roughness:.99}),trees.length);
 const canopy=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({roughness:.96}),trees.length*5);
 function place(mesh,i,x,y,z,w,h,d,yaw,color){
  sprite.position.set(x,y,z);sprite.rotation.set(0,yaw,0);sprite.scale.set(w,h,d);sprite.updateMatrix();
  mesh.setMatrixAt(i,sprite.matrix);if(color!=null)mesh.setColorAt(i,shade.setHex(color));
 }
 trees.forEach(({x,y,z,r,h},i)=>{
  const seed=hashF(x*2.7+z*4.4),trunk=h*.64,l=h*.28,leaves=[0x42673c,0x537444,0x647d43,0x3f613e];
  place(bark,i,x,y+trunk*.5-.035,z,.15+h*.012,trunk+.10,.15+h*.012,0);
  place(canopy,i*5,x,y+h*.70,z,r*.72,l,r*.73,seed,leaves[i%4]);
  for(let k=0;k<4;k++){
   const yaw=k*Math.PI*.5+seed*3.1;
   place(canopy,i*5+k+1,x+Math.sin(yaw)*r*.41,y+h*(.68+k*.034),z+Math.cos(yaw)*r*.41,r*.60,l*.78,r*.58,yaw,leaves[(i+k+1)%4]);
  }
 });
 const hedge=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({roughness:.99}),greenScreen.length);
 greenScreen.forEach(({x,y,z},i)=>{
  const t=hashF(x*5.7+z*2.9);
  place(hedge,i,x,y+.81,z,1.10,1.08+t*.41,1.08,t*3,([0x3c5637,0x405e3b,0x486642])[i%3]);
 });
 for(const [mesh,name] of [[bark,'troncos'],[canopy,'copas'],[hedge,'seto deportivo']]){
  mesh.name='Metro Pueblo · '+name;mesh.castShadow=true;mesh.receiveShadow=true;mesh.computeBoundingSphere();scene.add(mesh);
 }
 // The municipal renovation confirms goals; for this pass only set
 // the four full-size ones on the known goal lines. No moving equipment.
 const goalBars=[],goalNet=[],goals=[];
 const goalRay=new T.Raycaster(),goalSample=new T.Vector3(),goalDown=new T.Vector3(0,-1,0);
 const turf=meshes.find(m=>m.name.endsWith('cesped'));
 const grass=(x,z)=>{
  goalRay.set(goalSample.set(x,heightAt(x,z)+3,z),goalDown);
  return goalRay.intersectObject(turf,false)[0]?.point.y;
 };
 const between=(a,b,t)=>a.map((p,i)=>mixR(p,b[i],t));
 for(const [field,{play:q}] of fields.entries())for(const end of [0,1]){
  const a=end?q[1]:q[0],b=end?q[2]:q[3],L=projected(a,b);
  const mid=between(a,b,.5), opposite=end?between(q[0],q[3],.5):between(q[1],q[2],.5);
  const run=projected(mid,opposite),u=(mid[0]-opposite[0])/run,v=(mid[1]-opposite[1])/run;
  const goalW=7.32, goalH=2.44, half=goalW/2/L;
  const pts=[between(a,b,.5-half),between(a,b,.5+half)];
  const depth=[1.72,1.42,1.12,.92].find(d=>pts.every(([x,z])=>grass(x+u*d,z+v*d)!=null&&!excluded(x+u*d,z+v*d)));
  if(depth===undefined)continue;
  const rear=pts.map(([x,z])=>[x+u*depth,z+v*depth]),rearUpper=pts.map(([x,z])=>[x+u*depth*.51,z+v*depth*.51]);
  const top=(Math.max(...pts.map(p=>grass(...p)??-Infinity)))+goalH;
  if(!Number.isFinite(top)||[...pts,...rear].some(p=>excluded(...p)||grass(...p)==null))continue;
  const at=(p,y)=>[p[0],y,p[1]];
  const base=pts.map(p=>at(p,grass(...p))),mouth=pts.map(p=>at(p,top));
  const tail=rear.map(p=>at(p,grass(...p)+.025)),shoulder=rearUpper.map(p=>at(p,top-.10));
  const line=(p,q)=>goalNet.push(...p,...q);
  for(const i of [0,1]){
   goalBars.push([base[i],mouth[i],.058],[mouth[i],shoulder[i],.025],[shoulder[i],tail[i],.025],[base[i],tail[i],.019]);
   for(let j=0;j<=9;j++){
    const t=j/9;
    line(between(base[i],mouth[i],t),between(tail[i],shoulder[i],t));
   }
   for(let j=1;j<=6;j++){
    const t=j/6;line(between(base[i],tail[i],t),between(mouth[i],shoulder[i],t));
   }
  }
  goalBars.push([mouth[0],mouth[1],.058],[shoulder[0],shoulder[1],.028],[tail[0],tail[1],.023]);
  for(let i=0;i<=31;i++){
   const k=i/31,m=between(mouth[0],mouth[1],k),n=between(shoulder[0],shoulder[1],k);
   line(m,n);line(n,between(tail[0],tail[1],k));
  }
  for(let i=1;i<=9;i++){const k=i/9;line(between(tail[0],shoulder[0],k),between(tail[1],shoulder[1],k));}
  for(let i=1;i<=4;i++){const k=i/4;line(between(mouth[0],shoulder[0],k),between(mouth[1],shoulder[1],k));}
  goals.push({field,end,base,mouth,tail,shoulder,size:[goalW,goalH,depth],mid});
 }
 const bars=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,8),new T.MeshStandardMaterial({color:0xe9e9df,roughness:.72}),goalBars.length);
 const direction=new T.Vector3(),up=new T.Vector3(0,1,0);
 goalBars.forEach(([a,b,r],i)=>{
  direction.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const length=direction.length();
  sprite.position.fromArray(between(a,b,.5));sprite.quaternion.setFromUnitVectors(up,direction.normalize());
  sprite.scale.set(r,length,r);sprite.updateMatrix();bars.setMatrixAt(i,sprite.matrix);
 });
 bars.name='Casa Grande · marcos de portería';bars.castShadow=true;bars.receiveShadow=true;bars.computeBoundingSphere();scene.add(bars);
 const netGeo=new T.BufferGeometry();netGeo.setAttribute('position',new T.Float32BufferAttribute(goalNet,3));
 const nets=new T.LineSegments(netGeo,new T.LineBasicMaterial({color:0xe2e4d7,transparent:true,opacity:.38,depthWrite:false}));
 nets.name='Casa Grande · redes de portería';scene.add(nets);
 // The municipal picture shows an open, continuous metal grandstand cover.
 // The footprint comes from the bright central strip in PNOA, and the
 // height and structural bays are visual estimates, not an access model.
 const roofQ=[[379,786],[569,687],[585,704],[392,805]].map(p=>sportImg(...p));
 const roofAt=(u,v)=>between(between(roofQ[0],roofQ[1],u),between(roofQ[3],roofQ[2],u),v);
 const roofHeight=Math.max(...roofQ.map(p=>heightAt(...p)))+4.0;
 const roofV=[],supportRows=[];
 const vertex=(p,y)=>[p[0],y,p[1]];
 const quad=(a,b,c,d)=>roofV.push(...a,...b,...c,...a,...c,...d);
 const high=v=>roofHeight+(1-Math.abs(2*v-1))*.42;
 for(const [a,b] of [[0,.5],[.5,1]]){
  const A=roofAt(0,a),B=roofAt(1,a),C=roofAt(1,b),D=roofAt(0,b);
  quad(vertex(A,high(a)),vertex(B,high(a)),vertex(C,high(b)),vertex(D,high(b)));
  quad(vertex(A,high(a)-.14),vertex(B,high(a)-.14),vertex(C,high(b)-.14),vertex(D,high(b)-.14));
 }
 for(const v of [0,1]){
  const p=roofAt(0,v),q=roofAt(1,v);
  quad(vertex(p,high(v)),vertex(q,high(v)),vertex(q,high(v)-.14),vertex(p,high(v)-.14));
 }
 for(const u of [.035,.188,.345,.500,.655,.812,.965])for(const v of [.13,.87]){
  const [x,z]=roofAt(u,v);
  if(excluded(x,z)||fields.some(f=>inside(x,z,f.turf)))continue;
  const y=heightAt(x,z),h=high(v)-.11-y;
  supportRows.push({x,y,z,h});
 }
 const coverGeometry=new T.BufferGeometry();
 coverGeometry.setAttribute('position',new T.Float32BufferAttribute(roofV,3));coverGeometry.computeVertexNormals();
 const coverMaterial=new T.MeshStandardMaterial({color:0xafb3af,roughness:.80,side:T.DoubleSide});
 coverMaterial.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 standPlace;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nstandPlace=position;');
  shader.fragmentShader='varying vec3 standPlace;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  float along=dot(standPlace.xz,vec2(.883,-.469));float vv=along/.34;
  diffuseColor.rgb*=1.0-.12*(1.-smoothstep(.20,.52,fwidth(vv)))*smoothstep(.39,.5,abs(fract(vv)-.5));`);
 };
 coverMaterial.customProgramCacheKey=()=> 'casagrande-metal';
 const cover=new T.Mesh(coverGeometry,coverMaterial);
 const supportMesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({color:0x9ca4a5,roughness:.91}),supportRows.length);
 supportRows.forEach(({x,y,z,h},i)=>place(supportMesh,i,x,y+h*.5,z,.23,h,.23,0));
 for(const [mesh,name] of [[cover,'cubierta de grada'],[supportMesh,'pilares de grada']]){
  mesh.name='Casa Grande · '+name;mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);
 }
 // A low concrete seating plinth, not surveyed steps or a collision model.
 // Split the long span at the support bays so the skirts meet the local model.
 const terraceV=[],terraceQA=[];
 function face(a,b,c,d){terraceV.push(...a,...b,...c,...a,...c,...d);}
 for(let k=0;k<6;k++){
  const u0=.055+k*.149,u1=u0+.127;
  for(const [a,b,rise] of [[.28,.47,.66],[.47,.65,.44],[.65,.82,.22]]){
   const q=[roofAt(u0,a),roofAt(u1,a),roofAt(u1,b),roofAt(u0,b)];
   const mid=roofAt((u0+u1)/2,(a+b)/2);
   if([...q,mid].some(p=>excluded(...p)||!offPitches(...p)))continue;
   const top=q.map(p=>vertex(p,heightAt(...p)+.082+rise));
   const base=q.map(p=>vertex(p,heightAt(...p)+.024));
   face(top[0],top[1],top[2],top[3]);
   for(let i=0;i<4;i++){const j=(i+1)%4;face(top[i],base[i],base[j],top[j]);}
   if(collectSamples395){terraceQA.push({mid,rise,top});}else skippedSample395("pavimento-pueblo");
  }
 }
 const terraceGeometry=new T.BufferGeometry();
 terraceGeometry.setAttribute('position',new T.Float32BufferAttribute(terraceV,3));terraceGeometry.computeVertexNormals();
 const terrace=new T.Mesh(terraceGeometry,new T.MeshStandardMaterial({color:0x9a9d97,roughness:.97,side:T.DoubleSide}));
 terrace.name='Casa Grande · graderío bajo';terrace.castShadow=true;terrace.receiveShadow=true;scene.add(terrace);
 return {meshes,measure,kept,axes,excluded,roadMask,railMask,trees,treeSafe,fields,practice,pitchSize,neighborhood,offPitches,sportsApron,sportTrees,securedSportTree,bark,canopy,terrace,terraceQA,greenScreen,goals,bars,nets,goalBars,stand:{roofQ,roofAt,cover,supportRows,supportMesh,roofHeight}};

})();
