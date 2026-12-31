if(mobileLite) await liteYield('Comprobando conexiones y sectores…');
/* Local source-reviewed central connector between the two completed crossings.
   No physical median obstruction; side-street axes and old outside geometry retained. */
performance.mark("cross392-central344-start");let cacheCentral344392=mobileStream?await crossCache392("central344",central344Data,/* cache392 central344 */null,{"inputSha":"eefb81ea7abccaff1cf1b7a014b74e925493c8736de85fcf8adc17046e825e9e","sha":"87c6fef94d10dfd013ddeee65b6ea95a761219c33c411060bdb48a356b96b245","raw":247493,"bytes":45668}):null;
const central344=(()=>{
 const qa=globalThis.__RIVAS_QA===true,input=central344Data.input,E=central344Data.expected;
 const clip=cacheCentral344392?.clip??computeCross336Clip(input),surface=cacheCentral344392?.surface??computeCross340Surface(input);
 proofCross392("central344",{clip,surface});
 const eq=(a,b)=>equalSurveyMetadata366(a,b,"central344"),check=(ok,m)=>{if(!ok)throw Error('Ámbito de conexión 344 no coincide: '+m);};
 const clipMeta=({maskTriangles,counts,cut,faces,fragments,maxError,edits})=>({maskTriangles,counts,cut,faces,fragments,maxError,edits:edits.map(({ops,...r})=>({...r,faces:ops.length}))});
 const surfaceMeta=({sourceArea,renderArea,checks,maxDiff,meshes})=>({sourceArea,renderArea,checks,maxDiff,meshes:Object.fromEntries(Object.entries(meshes).map(([k,{vertices,...r}])=>[k,r]))});
 check(!clip.outsideViolation.length&&eq(clipMeta(clip),E.clip),'clip');
 check(!surface.unsupported.length&&eq(surfaceMeta(surface),E.surface),'superficie');
 const same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]),changed=[],newMeshes=[];
 const decode=(s,count)=>{const a=atob(s),b=new Uint8Array(a.length);for(let i=0;i<a.length;i++)b[i]=a.charCodeAt(i);check(b.byteLength===count*3*4,'bytes');return new Float32Array(b.buffer);};
 function replace(m,P,N){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.computeBoundingBox();g.computeBoundingSphere();const old=m.geometry;m.geometry=g;old.dispose();changed.push(m);}
 for(const r of clip.edits){
  const list=scene.children.filter(m=>{if(m.name!==r.name||m.geometry?.attributes?.position?.count!==r.vertices)return false;if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();const b=m.geometry.boundingBox;return same([b.min.x,b.min.y,b.min.z,b.max.x,b.max.y,b.max.z],r.box);});
  check(list.length===1,r.name);const m=list[0],p=m.geometry.attributes.position,n=m.geometry.attributes.normal,{P,N}=reconstructRoadClip345(p,n,r,check,same);
 replace(m,P,N);
 }
 // Same materials as the neighboring verified strips. Preserve their objects.
 const asphalt=scene.children.find(m=>m.name==='DRIVABLE asphalt')?.material,medianN=scene.children.find(m=>m.name==='Aurelio334 · median north side')?.material,medianS=scene.children.find(m=>m.name==='Aurelio334 · median south side')?.material,medianC=scene.children.find(m=>m.name==='Aurelio334 · central hatched area')?.material;
 check(asphalt&&medianN&&medianS&&medianC,'materiales');
 for(const [name,r] of Object.entries(surface.meshes)){
  const material=name.endsWith('lane')?asphalt:name.endsWith('median north side')?medianN:name.endsWith('median south side')?medianS:medianC;
  const P=decode(r.vertices,r.triangles*3),g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();const m=new T.Mesh(g,material);m.name='Aurelio344 · '+name;m.receiveShadow=true;scene.add(m);newMeshes.push(m);
 }
 // Float32 triangulation on each side of a shared border can leave sub-millimetre
 // cracks because the two independent edge tessellations differ. A 6mm buried
 // seam underlay follows the measured existing source bands and does not change
 // either road's top geometry, route, collision, or classification.
 const seamMeshes=[];
 for(const [l,edges] of [[-19.5,[-4.5,.7,3.10,5.08,7.53,12.7]],[-6.2,[-5.1,.72,3.10,5.08,7.53,13.85]]]){
  const materials=[asphalt,medianN,medianC,medianS,asphalt],{O,U,V}=input.transform;
  for(let k=0;k<5;k++){
   const a=edges[k],b=edges[k+1],n=Math.ceil((b-a)/.125),P=[];
   const W=(d,w)=>{const x=Math.fround(O[0]+(l+d)*U[0]+w*V[0]),z=Math.fround(O[1]+(l+d)*U[1]+w*V[1]);return [x,heightAt(x,z)+.014,z];};
   for(let i=0;i<n;i++){const w0=a+(b-a)*i/n,w1=a+(b-a)*(i+1)/n,q=[W(-.003,w0),W(-.003,w1),W(.003,w1),W(.003,w0)];P.push(...q[0],...q[1],...q[2],...q[0],...q[2],...q[3]);}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();const m=new T.Mesh(g,materials[k]);m.name='Aurelio344 · seam underlay '+l+' '+k;m.receiveShadow=true;scene.add(m);seamMeshes.push(m);newMeshes.push(m);
  }
 }
 // The connector is a flat drivable strip, not a blocking raised median.
 // No changes to collision, terrain, route graph or unrelated queries.
 const oldQueries={carriageway:curbGrid.carriageway,rise:curbGrid.rise,sidewalkBlocked:curbGrid.sidewalkBlocked,surfaceBlocked:curbGrid.surfaceBlocked};
 const {O,U,V,det}=input.transform;
 const uv=(x,z)=>{x-=O[0];z-=O[1];return[(x*V[1]-z*V[0])/det,(z*U[0]-x*U[1])/det];};
 const contains=(x,z)=>{const[l,w]=uv(x,z);if(l<=-19.49999||l>=-6.20001)return false;const t=(l+19.5)/13.3;return w>-4.5-.6*t+0.00001&&w<12.7+1.15*t-0.00001;};
 curbGrid.carriageway=(x,z,...a)=>contains(x,z)||oldQueries.carriageway(x,z,...a);
 curbGrid.rise=(x,z,...a)=>contains(x,z)?0:oldQueries.rise(x,z,...a);
 curbGrid.sidewalkBlocked=(x,z,...a)=>!contains(x,z)&&oldQueries.sidewalkBlocked(x,z,...a);
 curbGrid.surfaceBlocked=(x,z,...a)=>!contains(x,z)&&oldQueries.surfaceBlocked(x,z,...a);
 return qa?{clip,surface,changed,newMeshes,seamMeshes,oldQueries,contains}:{meshCount:newMeshes.length};
})();

cacheCentral344392=null;performance.mark("cross392-central344-end");
