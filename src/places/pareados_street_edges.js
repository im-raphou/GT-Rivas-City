/* Selective frontages from IGN PNOA, EPSG:25830 BBOX 454190,4467840,454575,4468290,
   3 px/m. t,n are distances in source pixels along/across each study strip.
   Road surfaces, property access, and collisions are unchanged. */
const pareadosStreetEdges=(()=>{
 const [E,N,a,b,c,d]=CITYWIDE.georef,det=a*d-b*c;
 const loc=([u,v])=>{const x=454190+u/3-E,z=4468290-v/3-N;return [(x*d-z*c)/det,(z*a-x*b)/det];};
 const axes=[[515,827],[302,952],[920,1028]];
 const pos=(i,t,n)=>loc([axes[i][0]+.517*t-.856*n,axes[i][1]+.856*t+.517*n]);
 // Disconnected vegetation traces. Gaps remain open as imaged.
 const hedgeTrace=[
  [0,114,141,17,17,.83,1.42],[0,194,228,17,18,.87,1.56],[0,288,337,18,18,.84,1.45],
  [0,359,379,17,17,.70,1.33],[0,522,545,18,18,.82,1.40],[0,263,289,-12,-12,.77,1.28],
  [0,335,355,-13,-13,.82,1.53],[0,405,437,-13,-13,.83,1.41],[0,456,473,-12,-12,.72,1.34],
  [0,553,574,-13,-13,.92,1.44],[1,24,64,15,16,.91,1.41],[1,116,143,17,16,.87,1.35],
  [1,192,218,16,16,.90,1.39],[1,263,281,15,16,.83,1.44],[1,298,321,15,15,.97,1.60],
  [1,179,198,-14,-13,.88,1.48],[1,230,256,-15,-15,.94,1.53],[1,290,319,-14,-14,.84,1.41],
  [2,202,229,-11,-11,.77,1.42],[2,252,282,-12,-12,.79,1.38]
 ];
 const shrubs=[[0,69,22,.86],[0,90,25,.89],[0,156,22,.75],[0,177,22,.82],
  [0,255,23,.84],[0,278,25,.94],[0,471,24,.92],[0,516,25,.78],[0,563,22,.86],
  [0,320,-19,1.05],[0,422,-21,1.0],[1,83,22,.89],[1,105,24,.86],[1,146,23,1.0],
  [1,253,23,.77],[1,339,24,.78],[1,348,20,.72],[1,394,-19,.98],[1,424,-19,.76],
  [2,30,23,.90],[2,76,23,1.0],[2,118,22,1.05],[2,147,23,.85],[2,180,24,.94],
  [2,221,24,1.1],[2,282,24,1.1],[2,316,24,.91],[2,155,-20,.98]];
 // Hard strips are visible between street and planting, using observed ends.
 const stripTrace=[[0,51,190,10.3,14.4],[0,214,348,10.5,14.6],[0,360,575,10.3,14.6],
  [1,47,181,10.4,13.4],[1,203,350,10.2,13.5],[1,373,432,10.3,13.1],
  [2,41,131,10.5,14.5],[2,147,234,10.3,14.2],[2,250,316,10.6,14.4]];
 const apronTrace=[[0,73,82,13.6,24],[0,147,158,13.8,24],[0,242,251,13.8,24],
  [0,340,349,14,24],[0,384,395,14,23],[0,479,489,14,25],
  [1,70,81,12.9,22],[1,151,161,13.2,23],[1,225,237,13.1,22],[1,405,415,13,22],
  [2,46,57,14,22],[2,191,202,14,23],[2,238,248,14,23]];
 const traced=(list)=>list.map(([i,s,t,w,e])=>[pos(i,s,w),pos(i,t,w),pos(i,t,e),pos(i,s,e)]);
 const surfaces={walk:traced(stripTrace),apron:traced(apronTrace)};
 const data={hedges:hedgeTrace.map(([i,s,t,m,n,w,h],j)=>[j,pos(i,s,m),pos(i,t,n),w,h]),
   shrubs:shrubs.map(([i,t,n,r])=>[...pos(i,t,n),r])};
 const bounds=surveyBounds([...Object.values(surfaces).flat(2),...data.shrubs,...data.hedges.flatMap(h=>h.slice(1,3))]);
 const within=([x,z])=>x>bounds[0]-18&&x<bounds[2]+18&&z>bounds[1]-18&&z<bounds[3]+18;
 const ways=D.r.filter(([q])=>q.some(within));
 const motor=new Set(['motorway','primary','secondary','tertiary','unclassified','residential','service','living_street','cycleway']);
 const road=surveyWayMask(ways.filter(([,_,k])=>motor.has(k)).map(([q,w])=>[q,w/2+.24]));
 const walk=surveyWayMask(ways.filter(([,_,k])=>!motor.has(k)).map(([q,w])=>[q,w/2+.26]));
 const building=surveyFootprints([...D.b,...EXPANSION.b].map(b=>b[0]).filter(q=>q.some(within)));
 const surfacesMask=surveyFootprints(Object.values(surfaces).flat());
 const safe=(x,z)=>!road(x,z)&&!curbGrid.carriageway(x,z)&&!building(x,z)&&!outsideCut(x,z);
 const m=surveyTerrain(bounds),meshes={},samples={},stats={};
 const X=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 const mid=(p,q,u=.5)=>[p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u];
 const height=({q:[a,b,c],D},p)=>a[2]+((b[2]-a[2])*X(a,p,c)+(c[2]-a[2])*X(a,b,p))/D;
 function cut(poly,t){
  for(let i=0;i<3&&poly.length;i++){
   const k=[],a=t.q[i],b=t.q[(i+1)%3];let p=poly.at(-1),d=X(a,b,p)*Math.sign(t.D);
   for(const s of poly){const e=X(a,b,s)*Math.sign(t.D);
    if((d>=0)!==(e>=0))k.push(mid(p,s,d/(d-e)));if(e>=0)k.push(s);p=s;d=e;
   }
   poly=k;
  }return poly;
 }
 for(const [k,list] of Object.entries(surfaces)){
  const verts=[];samples[k]=[];stats[k]=0;
  function lay(p,q,r,t,depth=0,known=null){
   const A=Math.abs(X(p,q,r))*.5;if(A<.0005)return;
   const a=mid(p,q),b=mid(q,r),c=mid(r,p),s=mid(a,r,1/3);
   const fit=known?[...known,safe(...a),safe(...b),safe(...c),safe(...s)]:[p,q,r,a,b,c,s].map(([x,z])=>safe(x,z));
   if(!fit.every(Boolean)||Math.max(projected(p,q),projected(q,r),projected(r,p))>2.2){
    if(depth===6||!fit.some(Boolean)&&depth>1)return;
    lay(p,a,c,t,depth+1,[fit[0],fit[3],fit[5]]);lay(a,q,b,t,depth+1,[fit[3],fit[1],fit[4]]);lay(c,b,r,t,depth+1,[fit[5],fit[4],fit[2]]);lay(a,b,c,t,depth+1,[fit[3],fit[4],fit[5]]);return;
   }
   const y=pt=>height(t,pt)+curbGrid.rise(...pt)+(k==='walk'?.039:.053);
   const yp=y(p),yq=y(q),yr=y(r);
   if(X(p,q,r)>0)verts.push(p[0],yp,p[1],r[0],yr,r[1],q[0],yq,q[1]);else verts.push(p[0],yp,p[1],q[0],yq,q[1],r[0],yr,r[1]);
   stats[k]+=A;samples[k].push([s[0],(yp+yq+yr)/3,s[1],A]);
  }
  for(const Q of list)for(const t of m.query(surveyBounds(Q))){
   const C=cut(Q,t);for(let i=1;i<C.length-1;i++)lay(C[0],C[i],C[i+1],t);
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({color:k==='walk'?0xa9a498:0x938776,roughness:.97});
  mat.onBeforeCompile=makeRoadFinish(k==='walk'?'granular':'asphalt');mat.customProgramCacheKey=()=> 'pareados-street-'+k;
  const mesh=new T.Mesh(geo,mat);mesh.name='Pareados Sur · '+k;mesh.receiveShadow=true;scene.add(mesh);meshes[k]=mesh;
 }
 const safePlant=(x,z)=>safe(x,z)&&!walk(x,z)&&!curbGrid.rise(x,z)&&!surfacesMask(x,z);
 const green=renderGardenEdges(data,'Castaños–Catalpas–Azahar',safePlant,true);
 return {bounds,meshes,samples,stats,green,safe,safePlant,surfaces,axisIds:[2028,2034,2980],loc,pos,data};
})();
