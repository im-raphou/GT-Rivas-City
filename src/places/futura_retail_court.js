/* Western retail park court traced from PNOA. Retains the mapped service lanes along
   the two parking aisles and around the edge. Bay marks are graphic, not nav edges. */
const futuraRetailCourt=(()=>{
 if(publicParks402){
  const r=globalThis.__RIVAS_GREEN_MANIFEST__.records.find(r=>r.key==='futuraRetail402'),g=greenStream363.group('futuraRetail402',{features:[]},'Futura · Aparcamiento comercial · ');
  return {...r.detail,bounds:r.bounds,stats:r.stats,samples:{},trees:g.trees,meshes:g.meshes};
 }

 const [E,N,a,b,c,d]=CITYWIDE.georef,det=a*d-b*c;
 const img=(x,y)=>{const u=454690+x/3.5-E,v=4465380-y/3.5-N;return [(u*d-v*c)/det,(v*a-u*b)/det];};
 const polys=[
  ['asphalt',[[101,376],[284,304],[382,278],[414,341],[443,410],[474,482],[503,551],[531,615],[560,688],[571,724],[537,742],[454,745],[427,708],[378,725],[322,731],[272,710],[212,663],[190,596],[161,513],[134,445]],urbanAsphaltColor,.118],
  ['paving',[[54,377],[100,360],[112,388],[132,449],[198,642],[190,650],[109,508]],0xb4afa0,.068],
  ['plaza',[[207,680],[271,711],[328,748],[368,745],[422,725],[449,749],[548,746],[563,736],[568,751],[495,785],[414,799],[367,778],[296,749],[223,723]],0xbab5a8,.062]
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
     if(collectSamples395){samples[k].push(z[0].map((p,i)=>(p+z[1][i]+z[2][i])/3));}else skippedSample395("futura_retail_court");
    }
   }
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({color:col,side:T.DoubleSide,roughness:.98});
  if(k==='asphalt'){mat.onBeforeCompile=makeRoadFinish('asphalt');mat.customProgramCacheKey=()=> 'asphalt-futura-court';}
  const m=new T.Mesh(geo,mat);m.name='Futura · Aparcamiento comercial · '+k;m.receiveShadow=true;scene.add(m);meshes[k]=m;
 }
 for(const [k,q,c,y] of polys)lay(k,[q.map(p=>img(...p))],c,y);
 const rows=[
  [[141,390],[250,350],[260,377],[153,416],13],
  [[159,434],[278,389],[289,419],[172,464],14],
  [[188,482],[296,441],[307,468],[199,508],13],
  [[207,525],[318,482],[329,509],[218,552],13],
  [[235,580],[343,541],[354,568],[246,607],13],
  [[260,627],[362,589],[374,616],[272,655],12],
  [[292,665],[384,630],[396,656],[307,692],11],
  [[302,325],[367,300],[382,335],[318,359],9],
  [[327,369],[395,343],[409,378],[342,404],11],
  [[355,430],[422,402],[438,435],[370,465],11],
  [[379,486],[447,459],[461,495],[394,520],11],
  [[399,537],[470,509],[484,544],[415,572],12],
  [[428,601],[495,573],[508,606],[445,635],11],
  [[456,657],[522,629],[537,663],[471,690],11],
  [[477,708],[541,682],[551,710],[487,737],9]
 ];
 const mix2=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
 const paint=[],blue=[];
 const roadIds=[1716,1717,1721,1724,1726,1730,1732,1928];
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
 // Four patches of blue pavement apparent in the aerial; not a legal inventory.
 for(const q of [
  [[168,437],[184,430],[197,455],[180,460]],
  [[190,483],[205,477],[216,501],[201,507]],
  [[212,526],[229,520],[240,545],[223,550]],
  [[478,706],[500,697],[511,727],[489,735]]
 ])blue.push(q.map(p=>img(...p)));
 lay('blue',blue,0x557c9c,.139);
 lay('paint',paint,0xd3cfc0,.162);
 const trees=[[390,220,4.0],[411,300,3.8],[445,369,5.1],[487,465,5.4],[524,563,4.9],[575,661,4.1],[608,738,3.5]].map(([x,y,r])=>[...img(x,y),r]);
 return {meshes,measures,samples,bays,trees,roadIds,routes,roadDistance};
})();
