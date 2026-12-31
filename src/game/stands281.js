/* Covered spectator seating, representative public-facing exterior. */
const santaAnaStand281=(()=>{
 const q=[[17.7798,432.2732],[54.5371,399.0054],[59.0663,404.4839],[22.3029,436.7506]],at=(u,v)=>[0,1].map(k=>mixR(mixR(q[0][k],q[1][k],u),mixR(q[3][k],q[2][k],u),v)),N=8;
 const roof=[],seam=[],seat=[],posts=[],anchors=[],root=[];
 const F=(u,v,y)=>{const a=at(u,v);return [a[0],y,a[1]]};
 const level=u=>Math.max(heightAt(...at(u,.12)),heightAt(...at(u,.50)),heightAt(...at(u,.88)));
 const roofY=(u,v)=>level(u)+3.0-.17*(Math.abs(v-.5)*2);
 const coverY=(u,v)=>{const a=Math.floor(u*N),b=Math.min(N,a+1);return mixR(roofY(a/N,v),roofY(b/N,v),u*N-a);};
 const tri=(A,a,b,c)=>A.push(...a,...b,...c);
 const quad=(A,a,b,c,d)=>{tri(A,a,b,c);tri(A,a,c,d);};
 const mesh=(v,color,name)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshStandardMaterial({color,roughness:.89,side:T.DoubleSide}));m.name=name;m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;};
 const tr=new T.Object3D();
 for(let i=0;i<N;i++){
  const u=i/N,v=(i+1)/N;
  for(const [a,b]of [[0,.5],[.5,1]])quad(roof,F(u,a,roofY(u,a)),F(v,a,roofY(v,a)),F(v,b,roofY(v,b)),F(u,b,roofY(u,b)));
  // Three visible stepped rows, two sides. Geometry is illustrative, not an access model.
  for(const side of [0,1])for(let row=0;row<3;row++){
   const a=side?.53+row*.12:.47-row*.12,b=side?a+.12:a-.12;
   const h=.55+(2-row)*.28;
   quad(seat,F(u,a,level(u)+h),F(v,a,level(v)+h),F(v,b,level(v)+h),F(u,b,level(u)+h));
   const low=row===2?null:h-.28;
   const bottom=t=>low===null?heightAt(...at(t,b)):level(t)+low;
   quad(seat,F(u,b,bottom(u)),F(v,b,bottom(v)),F(v,b,level(v)+h),F(u,b,level(u)+h));
  }
 }
 for(let i=1;i<N;i++){const u=i/N-.002,v=i/N+.002;for(const [a,b]of [[.007,.5],[.5,.993]])quad(seam,F(u,a,coverY(u,a)+.025),F(v,a,coverY(v,a)+.025),F(v,b,coverY(v,b)+.025),F(u,b,coverY(u,b)+.025));}
 for(let i=0;i<=N;i++)for(const f of [.12,.88]){
  const u=.02+.96*i/N,p=at(u,f),y=heightAt(...p),top=coverY(u,f);
  if(![y,top].every(Number.isFinite)||top<=y)continue;
  tr.position.set(p[0],(top+y)/2,p[1]);tr.scale.set(.12,top-y,.12);tr.updateMatrix();posts.push(tr.matrix.clone());anchors.push({p,y,top});root.push([p[0],y,p[1]]);
 }
 const frame=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({color:0x727975,roughness:.84}),posts.length);
 posts.forEach((v,i)=>frame.setMatrixAt(i,v));frame.name='Santa Ana · cubierta representativa · soportes';frame.castShadow=true;frame.receiveShadow=true;frame.computeBoundingSphere();scene.add(frame);
 return {q,roof:mesh(roof,0xe2e1d8,'Santa Ana · cubierta representativa'),seam:mesh(seam,0x939b98,'Santa Ana · juntas de cubierta'),seat:mesh(seat,0x939994,'Santa Ana · graderío representativo'),frame,anchors,root};
})();
