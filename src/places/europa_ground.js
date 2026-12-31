/* Visual reconstruction from IGN PNOA and OpenStreetMap contributors:
   park 33805877, north wooded median 33805903, south median 1083010831,
   sport surface 1083308393. No new access, obstacle or navigation. */
const europaGround=(()=>{
 if(publicCorridors401){
  const r=globalThis.__RIVAS_GREEN_MANIFEST__.records.find(r=>r.key==='europa401'),g=greenStream363.group('europa401',{features:[]},'Plaza de Europa · ');
  return {...r.detail,bounds:r.bounds,stats:r.stats,samples:{},trees:g.trees,meshes:g.meshes};
 }

 const [E,N,a,b,c,d]=CITYWIDE.georef,det=a*d-b*c;
 // Local trace screen: source PNOA BBOX 456235,4464160,456525,4464530,
 // EPSG:25830 rescaled for tracing to 1019 × 1300.
 const loc=([u,v])=>{const x=456235+u*290/1019-E,z=4464530-v*370/1300-N;return [(x*d-z*c)/det,(z*a-x*b)/det];};
 const patches=[
  ['gravel',[[4,850],[184,767],[397,676],[441,654],[458,649],[473,651],[488,656],[499,669],[507,685],[509,702],[501,719],[486,733],[432,755],[284,819],[222,846],[16,934],[2,895]]],
  ['pavement',[[89,864],[150,840],[231,804],[308,772],[374,745],[440,719],[494,694],[497,702],[446,727],[379,753],[311,779],[235,813],[154,849],[94,872]]],
  ['pavement',[[439,672],[450,671],[461,681],[467,697],[477,706],[473,715],[462,704],[452,686]]],
  ['pavement',[[388,706],[407,707],[421,714],[436,727],[440,735],[431,738],[416,724],[403,717],[386,715]]],
  ['garden',[[24,852],[81,827],[98,840],[76,851],[50,867],[45,896],[22,904],[12,880]]],
  ['garden',[[103,820],[140,800],[194,783],[213,787],[202,805],[163,824],[127,831]]],
  ['garden',[[218,770],[263,745],[307,731],[324,734],[325,755],[309,764],[270,776],[238,786]]],
  ['garden',[[276,791],[315,774],[351,761],[389,745],[414,737],[419,746],[392,764],[353,782],[313,800],[290,807]]],
  ['garden',[[325,722],[345,706],[392,690],[409,683],[418,691],[399,700],[372,709],[342,730]]],
  ['garden',[[414,673],[434,662],[445,663],[446,673],[435,679],[417,681]]],
  ['garden',[[473,663],[488,666],[497,681],[487,686],[475,679]]],
  ['garden',[[450,708],[463,710],[461,722],[449,726],[438,718]]],
  ['gravel',[[612,120],[629,112],[647,103],[796,445],[778,450],[759,466],[611,125]]],
  ['garden',[[617,127],[633,120],[646,117],[789,438],[774,443],[760,455],[618,131]]],
  ['pavement',[[625,133],[630,128],[761,435],[773,449],[767,455],[753,440]]],
  ['gravel',[[832,644],[847,641],[864,632],[877,619],[1004,907],[984,914],[970,925],[958,934]]],
  ['garden',[[847,648],[861,640],[873,633],[994,899],[981,904],[962,920],[845,650]]],
  ['pavement',[[845,653],[850,650],[965,905],[973,914],[968,922],[957,909]]],
  ['court',[[399,462],[332,490],[388,620],[455,592]]]
 ];
 const ink=(a,b,w=.61)=>{
  const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy),x=-dy*w/L,y=dx*w/L;
  return [[a[0]+x,a[1]+y],[b[0]+x,b[1]+y],[b[0]-x,b[1]-y],[a[0]-x,a[1]-y]];
 };
 // Approximate multisport markings, orientated from the visible court.
 const court=[[368,513],[396,501],[429,574],[401,586]],f=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
 court.forEach((p,i)=>patches.push(['lines',ink(p,court[(i+1)%4])]));
 for(const t of [.22,.5,.78])patches.push(['lines',ink(f(court[0],court[3],t),f(court[1],court[2],t),.43)]);
 patches.push(['lines',ink(f(court[0],court[1],.5),f(court[3],court[2],.5),.40)]);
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
  const specs={gravel:[0xb5ab96,.125],garden:[0x6b7851,.223],pavement:[0xb8b3a5,.237],court:[0x67829a,.156],lines:[0xbfcbd0,.22]};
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
  stats[k]+=A;if(collectSamples395){samples[k].push([center[0],H(s,center)+specs[k][1],center[1]]);}else skippedSample395("europa_ground");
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
  m.onBeforeCompile=makeRoadFinish(k==='pavement'?'pavers':'granular');m.customProgramCacheKey=()=> 'europa93-'+k;
  const ob=new T.Mesh(g,m);ob.name='Plaza de Europa · '+k;ob.receiveShadow=true;scene.add(ob);meshes[k]=ob;
 }
 const picks=[[26,879,6.2],[48,872,6.4],[64,852,5.5],[84,841,5.4],[98,835,5.2],[116,827,4.4],[136,817,4.6],[156,806,5.1],[177,801,4.8],[196,792,4.7],[218,778,5.0],[239,768,5.6],[262,758,4.1],[284,751,5.2],[301,740,5.4],[315,736,4.8],[334,731,4.0],[354,721,3.8],[372,723,4.1],[290,794,4.1],[311,787,5.1],[335,783,5.0],[357,774,4.9],[381,763,4.8],[400,755,4.5],[427,752,3.6],[436,673,2.1],[448,670,1.8],[475,667,2.0],[490,678,1.8],[456,715,2.0],[471,723,2.1],[488,707,2.0],
 [632,137,6.2],[644,154,6.0],[647,171,5.7],[654,190,6.3],[663,207,6.4],[674,225,5.9],[683,244,6.3],[687,266,6.0],[699,286,6.9],[706,305,6.2],[710,329,6.0],[722,345,6.0],[732,368,5.7],[742,393,5.9],[751,417,6.0],[760,438,5.3],[776,434,5.2],
 [867,661,6.4],[873,681,6.3],[883,700,6.8],[891,722,6.5],[904,743,6.6],[912,763,7.0],[918,786,6.2],[933,810,6.2],[943,829,6.0],[949,849,6.4],[968,870,6.0],[976,893,5.2],[961,903,5.1]];
 const trees=[];
 for(const [u,v,r] of picks){
  const p=loc([u,v]);
  if(clear(p,.70)&&!D.t.some(t=>projected(p,t)<3.15)&&trees.every(t=>projected(p,t)>Math.max(1.7,(t[2]+r)*.43)))
   trees.push([...p,r,.16]);
 }
 return {bounds,stats,samples,trees,meshes,clear,carRoutes,court:patches.find(p=>p[0]==='court')[1].map(loc)};
})();
