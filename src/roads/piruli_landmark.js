// La Espiral de Javier Herreros, Rivas Oeste. PNOA (EPSG:25830 WMS 0.2 m, project origin)
// fixes SE foot / NW knee / SW shaft plan. 50 m total per municipal 2006 report:
// https://www.rivasciudad.es/portal/RecursosWeb/DOCUMENTOS/1/0_3857_1.pdf#page=14
// Construction photo references: https://www.diarioderivas.es/espiral-pirulo-monumento-rivas-vaciamadrid/
// Materials and geometry are original; no source imagery is embedded.
const piruliLandmark=(()=>{
 const base=[-197.64,53.55],knee=[-206.72,39.39],foot=[-213.09,43.63];
 const y0=heightAt(...base),v=(x,y,z)=>new T.Vector3(x,y+y0,z);
 const nodes=[
  {p:v(base[0],.30,base[1]),w:4.15,d:3.26},
  {p:v(knee[0],11.23,knee[1]),w:3.40,d:2.97},
  {p:v(foot[0],18.92,foot[1]),w:2.56,d:2.34},
  {p:v(foot[0],50.0,foot[1]),w:2.55,d:2.32}
 ];
 const u=new T.Vector3(.84,0,.543).normalize(), globalVertical=new T.Vector3(0,1,0);
 const grayMesh=0xb7b9b2,rim=0xb0b4ab;
 const matMesh=new T.MeshStandardMaterial({color:grayMesh,roughness:.66,metalness:.18,side:T.DoubleSide});
 // Tiny woven weave repeated in UV space; no transparent moire screens or imported imagery.
 const dim=16, weave=new Uint8Array(dim*dim*4);
 for(let y=0;y<dim;y++)for(let x=0;x<dim;x++){
  const i=(y*dim+x)*4,dark=x%8===0||y%8===0,g=dark?115+(x+y)%11:177+(x*19+y*13)%21;
  weave.set([g,g+2,g,255],i);
 }
 const tex=new T.DataTexture(weave,dim,dim);
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;
 tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;
 matMesh.map=tex;
 const railMaterial=new T.MeshStandardMaterial({color:rim,roughness:.57,metalness:.24});
 const structural=new Map();
 function bar(a,b,width,height,m){
  const dv=b.clone().sub(a),L=dv.length();
  if(L<.01)return;
  const o=new T.Object3D();o.position.copy(a).lerp(b,.5);
  o.quaternion.setFromUnitVectors(globalVertical,dv.normalize());o.scale.set(width,L,height);o.updateMatrix();
  if(!structural.has(m))structural.set(m,[]);structural.get(m).push(o.matrix);
 }
 const basis=i=>{
  const a=nodes[Math.max(0,i-1)].p,b=nodes[Math.min(nodes.length-1,i+1)].p,
   tangent=b.clone().sub(a).normalize();
  if(i>=2){ // hold the tall rectangular shaft absolutely upright; no wobbling at its foot.
   return [u,new T.Vector3(-u.z,0,u.x)];
  }
  const b1=u.clone().addScaledVector(tangent,-u.dot(tangent)).normalize();
  return [b1,b1.clone().cross(tangent).normalize()];
 };
 const ring=(center,b1,b2,w,d)=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([a,b])=>
  center.clone().addScaledVector(b1,a*w*.5).addScaledVector(b2,b*d*.5));
 const shape=nodes.map((n,i)=>ring(n.p,...basis(i),n.w,n.d));
 const position=[],uv=[];
 function tri(a,b,c,ua,ub,uc){
  position.push(...a.toArray(),...b.toArray(),...c.toArray());uv.push(...ua,...ub,...uc);
 }
 function face(a,b,c,d,metres,length){
  const aw=metres*7,bw=length*7;
  tri(a,b,c,[0,0],[aw,0],[aw,bw]);tri(a,c,d,[0,0],[aw,bw],[0,bw]);
 }
 for(let s=0;s<shape.length-1;s++){
  const a=shape[s],b=shape[s+1],A=nodes[s],B=nodes[s+1],L=A.p.distanceTo(B.p);
  for(let i=0;i<4;i++){const j=(i+1)%4;face(a[i],a[j],b[j],b[i],a[i].distanceTo(a[j]),L);bar(a[i],b[i],.09,.076,railMaterial);}
  const div=s===0?[.28,.51,.73]:s===1?[.38,.74]:Array.from({length:10},(_,i)=>(i+1)/11);
  for(const t of div){
   const section=a.map((p,j)=>p.clone().lerp(b[j],t));
   const center=A.p.clone().lerp(B.p,t);
   for(let j=0;j<4;j++){
    const [p,q]=[section[j],section[(j+1)%4]].map(P=>P.clone().lerp(center,-.029));
    bar(p,q,s===2?.071:.105,.094,railMaterial);
   }
  }
 }
 // Continuous skin with closed miters: seams stay attached to the structure at both doglegs.
 for(const j of [1,2,3]){
  const r=shape[j],c=nodes[j].p;
  for(let k=0;k<4;k++){
   const a=r[k].clone().lerp(c,-.022),b=r[(k+1)%4].clone().lerp(c,-.022);
   bar(a,b,.12,.10,railMaterial);
  }
 }
 const top=shape.at(-1),bot=shape[0];
 for(const a of [top,bot])face(...a,2.52,2.34);
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(position,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
 const mast=new T.Mesh(geo,matMesh);mast.name='La Espiral · malla continua';mast.castShadow=true;mast.receiveShadow=true;scene.add(mast);

 const dir=new T.Vector3(knee[0]-base[0],0,knee[1]-base[1]).normalize();
 const across=new T.Vector3(dir.z,0,-dir.x);
 const f=(t,s,y)=>v(base[0]+t*dir.x+s*across.x,y,base[1]+t*dir.z+s*across.z);
 function polygon(matC,polys){
  const a=[];for(const p of polys)for(let i=1;i<p.length-1;i++)a.push(...p[0].toArray(),...p[i].toArray(),...p[i+1].toArray());
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.computeVertexNormals();
  const mesh=new T.Mesh(g,matC);mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);return mesh;
 }
 function prism(color,a,b){
  const p=[a,b];for(let j=0;j<4;j++){const k=(j+1)%4;p.push([a[j],a[k],b[k],b[j]]);}
  polygon(color,p);
 }
 // Actual footing: retaining masonry strip + light triangular concrete counterweight,
 // not a circular platform. The masonry sits around/below the flared metal beginning.
 const slab=(y)=>[f(-3.75,-3.18,y),f(5.85,-3.18,y),f(5.85,3.18,y),f(-3.75,3.18,y)];
 prism(mat(0x9a8f80),slab(-.62),slab(.34));
 const A=[f(-2.8,-2.16,.33),f(6.75,-1.73,.34),f(6.75,-1.64,4.35)];
 const B=[f(-2.8,2.16,.33),f(6.75,1.73,.34),f(6.75,1.64,4.35)];
 polygon(mat(0xb7b0a1),[A,B,[A[0],B[0],B[2],A[2]],[A[1],B[1],B[2],A[2]]]);
 const stone=[0x8e7c68,0x928573,0xa6a090,0xa59c88,0x7d766c].map(mat);
 const stoneGroups814=new Map();let stoneCount814=0;
 function stoneQuad814(m,points){
  let g=stoneGroups814.get(m);if(!g){g=[];stoneGroups814.set(m,g);}
  g.push(points);stoneCount814++;
 }

 for(let i=0;i<18;i++)for(let k=0;k<3;k++){
  const t=-3.48+i*.518+(k%2)*.13,y=-.47+k*.278,d=t+.46;
  if(d>5.84)continue;
  const jitter=.045*Math.sin(i*15+k*10),h=.18+.035*Math.sin(i*7+k*4);
  for(const s of [-1,1])stoneQuad814(stone[(i+2*k)%stone.length],[f(t,s*3.188,y+jitter),f(d,s*3.185,y-.04),f(d+.02,s*3.20,y+h),f(t-.035,s*3.186,y+h+.025)]);
 }
 for(const [m,points] of stoneGroups814){
  const mesh=polygon(m,points);mesh.name='La Espiral · mampostería agrupada';
 }
 globalThis.rivasStoneBatch814={source:stoneCount814,meshes:stoneGroups814.size,vertices:stoneCount814*6};
 const welded=new T.BoxGeometry(1,1,1);
 for(const [m,arr] of structural){
  const mesh=new T.InstancedMesh(welded,m,arr.length);arr.forEach((v,i)=>mesh.setMatrixAt(i,v));
  mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);
 }
 return {base,knee,shaft:foot,height:50,joints:3,reference:'PNOA + Rivas al Día 2006'};
})();
