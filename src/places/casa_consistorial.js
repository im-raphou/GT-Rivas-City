/* Casa Consistorial (catálogo 003, Plaza 19 de Abril), not the modern
 Ayuntamiento. DGC 6044204VK5664S establishes the main parcel. OSM preserves
 the main and wing outlines and original collision. Exterior only. */
const casaConsistorial=(()=>{
 const ids=['411059367','1082730039'];
 const footprints=ids.map(id=>EXPANSION.b.find(row=>row[3]===id)[0]);
 const [E,N,a,b,c,d]=CITYWIDE.georef,det=a*d-b*c;
 const xy=(e,n)=>{e-=E;n-=N;return [(e*d-n*c)/det,(n*a-e*b)/det];};
 const O=xy(455960.9,4464237.0),at=xy(455965.7,4464226.0);
 const L=projected(O,at), right=at.map((x,i)=>(x-O[i])/L),front=[-right[1],right[0]];
 if(front[0]>0){front[0]*=-1;front[1]*=-1;}
 const coords=(q,dir)=>q.reduce((s,x,i)=>s+(x-O[i])*dir[i],0);
 const X=q=>coords(q,right),Z=q=>coords(q,front);
 const H=heightAt(...O),pieces=new Map(),sample=[];
 const colors={ochre:0x9b624c,plaster:0xd9ccb1,stone:0xc2b59b,roof:0xaa7757,
  shade:0x584638,window:0x333333,glass:0x516063,iron:0x474445,clock:0xe9dfc1,asphalt:0xbdb6a6};
 const p=(u,v)=>O.map((x,i)=>x+u*right[i]+v*front[i]);
 const V=(q,h)=>[q[0],h,q[1]],F=(u,h,v)=>V(p(u,v),h);
 const tri=(k,...pts)=>{if(!pieces.has(k))pieces.set(k,[]);pieces.get(k).push(...pts.flat());};
 const quad=(k,A,B,C,D)=>{tri(k,A,B,C);tri(k,A,C,D);};
 const plane=(k,q,h)=>{for(const t of T.ShapeUtils.triangulateShape(q.map(v=>new T.Vector2(...v)),[]))tri(k,...t.map(i=>V(q[i],h(q[i]))));};
 const mix=(A,B,t)=>A.map((v,i)=>v+(B[i]-v)*t);
 function clip(poly,center,dir){
  let A=poly.at(-1),u=dir*(Z(A)-center);const out=[];
  for(const B of poly){const v=dir*(Z(B)-center);if((u>=0)!==(v>=0))out.push(mix(A,B,u/(u-v)));if(v>=0)out.push(B);A=B;u=v;}return out;
 }
 for(const [j,q] of footprints.entries()){
  const eave=H+(j===0?6.75:5.82),zs=q.map(Z),lo=Math.min(...zs),hi=Math.max(...zs),ridge=(hi+lo)/2;
  const roof=q=>eave+(j===0?1.87:1.55)*Math.max(0,1-Math.abs(Z(q)-ridge)/((hi-lo)/2));
  for(const s of [-1,1])plane('roof',clip(q,ridge,s),roof);
  const orient=Math.sign(q.reduce((s,[x,z],i)=>{const [u,v]=q[(i+1)%q.length];return s+x*v-z*u},0));
  for(let i=0;i<q.length;i++){
   const A=q[i],B=q[(i+1)%q.length],n=projected(A,B);if(n<.15)continue;
   const normal=[(B[1]-A[1])*orient/n,(A[0]-B[0])*orient/n];
   const facing=normal[0]*front[0]+normal[1]*front[1];
   const S=(u,y,v=.012)=>[A[0]+(B[0]-A[0])*u+normal[0]*v,y,A[1]+(B[1]-A[1])*u+normal[1]*v];
   const fill=(k,u,v,y,h,f)=>quad(k,S(u,y,f),S(v,y,f),S(v,h,f),S(u,h,f));
   const rr=(ridge-Z(A))/(Z(B)-Z(A)),ts=rr>.001&&rr<.999?[0,rr,1]:[0,1];
   for(let m=1;m<ts.length;m++){const p=mix(A,B,ts[m-1]),s=mix(A,B,ts[m]);
    quad('ochre',V(p,heightAt(...p)-.30),V(s,heightAt(...s)-.30),V(s,roof(s)),V(p,roof(p)));
   }
   fill('plaster',0,1,H-1.6,H+2.86);fill('plaster',0,1,eave-.27,eave+.09);
   if(n<2)continue;
   const reverse=X(A)>X(B),at=u=>reverse?1-u:u;
   if(facing>.87&&n>8){
    const principal=j===0, us=principal?[.19,.50,.81]:[.22,.50,.78];
    for(const mid of us){
     const w=principal?.114:.064;
     fill(principal?'shade':'window',mid-w,mid+w,H+.08+(principal?0:.65),H+(principal?1.96:1.82),.028);
     if(principal){
      for(let k=0;k<16;k++){
       const t=k*Math.PI/16,r=(k+1)*Math.PI/16;
       tri('shade',S(mid,H+1.96,.028),S(mid+w*Math.cos(t),H+1.96+.53*Math.sin(t),.028),S(mid+w*Math.cos(r),H+1.96+.53*Math.sin(r),.028));
      }
      for(const m of [-1,1])fill('stone',mid+m*w-.008,mid+m*w+.008,H+.065,H+1.97,.047);
     }
     fill('plaster',mid-.079,mid+.079,H+3.01,H+5.33,.034);
     fill('window',mid-.058,mid+.058,H+3.13,H+5.17,.043);
     fill('glass',mid-.047,mid+.047,H+3.47,H+5.06,.051);
     fill('iron',mid-.005,mid+.005,H+3.19,H+5.12,.060);
    }
    const heights=[H+3.01,H+4.13];
    fill('iron',.05,.95,heights[0],heights[0]+.065,.234);
    fill('iron',.05,.95,heights[1],heights[1]+.048,.234);
    for(let w=0;w<32;w++){const x=.05+.9*w/31;fill('iron',x-.0016,x+.0016,...heights,.235);}
    for(const side of [.037,.963])for(let f=0;f<6;f++){
     const y=H+2.86+f*.588;fill('plaster',side-.032,side+.032,y,y+.545,.11);
    }
    if(principal){
     const main=at(.52),y=eave+.39,r=.47;
     fill('plaster',main-.107,main+.107,eave-.02,eave+1.55,.18);
     tri('plaster',S(main-.139,eave+1.46,.20),S(main+.139,eave+1.46,.20),S(main,eave+2.05,.20));
     for(let k=0;k<24;k++){
      const A=k*Math.PI/12,B=(k+1)*Math.PI/12;
      tri('clock',S(main,y+.22,.199),S(main+r/n*Math.cos(A),y+.22+r*Math.sin(A),.199),S(main+r/n*Math.cos(B),y+.22+r*Math.sin(B),.199));
     }
     fill('iron',main-.003,main+.003,y+.20,y+.55,.208);
     tri('iron',S(main-.003,y+.18,.208),S(main+.002,y+.23,.208),S(main+.023,y+.17,.208));
    }
   }else if(n>4){
    for(let m=0;m<Math.max(1,Math.floor(n/3.15));m++){
     const u=(m+.5)/Math.max(1,Math.floor(n/3.15)),w=.48/n;
     fill('plaster',u-w-.011,u+w+.011,H+3.5,H+5.11,.039);
     fill('glass',u-w,u+w,H+3.63,H+4.96,.054);
    }
   }
  }
 }
 // Join the verified central paving to the eastern plaza frontage. The
 // exact stair profile is not reconstructed; navigation stays original.
 const join=[[458,708],[476,726],[557,689],[573,704],[532,731],[493,751],[444,747],[431,723]]
  .map(([u,v])=>xy(455890+u/8,4464310-v/8));
 const local=EXPANSION.b.map(b=>b[0]).filter(q=>q.some(p=>projected(O,p)<45));
 const inPlaza= p=> p[0]>2430&& p[0]<2495&&p[1]>3040&&p[1]<3135;
 // Bins only limit the search. Keep the same point set and exact
 // projected distance; include every bin the .31 m search can intersect.
 const pavedBins=new Map(),sampleCell=1.5,pavedKey=(i,j)=>i+':'+j;
 for(const p of sanMarcos.parkSamples){
  const k=pavedKey(Math.floor(p[0]/sampleCell),Math.floor(p[1]/sampleCell));
  let row=pavedBins.get(k);if(!row)pavedBins.set(k,row=[]);row.push(p);
 }
 function nearMainPaving(q){
  const [x,z]=q,r=.31;
  const x0=Math.floor((x-r)/sampleCell),x1=Math.floor((x+r)/sampleCell);
  const z0=Math.floor((z-r)/sampleCell),z1=Math.floor((z+r)/sampleCell);
  for(let i=x0;i<=x1;i++)for(let j=z0;j<=z1;j++){
   const row=pavedBins.get(pavedKey(i,j));if(row?.some(p=>projected(p,q)<r))return true;
  }
  return false;
 }
 const inset=(q,P)=>P.some((a,i)=>{const b=P[(i+1)%P.length],v=b.map((x,j)=>x-a[j]);const s=clampN(v.reduce((t,x,j)=>t+x*(q[j]-a[j]),0)/(v[0]*v[0]+v[1]*v[1]||1),0,1);return projected(q,mix(a,b,s))<.55;});
 const fast391=mobileLite&&mobileStream&&globalThis.__RIVAS_QUERY_BASELINE391__!==true,verify391=fast391&&globalThis.__RIVAS_QUERY_PROOF391__===true;
 const rows391=fast391?local.map(P=>{const x=P.map(q=>q[0]),z=P.map(q=>q[1]);return {P,l:Math.min(...x)-.550001,r:Math.max(...x)+.550001,t:Math.min(...z)-.550001,b:Math.max(...z)+.550001};}):[];
 const count391={queries:0,candidates:0,baselineCandidates:0,checked:0};
 function blocked391(q){count391.queries++;count391.baselineCandidates+=local.length;const [x,z]=q;
  const result=rows391.some(r=>{if(x<r.l||x>r.r||z<r.t||z>r.b)return false;count391.candidates++;return fundInside(x,z,r.P)||inset(q,r.P);});
  if(verify391){count391.checked++;if(result!==local.some(P=>fundInside(x,z,P)||inset(q,P)))throw Error('Consistorial query differs');}return result;
 }
 const safe=q=>inPlaza(q)&&!curbGrid.carriageway(...q)&&!outsideCut(...q)&&!(fast391?blocked391(q):local.some(P=>fundInside(...q,P)||inset(q,P)))&&!nearMainPaving(q);
 let area=0;
 function sub(A,B,C,k=0){
  const u=mix(A,B,.5),v=mix(B,C,.5),w=mix(C,A,.5);
  if(k<6&&Math.max(projected(A,B),projected(B,C),projected(C,A))>.73){sub(A,u,w,k+1);sub(u,B,v,k+1);sub(w,v,C,k+1);sub(u,v,w,k+1);return;}
  const M=A.map((x,i)=>(x+B[i]+C[i])/3);
  if(![A,B,C,u,v,w,M].every(safe))return;
  const s=(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0]);
  area+=Math.abs(s)*.5;if(collectSamples395){sample.push(M);}else skippedSample395("casa_consistorial");
  tri('asphalt',...(s<0?[A,B,C]:[A,C,B]).map(p=>V(p,heightAt(...p)+.082)));
 }
 performance.mark("queries391-casa-start");for(const t of T.ShapeUtils.triangulateShape(join.map(p=>new T.Vector2(...p)),[]))sub(...t.map(i=>join[i]));performance.mark("queries391-casa-end");if(mobileStream)globalThis.__RIVAS_CASA391__=count391;
 const meshes={};
 for(const [key,pts] of pieces){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({color:colors[key],roughness:.88,side:T.DoubleSide});
  if(key==='roof'||key==='asphalt'||key==='ochre'){
   const basis=key==='ochre'?'vec2(dot(cc.xz,vec2(.917,.399))+dot(cc.xz,vec2(-.399,.917)),cc.y)/vec2(.27,.073)':
      key==='roof'?'vec2(dot(cc.xz,vec2(.917,.399)),dot(cc.xz,vec2(-.399,.917)))/vec2(.225,.43)':
       'vec2(dot(cc.xz,vec2(.916,.401)),dot(cc.xz,vec2(-.401,.916)))/vec2(.56,.49)';
   mat.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 cc;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncc=position;');
    s.fragmentShader='varying vec3 cc;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     vec2 grid=${basis};grid.x+=.5*mod(floor(grid.y),2.);float g=max(abs(fract(grid.x)-.5),abs(fract(grid.y)-.5));
     float aa=1.-smoothstep(.15,.80,max(length(dFdx(grid)),length(dFdy(grid))));diffuseColor.rgb*=1.-aa*.19*smoothstep(.43,.50,g);`);
   };mat.customProgramCacheKey=()=> 'casa-consistorial-'+key;
  }
  const m=new T.Mesh(g,mat);m.name='Casa Consistorial · '+key;m.castShadow=key!=='asphalt';m.receiveShadow=true;scene.add(m);meshes[key]=m;
 }
 return {O,front,footprints,meshes,area,sample,safe};
})();
