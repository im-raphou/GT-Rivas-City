function computeCross336Clip(input){
 const {bands,approaches,transform}=input,{O,U,V,det}=transform,allowed=new Set(['DRIVABLE asphalt','DRIVABLE pavers329','DRIVABLE paint','Rotonda de la Teja · road']);
 const uv=(x,z)=>{x-=O[0];z-=O[1];return [(x*V[1]-z*V[0])/det,(z*U[0]-x*U[1])/det];};
 const world=(l,w)=>[O[0]+U[0]*l+V[0]*w,O[1]+U[1]*l+V[1]*w];
 const bbox=p=>[Math.min(...p.map(a=>a[0])),Math.min(...p.map(a=>a[1])),Math.max(...p.map(a=>a[0])),Math.max(...p.map(a=>a[1]))],area=p=>Math.abs(p.reduce((s,q,i)=>s+q[0]*p[(i+1)%p.length][1]-q[1]*p[(i+1)%p.length][0],0))/2;
 const masks=[];for(const r of [...bands.flatMap(r=>r.parts),...approaches.map(r=>[r.ring])]){
  const poly=r.map(a=>a.map(p=>uv(...p))),V2=poly.map(r=>r.map(p=>new T.Vector2(...p))),coords=poly.flat();for(const t of T.ShapeUtils.triangulateShape(V2[0],V2.slice(1))){const q=t.map(i=>coords[i]);if(area(q)>1e-8)masks.push({q,b:bbox(q)});}
 }
 const maskB=bbox(masks.flatMap(m=>m.q)),boxWorld=surveyBounds(masks.flatMap(r=>r.q.map(a=>world(...a))));const edits=[],counts={},outsideViolation=[];let cut=0,maxError=0,faces=0,fragments=0;
 scene.updateMatrixWorld(true);
 for(const m of scene.children){if(!allowed.has(m.name)||!m.geometry?.attributes?.position)continue;const g=m.geometry,v=g.attributes.position,n=g.attributes.normal;if(!m.matrixWorld.equals(new T.Matrix4()))throw Error('Nonidentity road '+m.name);if(g.index||Object.keys(g.attributes).sort().join(',')!=='normal,position'||v.count!==n.count||v.count%3)throw Error('Unsupported road geometry '+m.name);if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox;if(!surveyOverlap(boxWorld,[b.min.x,b.min.z,b.max.x,b.max.z]))continue;
  const ops=[];for(let i=0;i<v.count;i+=3){
   // A conservative 1cm world-space broad phase eliminates triangles that
   // cannot intersect the exact source mask, without transforming or allocating them.
   const ax=v.getX(i),bx=v.getX(i+1),cx=v.getX(i+2),az=v.getZ(i),bz=v.getZ(i+1),cz=v.getZ(i+2);
   if(Math.max(ax,bx,cx)<boxWorld[0]-.01||Math.min(ax,bx,cx)>boxWorld[2]+.01||Math.max(az,bz,cz)<boxWorld[1]-.01||Math.min(az,bz,cz)>boxWorld[3]+.01)continue;
   const p=[0,1,2].map(j=>[v.getX(i+j),v.getY(i+j),v.getZ(i+j)]),N=[0,1,2].map(j=>[n.getX(i+j),n.getY(i+j),n.getZ(i+j)]),q=p.map((a,j)=>[...uv(a[0],a[2]),a[1],...N[j]]),B=bbox(q);if(!surveyOverlap(maskB,B))continue;const nearby=masks.filter(t=>surveyOverlap(t.b,B)).map(t=>t.q);if(!nearby.length)continue;
   const c=clipFace336(q,nearby);if(c.cut<=1e-8)continue;maxError=Math.max(maxError,c.error);faces++;cut+=c.cut;
   const positions=[],normals=[];for(const poly of c.remains)for(let k=1;k+1<poly.length;k++){const a=[poly[0],poly[k],poly[k+1]];if(area(a)<1e-8)continue;const pos=a.map(t=>{const P=world(t[0],t[1]);return[Math.fround(P[0]),Math.fround(t[2]),Math.fround(P[1])];});const ar=area(pos.map(a=>[a[0],a[2]]));if(ar<1e-9)continue;for(let j=0;j<3;j++){positions.push(...pos[j]);normals.push(...a[j].slice(3));}}
   fragments+=positions.length/9;ops.push({index:i/3,old:p.flat(),oldNormals:N.flat(),positions,normals,cut:c.cut,sourceArea:c.sourceArea,outside:c.outside,error:c.error});
  }
  if(ops.length){const targetVertices=v.count+ops.reduce((sum,q)=>sum+q.positions.length/3-3,0);edits.push({name:m.name,vertices:v.count,box:[b.min.x,b.min.y,b.min.z,b.max.x,b.max.y,b.max.z],targetVertices,ops});counts[m.name]=(counts[m.name]||0)+ops.length;}
 }
 return {maskTriangles:masks.length,edits,counts,cut,faces,fragments,maxError,outsideViolation};
}

/* The previous implementation allocated two arrays for every triangle and
 * converted every coordinate twice. Unchanged spans are byte-preserving
 * Float32 copies; changed old triangles still receive exact equality checks. */
function reconstructRoadClip345(p,n,r,check,same){
 const P=new Float32Array(r.targetVertices*3),N=new Float32Array(r.targetVertices*3);
 let src=0,dst=0;
 for(const op of r.ops){
  const at=op.index*9;
  check(Number.isSafeInteger(op.index)&&at>=src&&at+9<=p.array.length,r.name+' orden');
  const gap=at-src;
  P.set(p.array.subarray(src,at),dst);N.set(n.array.subarray(src,at),dst);dst+=gap;
  check(same(p.array.subarray(at,at+9),op.old)&&same(n.array.subarray(at,at+9),op.oldNormals)&&op.positions.length===op.normals.length,r.name+' triangle');
  P.set(op.positions,dst);N.set(op.normals,dst);dst+=op.positions.length;src=at+9;
 }
 const tail=p.array.length-src;
 P.set(p.array.subarray(src),dst);N.set(n.array.subarray(src),dst);dst+=tail;
 check(dst===P.length&&N.length===P.length,r.name+' count');
 return {P,N};
}
