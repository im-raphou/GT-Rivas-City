/* Parallel parking shoulder treatments from public orthophoto, no route,
   crossing, parking-bay count, physical terrain or collision change. */
const covibarParking=(()=>{
 const {strips,axes}=covibarParkingData;
 const bounds=surveyBounds(strips.flatMap(p=>p[0])),terrain=surveyTerrain(bounds),within=q=>surveyIntersects783(bounds,q);
 const roads=D.r.filter(([q,w,k])=>within(q)&&/^(motorway|trunk|primary|secondary|tertiary|unclassified|residential|service|living_street|cycleway|motorway_link|primary_link|secondary_link|tertiary_link)$/.test(k));
 const axisMask=surveyWayMask(roads.map(([q,w,k])=>[q,k==='cycleway'?w*.5+.12:Math.max(.4,w*.5-.19)]));
 const footways=D.r.filter(([q,w,k])=>within(q)&&/^(footway|pedestrian|path|steps)$/.test(k));
 const footMask=surveyWayMask(footways.map(([q,w])=>[q,w*.5+.10]));
 const inRings=(x,z,rings)=>inside(x,z,rings[0])&&!rings.slice(1).some(q=>inside(x,z,q));
 const prior=Object.values(covibarEntorno.features).flat();
 const priorGrid=surveyGrid(10);
 for(const q of prior)priorGrid.add(surveyBounds(q[0]),q);
 const safe=(x,z)=>!axisMask(x,z)&&!footMask(x,z)&&!curbGrid.rise(x,z)&&clear(x,z,true)&&!outsideCut(x,z)&&
   !priorGrid.at(x,z).some(q=>inRings(x,z,q))&&!covibarEntorno.trees.some(p=>Math.hypot(p.x-x,p.z-z)<.55);
 const X=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 const mid=(a,b,t=.5)=>[mixR(a[0],b[0],t),mixR(a[1],b[1],t)];
 const H=({q:[a,b,c],D},p)=>a[2]+((b[2]-a[2])*X(a,p,c)+(c[2]-a[2])*X(a,b,p))/D;
 function cut(poly,t){
  for(let i=0;i<3&&poly.length;i++){
   const k=[],a=t.q[i],b=t.q[(i+1)%3];let p=poly.at(-1),d=X(a,b,p)*Math.sign(t.D);
   for(const s of poly){const e=X(a,b,s)*Math.sign(t.D);if((d>=0)!==(e>=0))k.push(mid(p,s,d/(d-e)));if(e>=0)k.push(s);p=s;d=e;}
   poly=k;
  }
  return poly;
 }
 let area=0;const verts=[],samples=[];
 function lay(a,b,c,t,depth=0,known=null){
  const A=Math.abs(X(a,b,c))*.5;if(A<.0005)return;
  const u=mid(a,b),v=mid(b,c),w=mid(c,a),p=mid(u,c,1/3);
  const tests=known?[...known,safe(...u),safe(...v),safe(...w),safe(...p)]:[a,b,c,u,v,w,p].map(q=>safe(...q));
  if(!tests.every(Boolean)||Math.max(projected(a,b),projected(b,c),projected(c,a))>3){
   if(depth>=7||(!tests.some(Boolean)&&depth>=2))return;
   lay(a,u,w,t,depth+1,[tests[0],tests[3],tests[5]]);lay(u,b,v,t,depth+1,[tests[3],tests[1],tests[4]]);lay(w,v,c,t,depth+1,[tests[5],tests[4],tests[2]]);lay(u,v,w,t,depth+1,[tests[3],tests[4],tests[5]]);return;
  }
  const y=q=>H(t,q)+.038;
  const ya=y(a),yb=y(b),yc=y(c);
  if(X(a,b,c)>0)verts.push(a[0],ya,a[1],c[0],yc,c[1],b[0],yb,b[1]);else verts.push(a[0],ya,a[1],b[0],yb,b[1],c[0],yc,c[1]);
  area+=A;if(collectSamples395){samples.push([p[0],(ya+yb+yc)/3,p[1],A]);}else skippedSample395("covibar_aparcamiento");
 }
 for(const rings of strips){
  const points=rings.flat(),Tris=T.ShapeUtils.triangulateShape(rings[0].map(p=>new T.Vector2(...p)),rings.slice(1).map(q=>q.map(p=>new T.Vector2(...p))));
  for(const t of Tris){
   const Q=t.map(i=>points[i]),box=surveyBounds(Q);
   for(const tri of terrain.query(box)){
    const C=cut(Q,tri);for(let i=1;i<C.length-1;i++)lay(C[0],C[i],C[i+1],tri);
   }
  }
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.computeVertexNormals();
 const mat=new T.MeshStandardMaterial({color:urbanAsphaltColor,roughness:.985});mat.onBeforeCompile=makeRoadFinish('asphalt');mat.customProgramCacheKey=()=> 'covibar138-asphalt';
 const mesh=new T.Mesh(geo,mat);mesh.name='Covibar · aparcamiento paralelo';mesh.receiveShadow=true;scene.add(mesh);
 return {mesh,samples,area,strips,axes,bounds,safe,axisMask,footMask};
})();
