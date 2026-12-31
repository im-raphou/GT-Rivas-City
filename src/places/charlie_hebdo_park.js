/* Parque Charlie Hebdo · georreferenced interpretation, not a vegetation
   inventory. Footprint OSM 664125801; paths, outcrop and crowns IGN PNOA.
   Source EPSG:25830 bbox 456025,4465710,456590,4466510 (1130 x 1600 px). */
const charlieHebdoPark=(()=>{
 if(publicParks402){
  const r=globalThis.__RIVAS_GREEN_MANIFEST__.records.find(r=>r.key==='charlie402'),g=greenStream363.group('charlie402',{features:[]},'Parque Charlie Hebdo · ');
  return {...r.detail,bounds:r.bounds,stats:r.stats,samples:{},trees:g.trees,meshes:g.meshes};
 }

 const [E,N,a,b,c,d]=CITYWIDE.georef,det=a*d-b*c;
 const loc=([u,v])=>{const x=456025+u*.5-E,z=4466510-v*.5-N;return [(x*d-z*c)/det,(z*a-x*b)/det];};
 const patches=[
  ['green',[[26,686],[163,627],[88,441],[110,439],[131,449],[144,456],[271,733],[274,769],[266,797],[242,822],[210,842],[112,886]]],
  ['stone',[[83,765],[99,766],[119,779],[146,797],[155,811],[148,829],[130,838],[114,822],[105,804],[94,803]]],
  ['compact',[[55,736],[61,734],[100,712],[119,693],[130,680],[145,672],[158,676],[174,690],[186,702],[193,715],[176,714],[164,711],[150,697],[145,685],[136,687],[126,698],[107,720],[65,742],[59,745]]],
  ['compact',[[144,685],[150,670],[157,652],[163,625],[170,591],[174,584],[177,601],[173,625],[169,651],[161,671],[153,686]]],
  ['compact',[[170,590],[160,572],[146,561],[135,546],[127,523],[125,502],[132,502],[136,526],[142,545],[156,556],[167,569],[177,583]]],
  ['compact',[[112,716],[118,722],[121,736],[134,748],[151,755],[161,767],[159,779],[158,791],[173,789],[188,787],[205,796],[212,805],[202,810],[190,801],[174,800],[160,804],[153,795],[150,781],[153,772],[145,761],[130,756],[117,747],[112,739],[109,726]]],
  ['compact',[[155,754],[179,746],[188,735],[191,721],[180,710],[176,701],[190,700],[207,704],[224,714],[230,730],[224,746],[215,757],[205,768],[198,769],[189,754],[167,765]]],
  ['compact',[[66,755],[75,759],[83,765],[89,774],[81,782],[83,795],[92,804],[96,818],[107,838],[124,851],[149,848],[165,839],[173,828],[170,810],[159,801],[163,789],[175,798],[181,814],[181,830],[171,844],[156,851],[130,860],[116,860],[100,845],[91,829],[85,818],[78,808],[73,791],[73,780],[78,773],[71,766],[64,768]]],
  ['compact',[[116,862],[128,864],[150,856],[181,844],[211,828],[241,813],[253,802],[263,778],[264,753],[256,723],[264,729],[272,757],[271,777],[264,795],[247,814],[219,833],[189,846],[150,863],[118,875]]],
  ['stone',[[187,769],[198,765],[210,762],[218,768],[223,782],[215,791],[210,784],[199,783],[189,785]]]
 ];
 const picks=[
 [106,482,4.7],[127,491,4.1],[112,505,4.3],[133,522,6.0],[124,542,4.5],[150,544,5.4],[138,560,5.9],[158,566,5.4],[166,586,3.8],[154,602,6.4],[143,628,6.0],[180,608,4.3],[180,630,6.2],
 [130,642,6.6],[106,657,6.9],[92,676,5.3],[67,692,6.2],[48,695,5.3],[46,714,5.6],[71,712,5],[90,710,4.4],[107,695,6.5],[125,704,6.2],[142,712,6.8],[151,730,6.5],[162,712,5.4],[185,684,5.9],[196,669,6.7],[209,687,5.5],[225,701,5.0],
 [64,762,5.0],[81,750,6.1],[98,746,5.3],[117,766,5.8],[108,778,4.4],[137,772,4.6],[172,779,5.5],[195,759,4.2],[238,729,5.0],[245,748,6.2],[245,772,6.7],[233,793,6.9],[222,811,5.9],[195,820,5.2],[184,835,5.7],[166,847,5.4],[147,855,5.1],[120,837,4.4],[106,826,4.1],[89,795,4.1],[78,777,4.0]
 ];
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
  const specs={green:[0x687d4d,.126],compact:[0xbcb292,.217],stone:[0x9c9b8b,.188]};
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
  stats[k]+=A;if(collectSamples395){samples[k].push([center[0],H(s,center)+specs[k][1],center[1]]);}else skippedSample395("charlie_hebdo_park");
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
  m.onBeforeCompile=makeRoadFinish('granular');m.customProgramCacheKey=()=> 'charlie95-'+k;
  const ob=new T.Mesh(g,m);ob.name='Parque Charlie Hebdo · '+k;ob.receiveShadow=true;scene.add(ob);meshes[k]=ob;
 }
 const trees=[];
 for(const [u,v,r] of picks){
  const p=loc([u,v]);
  if(clear(p,.70)&&fundInside(...p,work[0][1])&&!work.slice(1).some(([k,q])=>k==='compact'&&fundInside(...p,q))&&!D.t.some(t=>projected(p,t)<3.15)&&trees.every(t=>projected(p,t)>Math.max(1.7,(t[2]+r)*.43)))
   trees.push([...p,r,.16]);
 }
 return {bounds,stats,samples,trees,meshes,clear,carRoutes,boundary:patches[0][1].map(loc),marker:loc([170,810])};
})();
