/* Candidate local corridor geometry bake. No production mutation. The actual
 * source support scan must establish the exact permitted road names and scope.
 * Old triangles are clipped only against the reviewed source corridor; disjoint
 * outside pieces preserve original face normals and terrain plane. */
function computeAurelio334(src,policy){
 const s=src.surfaces[0],A=s.ring[0],B=s.ring[1],D=s.ring[3],L=s.l,W=s.w;
 const U=[(B[0]-A[0])/(L[1]-L[0]),(B[1]-A[1])/(L[1]-L[0])],V=[(D[0]-A[0])/(W[1]-W[0]),(D[1]-A[1])/(W[1]-W[0])];
 const O=[A[0]-U[0]*L[0]-V[0]*W[0],A[1]-U[1]*L[0]-V[1]*W[0]],det=U[0]*V[1]-U[1]*V[0];
 const uv=(x,z)=>{x-=O[0];z-=O[1];return [(x*V[1]-z*V[0])/det,(z*U[0]-x*U[1])/det];};
 const world=(l,w)=>[O[0]+U[0]*l+V[0]*w,O[1]+U[1]*l+V[1]*w];
 const mask=policy.mask,allowed=new Set(policy.names);if(!Array.isArray(mask)||mask.length!==4||!allowed.size)throw Error('Missing reviewed actual mask policy');
 const rect=[world(mask[0],mask[1]),world(mask[2],mask[1]),world(mask[2],mask[3]),world(mask[0],mask[3])],bounds=surveyBounds(rect),cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 const area=q=>Math.abs(q.reduce((x,p,i)=>x+p[0]*q[(i+1)%q.length][1]-p[1]*q[(i+1)%q.length][0],0))*.5;
 const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);const eps=1e-8;
 function half(poly,fn){const inside=[],outside=[];if(!poly.length)return [inside,outside];let p=poly.at(-1),d=fn(p);for(const q of poly){const e=fn(q);if((d>=0)!==(e>=0)){const r=mix(p,q,d/(d-e));inside.push(r);outside.push(r);}if(e>=0)inside.push(q);else outside.push(q);p=q;d=e;}return[inside,outside];}
 const planes=[p=>p[0]-mask[0],p=>mask[2]-p[0],p=>p[1]-mask[1],p=>mask[3]-p[1]];
 const encode=arr=>{const a=new Uint8Array(new Float32Array(arr).buffer);let s='';for(let i=0;i<a.length;i+=65536)s+=String.fromCharCode(...a.subarray(i,i+65536));return btoa(s);};
 const changed=[],counts={},roadTriangles=[],unsupported=[],touched=new Set();let oldArea=0,removedArea=0,outsideArea=0,oldTri=0,newOutside=0,maxError=0;
 scene.updateMatrixWorld(true);
 for(const m of scene.children){if(!allowed.has(m.name)||!m.geometry?.attributes?.position)continue;const g=m.geometry,v=g.attributes.position,n=g.attributes.normal;if(!m.matrixWorld.equals(new T.Matrix4()))throw Error('nonidentity road transform '+m.name);if(g.index||Object.keys(g.attributes).sort().join(',')!=='normal,position'||v.count!==n.count||v.count%3)throw Error('unsupported mesh '+m.name);if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox;if(!surveyOverlap(bounds,[b.min.x,b.min.z,b.max.x,b.max.z]))continue;
  const ops=[];for(let i=0;i<v.count;i+=3){const p=[0,1,2].map(j=>[v.getX(i+j),v.getY(i+j),v.getZ(i+j)]),N=[0,1,2].map(j=>[n.getX(i+j),n.getY(i+j),n.getZ(i+j)]),q=p.map(a=>[...uv(a[0],a[2]),a[1]]),BB=surveyBounds(q.map(a=>a.slice(0,2)));if(!surveyOverlap(mask,BB))continue;
   const startArea=area(q);if(startArea<eps)continue;let inside=q,out=[];
   for(const fn of planes){const [next,off]=half(inside,fn);if(off.length>=3&&area(off)>eps)out.push(off);inside=next;if(inside.length<3)break;}
   const cut=inside.length>=3?area(inside):0;if(cut<eps)continue;
   const rem=out.reduce((t,q)=>t+area(q),0);const err=Math.abs(rem+cut-startArea);maxError=Math.max(maxError,err);if(err>Math.max(.00002,startArea*.000005))throw Error('partition area '+err);
   const positions=[],normals=[];for(const poly of out)for(let k=1;k+1<poly.length;k++){const a=[poly[0],poly[k],poly[k+1]];if(area(a)<eps)continue;for(const t of a){const x=world(t[0],t[1]),w0=((q[1][0]-t[0])*(q[2][1]-t[1])-(q[1][1]-t[1])*(q[2][0]-t[0]))/cross(q[0],q[1],q[2]),w1=((q[2][0]-t[0])*(q[0][1]-t[1])-(q[2][1]-t[1])*(q[0][0]-t[0]))/cross(q[0],q[1],q[2]),w2=1-w0-w1;positions.push(x[0],t[2],x[1]);normals.push(...N[0].map((n,j)=>n*w0+N[1][j]*w1+N[2][j]*w2));}}
   ops.push({index:i/3,old:p.flat(),oldNormals:N.flat(),positions,normals});oldArea+=startArea;removedArea+=cut;outsideArea+=rem;oldTri++;newOutside+=positions.length/9;
  }
  if(ops.length){const edit=new Map(ops.map(q=>[q.index,q])),positions=[],normals=[];for(let i=0;i<v.count;i+=3){const q=edit.get(i/3);if(q){positions.push(...q.positions);normals.push(...q.normals);}else{positions.push(...v.array.subarray(i*3,i*3+9));normals.push(...n.array.subarray(i*3,i*3+9));}}const P=new Float32Array(positions),N=new Float32Array(normals);changed.push({name:m.name,vertices:v.count,box:[b.min.x,b.min.y,b.min.z,b.max.x,b.max.y,b.max.z],targetVertices:P.length/3,ops});touched.add(m);counts[m.name]=(counts[m.name]||0)+ops.length;}
 }
 // New representative surface is draped against actual terrain triangle mesh.
 // Source lane and median adjoining bands share exact coordinate boundaries.
 // Do not infer curb height from the photograph. Separate physical curb work.
 const terrain=surveyTerrain(bounds),verts={},sourceArea={},renderArea={},checks={};
 function clipT(poly,t){for(let i=0;i<3&&poly.length;i++){const a=t.q[i],b=t.q[(i+1)%3],ss=Math.sign(t.D);const r=half(poly,p=>cross(a,b,p)*ss)[0];poly=r;}return poly;}
 const H=(t,p)=>t.q[0][2]+((t.q[1][2]-t.q[0][2])*cross(t.q[0],p,t.q[2])+(t.q[2][2]-t.q[0][2])*cross(t.q[0],t.q[1],p))/t.D;
 const groups=src.surfaces.map(r=>({name:r.name,ring:[world(r.l[0],r.w[0]),world(r.l[1],r.w[0]),world(r.l[1],r.w[1]),world(r.l[0],r.w[1])],offset:.030}));
 groups.push(...src.chevrons.map(r=>({name:'chevrons',ring:r.ring,offset:.048})));groups.push(...src.laneMarkings.map(r=>({name:'lane dashes',ring:r.ring,offset:.048}))); 
 // Required optional visual transition height profile must come from actual
 // old-top support near both ends. Without it this is only an offline pilot.
 const endpoint=(l,w)=>{const a=policy.endOffsets||null;if(!a)return 0;const side=l-L[0]<L[1]-l?'start':'end',dist=side==='start'?l-L[0]:L[1]-l,t=Math.max(0,1-dist/(a.fade||3));const rows=a[side]||[];if(!rows.length)return 0;let i=1;while(i<rows.length&&w>rows[i][0])i++;const v=i===rows.length?rows.at(-1)[1]:i===0?rows[0][1]:rows[i-1][1]+(rows[i][1]-rows[i-1][1])*Math.max(0,Math.min(1,(w-rows[i-1][0])/(rows[i][0]-rows[i-1][0])));return t*t*(3-2*t)*v;};
 for(const g of groups){const q=g.ring,expected=area(q);sourceArea[g.name]=(sourceArea[g.name]||0)+expected;let actual=0;
  function emit(p,t,depth=0){let ar=area(p);if(ar<.00008)return;const longest=Math.max(...p.map((a,j)=>projected(a,p[(j+1)%3]))),nearEnd=p.some(a=>{const l=uv(...a)[0];return l-L[0]<3.2||L[1]-l<3.2;});
   if(longest>(nearEnd?.65:2.1)&&depth<7){const[a,b,c]=p,x=mix(a,b,.5),y=mix(b,c,.5),z=mix(c,a,.5);for(const q of [[a,x,z],[x,b,y],[z,y,c],[x,y,z]])emit(q,t,depth+1);return;}
   p=p.map(q=>q.map(Math.fround));ar=area(p);if(ar<.00008)return;if(cross(...p)>0)[p[1],p[2]]=[p[2],p[1]];const pts=p.map(x=>[x[0],H(t,x)+g.offset+endpoint(...uv(...x)),x[1]]);if(pts.some(v=>!Number.isFinite(v[1]))){unsupported.push({name:g.name,p});return;}const probe=[...p,[...p[0].map((x,j)=>(x+p[1][j]+p[2][j])/3)],...p.map((a,j)=>mix(a,p[(j+1)%3],.5))];let conflicts=probe.filter(([x,z])=>!clear(x,z,true)||outsideCut(x,z)||noCarStair(x,z,0)||curbGrid.rise(x,z)>.005||plotContains288(x,z));if(conflicts.length){unsupported.push({name:g.name,p,conflicts,reason:'physical surface or parcel conflict'});return;}const a0=verts[g.name]||[];a0.push(...pts.flat());verts[g.name]=a0;actual+=ar;checks[g.name]=(checks[g.name]||0)+1;
  }
  const I=T.ShapeUtils.triangulateShape(q.map(a=>new T.Vector2(...a)),[]);for(const ids of I){const P=ids.map(i=>q[i]);for(const t of terrain.query(surveyBounds(P))){const C=clipT(P,t);if(C.length<3)continue;for(let i=1;i<C.length-1;i++)emit([C[0],C[i],C[i+1]],t);}}
  renderArea[g.name]=(renderArea[g.name]||0)+actual;
 }
 return {policy,transform:{O,U,V,det},changed,counts,oldArea,removedArea,outsideArea,maxError,oldTri,newOutside,sourceArea,renderArea,checks,unsupported,newMeshes:Object.fromEntries(Object.entries(verts).map(([k,v])=>[k,{vertices:encode(v),triangles:v.length/9}]))};
}
