/* Distinct visual surfaces between Álamos/Azahar/Fresno. Source IGN PNOA,
   EPSG:25830 bbox 454190,4467840,454575,4468290 at 3 px/m.
   No claim about public access, operating status or sports beyond visible marks.
   Existing footway geometry, collisions and terrain remain authoritative. */
const alamosSportCourts=(()=>{
 if(publicParks402){
  const r=globalThis.__RIVAS_GREEN_MANIFEST__.records.find(r=>r.key==='alamos402'),g=greenStream363.group('alamos402',{features:[]},'Álamos–Azahar · ');
  return {...r.detail,bounds:r.bounds,stats:r.stats,samples:{},trees:g.trees,meshes:g.meshes};
 }

 const [E,N,a,b,c,d]=CITYWIDE.georef,det=a*d-b*c;
 const loc=([u,v])=>{const x=454190+u/3-E,z=4468290-v/3-N;return [(x*d-z*c)/det,(z*a-x*b)/det];};
 const toWorld=q=>q.map(loc),mix=(p,q,u)=>[p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u];
 const lines=[], greenLines=[], poolLanes=[];
 function stroke(group,p,q,width){
  const u=q[0]-p[0],v=q[1]-p[1],l=Math.hypot(u,v);if(l<.001)return;
  const x=-v/l*width*.5,z=u/l*width*.5;
  group.push([[p[0]+x,p[1]+z],[q[0]+x,q[1]+z],[q[0]-x,q[1]-z],[p[0]-x,p[1]-z]]);
 }
 const terracotta=toWorld([[319,600],[371,574],[425,663],[375,689]]),
  green=toWorld([[373,574],[474,515],[536,597],[431,653]]),
  tennis=toWorld([[450,543],[478,526],[515,588],[486,605]]),
  basin=toWorld([[144,755],[205,724],[225,757],[162,789]]),
  small=toWorld([[250,695],[245,700],[240,707],[238,714],[238,721],[241,727],[247,731],[253,734],[261,734],[269,731],[273,727],[268,722],[265,717],[262,711],[257,702]]);
 const poolDeck=toWorld([[120,757],[211,703],[250,768],[160,805]]),
  smallDeck=toWorld([[250,692],[244,695],[238,702],[234,713],[235,725],[241,733],[251,738],[262,737],[275,732],[278,727],[268,715],[259,700]]);
 const paved=toWorld([[470,514],[503,489],[542,472],[578,483],[614,532],[602,560],[552,586],[536,595],[498,546]]);
 const surfaces={courtOchre:[terracotta],courtGreen:[green],courtBlue:[tennis],waterMain:[basin],waterSmall:[small],coping:[poolDeck,smallDeck],plaza:[paved],paths:[],lines,greenLines,poolLanes};
 const at=(poly,u,v)=>mix(mix(poly[0],poly[1],u),mix(poly[3],poly[2],u),v);
 function outline(q,x0,z0,x1,z1,w,group=lines){
  const R=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]].map(([x,z])=>at(q,x,z));
  for(let i=0;i<4;i++)stroke(group,R[i],R[(i+1)%4],w);
 }
 // Use the visible shoreline and court edges, not a standardized site plan.
 outline(terracotta,.055,.05,.945,.95,.092);
 stroke(lines,at(terracotta,.055,.5),at(terracotta,.945,.5),.084);
 outline(terracotta,.34,.05,.66,.23,.076);outline(terracotta,.34,.77,.66,.95,.076);
 function arc(q,u,v,r1,r2,s,e,w){
  const N=17;
  for(let i=0;i<N;i++){
   const p=s+(e-s)*i/N,h=s+(e-s)*(i+1)/N;
   stroke(lines,at(q,u+r1*Math.cos(p),v+r2*Math.sin(p)),at(q,u+r1*Math.cos(h),v+r2*Math.sin(h)),w);
  }
 }
 arc(terracotta,.5,.5,.153,.083,0,Math.PI*2,.087);
 arc(terracotta,.5,.052,.364,.152,0,Math.PI,.083);
 arc(terracotta,.5,.948,.364,.152,Math.PI,Math.PI*2,.083);
 outline(tennis,.046,.045,.954,.955,.088);outline(tennis,.164,.045,.836,.955,.073);
 for(const v of [.232,.768])stroke(lines,at(tennis,.164,v),at(tennis,.836,v),.078);
 stroke(lines,at(tennis,.5,.232),at(tennis,.5,.768),.080);
 // Faint markings visible on the green half, not an asserted sport layout.
 for(const q of [toWorld([[384,573],[415,552],[445,595],[412,616]]),
                 toWorld([[412,620],[447,599],[466,627],[433,648]])]){
  outline(q,.05,.05,.95,.95,.071,greenLines);
  stroke(greenLines,at(q,.05,.5),at(q,.95,.5),.061);
 }
 for(const u of [.21,.40,.60,.79])stroke(poolLanes,at(basin,.07,u),at(basin,.93,u),.109);
 // Reinforce the paths already drawn on the map in the visible area only.
 const waySelection=[[2425,0,5,2.38],[2429,0,2,1.52],[2430,1,5,2.44]];
 for(const [id,lo,hi,w] of waySelection){
  const [whole,_,kind]=D.r[id]||[];
  if(kind!=='footway'||!whole)continue;
  const part=whole.slice(lo,hi);
  for(let i=1;i<part.length;i++)stroke(surfaces.paths,part[i-1],part[i],w);
 }
 const bounds=surveyBounds(Object.values(surfaces).flat(2)),terrain=surveyTerrain(bounds);
 const within=([x,z])=>x>bounds[0]-10&&x<bounds[2]+10&&z>bounds[1]-10&&z<bounds[3]+10;
 const motorTypes=new Set(['motorway','primary','secondary','tertiary','unclassified','residential','service','living_street','cycleway']);
 const nearby=D.r.filter(([q])=>q.some(within));
 const road=surveyWayMask(nearby.filter(([,_,k])=>motorTypes.has(k)).map(([q,w])=>[q,w*.5+.65]));
 const walking=surveyWayMask(nearby.filter(([,_,k])=>['footway','path','pedestrian'].includes(k)).map(([q,w])=>[q,w*.5+.72]));
 const building=surveyFootprints([...D.b,...EXPANSION.b].map(b=>b[0]).filter(q=>q.some(within)));
 const safe=([x,z])=>!building(x,z)&&!road(x,z)&&!outsideCut(x,z)&&!curbGrid.carriageway(x,z);
 const specs={courtOchre:[0xa77b63,.126],courtGreen:[0x73845d,.126],courtBlue:[0x5683a0,.171],
   waterMain:[0x47b2c5,.111],waterSmall:[0x78b6c1,.113],coping:[0xc5c1b2,.091],
   plaza:[0xb8ac93,.086],paths:[0xb8ad97,.096],lines:[0xe2d6c1,.192],greenLines:[0xaeb49a,.157],poolLanes:[0x24869e,.123]};
 const stats={},meshes={},samples={},geo={};
 const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 const H=({q:[a,b,c],D},p)=>a[2]+(b[2]-a[2])*cross(a,p,c)/D+(c[2]-a[2])*cross(a,b,p)/D;
 function cut(poly,t){
  for(let i=0;i<3;i++){
   const k=[],a=t.q[i],b=t.q[(i+1)%3];if(!poly.length)break;
   let p=poly.at(-1),d=cross(a,b,p)*Math.sign(t.D);
   for(const s of poly){const e=cross(a,b,s)*Math.sign(t.D);
    if((d>=0)!==(e>=0))k.push(mix(p,s,d/(d-e)));if(e>=0)k.push(s);p=s;d=e;
   }
   poly=k;
  }
  return poly;
 }
 const bedTriangulation=(q,holes=[])=>T.ShapeUtils.triangulateShape(q.map(p=>new T.Vector2(...p)),holes.map(r=>r.map(p=>new T.Vector2(...p))));
 function waterLevel(q){
  let high=-Infinity;
  for(const ix of bedTriangulation(q)){
   const P=ix.map(i=>q[i]);
   for(const t of terrain.query(surveyBounds(P)))for(const v of cut(P,t))high=Math.max(high,H(t,v));
  }
  return high+.063;
 }
 const basins=[basin,small],levels=basins.map(waterLevel);
 const nearBasin=basins.map(q=>[...q,q[0]]);
 function edgeDistance(p,q){
  let min=Infinity;
  for(let i=1;i<q.length;i++){
   const [x,z]=q[i-1],[X,Z]=q[i],u=X-x,v=Z-z;
   const f=clampN(((p[0]-x)*u+(p[1]-z)*v)/(u*u+v*v||1),0,1);
   min=Math.min(min,Math.hypot(p[0]-x-u*f,p[1]-z-v*f));
  }
  return min;
 }
 function lay(key,p,q,r,t,part,depth=0,known=null){
  const A=Math.abs(cross(p,q,r))*.5;if(A<1e-6)return;
  const mid=mix(p,q,.5),n=mix(q,r,.5),m=mix(r,p,.5),center=[(p[0]+q[0]+r[0])/3,(p[1]+q[1]+r[1])/3];
  const fit=known?[...known,safe(mid),safe(n),safe(m),safe(center)]:[p,q,r,mid,n,m,center].map(safe);
  if(!fit.every(Boolean)||Math.max(projected(p,q),projected(q,r),projected(r,p))>4){
   if(depth===6||!fit.some(Boolean)&&depth>1)return;
   lay(key,p,mid,m,t,part,depth+1,[fit[0],fit[3],fit[5]]);lay(key,mid,q,n,t,part,depth+1,[fit[3],fit[1],fit[4]]);lay(key,m,n,r,t,part,depth+1,[fit[5],fit[4],fit[2]]);lay(key,mid,n,m,t,part,depth+1,[fit[3],fit[4],fit[5]]);return;
  }
  const lift=specs[key][1];
  function visualY(s){
   if(key==='waterMain'||key==='waterSmall')return levels[key==='waterMain'?0:1];
   if(key==='poolLanes')return levels[0]+.018;
   if(key==='coping'){
    const u=clampN(edgeDistance(s,nearBasin[part])/1.85,0,1);
    return mixR(levels[part]+.093,H(t,s)+lift,u*u*(3-2*u));
   }
   return H(t,s)+lift;
  }
  const Y=[p,q,r].map(visualY);
  [p,q,r].forEach((s,i)=>geo[key].push(s[0],Y[i],s[1]));
  stats[key]+=A;if(collectSamples395){samples[key].push([center[0],(Y[0]+Y[1]+Y[2])/3,center[1],A]);}else skippedSample395("alamos_sport_courts");
 }
 for(const [key,polys] of Object.entries(surfaces)){
  geo[key]=meshWriteArray();stats[key]=0;samples[key]=[];
  polys.forEach((q,part)=>{
   const holes=key==='coping'?[basins[part]]:[];
   for(const ix of bedTriangulation(q,holes)){
    const all=[...q,...holes.flat()],P=ix.map(i=>all[i]);
    for(const t of terrain.query(surveyBounds(P))){
     const C=cut(P,t);
     for(let i=1;i<C.length-1;i++)lay(key,C[0],C[i],C[i+1],t,part);
    }
   }
  });
  const g=new T.BufferGeometry();g.setAttribute('position',positionAttribute(geo[key]));g.computeVertexNormals();
  const water=key.startsWith('water'),material=new T.MeshStandardMaterial({color:specs[key][0],side:T.DoubleSide,roughness:water?.40:.96,metalness:water?.06:0});
  if(water||['courtOchre','courtGreen','courtBlue','plaza','paths'].includes(key)){
   material.onBeforeCompile=makeRoadFinish(water?'asphalt':'granular');material.customProgramCacheKey=()=> 'alamos106-'+key;
  }
  if(key==='poolLanes'){material.polygonOffset=true;material.polygonOffsetFactor=-1;material.polygonOffsetUnits=-2;}
  const o=new T.Mesh(g,material);o.name='Álamos–Azahar · '+key;o.receiveShadow=!water&&key!=='poolLanes';scene.add(o);meshes[key]=o;
 }
 const sitePoints=[[313,606,1.8],[332,585,2.2],[357,567,2.15],[406,542,2.9],[451,514,2.55],[461,507,2.2],[465,494,4.0],
  [488,477,4.3],[526,488,4.8],[545,493,4.0],[560,499,4.0],[584,512,4.4],[585,540,5.1],[566,553,4.0],
  [554,566,4.4],[522,601,3.8],[498,616,4.1],[467,634,3.3],[416,672,3.0],[394,690,2.8],[349,689,3.6],
  [318,681,4.2],[302,692,3.2],[298,706,2.85],[294,725,4.3],[268,746,3.9],[256,749,3.3],[227,796,3.75],
  [201,812,4.15],[179,803,2.6],[146,790,2.7],[145,704,3.4],[172,698,2.9],[203,684,3.0],[219,688,3.5],
  [258,677,4.2],[271,650,3.7],[293,645,3.9],[309,643,3.0]];
 const courtZone=surveyFootprints([terracotta,green,poolDeck,smallDeck]);
 const trees=[];
 for(const [u,v,r] of sitePoints){
  const p=loc([u,v]);
  if(!safe(p)||walking(...p)||courtZone(...p)||D.t.some(t=>projected(p,t)<2.8)||
     D.coreDetails.treeInfo.some(([t])=>projected(t,p)<2.8)||
     higueraCorridor.trees.some(t=>projected(p,t)<2.6)||
     gardenEdges105.data.shrubs.some(t=>projected(p,t)<1.9)||
     trees.some(t=>projected(t,p)<Math.max(1.7,(t[2]+r)*.50)))continue;
  trees.push([...p,r,.092]);
 }
 return {bounds,stats,samples,meshes,trees,safe,walking,courtZone,surfaces,picture:loc([358,640])};
})();
