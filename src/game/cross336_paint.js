/* Paint is draped on the EXACT generated F32 road triangles, not a second
 * independent terrain interpolation. Only existing source stripe polygons
 * are used. Strict coverage and real support checks are required. */
function computeCross336Paint(crossings,surface){
 const area=p=>Math.abs(p.slice(1,-1).reduce((s,q,i)=>s+((q[0]-p[0][0])*(p[i+2][1]-p[0][1])-(q[1]-p[0][1])*(p[i+2][0]-p[0][0])),0))/2;
 const X=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),
 bbox=p=>[Math.min(...p.map(a=>a[0])),Math.min(...p.map(a=>a[1])),Math.max(...p.map(a=>a[0])),Math.max(...p.map(a=>a[1]))];
 const bins=new Map(),cell=1,key=(i,j)=>i+','+j,each=(b,fn)=>{for(let i=Math.floor(b[0]);i<=Math.floor(b[2]);i++)for(let j=Math.floor(b[1]);j<=Math.floor(b[3]);j++)fn(i,j);};
 const decode=r=>{const s=atob(r.vertices),raw=new Uint8Array(s.length);for(let i=0;i<s.length;i++)raw[i]=s.charCodeAt(i);return new Float32Array(raw.buffer);};
 const encode=arr=>{const b=new Uint8Array(new Float32Array(arr).buffer);let s='';for(let i=0;i<b.length;i+=65536)s+=String.fromCharCode(...b.subarray(i,i+65536));return btoa(s);};
 let id=0;for(const [name,r] of Object.entries(surface.meshes)){if(name.endsWith('zebra'))continue;const a=decode(r);
  for(let i=0;i<a.length;i+=9){const q=[0,3,6].map(j=>[a[i+j],a[i+j+2],a[i+j+1]]),d=X(...q);if(Math.abs(d)<1e-10)continue;const t={id:id++,q,d,b:bbox(q),cross:name.startsWith('west')?'west':'east'};each(t.b,(i,j)=>{const k=key(i,j),v=bins.get(k)||[];if(!bins.has(k))bins.set(k,v);v.push(t);});}}
 const H=(t,p)=>t.q[0][2]+((t.q[1][2]-t.q[0][2])*X(t.q[0],p,t.q[2])+(t.q[2][2]-t.q[0][2])*X(t.q[0],t.q[1],p))/t.d;
 function query(b,cross){const seen=new Set(),out=[];each(b,(i,j)=>{for(const t of bins.get(key(i,j))||[])if(t.cross===cross&&!seen.has(t.id)&&b[0]<=t.b[2]&&b[2]>=t.b[0]&&b[1]<=t.b[3]&&b[3]>=t.b[1]){seen.add(t.id);out.push(t);}});return out.sort((a,b)=>a.id-b.id);}
 function ground(p,cross){let y=-Infinity;for(const t of query([p[0],p[1],p[0],p[1]],cross)){const [a,b,c]=t.q,sg=Math.sign(t.d);if([X(a,b,p),X(b,c,p),X(c,a,p)].every(v=>v*sg>=-.000001))y=Math.max(y,H(t,p));}return Number.isFinite(y)?y:null;}
 function clip(poly,t){for(let i=0;i<3&&poly.length;i++){const k=[],a=t.q[i],b=t.q[(i+1)%3],ss=Math.sign(t.d);let p=poly.at(-1),d=X(a,b,p)*ss;for(const s of poly){const e=X(a,b,s)*ss;if((d>=0)!==(e>=0))k.push(mix(p,s,d/(d-e)));if(e>=0)k.push(s);p=s;d=e;}poly=k;}return poly;}
 const groups=[],rejected=[];
 for(const [i,c] of crossings.cases.entries()){const cross=i?'east':'west',out=[],stripes=[];let minDelta=1,maxDelta=0,probes=0,sourceArea=0,renderArea=0,discarded=0;
  for(const s of c.stripes){const poly=s.ring,expected=area(poly);let actual=0,triangles=0,miss=0;sourceArea+=expected;
   for(const t of query(bbox(poly),cross)){const C=clip(poly,t);if(C.length<3)continue;
    for(let k=1;k+1<C.length;k++){let q=[C[0],C[k],C[k+1]].map(a=>a.map(Math.fround));const A=area(q);if(A<.000002){discarded+=A;continue;}if(X(...q)>0)[q[1],q[2]]=[q[2],q[1]];const Y=q.map(p=>Math.fround(H(t,p)+.016));let safe=true,ds=[];
      for(const [a,b,c]of [[1/3,1/3,1/3],[.49,.49,.02],[.49,.02,.49],[.02,.49,.49]]){const p=[q[0][0]*a+q[1][0]*b+q[2][0]*c,q[0][1]*a+q[1][1]*b+q[2][1]*c],y=Y[0]*a+Y[1]*b+Y[2]*c,h=ground(p,cross);if(h===null||y-h<.004||y-h>.035){safe=false;break;}ds.push(y-h);}
      if(!safe){miss++;discarded+=A;continue;}for(const d of ds){minDelta=Math.min(minDelta,d);maxDelta=Math.max(maxDelta,d);probes++;}for(let j=0;j<3;j++)out.push(q[j][0],Y[j],q[j][1]);actual+=A;triangles++;
    }
   }
   renderArea+=actual;stripes.push({i:s.i,expected,actual,triangles,miss,coverage:actual/expected});if(actual/expected<.999||actual/expected>1.001)rejected.push({cross,i:s.i,expected,actual,miss});
  }
  groups.push({name:cross+' zebra',vertices:encode(out),triangles:out.length/9,sourceArea,renderArea,minDelta,maxDelta,probes,discarded,stripes});
 }
 return {groups,rejected};
}
if(typeof module!=='undefined')module.exports=computeCross336Paint;
