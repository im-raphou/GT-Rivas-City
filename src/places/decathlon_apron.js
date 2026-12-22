/* Local PNOA trace: public apron, paved activity areas and planter of Decathlon.
   Projection onto existing terrain faces; nothing here changes collision or routes. */
const decathlonApron=(()=>{
 const [E,N,a,b,c,d]=CITYWIDE.georef,det=a*d-b*c;
 const img=(x,y)=>{const u=455010+x*180/931-E,v=4465110-y*145/750-N;return [(u*d-v*c)/det,(v*a-u*b)/det];};
 const polys=[
  ['entry',[[206,103],[253,63],[279,69],[358,144],[418,206],[479,271],[417,316]],0xa8aaa3,.046],
  ['mint',[[210,105],[251,72],[275,75],[353,151],[361,166],[314,208],[293,200]],0x77b9ab,.065],
  ['plant',[[401,331],[449,280],[487,309],[429,363]],0x5b6d50,.061],
  ['slab',[[426,373],[487,313],[550,374],[490,429]],0xb3b6ac,.059],
  ['court',[[498,425],[546,369],[680,505],[666,519],[609,572],[598,548]],0xb5816a,.061],
  ['walk',[[482,276],[491,266],[697,487],[689,499]],0xbbb8ac,.043],
 ];
 const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 const box=q=>[Math.min(...q.map(p=>p[0])),Math.min(...q.map(p=>p[1])),Math.max(...q.map(p=>p[0])),Math.max(...q.map(p=>p[1]))];
 const overlap=(a,b)=>a[0]<=b[2]&&a[2]>=b[0]&&a[1]<=b[3]&&a[3]>=b[1];
 const qAll=polys.flatMap(p=>p[1].map(q=>img(...q))),bounds=box(qAll),triangles=surveyTerrain(bounds);
 const H=({q:[a,b,c],D},p)=>a[2]+(b[2]-a[2])*cross(a,p,c)/D+(c[2]-a[2])*cross(a,b,p)/D;
 function cut(poly,t){
  for(let i=0;i<3;i++){
   const k=[],a=t.q[i],b=t.q[(i+1)%3];if(!poly.length)break;
   let p=poly.at(-1),d=cross(a,b,p)*Math.sign(t.D);
   for(const s of poly){const e=cross(a,b,s)*Math.sign(t.D);
    if((d>=0)!==(e>=0))k.push([p[0]+(s[0]-p[0])*d/(d-e),p[1]+(s[1]-p[1])*d/(d-e)]);
    if(e>=0)k.push(s);p=s;d=e;
   }
   poly=k;
  }
  return poly;
 }
 const meshes={},measures={},samples={};
 function lay(k,items,col,lift){
  const P=[];measures[k]=0;samples[k]=[];
  for(const q of items)for(const i of T.ShapeUtils.triangulateShape(q.map(p=>new T.Vector2(...p)),[])){
   const a=i.map(n=>q[n]),bb=box(a);
   for(const t of triangles.query(bb)){
    if(!overlap(bb,t.B))continue;
    const c=cut(a,t);
    for(let i=1;i<c.length-1;i++){
     const v=[c[0],c[i],c[i+1]],A=Math.abs(cross(...v))*.5;if(A<1e-6)continue;
     measures[k]+=A;const z=v.map(p=>[p[0],H(t,p)+lift,p[1]]);
     for(const p of z)P.push(...p);
     samples[k].push(z[0].map((p,i)=>(p+z[1][i]+z[2][i])/3));
    }
   }
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({color:col,side:T.DoubleSide,roughness:.98});
  const m=new T.Mesh(geo,mat);m.name='Futura Decathlon · '+k;m.receiveShadow=true;scene.add(m);meshes[k]=m;
 }
 for(const [k,q,c,y] of polys)lay(k,[q.map(p=>img(...p))],c,y);
 const outline=[[504,430],[548,381],[666,505],[611,555]],M=(p,q)=>p.map((x,i)=>(x+q[i])*.5);
 const lines=[...outline.map((p,i)=>[p,outline[(i+1)%4]]),[M(outline[3],outline[0]),M(outline[1],outline[2])]];
 lay('paint',lines.map(([p,q])=>{const dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy),x=-dy/l*.28,y=dx/l*.28;
  return [[p[0]+x,p[1]+y],[q[0]+x,q[1]+y],[q[0]-x,q[1]-y],[p[0]-x,p[1]-y]].map(p=>img(...p));
 }),0xd9cdb5,.077);
 return {meshes,measures,samples,approach:[[384,159],[422,197],[470,248],[495,273],[542,324],[598,382],[656,443],[702,490]].map(p=>img(...p))};
})();
