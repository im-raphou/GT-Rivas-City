/* Commons between Gavilanes, Bohemios and avenida de los Almendros.
   IGN PNOA EPSG:25830 bbox 453825,4468060,454260,4468590 at 3 px/m.
   Finish only; existing routes and collision are unchanged. */
const gavilanesGround=(()=>{
 if(publicCorridors401){
  const r=globalThis.__RIVAS_GREEN_MANIFEST__.records.find(r=>r.key==='gavilanes401'),g=greenStream363.group('gavilanes401',{features:[]},'Gavilanes y Bohemios · ');
  return {...r.detail,bounds:r.bounds,stats:r.stats,samples:{},trees:g.trees,meshes:g.meshes};
 }

 const [E,N,a,b,c,d]=CITYWIDE.georef,det=a*d-b*c;
 const loc=([u,v])=>{const x=453825+u/3-E,z=4468590-v/3-N;return [(x*d-z*c)/det,(z*a-x*b)/det];};
 const patches=[
  ['compact',[[815,1394],[847,1347],[945,1291],[969,1302],[1011,1374],[997,1400],[892,1477],[875,1478]]],
  ['green',[[818,1391],[832,1375],[853,1381],[867,1407],[862,1435],[846,1436],[825,1412]]],
  ['green',[[899,1436],[947,1406],[976,1408],[968,1424],[902,1470],[881,1470],[869,1451]]],
  ['green',[[941,1325],[960,1310],[978,1312],[996,1364],[976,1378],[935,1357]]],
  ['compact',[[1042,727],[1056,718],[1186,934],[1158,951],[1100,852],[1083,815],[1078,789]]],
  ['green',[[1097,808],[1113,811],[1143,863],[1126,868],[1108,849]]],
  ['green',[[1146,894],[1156,896],[1183,931],[1161,944],[1148,923]]]
 ];
 const picked=[[829,1398,2.4],[840,1408,2.15],[847,1426,2.9],[864,1451,2.4],[869,1463,3.8],[889,1463,3.2],[904,1451,3.0],[918,1445,1.8],[933,1436,2.2],[950,1424,2.5],[974,1409,2.35],[971,1379,2.2],[974,1355,1.9],[961,1330,1.8],[978,1324,1.85],[985,1355,2.2],[995,1370,2.1],[913,1322,1.8],[878,1351,2.2],[865,1360,1.4],[1048,733,1.6],[1060,749,1.85],[1071,767,2.4],[1085,787,1.9],[1101,817,1.9],[1114,835,1.75],[1126,859,2.2],[1141,885,2.15],[1158,912,2.4],[1167,927,2.55],[1161,937,2.0]];
 // Reference points are used to find the stored axes, rather than relying on
 // row order. No new routing line or legal crossing is added.
 const anchors=[[589.72,-787.83],[709.29,-1044.78]];
 const selections=[2359,2360,2398,2399,2401,2530,2531], axes=[];
 const ribbons=[];
 for(const i of selections){
  const [q,w,k]=D.r[i]||[];
  if(k!=='footway'||i===2359&&projected(q[0],anchors[0])>.01||i===2399&&projected(q[0],anchors[1])>.01)continue;
  axes.push(q);
  const W=i===2398||i===2359?1.99:1.72;
  for(let n=1;n<q.length;n++){
   const [u,v]=[q[n-1],q[n]],dx=v[0]-u[0],dz=v[1]-u[1],L=Math.hypot(dx,dz);if(L<.01)continue;
   const x=-dz/L*W/2,z=dx/L*W/2;
   ribbons.push(['stone',[[u[0]+x,u[1]+z],[v[0]+x,v[1]+z],[v[0]-x,v[1]-z],[u[0]-x,u[1]-z]]]);
  }
  for(const p of q.slice(1,-1))ribbons.push(['stone',Array.from({length:10},(_,i)=>[p[0]+Math.cos(i*Math.PI/5)*W*.5,p[1]+Math.sin(i*Math.PI/5)*W*.5])]);
 }
 const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 const box=q=>[Math.min(...q.map(p=>p[0])),Math.min(...q.map(p=>p[1])),Math.max(...q.map(p=>p[0])),Math.max(...q.map(p=>p[1]))];
 const overlap=(a,b)=>a[0]<=b[2]&&a[2]>=b[0]&&a[1]<=b[3]&&a[3]>=b[1];
 const work=patches.map(([k,q])=>[k,q.map(loc)]).concat(ribbons), bounds=box(work.flatMap(a=>a[1]));
 const inBox=([x,z])=>x>=bounds[0]-12&&x<=bounds[2]+12&&z>=bounds[1]-15&&z<=bounds[3]+15;
 const houses=[...D.b,...EXPANSION.b].map(b=>b[0]).filter(q=>q.some(inBox));
 const streets=D.r.filter(([q,w,c])=>q.some(inBox)&&['residential','service','tertiary','secondary','unclassified','living_street','primary','cycleway'].includes(c));
 const carRoutes=streets.filter(x=>x[2]!=='cycleway');
 const edgeDist=(p,q)=>{
  let min=Infinity;
  for(let i=1;i<q.length;i++){
   const a=q[i-1],b=q[i],x=b[0]-a[0],z=b[1]-a[1],t=clampN(((p[0]-a[0])*x+(p[1]-a[1])*z)/(x*x+z*z||1),0,1);
   min=Math.min(min,(a[0]+t*x-p[0])**2+(a[1]+t*z-p[1])**2);
  }
  return Math.sqrt(min);
 };
 const inHouse=surveyFootprints(houses);
 const inStreet=surveyWayMask(streets.map(([q,w,k])=>[q,w*.5+(k==='cycleway'?.24:.42)]),1.2);
 const clear=([x,z],extra=0)=>!curbGrid.carriageway(x,z)&&!outsideCut(x,z)&&
   !inStreet(x,z,extra)&&
   !inHouse(x,z);
 const terrain=surveyTerrain(bounds);
 const H=({q:[a,b,c],D},p)=>a[2]+(b[2]-a[2])*cross(a,p,c)/D+(c[2]-a[2])*cross(a,b,p)/D;
 function cut(poly,t){
  for(let i=0;i<3;i++){
   const k=[],a=t.q[i],b=t.q[(i+1)%3];if(!poly.length)break;
   let p=poly.at(-1),d=cross(a,b,p)*Math.sign(t.D);
   for(const s of poly){const e=cross(a,b,s)*Math.sign(t.D);
    if((d>=0)!==(e>=0))k.push([p[0]+(s[0]-p[0])*d/(d-e),p[1]+(s[1]-p[1])*d/(d-e)]);
    if(e>=0)k.push(s);p=s;d=e;
   }
   poly=k;
  }
  return poly;
 }
  const specs={green:[0x6f7a58,.241],compact:[0xbbb19a,.134],stone:[0xb1ada4,.302]};
 const stats={},meshes={},samples={},data={};
 for(const k of Object.keys(specs)){stats[k]=0;samples[k]=[];data[k]=meshWriteArray();}
 const mid=(a,b)=>[(a[0]+b[0])*.5,(a[1]+b[1])*.5];
 function lay(k,a,b,c,s,depth=0,known=null){
  const A=Math.abs(cross(a,b,c))*.5;if(A<1e-6)return;
  const u=mid(a,b),v=mid(b,c),w=mid(c,a),center=[(a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3];
  const test=known?[...known,clear(u),clear(v),clear(w),clear(center)]:[a,b,c,u,v,w,center].map(p=>clear(p));
  if(!test.every(Boolean)||Math.max(projected(a,b),projected(b,c),projected(c,a))>3){
   if(depth>=6||(!test.some(Boolean)&&depth>=2))return;
   lay(k,a,u,w,s,depth+1,[test[0],test[3],test[5]]);lay(k,u,b,v,s,depth+1,[test[3],test[1],test[4]]);lay(k,w,v,c,s,depth+1,[test[5],test[4],test[2]]);lay(k,u,v,w,s,depth+1,[test[3],test[4],test[5]]);return;
  }
  for(const p of [a,b,c])data[k].push(p[0],H(s,p)+specs[k][1],p[1]);
  stats[k]+=A;if(collectSamples395){samples[k].push([center[0],H(s,center)+specs[k][1],center[1]]);}else skippedSample395("gavilanes_ground");
 }
 for(const [k,q] of work)for(const tri of T.ShapeUtils.triangulateShape(q.map(p=>new T.Vector2(...p)),[])){
  const P=tri.map(i=>q[i]),B=box(P);
  for(const t of terrain.query(B)){
   if(!overlap(t.B,B))continue;
   const C=cut(P,t);
   for(let i=1;i<C.length-1;i++)lay(k,C[0],C[i],C[i+1],t);
  }
 }
 for(const [k,P] of Object.entries(data)){
  const g=new T.BufferGeometry();g.setAttribute('position',positionAttribute(P));g.computeVertexNormals();
  const m=new T.MeshStandardMaterial({color:specs[k][0],side:T.DoubleSide,roughness:.98});
  m.onBeforeCompile=makeRoadFinish(k==='stone'?'pavers':'granular');m.customProgramCacheKey=()=> 'gavilanes99-'+k;
  const ob=new T.Mesh(g,m);ob.name='Gavilanes y Bohemios · '+k;ob.receiveShadow=true;scene.add(ob);meshes[k]=ob;
 }
 const trees=[];
 for(const [u,v,r] of picked){
  const p=loc([u,v]);
  if(clear(p,.9)&&axes.every(q=>edgeDist(p,q)>1.65)&&!D.t.some(t=>projected(p,t)<2.9)&&trees.every(t=>projected(p,t)>Math.max(1.7,(t[2]+r)*.52)))trees.push([...p,r,.125]);
 }
 return {bounds,stats,samples,trees,meshes,clear,carRoutes,axes,center:loc([1051,1135])};
})();
