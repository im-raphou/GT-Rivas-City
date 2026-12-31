/* Four public islands between Madres de la Plaza de Mayo and Manuela
   Malasaña. Digitized from IGN PNOA, crop origin 280,410 in a 1935×2085
   GetMap with EPSG:25830 bbox 453360,4468760,454650,4470150. */
const lunaBoulevard=(()=>{
 if(publicCorridors401){
  const r=globalThis.__RIVAS_GREEN_MANIFEST__.records.find(r=>r.key==='lunaBoulevard401'),g=greenStream363.group('lunaBoulevard401',{features:[]},'La Luna · Ecobulevar · ');
  return {...r.detail,bounds:r.bounds,stats:r.stats,samples:{},trees:g.trees,meshes:g.meshes};
 }

 const [E,N,a,b,c,d]=CITYWIDE.georef,det=a*d-b*c;
 const loc=([u,v])=>{const x=453360+(u+280)/1.5-E,z=4470150-(v+410)/1.5-N;return [(x*d-z*c)/det,(z*a-x*b)/det];};
 const patches=[
  ['pavement',[[396,205],[522,193],[532,243],[398,255]]],
  ['pavement',[[541,196],[676,180],[688,227],[546,243]]],
  ['pavement',[[696,180],[824,168],[834,212],[703,226]]],
  ['pavement',[[842,168],[967,155],[973,198],[848,211]]],
  ['green',[[402,208],[465,200],[467,207],[459,213],[428,220],[409,218]]],
  ['green',[[478,200],[502,196],[510,201],[506,208],[496,217],[484,217],[477,212]]],
  ['green',[[439,234],[462,241],[516,225],[524,231],[526,241],[442,250],[427,245]]],
  ['green',[[548,202],[563,198],[578,220],[615,222],[625,228],[622,233],[566,240],[551,232]]],
  ['green',[[633,206],[660,193],[673,194],[681,207],[668,217],[640,225],[627,220]]],
  ['green',[[701,181],[742,179],[755,188],[752,194],[727,197],[708,192]]],
  ['green',[[751,198],[776,181],[784,182],[796,206],[789,213],[747,220],[729,215],[736,202]]],
  ['green',[[806,204],[813,195],[824,193],[829,199],[826,204],[813,210]]],
  ['green',[[851,173],[873,170],[877,178],[862,185],[852,182]]],
  ['green',[[870,189],[881,182],[894,184],[903,190],[895,196],[880,202],[865,200]]],
  ['green',[[891,171],[899,165],[914,166],[920,172],[915,178],[900,181]]],
  ['green',[[904,191],[914,180],[925,185],[928,194],[922,199],[911,198]]],
  ['green',[[949,181],[968,177],[970,195],[955,197],[945,192]]],
  ['play',[[468,225],[480,223],[484,237],[471,239]]],
  ['play',[[503,223],[516,221],[518,232],[506,234]]],
  ['square',[[568,201],[608,196],[613,215],[573,220]]]
 ];
 const treePixels=[[408,212,2],[421,211,2],[433,210,1.8],[445,207,2.1],[460,204,1.7],[491,204,3.8],[505,203,2.6],[524,220,4.2],[447,242,3],[459,242,2.1],[480,238,1.9],[494,235,2],[513,234,1.8],[551,206,5.3],[555,218,4.9],[561,229,4.1],[582,231,3.3],[597,229,3.4],[610,227,3.3],[621,196,2.3],[644,192,2.9],[646,216,3.9],[665,201,3.7],[674,202,3.1],[709,184,1.8],[731,184,3.2],[741,189,2.7],[752,183,2.3],[748,211,4.8],[758,207,4.4],[769,205,5.0],[778,198,4.5],[787,200,3.9],[785,189,4.3],[821,197,2.3],[851,174,2.2],[863,176,2.5],[871,186,2.3],[878,194,3.1],[895,191,2.4],[905,171,4.5],[916,186,2.7],[949,185,2.6],[967,190,2.2]];
 const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 const box=q=>[Math.min(...q.map(p=>p[0])),Math.min(...q.map(p=>p[1])),Math.max(...q.map(p=>p[0])),Math.max(...q.map(p=>p[1]))];
 const overlap=(a,b)=>a[0]<=b[2]&&a[2]>=b[0]&&a[1]<=b[3]&&a[3]>=b[1];
 const work=patches.map(([k,q])=>[k,q.map(loc)]), bounds=box(work.flatMap(a=>a[1]));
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
 const specs={pavement:[0xa9a08c,.126],green:[0x67734b,.237],square:[0xb6b0a7,.205],play:[0x947d79,.218]};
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
  stats[k]+=A;if(collectSamples395){samples[k].push([center[0],H(s,center)+specs[k][1],center[1]]);}else skippedSample395("ecobulevar_luna");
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
  m.onBeforeCompile=makeRoadFinish(k==='pavement'||k==='square'?'pavers':'granular');m.customProgramCacheKey=()=> 'luna91-'+k;
  const ob=new T.Mesh(g,m);ob.name='La Luna · Ecobulevar · '+k;ob.receiveShadow=true;scene.add(ob);meshes[k]=ob;
 }
 const trees=[];
 for(const [u,v,r] of treePixels){
  const p=loc([u,v]);
  if(clear(p,.65)&&!D.t.some(t=>projected(p,t)<2.9)&&trees.every(t=>projected(p,t)>Math.max(1.7,(t[2]+r)*.40)))
   trees.push([...p,r,.20]);
 }
 return {bounds,stats,samples,trees,meshes,clear,carRoutes};
})();
