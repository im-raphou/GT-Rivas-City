/* Locale source-confirmed outer crossing sidewalk geometry. Deterministic
 * candidate computation only. Road clip and surface bake must be accepted
 * separately. Old sidewalk top/curb are partitioned only inside these patches.
 */
function computeWalk336(input){
 const {transform:{O,U,V,det},patches}=input;
 const uv=(x,z)=>{x-=O[0];z-=O[1];return [(x*V[1]-z*V[0])/det,(z*U[0]-x*U[1])/det];};
 const world=(l,w)=>[O[0]+l*U[0]+w*V[0],O[1]+l*U[1]+w*V[1]];
 const X=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),
 area=p=>Math.abs(p.reduce((s,q,i)=>s+q[0]*p[(i+1)%p.length][1]-q[1]*p[(i+1)%p.length][0],0))/2;
 function inRing(p,q){let inside=false;for(let i=0,j=q.length-1;i<q.length;j=i++){const [x,z]=q[i],[A,B]=q[j],dx=A-x,dz=B-z,k=dx*dx+dz*dz,t=k?Math.max(0,Math.min(1,((p[0]-x)*dx+(p[1]-z)*dz)/k)):0;
  if(Math.hypot(p[0]-x-t*dx,p[1]-z-t*dz)<.00025)return true;
  if((z>p[1])!==(B>p[1])&&p[0]<(A-x)*(p[1]-z)/(B-z)+x)inside=!inside;
 }return inside;}
 const insideParts=(x,z,parts)=>parts.some(r=>inRing([x,z],r[0])&&!r.slice(1).some(q=>inRing([x,z],q)));
 const patchAt=(x,z)=>patches.find(r=>insideParts(x,z,r.parts));
 const newAt=(x,z)=>patches.find(r=>insideParts(x,z,r.newParts));
 const override=(x,z)=>patches.some(r=>r.oldCarriagewayOverride&&insideParts(x,z,r.newParts));
 const height=(x,z,r=patchAt(x,z))=>{const a=curbGrid.heightNearCrossing(x,z);if(!r)return a;const [l,w]=uv(x,z),p=r.profile,L=Math.max(p.l[0]-l,l-p.l[1],0),W=Math.max(r.side==='norte'?p.edgeW-w:w-p.edgeW,0),t=Math.max(0,Math.min(1,Math.max(L,W)/p.slopeIntoWalk));return Math.min(a,p.minimumRiseRepresentative+(p.fullRiseRepresentative-p.minimumRiseRepresentative)*t*t*(3-2*t));};
 const sourceMasks=patches.flatMap(r=>r.parts),all=sourceMasks.flat(1),bbox=surveyBounds(all.flat(1));
 const masks=patches.map(r=>({name:r.name,side:r.side,convex:r.parts.flatMap(p=>{const q=p.map(r=>r.map(a=>uv(...a))),c=q.flat();return T.ShapeUtils.triangulateShape(q[0].map(t=>new T.Vector2(...t)),q.slice(1).map(r=>r.map(t=>new T.Vector2(...t)))).map(t=>t.map(i=>c[i])).filter(t=>area(t)>1e-10).map(t=>({q:t,b:surveyBounds(t)}));})}));
 const encode=arr=>{const a=new Uint8Array(new Float32Array(arr).buffer);let s='';for(let i=0;i<a.length;i+=65536)s+=String.fromCharCode(...a.subarray(i,i+65536));return btoa(s);};
 const oldEdits=[],stats={topFaces:0,topFragments:0,topCut:0,maxPartitionError:0,wallSegments:0,wallFragments:0,wallRemovedLength:0};
 for(const [i,r] of sidewalk335Data.input.entries()){
  const m=sidewalk335.meshes[i].top,g=m.geometry,P=g.attributes.position,N=g.attributes.normal,mask=masks.filter(t=>t.side===r.name).flatMap(t=>t.convex);if(g.index||Object.keys(g.attributes).sort().join(',')!=='normal,position'||P.count%3)throw Error('Unsupported top geometry '+m.name);
  const out=[],norm=[],ops=[];for(let k=0;k<P.count;k+=3){const p=[0,1,2].map(j=>[P.getX(k+j),P.getY(k+j),P.getZ(k+j)]),n=[0,1,2].map(j=>[N.getX(k+j),N.getY(k+j),N.getZ(k+j)]),q=p.map((a,j)=>[...uv(a[0],a[2]),a[1],...n[j]]),B=surveyBounds(q),ns=mask.filter(t=>surveyOverlap(t.b,B)).map(t=>t.q);
   const C=ns.length?clipFace336(q,ns):null;
   if(!C||C.cut<=1e-8){out.push(...p.flat());norm.push(...n.flat());continue;}
   stats.topFaces++;stats.topCut+=C.cut;stats.maxPartitionError=Math.max(stats.maxPartitionError,C.error);
   const pp=[],nn=[];for(const poly of C.remains)for(let k1=1;k1+1<poly.length;k1++){const t=[poly[0],poly[k1],poly[k1+1]];if(area(t)<1e-8)continue;
     const V=t.map(a=>{const q=world(a[0],a[1]);return[Math.fround(q[0]),Math.fround(a[2]),Math.fround(q[1])];});if(area(V.map(a=>[a[0],a[2]]))<1e-9)continue;
     for(let j=0;j<3;j++){pp.push(...V[j]);nn.push(...t[j].slice(3));}}
   out.push(...pp);norm.push(...nn);stats.topFragments+=pp.length/9;ops.push({index:k/3,cut:C.cut,error:C.error,positions:pp,normals:nn});
  }
  oldEdits.push({index:i,kind:'top',name:m.name,oldVertices:P.count,newVertices:out.length/3,position:encode(out),normal:encode(norm),ops});
  const wall=sidewalk335.meshes[i].wall,W=wall.geometry.attributes.position,WN=wall.geometry.attributes.normal;
  if(wall.geometry.index||W.count%6||Object.keys(wall.geometry.attributes).sort().join(',')!=='normal,position')throw Error('Unsupported wall geometry '+wall.name);
  const wo=[],wn=[],wops=[],interval=(a,b,q)=>{let lo=0,hi=1;const signed=q.reduce((s,x,i)=>s+x[0]*q[(i+1)%q.length][1]-x[1]*q[(i+1)%q.length][0],0),sg=Math.sign(signed);
   for(let j=0;j<q.length;j++){const c=q[j],d=q[(j+1)%q.length],tol=.00035*Math.hypot(d[0]-c[0],d[1]-c[1]),f=sg*X(c,d,a)+tol,h=sg*X(c,d,b)+tol;if(f<0&&h<0)return null;if((f>=0)!==(h>=0)){const t=f/(f-h);if(f<0)lo=Math.max(lo,t);else hi=Math.min(hi,t);}if(lo>=hi)return null;}
   return[lo,hi];};
  for(let k=0;k<W.count;k+=6){const a=Array.from({length:6},(_,j)=>[W.getX(k+j),W.getY(k+j),W.getZ(k+j)]),n=Array.from({length:6},(_,j)=>[WN.getX(k+j),WN.getY(k+j),WN.getZ(k+j)]),p=uv(a[0][0],a[0][2]),q=uv(a[1][0],a[1][2]),B=surveyBounds([p,q]),L=Math.hypot(a[1][0]-a[0][0],a[1][2]-a[0][2]);
   if(a[0][0]!==a[3][0]||a[0][2]!==a[3][2]||a[1][0]!==a[2][0]||a[1][2]!==a[2][2]||a[2][0]!==a[4][0]||a[2][2]!==a[4][2]||a[0][0]!==a[5][0]||a[0][2]!==a[5][2])throw Error('Unexpected wall segment');
   const intervals=mask.filter(t=>surveyOverlap([B[0]-.001,B[1]-.001,B[2]+.001,B[3]+.001],t.b)).map(t=>interval(p,q,t.q)).filter(Boolean).sort((a,b)=>a[0]-b[0]);
   const union=[];for(const t of intervals){const last=union.at(-1);if(last&&t[0]<=last[1]+1e-8)last[1]=Math.max(last[1],t[1]);else union.push(t.slice());}
   const cut=union.reduce((s,t)=>s+t[1]-t[0],0);if(cut<1e-8){wo.push(...a.flat());wn.push(...n.flat());continue;}
   const keep=[];let end=0;for(const t of union){if(t[0]-end>1e-8)keep.push([end,t[0]]);end=t[1];}if(1-end>1e-8)keep.push([end,1]);
   stats.wallSegments++;stats.wallRemovedLength+=cut*L;const pp=[],nn=[];
   for(const [lo,hi]of keep){if((hi-lo)*L<.00015)continue;const b0=mix(a[0],a[1],lo),b1=mix(a[0],a[1],hi),t0=mix(a[5],a[2],lo),t1=mix(a[5],a[2],hi);pp.push(...b0,...b1,...t1,...b0,...t1,...t0);nn.push(...n[0],...n[1],...n[2],...n[3],...n[4],...n[5]);stats.wallFragments++;}
   wo.push(...pp);wn.push(...nn);wops.push({index:k/6,cut,keep,positions:pp,normals:nn});
  }
  oldEdits.push({index:i,kind:'wall',name:wall.name,oldVertices:W.count,newVertices:wo.length/3,position:encode(wo),normal:encode(wn),ops:wops});
 }
 const protectedHedges=surveyWayMask([...gardenEdges105.data.hedges,...pareadosStreetEdges.data.hedges].map(([,p,q,w])=>[[p,q],w*.45]),.10),protectedAprons=surveyFootprints(pareadosStreetEdges.surfaces.apron);
 const road=scene.children.filter(g=>g.isMesh&&g.geometry?.attributes?.position&&((g.name.startsWith('DRIVABLE ')&&!g.name.endsWith('paint'))||g.name==='Rotonda de la Teja · road'||g.name.startsWith('Aurelio334 · ')));
 const grid=surveyGrid(4);
 scene.updateMatrixWorld(true);for(const m of road){if(!m.matrixWorld.equals(new T.Matrix4()))throw Error('nonidentity road: '+m.name);if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();const {min,max}=m.geometry.boundingBox;if(!surveyOverlap(bbox,[min.x,min.z,max.x,max.z]))continue;const p=m.geometry.attributes.position,idx=m.geometry.index;for(let i=0;i<(idx?.count??p.count);i+=3){const q=[0,1,2].map(j=>{const k=idx?idx.getX(i+j):i+j;return[p.getX(k),p.getZ(k)];}),b=surveyBounds(q);if(!surveyOverlap(b,bbox))continue;const d=X(...q);if(Math.abs(d)<1e-8)continue;grid.add(b,{q,d,name:m.name});}}
 function at(x,z,r){const p=[x,z],roadNames=grid.at(x,z).filter(t=>{const[a,b,c]=t.q;return[X(a,b,p),X(b,c,p),X(c,a,p)].every(q=>q*Math.sign(t.d)>=-.00002);}).map(t=>t.name),allow=override(x,z),newWalk=!!newAt(x,z);
  // Only the specific source-reviewed east-south old generic paver incursion
  // is permitted in the *offline* candidate; the target road edit removes it.
  const unexpectedRoad=roadNames.filter(n=>!(allow&&n==='DRIVABLE pavers329'));
  const confirmedPublic=(sidewalk335.contains(x,z)||allow)&&!protectedAprons(x,z)&&!protectedHedges(x,z,.075);
  const flags={confirmedPublic,clear:clear(x,z),outside:outsideCut(x,z),stair:noCarStair(x,z,0),parcel:plotContains288(x,z),urban:urbanPlots.mask(x,z),carriageway:curbGrid.carriageway(x,z),override:allow,unexpectedRoad,oldRoad:roadNames,existing:curbGrid.sidewalkBlocked(x,z),newWalk};
  return {ok:flags.clear&&!flags.outside&&!flags.stair&&!flags.parcel&&(flags.urban||flags.confirmedPublic)&&(!flags.carriageway||allow)&&!unexpectedRoad.length,flags};
 }
 const terrain=surveyTerrain(bbox),H=(t,p)=>t.q[0][2]+((t.q[1][2]-t.q[0][2])*X(t.q[0],p,t.q[2])+(t.q[2][2]-t.q[0][2])*X(t.q[0],t.q[1],p))/t.D;
 function ground(p){const a=terrain.query([p[0],p[1],p[0],p[1]]),hits=[];for(const t of a){const[A,B,C]=t.q;if([X(A,B,p),X(B,C,p),X(C,A,p)].every(q=>q*Math.sign(t.D)>=-.000002))hits.push(H(t,p));}return hits.length?Math.max(...hits):null;}
 function clip(poly,t){for(let i=0;i<3&&poly.length;i++){const k=[],a=t.q[i],b=t.q[(i+1)%3],ss=Math.sign(t.D);let p=poly.at(-1),d=X(a,b,p)*ss;for(const s of poly){const e=X(a,b,s)*ss;if((d>=0)!==(e>=0))k.push(mix(p,s,d/(d-e)));if(e>=0)k.push(s);p=s;d=e;}poly=k;}return poly;}
 const records=[],rejected=[];
 for(const r of patches){const top=[],wall=[];let areaRendered=0,maxDelta=0,maxBaseError=0,minRise=1,maxRise=0,probes=0,wallProbes=0,allowedRoad=0,allowedCarriageway=0;const bad=[];
  function emit(p,t,depth=0){if(area(p)<.00008)return;const longest=Math.max(...p.map((a,j)=>projected(a,p[(j+1)%3])));if(longest>.8&&depth<9){const[a,b,c]=p,x=mix(a,b,.5),y=mix(b,c,.5),z=mix(c,a,.5);for(const q of [[a,x,z],[x,b,y],[z,y,c],[x,y,z]])emit(q,t,depth+1);return;}
   p=p.map(q=>q.map(Math.fround));const A=area(p);if(A<.00008)return;if(X(...p)>0)[p[1],p[2]]=[p[2],p[1]];const Y=p.map(q=>H(t,q)),R=p.map(q=>height(...q,r));let error=0,rows=[];
   for(const [a,b,c]of [[1/3,1/3,1/3],[.49,.49,.02],[.49,.02,.49],[.02,.49,.49]]){const x=p[0][0]*a+p[1][0]*b+p[2][0]*c,z=p[0][1]*a+p[1][1]*b+p[2][1]*c,y=Y[0]*a+Y[1]*b+Y[2]*c,h=R[0]*a+R[1]*b+R[2]*c,R0=height(x,z,r),G=ground([x,z]),test=at(x,z,r);if(!test.ok||G===null||Math.abs(G-y)>.006||Math.abs(y-heightAt(x,z))>.075){bad.push({name:r.name,why:'surface/physical conflict',x,z,flags:test.flags,ground:G,terrain:y});return;}error=Math.max(error,Math.abs(h-R0));rows.push({test,R0});}
   if(error>.025){if(depth<11){const[a,b,c]=p,x=mix(a,b,.5),y=mix(b,c,.5),z=mix(c,a,.5);for(const q of [[a,x,z],[x,b,y],[z,y,c],[x,y,z]])emit(q,t,depth+1);return;}bad.push({name:r.name,why:'height interpolation',error});return;}
   for(const v of rows){probes++;minRise=Math.min(minRise,v.R0);maxRise=Math.max(maxRise,v.R0);allowedRoad+=+(v.test.flags.oldRoad.length>0);allowedCarriageway+=+v.test.flags.carriageway;}
   maxDelta=Math.max(maxDelta,error);for(let i=0;i<3;i++)top.push(p[i][0],Y[i]+R[i]+.010,p[i][1]);areaRendered+=A;
  }
  for(const part of r.parts){const coord=part.flat(),I=T.ShapeUtils.triangulateShape(part[0].map(q=>new T.Vector2(...q)),part.slice(1).map(r=>r.map(q=>new T.Vector2(...q))));for(const ids of I){const q=ids.map(i=>coord[i]);for(const t of terrain.query(surveyBounds(q))){const C=clip(q,t);if(C.length<3)continue;for(let i=1;i<C.length-1;i++)emit([C[0],C[i],C[i+1]],t);}}}
  function edge(a,b,depth=0){const L=projected(a,b);if(L<.00015)return;const m=mix(a,b,.5),y=ground(a),z=ground(b),w=ground(m),A=height(...a,r),B=height(...b,r),M=height(...m,r);
   if([y,z,w].some(v=>v===null)){bad.push({why:'edge ground missing',m});return;}
   const err=Math.abs((y+z)*.5-w),re=Math.abs((A+B)*.5-M);
   if((L>.55||err>.03||re>.025)&&depth<10){edge(a,m,depth+1);edge(m,b,depth+1);return;}
   if(err>.03||re>.025){bad.push({why:'edge profile error',m,err,re});return;}
   // Boundary may coincide with old source road at an exact touching point.
   // Top probes strictly inside must pass, and the target verifies the new wall
   // against source-adjacent road and actual curb contact.
   const test=at(m[0],m[1],r);if(!test.ok){bad.push({why:'edge physical conflict',m,flags:test.flags});return;}
   maxBaseError=Math.max(maxBaseError,err);wall.push(a[0],y+.003,a[1],b[0],z+.003,b[1],b[0],z+B+.010,b[1],a[0],y+.003,a[1],b[0],z+B+.010,b[1],a[0],y+A+.010,a[1]);wallProbes++;
  }
  for(const q of r.edgeLines)for(let i=1;i<q.length;i++)edge(q[i-1],q[i]);
  if(areaRendered<r.area*.99||areaRendered>r.area*1.01)bad.push({why:'area coverage',areaRendered,expected:r.area});
  if(bad.length){rejected.push({name:r.name,bad:bad.slice(0,30),badCount:bad.length,areaRendered,expected:r.area});continue;}
  records.push({name:r.name,side:r.side,top:encode(top),wall:encode(wall),topTriangles:top.length/9,wallTriangles:wall.length/9,areaRendered,maxDelta,maxBaseError,minRise,maxRise,probes,wallProbes,allowedRoad,allowedCarriageway});
 }
 return {oldEdits,stats,records,rejected};
}
