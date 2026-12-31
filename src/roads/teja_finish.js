/* Rotonda de la Teja: local road finish; existing OSM routing, relief and
   colliders unchanged. Reference: IGN PNOA EPSG:25830 bbox
   456025,4465710,456590,4466510 (1130 x 1600 px). */
const tejaFinish=(()=>{
 const [E,N,a,b,c,d]=CITYWIDE.georef,det=a*d-b*c;
 const loc=([u,v])=>{const x=456025+u*.5-E,z=4466510-v*.5-N;return [(x*d-z*c)/det,(z*a-x*b)/det];};
 const center=[334,824];
 const patches=[
  ['road',[[240,652],[255,648],[286,708],[315,738],[335,757],[349,768],[334,780],[319,784],[302,783],[288,786],[278,780],[283,750],[278,726],[263,691]]],
  ['road',[[157,891],[184,880],[215,861],[250,833],[267,828],[276,816],[289,818],[285,840],[295,861],[309,869],[318,881],[296,884],[274,880],[251,879],[222,889],[178,907],[163,913]]],
  ['road',[[311,870],[335,866],[357,855],[375,847],[383,856],[383,879],[388,912],[404,949],[422,990],[407,995],[376,951],[353,915],[321,885],[308,878]]],
 ];
 // The older atlas paints the three road mouths as split strips. Rebuild only
 // the metered roundabout envelope and the adjoining visible pavement patches.
 const approaches=patches.map(([,q])=>q);
 const polar=(r,a)=>[center[0]+r*Math.cos(a),center[1]+r*Math.sin(a)];
 const delta=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
 const atMouth=a=>[-1.95,2.77,.98].some(v=>delta(v,a)<.33);
 const tau=2*Math.PI;
 const separated=i=>{
  const a=i/96*tau,b=(i+1)/96*tau,mid=(a+b)*.5;
  return !atMouth(mid)&&![polar(62.5,a),polar(62.5,mid),polar(62.5,b),polar(67.1,a),polar(67.1,b)].some(p=>approaches.some(q=>fundInside(...p,q)));
 };
 const bikeRun=i=>separated(i)&&[-2,-1,0].some(offset=>[0,1,2].every(j=>separated((i+offset+j+96)%96)));
 for(let i=0;i<96;i++){
  const a=i/96*2*Math.PI,b=(i+1)/96*2*Math.PI,mid=(a+b)*.5;
  const arc=(kind,ri,ro)=>patches.push([kind,[polar(ri,a),polar(ro,a),polar(ro,b),polar(ri,b)]]);
  arc('road',42.3,61.0);
  // Only painted segments visibly separate from road crossings. Do not invent priority.
  if(bikeRun(i))arc('bike',62.5,67.1);
  if(!atMouth(mid)&&i%7<3)arc('paint',51.3,51.57);
 }
 const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 const box=q=>[Math.min(...q.map(p=>p[0])),Math.min(...q.map(p=>p[1])),Math.max(...q.map(p=>p[0])),Math.max(...q.map(p=>p[1]))];
 const overlap=(a,b)=>a[0]<=b[2]&&a[2]>=b[0]&&a[1]<=b[3]&&a[3]>=b[1];
 const work=patches.map(([k,q])=>[k,q.map(loc)]), bounds=box(work.flatMap(a=>a[1]));
 const inBox=([x,z])=>x>=bounds[0]-12&&x<=bounds[2]+12&&z>=bounds[1]-15&&z<=bounds[3]+15;
 const houses=[...D.b,...EXPANSION.b].map(b=>b[0]).filter(q=>q.some(inBox));
 const streets=D.r.filter(([q,w,c])=>q.some(inBox)&&['residential','service','tertiary','secondary','unclassified','living_street','primary','cycleway'].includes(c));
 const carRoutes=streets.filter(x=>x[2]!=='cycleway');
 const inHouse=surveyFootprints(houses);
 const clear=([x,z])=>!outsideCut(x,z)&&!inHouse(x,z)&&
   !fundInside(x,z,charlieHebdoPark.boundary);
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
  const specs={road:[0x555b64,.145],bike:[0x935e54,.161],paint:[0xcfcbbd,.201]};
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
  stats[k]+=A;if(collectSamples395){samples[k].push([center[0],H(s,center)+specs[k][1],center[1]]);}else skippedSample395("teja_finish");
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
  m.onBeforeCompile=makeRoadFinish(k==='road'?'asphalt':'granular');m.customProgramCacheKey=()=> 'teja96-'+k;
  const ob=new T.Mesh(g,m);ob.name='Rotonda de la Teja · '+k;ob.receiveShadow=true;scene.add(ob);meshes[k]=ob;
 }
 const lookup=new Map(EXPANSION.rTags.map(([id],i)=>[id,EXPANSION.r[i][0]]));
 const ids=['287052666','1238552586','287053901','287055401','287055402','287055403','1333158067','1333160077','1333160078','1333160079','1333160081','1333160082'];
 const axes=ids.map(id=>[id,lookup.get(id)]).filter(a=>a[1]);
 return {bounds,stats,samples,meshes,center:loc(center),axes};
})();
