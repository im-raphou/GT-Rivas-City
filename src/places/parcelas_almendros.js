/* © Dirección General del Catastro, INSPIRE CP, anonymized derived shapes.
   Ground variation and wall treatments are SP-style artistic interpretations,
   not surveyed private fixtures. Network, access and physics stay unchanged. */
function decodeUrbanPlots({version,coordinates}){
 if(version!==2)throw new Error('Versión de parcelas no compatible');
 const bytes=typeof Uint8Array.fromBase64==='function'?Uint8Array.fromBase64(coordinates):atob(coordinates);
 const str=typeof bytes==='string';
 let pos=0;
 function n(){
  let b,x=0,k=0;
  do{
   if(pos>=bytes.length||k>28)throw new Error('Parcelas incompletas');
   b=str?bytes.charCodeAt(pos++):bytes[pos++];
   x+=(b&127)*2**k;k+=7;
  }while(b&128);
  return x;
 }
 const s=()=>{const v=n();return v%2===0?v/2:-(v+1)/2;};
 const pts=[];let x=0,z=0;
 for(let i=0,N=n();i<N;i++){x+=s();z+=s();pts.push([x/1000,z/1000]);}
 function pt(i){if(!pts[i])throw new Error('Índice de parcela inválido');return pts[i];}
 const plots=[];
 for(let i=0,N=n();i<N;i++){
  const rings=[];
  for(let j=0,M=n();j<M;j++){
   const ring=[];let at=0;
   for(let k=0,P=n();k<P;k++){at+=s();ring.push(pt(at));}rings.push(ring);
  }
  plots.push(rings);
 }
 const edges=[];
 for(let i=0,N=n();i<N;i++){
  const val=n(),a=Math.floor(val/2),b=a+s();
  edges.push([val%2,...pt(a),...pt(b)]);
 }
 if(pos!==bytes.length)throw new Error('Longitud del bloque de parcelas inválida');
 return {plots,edges};
}
const urbanPlots=(()=>{
 const {plots,edges}=decodeUrbanPlots(URBAN_PLOTS);
 const bounds=surveyBounds(plots.flat(2));
 // Groups of nearby plots get individual terrain indices. Preserve the
 // original order of plots and triangles and never query outside a group.
 const groups=[];
 const near=(a,b)=>a[0]<=b[2]+180&&a[2]>=b[0]-180&&a[1]<=b[3]+180&&a[3]>=b[1]-180;
 const extend=(a,b)=>[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[2],b[2]),Math.max(a[3],b[3])];
 for(let i=0;i<plots.length;i++){
  const group={bounds:surveyBounds(plots[i].flat()),indices:[i]};
  for(let j=groups.length-1;j>=0;j--){
   if(!near(groups[j].bounds,group.bounds))continue;
   group.bounds=extend(group.bounds,groups[j].bounds);group.indices.push(...groups[j].indices);groups.splice(j,1);
   // A merge may now reach a group skipped earlier.
   j=groups.length;
  }
  groups.push(group);
 }
 const terrainByPlot=[];
 for(const group of groups){
  const terrain=surveyTerrain(group.bounds);
  for(const i of group.indices)terrainByPlot[i]=terrain;
 }

 const bins=new Map(),palettes=[0x817e69,0x899276,0x9b947e,0x8a8672,0x777e61,0x9c8b73].map(h=>new T.Color(h));
 const northPlotColors=[3,0,2,0,1,0,3,0,1,0,3,1,1,3,1,3,3,1,2,3,1,0,3,0,1,0,1,0,3,1,1,3,3,2,1,0,3,0,2,3,0,2,0,4,0,3,0,1,3,4,0,3,0,1,0,4,0,2,0,1,0,2,2,3,0,2,0,2,0,2,2,2,1,0,1,3,2,3,1,0,2,1,0,3,1,2,1,0,2,3,0,3,0,1,0,1,0,3,3,1,3,1,3,1,0,2,3,0,3,3,2,2,0,2,3,0,3,1,1,0,2,2,4,3,1,3,2,2,1,0,2,2,3,3,1,2,2,3,0,1,0,2,3,2,1,1,0,2,2,2,0,2,0,2,0,1,2,1,0,1,0,3,2,2,0,1,0,2,1,0,3,1,4,1,0,1,0,3,3,3,2,1,0,1,0,4,2,3,4,1,0,3,1,1,4,3,0,1,0,2,1,0,2,0,2,0,1,0,4,0,1,0,2,2,4,0,1,0,1,0,3,1,2,1,1,0,4,3,3,3,0,4,0,1,0,3,1,3,2,0,1,0,3,2,2,0,1,0,3,3,1,3,1,1,0,2,2,0,2,0,4,4,3,4,0,1,0,4,4,2,0,1,0,4,0,1,0,4,3,0,1,0,4,0,0,4,0,1,4,1,4,0,1];
 const northPlotStart=343;
 const northPlotPalettes=[null,0x59724b,0x7f9063,0xa9a8a2,0xa18e70].map(h=>h===null?null:new T.Color(h));
 const sideMaterial=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.95});
 const groundMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.96});
 groundMaterial.onBeforeCompile=makeRoadFinish('granular');
 groundMaterial.customProgramCacheKey=()=> 'urban-plots-ground';
 const curbGuard=(x,z)=>curbGrid.carriageway(x,z)||curbGrid.rise(x,z)>0||outsideCut(x,z);
 const hedgeMask=surveyWayMask([...gardenEdges105.data.hedges,...pareadosStreetEdges.data.hedges].map(([,p,q,w])=>[[p,q],w*.45]),.10);
 // Existing photographed entrance strips stay unobstructed. Reuse 0.108 footprint polygons when available.
 const aprons=surveyFootprints(pareadosStreetEdges.surfaces.apron);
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
 const meshes={ground:[],divisions:[]},samples={ground:[],divisions:[]};
 const stats={ground:0,internal:0,outer:0,segments:0};
 function triangle(kind,a,b,c,color){
  const key=kind+':'+Math.floor(a[0]/100)+':'+Math.floor(a[2]/100);
  if(!bins.has(key))bins.set(key,{kind,positions:[],colors:[]});
  const v=bins.get(key);v.positions.push(...a,...b,...c);
  for(let i=0;i<3;i++)v.colors.push(color.r,color.g,color.b);
 }
 plots.forEach((rings,i)=>{
  const color=northPlotPalettes[northPlotColors[i-northPlotStart]]||palettes[((i*11)^(i>>2))%palettes.length],all=rings.flat();
  const tris=T.ShapeUtils.triangulateShape(rings[0].map(p=>new T.Vector2(...p)),rings.slice(1).map(q=>q.map(p=>new T.Vector2(...p))));
  for(const ix of tris){
   const q=ix.map(j=>all[j]);
   for(const t of terrainByPlot[i].query(surveyBounds(q))){
    const clip=cut(q,t);
    for(let j=1;j<clip.length-1;j++){
     const [a,b,c]=[clip[0],clip[j],clip[j+1]],p=mid(mid(a,b),c,1/3),A=Math.abs(X(a,b,c))*.5;
     if(A<.002||[a,b,c,p].some(v=>curbGuard(...v)))continue;
     const pts=X(a,b,c)>0?[a,c,b]:[a,b,c];
     triangle('ground',...pts.map(pt=>[pt[0],height(t,pt)+.030,pt[1]]),color);
     samples.ground.push([p[0],height(t,p)+.030,p[1],A]);stats.ground+=A;
    }
   }
  }
 });
 const colors=[0xb2a38d,0xa99d8b,0x9e8d77,0x9e8873,0xbaaa92].map(h=>new T.Color(h));
 const capColors=colors.map(c=>c.clone().multiplyScalar(1.09));
 const mask=(x,z)=>!curbGuard(x,z)&&!aprons(x,z)&&!hedgeMask(x,z,.075);
 function quad(k,a,b,c,d,mat){triangle(k,a,b,c,mat);triangle(k,a,c,d,mat);}
 for(const [shared,x,z,u,v] of edges){
  const dl=Math.hypot(u-x,v-z),steps=Math.ceil(dl/2.5),nx=-(v-z)/dl,nz=(u-x)/dl;
  const h=shared?.98:.78,w=shared?.14:.18,j=Math.floor(Math.abs(Math.cos((x+u)*.064+(z+v)*.039))*4.99);
  const a=[x,z],b=[u,v];
  for(let k=0;k<steps;k++){
   const p=mid(a,b,k/steps),q=mid(a,b,(k+1)/steps),r=mid(p,q);
   if([p,q,r].some(([x,z])=>!mask(x+nx*w,z+nz*w)||!mask(x-nx*w,z-nz*w)))continue;
   const yp=heightAt(...p),yq=heightAt(...q);
   if(!Number.isFinite(yp)||!Number.isFinite(yq)||Math.abs(yp-yq)>1.1)continue;
   const corners=(x,z,y)=>[[x+nx*w*.5,y-.11,z+nz*w*.5],[x-nx*w*.5,y-.11,z-nz*w*.5],
     [x+nx*w*.5,y+h,z+nz*w*.5],[x-nx*w*.5,y+h,z-nz*w*.5]];
   const [P0,P1,P2,P3]=corners(...p,yp),[Q0,Q1,Q2,Q3]=corners(...q,yq);
   quad('divisions',P0,Q0,Q2,P2,colors[j]);quad('divisions',Q1,P1,P3,Q3,colors[j]);
   quad('divisions',P2,Q2,Q3,P3,capColors[j]);
   // Cap adjacent chunks at breaks; avoid faces between contiguous segments.
   if(k===0)quad('divisions',P1,P0,P2,P3,colors[j]);if(k===steps-1)quad('divisions',Q0,Q1,Q3,Q2,colors[j]);
   samples.divisions.push([r[0],(yp+yq)/2+h,r[1],shared]);
   stats[shared?'internal':'outer']+=dl/steps;stats.segments++;
  }
 }
 for(const {kind,positions,colors} of bins.values()){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
  const m=new T.Mesh(g,kind==='ground'?groundMaterial:sideMaterial);
  m.name='Parcelas · '+kind;m.receiveShadow=true;g.computeBoundingBox();scene.add(m);meshes[kind].push(m);
 }
 return {bounds,meshes,samples,stats,mask};
})();
