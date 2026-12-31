/* Locale source-confirmed outer crossing sidewalk geometry. Deterministic
 * candidate computation only. Road clip and surface bake must be accepted
 * separately. Old sidewalk top/curb are partitioned only inside these patches.
 */
function computeWalk340(input){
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
 const nominal=(x,z,r=patchAt(x,z))=>{const a=curbGrid.heightNearCrossing(x,z);if(!r)return a;const [l,w]=uv(x,z),p=r.profile,L=Math.max(p.l[0]-l,l-p.l[1],0),W=Math.max(r.side==='norte'?p.edgeW-w:w-p.edgeW,0),t=Math.max(0,Math.min(1,Math.max(L,W)/p.slopeIntoWalk));return Math.min(a,p.minimumRiseRepresentative+(p.fullRiseRepresentative-p.minimumRiseRepresentative)*t*t*(3-2*t));};
 const sourceMasks=patches.flatMap(r=>r.parts),all=sourceMasks.flat(1),bbox=surveyBounds(all.flat(1));
 const masks=patches.map(r=>({name:r.name,side:r.side,convex:r.parts.flatMap(p=>{const q=p.map(r=>r.map(a=>uv(...a))),c=q.flat();return T.ShapeUtils.triangulateShape(q[0].map(t=>new T.Vector2(...t)),q.slice(1).map(r=>r.map(t=>new T.Vector2(...t)))).map(t=>t.map(i=>c[i])).filter(t=>area(t)>1e-10).map(t=>({q:t,b:surveyBounds(t)}));})}));
 const encode=arr=>{const a=new Uint8Array(new Float32Array(arr).buffer);let s='';for(let i=0;i<a.length;i+=65536)s+=String.fromCharCode(...a.subarray(i,i+65536));return btoa(s);};
 const oldEdits=[],stats={topFaces:0,topFragments:0,topCut:0,maxPartitionError:0,wallSegments:0,wallFragments:0,wallRemovedLength:0};
 const protectedHedges=surveyWayMask([...gardenEdges105.data.hedges,...pareadosStreetEdges.data.hedges].map(([,p,q,w])=>[[p,q],w*.45]),.10),protectedAprons=surveyFootprints(pareadosStreetEdges.surfaces.apron);
 const road=scene.children.filter(g=>g.isMesh&&g.geometry?.attributes?.position&&((g.name.startsWith('DRIVABLE ')&&!g.name.endsWith('paint'))||g.name==='Rotonda de la Teja · road'||g.name.startsWith('Aurelio334 · ')));
 const grid=surveyGrid(4);
 scene.updateMatrixWorld(true);for(const m of road){if(!m.matrixWorld.equals(new T.Matrix4()))throw Error('nonidentity road: '+m.name);if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();const {min,max}=m.geometry.boundingBox;if(!surveyOverlap(bbox,[min.x,min.z,max.x,max.z]))continue;const p=m.geometry.attributes.position,idx=m.geometry.index;for(let i=0;i<(idx?.count??p.count);i+=3){const q=[0,1,2].map(j=>{const k=idx?idx.getX(i+j):i+j;return[p.getX(k),p.getZ(k)];}),b=surveyBounds(q);if(!surveyOverlap(b,bbox))continue;const d=X(...q);if(Math.abs(d)<1e-8)continue;grid.add(b,{q,d,name:m.name});}}
 function at(x,z,r){const p=[x,z],roadNames=grid.at(x,z).filter(t=>{const[a,b,c]=t.q;return[X(a,b,p),X(b,c,p),X(c,a,p)].every(q=>q*Math.sign(t.d)>=-.00002);}).map(t=>t.name),allow=override(x,z),newWalk=!!newAt(x,z);
  // Only the specific source-reviewed east-south old generic paver incursion
  // is permitted in the *offline* candidate; the target road edit removes it.
  const unexpectedRoad=roadNames.filter(n=>!(allow&&n==='DRIVABLE asphalt'));
  const confirmedPublic=!!patchAt(x,z)&&!protectedAprons(x,z)&&!protectedHedges(x,z,.075);
  const flags={confirmedPublic,clear:clear(x,z),outside:outsideCut(x,z),stair:noCarStair(x,z,0),parcel:plotContains288(x,z),urban:urbanPlots.mask(x,z),carriageway:curbGrid.carriageway(x,z),override:allow,unexpectedRoad,oldRoad:roadNames,existing:curbGrid.sidewalkBlocked(x,z),newWalk};
  return {ok:flags.clear&&!flags.outside&&!flags.stair&&!flags.parcel&&(flags.urban||flags.confirmedPublic)&&(!flags.carriageway||allow)&&!unexpectedRoad.length,flags};
 }
 const terrain=surveyTerrain(bbox),H=(t,p)=>t.q[0][2]+((t.q[1][2]-t.q[0][2])*X(t.q[0],p,t.q[2])+(t.q[2][2]-t.q[0][2])*X(t.q[0],t.q[1],p))/t.D;
 function ground(p){const a=terrain.query([p[0],p[1],p[0],p[1]]),hits=[];for(const t of a){const[A,B,C]=t.q;if([X(A,B,p),X(B,C,p),X(C,A,p)].every(q=>q*Math.sign(t.D)>=-.000002))hits.push(H(t,p));}return hits.length?Math.max(...hits):null;}
 const height=(x,z,r=patchAt(x,z))=>{const g=ground([x,z]);return Math.max(nominal(x,z,r),g===null?0:g-heightAt(x,z)+.004);};
 function clip(poly,t){for(let i=0;i<3&&poly.length;i++){const k=[],a=t.q[i],b=t.q[(i+1)%3],ss=Math.sign(t.D);let p=poly.at(-1),d=X(a,b,p)*ss;for(const s of poly){const e=X(a,b,s)*ss;if((d>=0)!==(e>=0))k.push(mix(p,s,d/(d-e)));if(e>=0)k.push(s);p=s;d=e;}poly=k;}return poly;}
 const records=[],rejected=[];
 for(const r of patches){const top=[],wall=[];let areaRendered=0,maxDelta=0,maxBaseError=0,minRise=1,maxRise=0,probes=0,wallProbes=0,allowedRoad=0,allowedCarriageway=0;const bad=[];
  function emit(p,t,depth=0){if(area(p)<.00008)return;const longest=Math.max(...p.map((a,j)=>projected(a,p[(j+1)%3])));if(longest>.8&&depth<9){const[a,b,c]=p,x=mix(a,b,.5),y=mix(b,c,.5),z=mix(c,a,.5);for(const q of [[a,x,z],[x,b,y],[z,y,c],[x,y,z]])emit(q,t,depth+1);return;}
   p=p.map(q=>q.map(Math.fround));const A=area(p);if(A<.00008)return;if(X(...p)>0)[p[1],p[2]]=[p[2],p[1]];const Y=p.map(q=>heightAt(...q)),R=p.map(q=>height(...q,r));let error=0,rows=[];
   for(const [a,b,c]of [[1/3,1/3,1/3],[.49,.49,.02],[.49,.02,.49],[.02,.49,.49]]){const x=p[0][0]*a+p[1][0]*b+p[2][0]*c,z=p[0][1]*a+p[1][1]*b+p[2][1]*c,y=Y[0]*a+Y[1]*b+Y[2]*c,h=R[0]*a+R[1]*b+R[2]*c,R0=height(x,z,r),G=ground([x,z]),test=at(x,z,r);if(!test.ok||G===null||Math.abs(y-heightAt(x,z))>.009||y+h<G+.001){bad.push({name:r.name,why:'surface/physical conflict',x,z,flags:test.flags,ground:G,terrain:y});return;}error=Math.max(error,Math.abs(h-R0));rows.push({test,R0});}
   if(error>.009){if(depth<11){const[a,b,c]=p,x=mix(a,b,.5),y=mix(b,c,.5),z=mix(c,a,.5);for(const q of [[a,x,z],[x,b,y],[z,y,c],[x,y,z]])emit(q,t,depth+1);return;}bad.push({name:r.name,why:'height interpolation',error});return;}
   for(const v of rows){probes++;minRise=Math.min(minRise,v.R0);maxRise=Math.max(maxRise,v.R0);allowedRoad+=+(v.test.flags.oldRoad.length>0);allowedCarriageway+=+v.test.flags.carriageway;}
   maxDelta=Math.max(maxDelta,error);for(let i=0;i<3;i++)top.push(p[i][0],Y[i]+R[i]+.010,p[i][1]);areaRendered+=A;
  }
  for(const part of r.parts){const coord=part.flat(),I=T.ShapeUtils.triangulateShape(part[0].map(q=>new T.Vector2(...q)),part.slice(1).map(r=>r.map(q=>new T.Vector2(...q))));for(const ids of I){const q=ids.map(i=>coord[i]);for(const t of terrain.query(surveyBounds(q))){const C=clip(q,t);if(C.length<3)continue;for(let i=1;i<C.length-1;i++)emit([C[0],C[i],C[i+1]],t);}}}
  function edge(a,b,depth=0){const L=projected(a,b);if(L<.00015)return;const m=mix(a,b,.5),y=ground(a),z=ground(b),w=ground(m),A=height(...a,r),B=height(...b,r),M=height(...m,r);
   if([y,z,w].some(v=>v===null)){bad.push({why:'edge ground missing',m});return;}
   const err=Math.max(Math.abs((y+z)*.5-w),Math.abs((heightAt(...a)+heightAt(...b))*.5-heightAt(...m))),re=Math.abs((A+B)*.5-M);
   if((L>.55||err>.009||re>.009)&&depth<10){edge(a,m,depth+1);edge(m,b,depth+1);return;}
   if(err>.009||re>.009){bad.push({why:'edge profile error',m,err,re});return;}
   // Boundary may coincide with old source road at an exact touching point.
   // Top probes strictly inside must pass, and the target verifies the new wall
   // against source-adjacent road and actual curb contact.
   const test=at(m[0],m[1],r);if(!test.ok){bad.push({why:'edge physical conflict',m,flags:test.flags});return;}
   maxBaseError=Math.max(maxBaseError,err);wall.push(a[0],y+.003,a[1],b[0],z+.003,b[1],b[0],heightAt(...b)+B+.010,b[1],a[0],y+.003,a[1],b[0],heightAt(...b)+B+.010,b[1],a[0],heightAt(...a)+A+.010,a[1]);wallProbes++;
  }
  for(const q of r.edgeLines)for(let i=1;i<q.length;i++)edge(q[i-1],q[i]);
  if(areaRendered<r.area*.99||areaRendered>r.area*1.01)bad.push({why:'area coverage',areaRendered,expected:r.area});
  if(bad.length){rejected.push({name:r.name,bad:bad.slice(0,30),badCount:bad.length,areaRendered,expected:r.area});continue;}
  records.push({name:r.name,side:r.side,top:encode(top),wall:encode(wall),topTriangles:top.length/9,wallTriangles:wall.length/9,areaRendered,maxDelta,maxBaseError,minRise,maxRise,probes,wallProbes,allowedRoad,allowedCarriageway});
 }
 return {oldEdits,stats,records,rejected};
}
