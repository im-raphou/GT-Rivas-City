function computeCross340Surface(input){
 const {bands,crossings,transform,height}=input,{O,U,V,det}=transform;
 const uv=(x,z)=>{x-=O[0];z-=O[1];return [(x*V[1]-z*V[0])/det,(z*U[0]-x*U[1])/det];};
 const X=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),area=p=>Math.abs(p.slice(1,-1).reduce((s,q,i)=>s+X(p[0],q,p[i+2]),0))/2;
 function profile(rows,w){let i=1;while(i<rows.length&&w>rows[i][0])i++;const a=rows[Math.max(0,i-1)],b=rows[Math.min(i,rows.length-1)],t=a===b?0:Math.max(0,Math.min(1,(w-a[0])/(b[0]-a[0])));return (a[1]??.03)+((b[1]??.03)-(a[1]??.03))*t;}
 function base(name,l,w){const h=height[name],outer=h.outerL,shared=h.sharedL,side=Math.abs(l-outer)<Math.abs(l-shared),edge=side?outer:shared,rows=side?h.outerOffsets:h.sharedOffsets,dist=Math.abs(l-edge),t=Math.max(0,1-dist/h.fadeM);return .03+(profile(rows,w)-.03)*t*t*(3-2*t);}
 const all=bands.flatMap(r=>r.parts.flatMap(p=>p)),bounds=surveyBounds(all.flat(1)),terrain=surveyTerrain(bounds),verts={},sourceArea={},renderArea={},checks={},unsupported=[],maxDiff={};
 const polygons=bands.flatMap(r=>r.parts.map(p=>({cross:r.cross,name:r.cross+' '+r.band,rings:p,paint:false})));
 for(const [i,c]of crossings.cases.entries())for(const s of c.stripes)polygons.push({cross:i?'east':'west',name:(i?'east':'west')+' zebra',rings:[s.ring],paint:true});
 const roadGroups=polygons.filter(r=>!r.paint).map(r=>({rings:r.rings,b:surveyBounds(r.rings[0])}));
 function pointIn(p,q){let inside=false;for(let i=0,j=q.length-1;i<q.length;j=i++){const [x,z]=q[i],[X,Z]=q[j];if((z>p[1])!==(Z>p[1])&&p[0]<(X-x)*(p[1]-z)/(Z-z)+x)inside=!inside;}return inside;}
 const roadAt=p=>roadGroups.some(r=>p[0]>=r.b[0]-1e-4&&p[0]<=r.b[2]+1e-4&&p[1]>=r.b[1]-1e-4&&p[1]<=r.b[3]+1e-4&&pointIn(p,r.rings[0])&&!r.rings.slice(1).some(q=>pointIn(p,q)));
 function clip(poly,t){for(let i=0;i<3&&poly.length;i++){const k=[],a=t.q[i],b=t.q[(i+1)%3],ss=Math.sign(t.D);let p=poly.at(-1),d=X(a,b,p)*ss;for(const s of poly){const e=X(a,b,s)*ss;if((d>=0)!==(e>=0))k.push(mix(p,s,d/(d-e)));if(e>=0)k.push(s);p=s;d=e;}poly=k;}return poly;}
 const H=(t,p)=>t.q[0][2]+((t.q[1][2]-t.q[0][2])*X(t.q[0],p,t.q[2])+(t.q[2][2]-t.q[0][2])*X(t.q[0],t.q[1],p))/t.D;
 const encode=arr=>{const a=new Uint8Array(new Float32Array(arr).buffer);let s='';for(let i=0;i<a.length;i+=65536)s+=String.fromCharCode(...a.subarray(i,i+65536));return btoa(s);};
 for(const g of polygons){
  const name=g.name,expected=area(g.rings[0])-g.rings.slice(1).reduce((a,p)=>a+area(p),0),coord=g.rings.flat(),I=T.ShapeUtils.triangulateShape(g.rings[0].map(p=>new T.Vector2(...p)),g.rings.slice(1).map(r=>r.map(p=>new T.Vector2(...p))));let ar=0;
  sourceArea[name]=(sourceArea[name]||0)+expected;
  function emit(p,t,depth=0){if(area(p)<.000004)return;const longest=Math.max(...p.map((a,j)=>projected(a,p[(j+1)%3])));if(longest>(g.paint?.7:1.4)&&depth<7){const[a,b,c]=p,x=mix(a,b,.5),y=mix(b,c,.5),z=mix(c,a,.5);for(const q of [[a,x,z],[x,b,y],[z,y,c],[x,y,z]])emit(q,t,depth+1);return;}
   p=p.map(q=>q.map(Math.fround));const A=area(p);if(A<.000004)return;if(X(...p)>0)[p[1],p[2]]=[p[2],p[1]];
   const Y=p.map(a=>Math.max(H(t,a)+base(g.cross,...uv(...a)),heightAt(...a)+.022)+(g.paint?.016:0));
   let bad=null,heightError=0;for(const [a,b,c]of [[1/3,1/3,1/3],[.49,.49,.02],[.49,.02,.49],[.02,.49,.49]]){
    const x=p[0][0]*a+p[1][0]*b+p[2][0]*c,z=p[0][1]*a+p[1][1]*b+p[2][1]*c,y=Y[0]*a+Y[1]*b+Y[2]*c,expected=Math.max(H(t,[x,z])+base(g.cross,...uv(x,z)),heightAt(x,z)+.022)+(g.paint?.016:0);heightError=Math.max(heightError,Math.abs(y-expected));const flags={clear:clear(x,z,true),outsideCut:outsideCut(x,z),stair:noCarStair(x,z,0),curb:curbGrid.rise(x,z),plot:plotContains288(x,z),paintSupported:!g.paint||roadAt([x,z])};if(!flags.clear||flags.outsideCut||flags.stair||flags.curb>.005||flags.plot||!flags.paintSupported){bad={x,z,delta:Math.abs(y-expected),why:'source support/curb/parcel conflict',flags};break;}
   }
   if(bad){unsupported.push({name,bad,p});return;}
   if(heightError>.009){if(depth<11){const[a,b,c]=p,x=mix(a,b,.5),y=mix(b,c,.5),z=mix(c,a,.5);for(const q of [[a,x,z],[x,b,y],[z,y,c],[x,y,z]])emit(q,t,depth+1);return;}unsupported.push({name,bad:{why:'transition interpolation exceeds .025m',heightError},p});return;}
   maxDiff[name]=Math.max(maxDiff[name]||0,heightError);
   const q=verts[name]||[];for(let i=0;i<3;i++)q.push(p[i][0],Y[i],p[i][1]);verts[name]=q;ar+=A;checks[name]=(checks[name]||0)+1;
  }
  for(const ids of I){const P=ids.map(i=>coord[i]);for(const t of terrain.query(surveyBounds(P))){const C=clip(P,t);if(C.length<3)continue;for(let i=1;i<C.length-1;i++)emit([C[0],C[i],C[i+1]],t);}}
  renderArea[name]=(renderArea[name]||0)+ar;
 }
 return {sourceArea,renderArea,checks,unsupported,maxDiff,meshes:Object.fromEntries(Object.entries(verts).map(([k,v])=>[k,{vertices:encode(v),triangles:v.length/9}]))};
}
