/* Recinto Ferial · visual ground, interpreted from PNOA EPSG:25830
   456025,4465710,456590,4466510 at 1130 x 1600 px. No collider changes.
   The colored shapes are a simplified in-game interpretation, not a texture. */
const miguelFairground=coreGroundBake365?coreGroundStream365.group('miguelFairground'):(()=>{
 const [E,N,a,b,c,d]=CITYWIDE.georef,det=a*d-b*c;
 const loc=([u,v])=>{const x=456025+u*.5-E,z=4466510-v*.5-N;return [(x*d-z*c)/det,(z*a-x*b)/det];};
 const patches=[
  ['light',[[204,424],[235,417],[277,414],[321,426],[355,478],[381,498],[459,437],[506,426],[566,457],[572,472],[476,543],[427,575],[371,627],[316,584],[276,535],[246,490],[213,475]]],
  ['light',[[310,584],[373,630],[421,663],[464,720],[431,751],[403,745],[366,726],[316,666],[288,614]]],
  ['promenade',[[324,527],[358,503],[603,792],[656,747],[702,744],[753,785],[635,896],[606,873],[496,755]]],
  ['promenade',[[630,888],[675,853],[1035,1294],[972,1343],[852,1187],[720,1017]]],
  ['light',[[742,895],[778,906],[1015,1187],[1035,1232],[1008,1253],[955,1192],[895,1101],[806,1008],[731,940],[719,918]]],
  ['plaza',[[467,934],[589,859],[869,1197],[750,1293],[696,1241],[568,1078]]],
  ['garden',[[403,876],[433,853],[466,903],[459,934],[561,1084],[682,1225],[745,1294],[726,1314],[679,1274],[605,1193],[509,1079],[450,1001],[423,945]]],
  ['light',[[407,930],[426,958],[493,1063],[567,1166],[658,1271],[723,1320],[871,1204],[891,1221],[719,1352],[667,1313],[603,1263],[537,1191],[454,1085],[415,1008],[399,964]]],
  ['garden',[[414,546],[444,517],[474,499],[497,504],[491,522],[473,543],[490,573],[522,605],[537,624],[525,647],[495,617],[467,603],[435,591]]],
  ['garden',[[544,665],[563,674],[586,704],[609,729],[632,753],[641,770],[630,786],[606,808],[584,791],[566,751],[546,718],[530,689]]],
  ['garden',[[688,830],[718,803],[750,799],[774,821],[753,844],[719,873],[696,894],[669,872]]],
  ['light',[[461,863],[505,825],[541,800],[592,851],[535,898],[496,924]]],
  ['blue',[[505,824],[540,793],[592,850],[552,882]]],
  ['yellow',[[461,864],[503,828],[553,883],[499,922]]]
 ];
 const ink=['yellow','coral','lime','blue','pink'];
 for(let i=0;i<17;i++){
   const x=548+i*12.7,z=903+i*17.2;
   const o=i%2?1:-1,k=ink[(i*3+2)%ink.length];
   patches.push([k,[[x-9,z-10*o],[x+11,z-8*o],[x+4,z+12*o]]]);
 }
 const disk=(k,x,z,r,from=0,to=Math.PI*2)=>{
   const p=Array.from({length:25},(_,i)=>[x+r*Math.cos(from+(to-from)*i/24),z+r*Math.sin(from+(to-from)*i/24)]);
   if(to-from>6)p.pop();patches.push([k,p]);
 };
 disk('coral',620,952,15,Math.PI*.82,Math.PI*2.15);
 disk('yellow',571,1016,20,Math.PI*.20,Math.PI*1.52);
 disk('yellow',686,1010,10);
 disk('blue',615,1123,20,Math.PI*1.10,Math.PI*2.06);
 disk('pink',746,1055,18,Math.PI*.26,Math.PI*1.51);
 disk('lime',677,1183,9);disk('lime',697,1199,7);disk('lime',699,1178,5);
 disk('yellow',805,1152,11);
 const picks=[[424,547,4],[437,539,4.4],[445,557,5],[459,540,4.8],[475,543,5],[447,570,4],[456,582,3.8],[467,590,4.5],[477,566,5],[479,602,4],[489,608,4.6],[493,587,4],[501,620,3.8],[527,652,3.7],[541,686,3.8],[552,705,4.2],[569,724,4.4],[580,739,4],[596,765,4],[609,774,4.2],[625,769,4.6],[615,793,3.4],
 [434,890,4.2],[444,916,4.6],[453,964,4],[464,987,4],[481,1004,5],[495,1025,4.5],[514,1058,4.5],[535,1087,4.4],[556,1112,5],[578,1140,4.1],[590,1159,4.3],[611,1181,5],[632,1207,4.7],[655,1236,4.5],[681,1264,4.8],[701,1281,4.2],
 [691,870,4.6],[704,859,4],[718,842,5],[726,862,4.2],[736,847,3.7],[744,830,4],[755,825,4.3]];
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
  const specs={light:[0xb9ac94,.129],promenade:[0xaba9a0,.148],garden:[0x747c53,.182],plaza:[0x434b4c,.192],yellow:[0xc3ac6f,.254],coral:[0xb36352,.254],lime:[0x8e9c60,.254],blue:[0x5589a0,.254],pink:[0xb17e98,.254]};
 const stats={},meshes={},samples={},data={};
 for(const k of Object.keys(specs)){stats[k]=0;samples[k]=[];data[k]=[];}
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
  stats[k]+=A;samples[k].push([center[0],H(s,center)+specs[k][1],center[1]]);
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
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.computeVertexNormals();
  const m=new T.MeshStandardMaterial({color:specs[k][0],side:T.DoubleSide,roughness:.98});
  const paint=['yellow','coral','lime','blue','pink'].includes(k);
  if(paint){m.polygonOffset=true;m.polygonOffsetFactor=-2;m.polygonOffsetUnits=-4;}
  else m.onBeforeCompile=makeRoadFinish(k==='promenade'?'pavers':'granular');m.customProgramCacheKey=()=> 'ferial94-'+k;
  const ob=new T.Mesh(g,m);ob.name='Recinto Ferial · '+k;ob.receiveShadow=true;scene.add(ob);meshes[k]=ob;
 }
 const trees=[];
 for(const [u,v,r] of picks){
  const p=loc([u,v]);
  if(clear(p,.70)&&!D.t.some(t=>projected(p,t)<3.15)&&trees.every(t=>projected(p,t)>Math.max(1.7,(t[2]+r)*.43)))
   trees.push([...p,r,.16]);
 }
 return {bounds,stats,samples,trees,meshes,clear,carRoutes,plaza:patches.find(p=>p[0]==='plaza')[1].map(loc)};
})();
