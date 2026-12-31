if(mobileLite) await liteYield('Comprobando cruces…');
/* Two source-confirmed outer-to-outer crossings, localized road and curb
 * reconstruction. All geometry is deterministic from the reviewed vectors,
 * with exact runtime metadata checks. No change to navigation graph or blocks. */
performance.mark("cross392-cross340-start");let cacheCross340392=mobileStream?await crossCache392("cross340",cross340Data,/* cache392 cross340 */null,{"inputSha":"dbda92c400bca37dd4b38b1622e45bdca3f87703533f50349532bff0db608809","sha":"f38dd40f6f0fe8038d045bb6fe83e82e181940f18bee527214c067389ba0c740","raw":985194,"bytes":195970}):null;
const cross340=(()=>{
 const qa=globalThis.__RIVAS_QA===true,t0=performance.now(),input=cross340Data.input,E=cross340Data.expected;
 const clip=cacheCross340392?.clip??computeCross336Clip(input),surface=cacheCross340392?.surface??computeCross340Surface(input),paint=cacheCross340392?.paint??computeCross336Paint(input.crossings,surface),walk=cacheCross340392?.walk??computeWalk340(input.walk);
 proofCross392("cross340",{clip,surface,paint,walk});
 const eq=(a,b)=>equalSurveyMetadata366(a,b,"cross340"),num=(a,b)=>a===b,check=(c,m)=>{if(!c)throw Error('Ámbito de cruce 340 no coincide: '+m);};
 const clipMeta=({maskTriangles,counts,cut,faces,fragments,maxError,edits})=>({maskTriangles,counts,cut,faces,fragments,maxError,edits:edits.map(({ops,...r})=>({...r,faces:ops.length}))});
 const surfaceMeta=({sourceArea,renderArea,checks,maxDiff,meshes})=>({sourceArea,renderArea,checks,maxDiff,meshes:Object.fromEntries(Object.entries(meshes).map(([k,{vertices,...r}])=>[k,r]))});
 const paintMeta=({groups})=>groups.map(({vertices,...r})=>r);
 const walkMeta=({stats,records,oldEdits})=>({stats,records:records.map(({top,wall,...r})=>r),oldEdits:oldEdits.map(({position,normal,ops,...r})=>({...r,faces:ops.length}))});
 check(!clip.outsideViolation.length&&eq(clipMeta(clip),E.clip),'clip');
 check(!surface.unsupported.length&&eq(surfaceMeta(surface),E.surface),'superficie');
 check(!paint.rejected.length&&eq(paintMeta(paint),E.paint),'pintura');
 check(!walk.rejected.length&&eq(walkMeta(walk),E.walk),'aceras');
 const changed=[],newMeshes=[],roadTargets=[],walkTargets=[];
 const same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
 const decode=(s,count)=>{const a=atob(s),b=new Uint8Array(a.length);for(let i=0;i<a.length;i++)b[i]=a.charCodeAt(i);check(b.byteLength===count*3*4,'bytes');return new Float32Array(b.buffer);};
 function replace(m,P,N){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.computeBoundingBox();g.computeBoundingSphere();const old=m.geometry;m.geometry=g;old.dispose();changed.push(m);}
 for(const r of clip.edits){
 const list=scene.children.filter(m=>{if(m.name!==r.name||m.geometry?.attributes?.position?.count!==r.vertices)return false;if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();const b=m.geometry.boundingBox;return same([b.min.x,b.min.y,b.min.z,b.max.x,b.max.y,b.max.z],r.box);});
 check(list.length===1,r.name);const m=list[0],p=m.geometry.attributes.position,n=m.geometry.attributes.normal,{P,N}=reconstructRoadClip345(p,n,r,check,same);
 replace(m,P,N);roadTargets.push(m);
 }
 check(walk.oldEdits.length===0,'no old sidewalk edits');
 const asphalt=scene.children.find(m=>m.name==='DRIVABLE asphalt')?.material,centerN=scene.children.find(m=>m.name==='Aurelio334 · north lane'),centerS=scene.children.find(m=>m.name==='Aurelio334 · south lane');
 const medianN=scene.children.find(m=>m.name==='Aurelio334 · median north side')?.material,medianS=scene.children.find(m=>m.name==='Aurelio334 · median south side')?.material,medianC=scene.children.find(m=>m.name==='Aurelio334 · central hatched area')?.material,paintMat=scene.children.find(m=>m.name==='Aurelio334 · chevrons')?.material;
 check(asphalt&&asphalt.color.getHex()===0x555b64&&centerN&&centerS&&medianN&&medianS&&medianC&&paintMat,'materiales');
 // Do not touch the previous central lanes or any unrelated material.
 const westMat=asphalt.clone();westMat.vertexColors=true;westMat.onBeforeCompile=asphalt.onBeforeCompile;westMat.customProgramCacheKey=()=>asphalt.customProgramCacheKey()+'-340-relative-shade';
 const {O,U,V,det}=input.transform,uv=(x,z)=>{x-=O[0];z-=O[1];return[(x*V[1]-z*V[0])/det,(z*U[0]-x*U[1])/det];};
 const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
 function make(name,data,count,material,gradient=false){const P=decode(data,count*3),g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();if(gradient){const c=new Float32Array(P.length);for(let i=0;i<P.length;i+=3){const l=uv(P[i],P[i+2])[0],f=1+.12*Math.min(smooth((l+34)/4),smooth((-19.5-l)/4));c[i]=c[i+1]=c[i+2]=f;}g.setAttribute('color',new T.Float32BufferAttribute(c,3));}const m=new T.Mesh(g,material);m.name=name;m.receiveShadow=true;scene.add(m);newMeshes.push(m);return m;}
 for(const [name,r] of Object.entries(surface.meshes)){if(name.endsWith('zebra'))continue;const lane=name.endsWith('lane')||name.endsWith('curb apron'),west=name.startsWith('west'),material=lane?(west?westMat:asphalt):name.endsWith('median north side')?medianN:name.endsWith('median south side')?medianS:medianC;make('Aurelio340 · '+name,r.vertices,r.triangles,material,lane&&west);}
 for(const r of paint.groups)make('Aurelio340 · '+r.name,r.vertices,r.triangles,paintMat);
 for(const r of walk.records){const i=r.side==='norte'?0:1;make('Sidewalk340 · '+r.name+' · acera',r.top,r.topTriangles,sidewalk335.meshes[i].top.material);make('Sidewalk340 · '+r.name+' · bordillo',r.wall,r.wallTriangles,sidewalk335.meshes[i].wall.material);}
 // Reuse precisely the source / representative physical profile tested during
 // the offline walk bake. Original routing and all unrelated queries unchanged.
 const patches=input.walk.patches;
 function inRing(p,q){let inside=false;for(let i=0,j=q.length-1;i<q.length;j=i++){const [x,z]=q[i],[A,B]=q[j],dx=A-x,dz=B-z,k=dx*dx+dz*dz,t=k?Math.max(0,Math.min(1,((p[0]-x)*dx+(p[1]-z)*dz)/k)):0;if(Math.hypot(p[0]-x-t*dx,p[1]-z-t*dz)<.00025)return true;if((z>p[1])!==(B>p[1])&&p[0]<(A-x)*(p[1]-z)/(B-z)+x)inside=!inside;}return inside;}
 // Small indexed lookup avoids scanning every polygon on ordinary driving.
 const indexed=patches.map(r=>({...r,b:surveyBounds(r.parts.flat(1).flat(1))}));
 const bounded=(x,z,r)=>x>=r.b[0]-.00025&&x<=r.b[2]+.00025&&z>=r.b[1]-.00025&&z<=r.b[3]+.00025;
 const insideParts=(x,z,parts)=>parts.some(r=>inRing([x,z],r[0])&&!r.slice(1).some(q=>inRing([x,z],q)));
 const patchAt=(x,z)=>indexed.find(r=>bounded(x,z,r)&&insideParts(x,z,r.parts));
 const override=(x,z)=>indexed.some(r=>r.oldCarriagewayOverride&&bounded(x,z,r)&&insideParts(x,z,r.newParts));
 const nominal=(x,z,r)=>{const a=curbGrid.heightNearCrossing(x,z),[l,w]=uv(x,z),p=r.profile,L=Math.max(p.l[0]-l,l-p.l[1],0),W=Math.max(r.side==='norte'?p.edgeW-w:w-p.edgeW,0),t=Math.max(0,Math.min(1,Math.max(L,W)/p.slopeIntoWalk));return Math.min(a,p.minimumRiseRepresentative+(p.fullRiseRepresentative-p.minimumRiseRepresentative)*t*t*(3-2*t));};
 const geo=surveyTerrain(surveyBounds(patches.flatMap(r=>r.parts.flat(1)).flat(1))),X=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 function ground(x,z){const p=[x,z],hits=[];for(const t of geo.query([x,z,x,z])){const [A,B,C]=t.q;if([X(A,B,p),X(B,C,p),X(C,A,p)].every(q=>q*Math.sign(t.D)>=-.000002))hits.push(t.q[0][2]+((t.q[1][2]-t.q[0][2])*X(t.q[0],p,t.q[2])+(t.q[2][2]-t.q[0][2])*X(t.q[0],t.q[1],p))/t.D);}return hits.length?Math.max(...hits):null;}
 const height=(x,z,r)=>{const g=ground(x,z);return Math.max(nominal(x,z,r),g===null?0:g-heightAt(x,z)+.004);};
 const oldQueries={carriageway:curbGrid.carriageway,rise:curbGrid.rise,sidewalkBlocked:curbGrid.sidewalkBlocked,surfaceBlocked:curbGrid.surfaceBlocked};
 curbGrid.carriageway=(x,z,...args)=>!override(x,z)&&oldQueries.carriageway(x,z,...args);
 curbGrid.rise=(x,z)=>{const r=patchAt(x,z);return r?height(x,z,r):oldQueries.rise(x,z);};
 curbGrid.sidewalkBlocked=(x,z)=>!!patchAt(x,z)||oldQueries.sidewalkBlocked(x,z);
 curbGrid.surfaceBlocked=(x,z)=>!!patchAt(x,z)||oldQueries.surfaceBlocked(x,z);
 const milliseconds=performance.now()-t0;
 return qa?{changed,newMeshes,roadTargets,walkTargets,oldQueries,patchAt,override,height,milliseconds,clip,surface,paint,walk}: {milliseconds,meshCount:newMeshes.length};
})();

cacheCross340392=null;performance.mark("cross392-cross340-end");
