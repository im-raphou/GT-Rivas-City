/* Ámbito de Zarzuela: los dos arcos viarios en Vicente Aleixandre / Chopera.
   Ortofoto IGN PNOA para usos del suelo y copas; eje vial de OpenStreetMap.
   Las alturas de bordillo y especies son aproximadas. El asfalto no se modifica. */
const choperaIsland=(()=>{
 const start=[708.60,-1103.05],join=[671.36,-1082.14];
 const same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
 const arc=(a,b)=>D.r.find(([q,w,c])=>c==='residential'&&same(a,q[0])&&same(b,q.at(-1)));
 const A=arc(start,join), B=arc(join,start);
 if(!A||!B)return {trees:[],rim:[],road:[]};
 const road=A[0].slice(0,-1).concat(B[0].slice(0,-1));
 const center=road.reduce(([x,z],p)=>[x+p[0]/road.length,z+p[1]/road.length],[0,0]);
 const inner=road.map(p=>fundMix(p,center,(Math.max(A[1],B[1])*.5+.29)/projected(center,p)));
 const rim=inner.flatMap((p,i)=>{
  const q=inner[(i+1)%inner.length],n=Math.ceil(projected(p,q)/.7);
  return Array.from({length:n},(_,j)=>fundMix(p,q,j/n));
 });
 const deck=[],edge=[],coping=[], centres=[];
 const top=.182;
 const at=(p,h)=>[p[0],heightAt(...p)+h,p[1]];
 const tri=(a,b,c,h,k=h,l=h,target=deck)=>{
  const normal=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  if(target===deck)centres.push([(a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3]);
  if(normal>0)target.push(...at(a,h),...at(c,l),...at(b,k));
  else target.push(...at(a,h),...at(b,k),...at(c,l));
 };
 for(let i=0;i<rim.length;i++){
  const a=rim[i],b=rim[(i+1)%rim.length];
  const next=p=>fundMix(p,center,.28/projected(p,center));
  const A=next(a),B=next(b);
  tri(a,b,B,top,top,top,coping);tri(a,B,A,top,top,top,coping);
  edge.push(...at(a,.009),...at(a,top),...at(b,.009),...at(b,.009),...at(a,top),...at(b,top));
  for(let k=0;k<12;k++){
   const x=fundMix(center,A,k/12),y=fundMix(center,B,k/12),u=fundMix(center,A,(k+1)/12),v=fundMix(center,B,(k+1)/12);
   if(k)tri(x,y,v,top-.01);
   tri(x,v,u,top-.01);
  }
 }
 function mesh(verts,color,name,side=T.FrontSide){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.computeVertexNormals();
  const m=new T.Mesh(g,new T.MeshStandardMaterial({color,side,roughness:.96}));
  m.name=name;m.receiveShadow=true;scene.add(m);return m;
 }
 const meshes=[mesh(deck,0x768051,'Chopera · isla vegetal'),mesh(coping,0xa5a394,'Chopera · coronación'),mesh(edge,0x8e8d80,'Chopera · bordillo',T.DoubleSide)];
 const trees=[[678.35,-1098.67,7.1],[687.52,-1102.73,5.5],[696.34,-1096.78,6.2],[695.60,-1087.16,6.8],[689.44,-1083.12,7.25]]
  .filter(([x,z])=>fundInside(x,z,inner)&&!curbGrid.carriageway(x,z)&&!D.t.some(p=>projected(p,[x,z])<2.8))
  .map(q=>[...q,top]);
 blocks.push({...datumOf(inner),q:inner,kind:'roundIsland'});
 return {trees,rim,inner,road,center,centres,meshes,top};
})();
