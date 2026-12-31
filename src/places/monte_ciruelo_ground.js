/* Tiled exterior passage interpreted from IGN PNOA and the municipal facade
   photo. No new access, walks, collision or height rule. */
const cirueloWalk=(()=>{
 if(!cirueloFront)return null;
 if(publicPlaces400){const r=globalThis.__RIVAS_GREEN_MANIFEST__.records.find(r=>r.key==='cirueloWalk400'),g=greenStream363.group('cirueloWalk400',{features:[]},'Monte Ciruelo · pavimento');return {...r.detail,mesh:g.meshes[''],samples:[]};}

 const [E,N,a,b,c,d]=CITYWIDE.georef,det=a*d-b*c;
 const img=(u,v)=>{const x=453443+u/6-E,y=4468131-v/6-N;return [(x*d-y*c)/det,(y*a-x*b)/det];};
 const strip=[[470,359],[485,354],[452,518],[447,519],[428,623],[419,646],[404,642],
  [413,593],[427,532],[428,504],[444,428]].map(([u,v])=>img(u,v));
 // Small forecourt on the same shaded side; stop before the mapped diagonal path.
 const apron=[[428,465],[427,503],[409,542],[383,558],[357,544],[374,512],[396,479]].map(([u,v])=>img(u,v));
 const ids=[1357,372,409],roads=surveyWayMask(ids.map(i=>D.r[i]).map(([q,w])=>[q,w*.5+.12]));
 const bounds=[-25,-755,49,-676],solids=surveyFootprints(D.b.map(b=>b[0]).filter(q=>surveyIntersects783(bounds,q)));
 const ok=(x,z)=>!solids(x,z)&&!roads(x,z)&&!curbGrid.surfaceBlocked(x,z)&&!outsideCut(x,z);
 const positions=[],samples=[],polys=[strip,apron];let area=0;
 const mix=(p,q)=>[(p[0]+q[0])*.5,(p[1]+q[1])*.5];
 function cut(a,b,c,depth,index){
  const u=mix(a,b),v=mix(b,c),w=mix(c,a);
  if(depth<7&&Math.max(projected(a,b),projected(b,c),projected(c,a))>1.08){
   cut(a,u,w,depth+1,index);cut(u,b,v,depth+1,index);cut(w,v,c,depth+1,index);cut(u,v,w,depth+1,index);return;
  }
  const m=[(a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3];
  if(![a,b,c,u,v,w,m].every(p=>ok(...p)&&(!index||!fundInside(...p,strip))))return;
  const cross=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  if(Math.abs(cross)<.00001)return;
  for(const [x,z] of cross<0?[a,b,c]:[a,c,b])positions.push(x,heightAt(x,z)+.086,z);
  area+=Math.abs(cross)*.5;if(collectSamples395){samples.push(m);}else skippedSample395("monte_ciruelo_ground");
 }
 polys.forEach((q,i)=>{
  for(const t of T.ShapeUtils.triangulateShape(q.map(([x,z])=>new T.Vector2(x,z)),[]))cut(...t.map(j=>q[j]),0,i);
 });
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.computeVertexNormals();
 const m=new T.MeshStandardMaterial({color:0xb6b0a2,roughness:.945});
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec2 tileCiruelo;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntileCiruelo=position.xz;');
  s.fragmentShader='varying vec2 tileCiruelo;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec2 p=mat2(.978,.208,-.208,.978)*tileCiruelo/.31;
  float crisp=1.-smoothstep(.10,.51,max(length(dFdx(p)),length(dFdy(p))));
  vec2 mortar=abs(fract(p)-.5);
  float pat=fract(sin(dot(floor(p),vec2(17.91,63.17)))*9871.515);
  diffuseColor.rgb*=1.-crisp*.22*smoothstep(.435,.499,max(mortar.x,mortar.y))+(pat-.5)*.084*crisp;
  `);
 };
 m.customProgramCacheKey=()=> 'ciruelo-stone-v127';
 const mesh=new T.Mesh(g,m);mesh.name='Monte Ciruelo · pavimento';mesh.receiveShadow=true;scene.add(mesh);
 return {mesh,samples,area,ok,polys,roads};
})();

/* IGN PNOA, same reference grid as the west passage. Render-only surfaces:
   the southern apron covers its two internal service traces in one finish.
   Main road, bike lane, navigation and collisions are not edited. */
const cirueloParking=(()=>{
 if(!cirueloWalk)return null;
 const [E,N,a,b,c,d]=CITYWIDE.georef,det=a*d-b*c;
 const img=(u,v)=>{const x=453443+u/6-E,y=4468131-v/6-N;return [(x*d-y*c)/det,(y*a-x*b)/det];};
 if(publicPlaces400){const r=globalThis.__RIVAS_GREEN_MANIFEST__.records.find(r=>r.key==='cirueloParking400'),g=greenStream363.group('cirueloParking400',{features:[]},'Monte Ciruelo · aparcamiento exterior');return {...r.detail,mesh:g.meshes[''],samples:[],img};}

 const rings=[
  [[388,779],[415,783],[473,799],[530,809],[585,825],[619,832],[643,829],[620,844],[567,862],[511,891],[465,920],[417,952],[363,992],[366,957],[365,924],[371,906],[374,864]],
  [[595,379],[634,368],[643,379],[648,415],[648,442],[627,472],[618,504],[605,534],[595,565],[587,605],[572,638],[555,633],[563,589],[572,550],[584,501]],
 ].map(q=>q.map(p=>img(...p)));
 const bounds=surveyBounds(rings.flat()),ways=[],apronWays=[];
 for(const [id,[q,w,type]] of D.r.entries())for(let i=1;i<q.length;i++){
  const p=[q[i-1],q[i]];
  if(surveyIntersects783([bounds[0]-12,bounds[1]-12,bounds[2]+12,bounds[3]+12],p))((id===373||id===1527)&&type==='service'?apronWays:ways).push([p,w*.5+.14]);
 }
 const roadMask=surveyWayMask(ways),apronAxis=surveyWayMask(apronWays),localBuildings=D.b.map(b=>b[0]).filter(q=>surveyIntersects783(bounds,q)),solids=surveyFootprints(localBuildings);
 const ok=(x,z)=>!roadMask(x,z)&&!solids(x,z)&&(!curbGrid.carriageway(x,z)||(apronAxis(x,z)&&fundInside(x,z,rings[0])))&&!curbGrid.rise(x,z)&&!outsideCut(x,z)&&!localBuildings.some(q=>nearEdge(x,z,q))&&!cirueloWalk.polys.some(q=>fundInside(x,z,q));
 const mix=(p,q)=>[(p[0]+q[0])*.5,(p[1]+q[1])*.5],vertices=[],colors=[],samples=[],areas=[0,0];
 const palette=[new T.Color(0xa6a39b),new T.Color(0x92918a)];
 // Render at a small separation from the underlying service-road asphalt
 // and continuous across its edges. No new solid or route is registered.
 function emit(a,b,c,level,zone){
  const u=mix(a,b),v=mix(b,c),w=mix(c,a);
  const mid=[(a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3];
  const size=Math.max(projected(a,b),projected(b,c),projected(c,a));
  const tests=[a,b,c,u,v,w,mid].map(p=>ok(...p));
  if(level>0&&size>.50&&(size>1.8||tests.some(p=>!p))){
   if(!tests.some(Boolean)&&size<1.8)return;
   for(const t of [[a,u,w],[u,b,v],[w,v,c],[u,v,w]])emit(...t,level-1,zone);
   return;
  }
  if(!tests.every(Boolean))return;
  const cross=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  if(Math.abs(cross)<.00001)return;
  for(const [x,z] of cross<0?[a,b,c]:[a,c,b]){
   vertices.push(x,heightAt(x,z)+.067,z);
   const p=palette[zone];colors.push(p.r,p.g,p.b);
  }
  if(collectSamples395){samples.push({x:mid[0],z:mid[1],zone});}else skippedSample395("monte_ciruelo_ground");areas[zone]+=Math.abs(cross)*.5;
 }
 for(const [zone,q] of rings.entries())for(const t of T.ShapeUtils.triangulateShape(q.map(([x,z])=>new T.Vector2(x,z)),[]))emit(...t.map(i=>q[i]),8,zone);
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.985});
 material.onBeforeCompile=makeRoadFinish('asphalt');material.customProgramCacheKey=()=> 'ciruelo-parking-asphalt';
 const mesh=new T.Mesh(g,material);mesh.name='Monte Ciruelo · aparcamiento exterior';mesh.receiveShadow=true;scene.add(mesh);
 return {mesh,samples,areas,rings,ok,img};
})();
