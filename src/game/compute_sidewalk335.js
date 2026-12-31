function computeSidewalk335(input){
 const road=scene.children.filter(g=>g.isMesh && !!g.geometry?.attributes?.position && ((g.name.startsWith('DRIVABLE ')&&!g.name.endsWith('paint')) || g.name==='Rotonda de la Teja · road' || g.name.startsWith('Aurelio334 · ')));const X=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
 const roadBounds=surveyBounds(input.flatMap(r=>r.ring));const roadWindow=[roadBounds[0]-1,roadBounds[1]-1,roadBounds[2]+1,roadBounds[3]+1];const g=surveyGrid(4),bg=surveyGrid(32);for(const r of input){const b=surveyBounds(r.ring);bg.add([b[0]-1,b[1]-1,b[2]+1,b[3]+1],[b[0]-1,b[1]-1,b[2]+1,b[3]+1]);}const intersects=b=>{let ok=false;bg.eachCell(b,(x,z)=>{if(!ok)ok=bg.atCell(x,z).some(c=>surveyOverlap(b,c));});return ok;};
 scene.updateMatrixWorld(true);for(const m of road){if(!m.matrixWorld.equals(new T.Matrix4()))throw Error('nonidentity road: '+m.name);if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();const {min,max}=m.geometry.boundingBox;if(!surveyOverlap(roadWindow,[min.x,min.z,max.x,max.z]))continue;const p=m.geometry.attributes.position,idx=m.geometry.index;for(let i=0;i<(idx?.count??p.count);i+=3){const q=[0,1,2].map(j=>{const k=idx?idx.getX(i+j):i+j;return[p.getX(k),p.getZ(k)];}),b=surveyBounds(q);if(!intersects(b))continue;const d=X(...q);if(Math.abs(d)<1e-8)continue;g.add(b,{q,d});}}
 function at(x,z){const p=[x,z],paved=g.at(x,z).some(t=>{const[a,b,c]=t.q;return[X(a,b,p),X(b,c,p),X(c,a,p)].every(q=>q*Math.sign(t.d)>=-.00002);});return !paved&&!curbGrid.sidewalkBlocked(x,z)&&!curbGrid.carriageway(x,z)&&!plotContains288(x,z)&&urbanPlots.mask(x,z)&&clear(x,z)&&!outsideCut(x,z)&&!noCarStair(x,z,0);}
 const H=(t,p)=>t.q[0][2]+((t.q[1][2]-t.q[0][2])*X(t.q[0],p,t.q[2])+(t.q[2][2]-t.q[0][2])*X(t.q[0],t.q[1],p))/t.D;
 function clip(poly,t){for(let i=0;i<3&&poly.length;i++){const k=[],a=t.q[i],b=t.q[(i+1)%3],ss=Math.sign(t.D);let p=poly.at(-1),d=X(a,b,p)*ss;for(const s of poly){const e=X(a,b,s)*ss;if((d>=0)!==(e>=0))k.push(mix(p,s,d/(d-e)));if(e>=0)k.push(s);p=s;d=e;}poly=k;}return poly;}
 const encode=arr=>{const a=new Uint8Array(new Float32Array(arr).buffer);let s='';for(let i=0;i<a.length;i+=65536)s+=String.fromCharCode(...a.subarray(i,i+65536));return btoa(s);};
 const rise=(x,z)=>curbGrid.heightNearCrossing(x,z);
 const records=[],rejected=[];
 for(const r of input){const ring=r.ring,B=surveyBounds(ring),terrain=surveyTerrain(B),tri=T.ShapeUtils.triangulateShape(ring.map(q=>new T.Vector2(...q)),[]),top=[],wall=[];let area=0,probes=0,wallProbes=0,bad=null,maxDiff=0,maxRiseError=0,minRise=1,maxRise=0,maxBaseError=0;
  const reject=(why,point)=>{if(!bad)bad={why,point};};
  function ground(p){const a=terrain.query([p[0],p[1],p[0],p[1]]),hits=[];for(const t of a){const [A,B,C]=t.q;if([X(A,B,p),X(B,C,p),X(C,A,p)].every(q=>q*Math.sign(t.D)>=-.000002))hits.push(H(t,p));}if(!hits.length)return null;return Math.max(...hits);}
  function lay(C,t,depth=0){const area0=Math.abs(X(...C))*.5;if(area0<.00015)return;
   // Subdivision keeps elevation of the visible curb and collision profile close.
   const maxSide=Math.max(projected(C[0],C[1]),projected(C[1],C[2]),projected(C[2],C[0]));if(maxSide>2.3&&depth<6){const [a,b,c]=C,p=mix(a,b,.5),q=mix(b,c,.5),w=mix(c,a,.5);for(const v of [[a,p,w],[p,b,q],[w,q,c],[p,q,w]])lay(v,t,depth+1);return;}
   C=C.map(p=>p.map(Math.fround));const A=X(...C)*.5;if(Math.abs(A)<.00015)return;if(A>0)[C[1],C[2]]=[C[2],C[1]];
   const Y=C.map(p=>H(t,p)),R=C.map(p=>rise(...p));
   for(const [a,b,c]of [[1/3,1/3,1/3],[.49,.49,.02],[.49,.02,.49],[.02,.49,.49]]){const x=C[0][0]*a+C[1][0]*b+C[2][0]*c,z=C[0][1]*a+C[1][1]*b+C[2][1]*c,y=Y[0]*a+Y[1]*b+Y[2]*c,rr=R[0]*a+R[1]*b+R[2]*c,actual=rise(x,z),base=ground([x,z]);
    if(!at(x,z)){reject('surface conflict',[x,z]);return;}if(base===null||Math.abs(base-y)>.006){reject('terrain overlap or gap',[x,z]);return;}
    maxDiff=Math.max(maxDiff,Math.abs(y-heightAt(x,z)));maxRiseError=Math.max(maxRiseError,Math.abs(rr-actual));minRise=Math.min(minRise,actual);maxRise=Math.max(maxRise,actual);
    if(Math.abs(y-heightAt(x,z))>.075||Math.abs(rr-actual)>.025){reject('physical and rendered surface mismatch',[x,z]);return;}probes++;
   }
   for(let j=0;j<3;j++)top.push(C[j][0],Y[j]+R[j]+.010,C[j][1]);area+=Math.abs(A);
  }
  for(const idx of tri){const q=idx.map(i=>ring[i]);for(const t of terrain.query(surveyBounds(q))){const C=clip(q,t);if(C.length<3)continue;for(let i=1;i<C.length-1;i++)lay([C[0],C[i],C[i+1]],t);}}
  if(area<r.area*.99||area>r.area*1.01)reject('terrain coverage '+(area/r.area).toFixed(4),null);
  for(let i=0;i<ring.length;i++){const A=ring[i],B=ring[(i+1)%ring.length],L=projected(A,B),N=Math.ceil(L/.75);for(let j=0;j<N;j++){const a=mix(A,B,j/N),b=mix(A,B,(j+1)/N),m=mix(a,b,.5);if(![a,b,m].every(p=>at(...p))){reject('curb boundary conflict',m);continue;}const y=ground(a),z=ground(b),w=ground(m);if([y,z,w].some(v=>v===null)){reject('curb ground missing',m);continue;}maxBaseError=Math.max(maxBaseError,Math.abs((y+z)*.5-w));if(Math.abs((y+z)*.5-w)>.03){reject('curb drape error',m);continue;}const ya=rise(...a),yb=rise(...b);wall.push(a[0],y+.003,a[1],b[0],z+.003,b[1],b[0],z+yb+.010,b[1],a[0],y+.003,a[1],b[0],z+yb+.010,b[1],a[0],y+ya+.010,a[1]);wallProbes++;}}
  if(bad){rejected.push({id:r.id,i:r.i,street:r.street,bad,area,expected:r.area,probes,wallProbes,maxDiff,maxRiseError,maxBaseError});continue;}
  records.push({...r,top:encode(top),wall:encode(wall),topTriangles:top.length/9,wallTriangles:wall.length/9,areaRendered:area,probes,wallProbes,maxDiff,maxRiseError,minRise,maxRise,maxBaseError});
 }
 return {records,rejected};
}
