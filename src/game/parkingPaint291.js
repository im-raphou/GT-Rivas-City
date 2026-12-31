/* PNOA-observed paint traces on the actual 0.290 parking mesh. The lines
   are approximate and clipped to asphalt triangles, never drawn on land,
   median, lane, curb, building or a new driveable route. */
const parkingPaint291=(()=>{
 if(extraGreen385)return greenStream363.group('parkingPaint291',{features:{},axes:[],curbs:[],crowns:[]},'ParkingPaint291 · ').stats;
 const qa=globalThis.__RIVAS_QA===true,labels={958304667:'Parking CERPA',221708338:'Alicia Alonso norte',221708341:'Alicia Alonso sur'};
 const maps=new Map(),records=[],bins=new Map(),rejected=[];
 const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 const middle=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
 const box=q=>surveyBounds(q);
 for(const [id,label]of Object.entries(labels)){
  const mesh=scene.children.find(m=>m.name==='Aparcamiento · '+label+' · parking');if(!mesh)throw new Error('Parking surface missing '+label);
  const g=surveyGrid(4),v=mesh.geometry.attributes.position.array;
  for(let i=0;i<v.length;i+=9){const q=[[v[i],v[i+2]],[v[i+3],v[i+5]],[v[i+6],v[i+8]]],d=cross(...q);if(Math.abs(d)<1e-8)continue;const b=box(q);g.add(b,{q,d,b,Y:[v[i+1],v[i+4],v[i+7]],i});}
  maps.set(+id,{g,mesh});
 }
 function clip(poly,t){
  for(let i=0;i<3&&poly.length;i++){
   const k=[],a=t.q[i],b=t.q[(i+1)%3],ss=Math.sign(t.d);let p=poly.at(-1),d=cross(a,b,p)*ss;
   for(const s of poly){const e=cross(a,b,s)*ss;if((d>=0)!==(e>=0))k.push(middle(p,s,d/(d-e)));if(e>=0)k.push(s);p=s;d=e;}poly=k;
  }return poly;
 }
 const H=(t,p)=>t.Y[0]+((t.Y[1]-t.Y[0])*cross(t.q[0],p,t.q[2])+(t.Y[2]-t.Y[0])*cross(t.q[0],t.q[1],p))/t.d;
 const width=.12;
 for(const [idx,r]of parkingPaint291Data.entries()){
  const {g}=maps.get(r.id),[a,b]=r.q,L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<2||L>8)throw new Error('Unexpected stripe length');
  const u=(b[1]-a[1])/L*width*.5,v=(a[0]-b[0])/L*width*.5;
  const q=[[a[0]+u,a[1]+v],[b[0]+u,b[1]+v],[b[0]-u,b[1]-v],[a[0]-u,a[1]-v]],B=box(q),ids=new Map();g.eachCell(B,(x,z)=>{for(const t of g.atCell(x,z))if(surveyOverlap(B,t.b))ids.set(t.i,t);});
  let area=0;const verts=[];
  for(const t of ids.values()){
   const p=clip(q,t);for(let i=1;i<p.length-1;i++){
    const A=p[0].map(Math.fround),B=p[i].map(Math.fround),C=p[i+1].map(Math.fround),D=cross(A,B,C),s=Math.abs(D)*.5;if(s<.00005)continue;
    const Y=P=>Math.fround(H(t,P)+.014);
    if(D>0)verts.push(A[0],Y(A),A[1],C[0],Y(C),C[1],B[0],Y(B),B[1]);else verts.push(A[0],Y(A),A[1],B[0],Y(B),B[1],C[0],Y(C),C[1]);area+=s;
   }
  }
  if(area<L*width*.55||area>L*width*1.02){rejected.push({idx,id:r.id,why:'insufficient/asphalt overlap',area});continue;}
  const k=r.id+':'+r.color;if(!bins.has(k))bins.set(k,{id:r.id,color:r.color,verts:[],rows:[]});const bin=bins.get(k);bin.verts.push(...verts);bin.rows.push({idx,area,vertices:verts.length/3,sourceLength:L});records.push({idx,id:r.id,color:r.color,area,vertices:verts.length/3,sourceLength:L});
 }
 const meshes=[];for(const b of bins.values()){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.verts,3));g.computeVertexNormals();
  const m=new T.Mesh(g,new T.MeshStandardMaterial({color:b.color==='yellow'?0xbdb473:0xd9d7cc,roughness:.88,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));m.name='ParkingPaint291 · '+labels[b.id]+' · '+b.color;m.receiveShadow=true;scene.add(m);meshes.push({id:b.id,color:b.color,mesh:m,rows:b.rows});
 }return qa?{maps,records,rejected,meshes}:{records,rejected};
})();
/* parkingPaint291 complete */
