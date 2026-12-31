/* Eastern Futura parking decks at grade, orthophoto-traced. Paint is clipped
   away from retained service lanes; no added walls or collision objects. */
const futuraEastCourt=(()=>{
 if(publicParks402){
  const r=globalThis.__RIVAS_GREEN_MANIFEST__.records.find(r=>r.key==='futuraEast402'),g=greenStream363.group('futuraEast402',{features:[]},'Futura · Aparcamiento este · ');
  return {...r.detail,bounds:r.bounds,stats:r.stats,samples:{},trees:g.trees,meshes:g.meshes};
 }

 const [E,N,a,b,c,d]=CITYWIDE.georef,det=a*d-b*c;
 const img=(x,y)=>{const u=454820+x/3-E,v=4465400-y/3-N;return [(u*d-v*c)/det,(v*a-u*b)/det];};
 const polys=[
  ['north',[[79,331],[118,315],[227,270],[366,209],[526,139],[656,82],[683,81],[710,135],[748,209],[700,216],[645,240],[589,265],[536,288],[462,320],[412,343],[349,371],[292,394],[231,422],[179,443],[120,470],[96,426]],0x75797c,.118],
  ['south',[[121,492],[170,474],[255,435],[345,397],[426,363],[516,324],[610,281],[695,248],[748,225],[773,237],[792,288],[817,355],[805,369],[732,395],[669,422],[606,447],[533,475],[462,505],[386,537],[321,567],[254,595],[213,613],[177,617],[157,580]],0x7d817f,.118],
  ['aisle',[[92,440],[118,442],[150,440],[217,411],[285,382],[355,352],[424,322],[492,292],[576,255],[649,222],[714,194],[739,187],[747,211],[726,223],[663,249],[592,281],[509,317],[440,347],[372,377],[299,408],[232,437],[165,465],[142,479],[120,477],[100,477]],urbanAsphaltColor,.205],
  ['west',[[70,450],[96,438],[110,445],[122,468],[136,478],[134,498],[105,511],[91,511],[86,498],[102,488],[96,469],[79,464]],urbanAsphaltColor,.217],
  ['east',[[730,198],[741,189],[765,198],[792,204],[795,219],[776,228],[751,231],[739,224]],urbanAsphaltColor,.217],
  ['island',[[114,468],[176,439],[230,416],[295,387],[354,361],[408,337],[466,312],[522,288],[572,265],[627,240],[687,214],[747,188],[750,194],[688,221],[631,246],[575,270],[524,293],[468,318],[412,343],[356,366],[297,393],[231,422],[178,445],[117,474]],0xaba598,.136],
 ];
 const rows=[
  [[92,343],[124,419],[137,413],[105,337],10],
  [[119,328],[155,410],[169,404],[134,322],11],
  [[165,310],[203,400],[216,394],[179,304],12],
  [[211,291],[252,385],[265,379],[224,285],13],
  [[255,271],[294,364],[307,358],[269,265],13],
  [[303,251],[342,345],[356,339],[317,245],13],
  [[350,231],[389,324],[403,318],[364,225],13],
  [[397,210],[437,304],[451,298],[412,204],13],
  [[444,190],[484,284],[499,278],[460,183],13],
  [[491,169],[531,263],[546,257],[506,162],13],
  [[539,149],[578,242],[593,237],[553,143],13],
  [[585,129],[624,221],[639,215],[600,122],13],
  [[631,111],[671,204],[685,198],[646,104],13],
  [[676,96],[718,191],[731,185],[690,90],13],
  [[145,500],[179,583],[193,577],[159,494],11],
  [[191,482],[230,572],[244,566],[206,475],12],
  [[236,464],[275,554],[289,548],[250,458],12],
  [[281,443],[322,538],[337,532],[296,438],13],
  [[329,423],[369,519],[383,513],[343,417],13],
  [[376,403],[416,498],[431,492],[391,396],13],
  [[423,382],[465,479],[479,473],[438,376],13],
  [[470,362],[510,455],[523,449],[484,356],13],
  [[563,322],[602,414],[617,408],[578,316],13],
  [[609,303],[649,395],[662,389],[624,297],13],
  [[657,284],[697,375],[711,369],[672,278],13],
  [[706,263],[745,356],[759,350],[721,257],13]
 ];
 const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 const box=q=>[Math.min(...q.map(p=>p[0])),Math.min(...q.map(p=>p[1])),Math.max(...q.map(p=>p[0])),Math.max(...q.map(p=>p[1]))];
 const overlap=(a,b)=>a[0]<=b[2]&&a[2]>=b[0]&&a[1]<=b[3]&&a[3]>=b[1];
 const qAll=polys.flatMap(p=>p[1].map(q=>img(...q))),bounds=box(qAll),triangles=surveyTerrain(bounds);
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
 const meshes={},measures={},samples={};
 function lay(k,items,col,lift){
  const P=[];measures[k]=0;samples[k]=[];
  for(const q of items)for(const i of T.ShapeUtils.triangulateShape(q.map(p=>new T.Vector2(...p)),[])){
   const a=i.map(n=>q[n]),bb=box(a);
   for(const t of triangles.query(bb)){
    if(!overlap(bb,t.B))continue;
    const c=cut(a,t);
    for(let i=1;i<c.length-1;i++){
     const v=[c[0],c[i],c[i+1]],A=Math.abs(cross(...v))*.5;if(A<1e-6)continue;
     measures[k]+=A;const z=v.map(p=>[p[0],H(t,p)+lift,p[1]]);
     for(const p of z)P.push(...p);
     if(collectSamples395){samples[k].push(z[0].map((p,i)=>(p+z[1][i]+z[2][i])/3));}else skippedSample395("futura_east_court");
    }
   }
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({color:col,side:T.DoubleSide,roughness:.98});
  if(['north','south','aisle','east','west'].includes(k)){mat.onBeforeCompile=makeRoadFinish('asphalt');mat.customProgramCacheKey=()=> 'asphalt-futura-east';}
  const m=new T.Mesh(geo,mat);m.name='Futura · Aparcamiento este · '+k;m.receiveShadow=true;scene.add(m);meshes[k]=m;
 }
 const mix2=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
 const paint=[],blue=[];
 const roadIds=[1715,1718,1731,1733,3075,3086,3090,3091,3638,3642,3645];
 const routes=roadIds.map(i=>D.r[i]?.[0]).filter(Boolean);
 function roadDistance([x,z]){
  let min=Infinity;
  for(const q of routes)for(let i=1;i<q.length;i++){
   const [u,v]=q[i-1],[a,b]=q[i],dx=a-u,dz=b-v,l=dx*dx+dz*dz;
   const t=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/(l||1)));
   min=Math.min(min,Math.hypot(x-u-dx*t,z-v-dz*t));
  }
  return min;
 }
 const line=(p,q,w=.29)=>{
  const dx=q[0]-p[0],dy=q[1]-p[1],L=Math.hypot(dx,dy),x=-dy/L*w,y=dx/L*w;
  const n=Math.max(1,Math.ceil(L/2.5));
  let start=-1;
  for(let i=0;i<=n;i++){
   const ok=i<n&&[i,i+.5,i+1].every(t=>roadDistance(img(...mix2(p,q,t/n)))>2.16);
   if(ok&&start<0)start=i;
   if(!ok&&start>=0){
    const a=mix2(p,q,start/n),b=mix2(p,q,i/n);start=-1;
    paint.push([[a[0]+x,a[1]+y],[b[0]+x,b[1]+y],[b[0]-x,b[1]-y],[a[0]-x,a[1]-y]].map(p=>img(...p)));
   }
  }
 };
 let bays=0;
 for(const [p,q,r,s,count] of rows){
  bays+=count;
  line(p,q);
  for(let i=0;i<=count;i++)line(mix2(p,q,i/count),mix2(s,r,i/count));
 }
 for(const [k,q,c,y] of polys)if(k!=='island')lay(k,[q.map(p=>img(...p))],c,y);
 const median=[];
 for(const [P,Q] of [[[114,471],[747,191]]]){
  const n=Math.ceil(Math.hypot(Q[0]-P[0],Q[1]-P[1])/3),dx=Q[0]-P[0],dy=Q[1]-P[1],L=Math.hypot(dx,dy),u=-dy/L*2.35,v=dx/L*2.35;
  let m=-1;
  for(let i=0;i<=n;i++){
   const alive=i<n&&[i,i+.5,i+1].every(t=>roadDistance(img(...mix2(P,Q,t/n)))>3.1);
   if(alive&&m<0)m=i;
   if(!alive&&m>=0){
    const f=mix2(P,Q,m/n),g=mix2(P,Q,i/n);m=-1;
    median.push([[f[0]+u,f[1]+v],[g[0]+u,g[1]+v],[g[0]-u,g[1]-v],[f[0]-u,f[1]-v]].map(p=>img(...p)));
   }
  }
 }
 lay('island',median,0xa69e90,.149);
 const blues=[
  [[224,228],[297,198],[302,209],[230,240]],
  [[440,135],[477,120],[481,130],[445,146]],
  [[267,603],[303,588],[310,600],[272,616]],
  [[634,396],[658,386],[665,399],[641,407]]
 ].map(q=>q.map(p=>img(...p)));
 lay('blue',blues,0x5987a8,.145);
 lay('paint',paint,0xd4d3c3,.164);
 const trees=[[151,321,1.9],[166,352,2.1],[182,387,1.9],[198,309,1.8],[213,338,1.7],[235,367,1.8],[287,266,2.1],[305,297,1.8],[508,196,2.2],[524,221,2.1],[573,181,1.8],[617,140,1.8],[641,198,2.2],[675,171,2.2],[209,499,1.7],[241,551,2.1],[355,461,2.1],[371,505,1.9],[477,375,1.8],[495,425,1.9]]
 .map(([x,y,r])=>[...img(x,y),r]).filter(t=>roadDistance(t)>2.6);
 return {meshes,measures,samples,bays,trees,roadIds,routes,roadDistance};
})();
