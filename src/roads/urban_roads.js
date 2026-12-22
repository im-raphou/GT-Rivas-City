/* Vector carriageways in the browser prototype.
   Map centerlines and mapped widths are the same source as navigation; not a legal lane survey. */
const urbanRoads=(()=>{
 const driveTypes=new Set(['motorway','motorway_link','primary','primary_link','secondary','secondary_link','tertiary','tertiary_link','residential','service','unclassified','living_street']);
 const isDrive=c=>driveTypes.has(c);
 const key=p=>p[0].toFixed(2)+':'+p[1].toFixed(2);
 const edgeKey=(a,b)=>{const u=key(a),v=key(b);return u<v?u+'|'+v:v+'|'+u;};
 const rounds=cityRoundabouts.network, bins=new Map(), sampleNodes=new Map(), existing=new Map(), seen=new Set(), M=180;
 let ways=0,metres=0,joins=0,marks=0,skips=0,triangles=0,foundRings=0;
 function setNode(a,b,data){
  const k=key(a),list=sampleNodes.get(k)||[];
  if(!list.some(o=>projected(o.b,b)<.39)){list.push({a,b,data});sampleNodes.set(k,list);}
 }
 for(const [q,w,c,one,n,surface,round] of D.coreRoadSurvey?.roads||[]){
  if(!isDrive(c))continue;
  for(let i=1;i<q.length;i++)existing.set(edgeKey(q[i-1],q[i]),{w,c,one,n,surface,round});
 }
 const rows=[];
 const tags=new Map(EXPANSION.r.map((r,i)=>[r,EXPANSION.rTags[i]]));
 for(const row of D.r){
  const [q,w,c]=row,tag=tags.get(row);if(tag&&outerBridges.omit(q,tag[0]))continue;
  if(tag?.[0]==='30111327')continue;
  if((c.startsWith('motorway')&&!tag)||!isDrive(c)||q.length<2||gradeSig(q)||metroBridges.hasPaint(q)||futuraViaduct.omit(q)||entry17.omit(q))continue;
  const segs=[];
  for(let i=1;i<q.length;i++){
   const k=edgeKey(q[i-1],q[i]),L=projected(q[i-1],q[i]);
   if(L<.10||seen.has(k)){segs.push(null);continue;}
   seen.add(k);
   const detail=existing.get(k),a=q[i-1],b=q[i],w0=detail?.w||w;
   const o={i,a,b,L,w:w0,c,one:detail?.one??(tag?tag[3]==='yes':false),n:detail?.n||0,surface:detail?.surface||tag?.[4],outer:!!tag,osm:tag?.[0]};
   segs.push(o);
  }
  if(segs.some(Boolean)){rows.push(segs);ways++;}
 }
 for(const segs of rows)for(const d of segs)if(d){setNode(d.a,d.b,d);setNode(d.b,d.a,d);}
 function color(d){
  if(d.surface==='paving_stones'||d.c==='living_street')return 'pavers';
  if(d.surface==='gravel'||d.surface==='unpaved'||d.surface==='compacted'||d.surface==='ground'||d.surface==='dirt')return 'gravel';
  if(d.surface==='concrete')return 'concrete';
  return d.c==='service'?'service':'asphalt';
 }
 function coords(q){return Math.floor(q[0]/M)+':'+Math.floor(q[2]/M);}
 function backstop(x,z){
  if(puebloLevels.ownsGround(x,z))return true;
  if(x>left&&x<right&&z>top&&z<bottom){
   // For the west portal use the exact same per-pixel aperture as the terrain.
   // Whole-quad omission here cuts a sawtooth in the through lane.
   if((!(x>-59&&x<-30&&z>-65&&z<-31)&&parking.isCut(x,z,.02))||mallCourtyard.contains(x,z,.03)||outsideCut(x,z)||noCarStair(x,z,0))return true;
   // Main motorway and dedicated ramp/roundabout meshes take precedence.
   if(x<-105&&x>-440&&z>-32&&z<198&&nearCorridors(x,z,-.11).length)return true;
   if(nearCorridors(x,z,-.13).some(([C])=>C.type==='motor'))return true;
   return false;
  }
  return true;
 }
 // The rendered terrain uses a different triangulation from heightAt. At Regenta, Clarín and the avenue by Rivas Centro,
 // project the paved polygons onto the actual visible triangles, keeping 2.6 cm
 // clearance. The DEM, terrain triangles, road edges and physics stay unchanged.
 const drapeBoxes=[[-755,-832,-552,-625],[-530,-754,-421,-638],[-176,-164,-13,28],[592,-1015,730,-805],[2378,2738,2600,3020],[-162,-1672,207,-1312],[-135,-2260,366,-1770],[1310,-2030,1665,-1720],[-675,-1015,-466,-540]], grid=10, groundCells=new Map();
 const cross=(a,b,p)=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);
 const box=(ps)=>[Math.min(...ps.map(p=>p[0])),Math.min(...ps.map(p=>p[1])),Math.max(...ps.map(p=>p[0])),Math.max(...ps.map(p=>p[1]))];
 const intersects=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
 const at=(a,cb)=>{for(let x=Math.floor(a[0]/grid);x<=Math.floor(a[2]/grid);x++)for(let z=Math.floor(a[1]/grid);z<=Math.floor(a[3]/grid);z++)cb(x+':'+z);};
 for(const m of scene.children){
  if(m.name!=='CORE TERRAIN'&&m.name!=='EXPANDED TERRAIN')continue;
  const g=m.geometry,v=g.attributes.position,j=g.index;
  g.computeBoundingBox();const {min,max}=g.boundingBox;
  if(!drapeBoxes.some(rect=>intersects(rect,[min.x,min.z,max.x,max.z])))continue;
  for(let i=0;i<(j?.count??v.count);i+=3){
   const pts=[i,i+1,i+2].map(k=>{const s=j?j.getX(k):k;return [v.getX(s),v.getZ(s),v.getY(s)];});
   const bounds=box(pts);if(!drapeBoxes.some(rect=>intersects(rect,bounds)))continue;
   const [a,b,c]=pts,det=cross(a,b,c);if(Math.abs(det)<1e-8)continue;
   const tri={a,b,c,det,bounds};
   at(bounds,k=>{if(!groundCells.has(k))groundCells.set(k,[]);groundCells.get(k).push(tri);});
  }
 }
 function clipGround(poly,{a,b,c,det}){
  for(const [u,v] of [[a,b],[b,c],[c,a]]){
   const next=[];if(!poly.length)break;
   let p=poly.at(-1),d=cross(u,v,p)*Math.sign(det);
   for(const q of poly){
    const e=cross(u,v,q)*Math.sign(det);
    if((d>=0)!==(e>=0))next.push(fundMix(p,q,d/(d-e)));
    if(e>=0)next.push(q);
    p=q;d=e;
   }
   poly=next;
  }
  return poly;
 }
 let drapedTriangles=0;
 function roadTriangle(c,verts,y){
  const [a,b,d]=verts,l=Math.min(a[0],b[0],d[0]),r=Math.max(a[0],b[0],d[0]),
    t=Math.min(a[2],b[2],d[2]),h=Math.max(a[2],b[2],d[2]);
  let drape=false;
  for(const [x,z,u,v] of drapeBoxes)if(l>=x&&r<=u&&t>=z&&h<=v){drape=true;break;}
  if(!drape){add(c,a,b,d);return;}
  const ps=[[a[0],a[2]],[b[0],b[2]],[d[0],d[2]]],bounds=[l,t,r,h];
  const touched=new Set();at(bounds,k=>{for(const t of groundCells.get(k)||[])if(intersects(bounds,t.bounds))touched.add(t);});
  let covered=0,result=[];
  for(const t of touched){
   const clipped=clipGround(ps,t);if(clipped.length<3)continue;
   const {a,b,c:k,det}=t;
   const project=p=>[p[0],a[2]+(b[2]-a[2])*cross(a,p,k)/det+(k[2]-a[2])*cross(a,b,p)/det+y,p[1]];
   for(let i=1;i<clipped.length-1;i++){
    const area=Math.abs(cross(clipped[0],clipped[i],clipped[i+1]));
    if(area>1e-8){covered+=area;result.push([clipped[0],clipped[i],clipped[i+1]].map(project));}
   }
  }
  // An unsupported patch must keep its original polygon, not leave a hole.
  if(!result.length||Math.abs(covered-Math.abs(cross(...ps)))>.001){add(c,...verts);return;}
  for(const item of result)add(c,...item);
  drapedTriangles+=result.length;
 }
 function point(p,y){return [p[0],heightAt(...p)+y,p[1]];}
 function add(c,a,b,d,count=true){
  const k=coords(a)+':'+c,v=bins.get(k)||{c,verts:[]};
  v.verts.push(...a,...b,...d);bins.set(k,v);
  if(count)triangles++;
 }
 function quad(c,a,b,d,e,y){
  const P=point(a,y),Q=point(b,y),R=point(d,y),S=point(e,y);
  roadTriangle(c,[P,Q,R],y);roadTriangle(c,[P,R,S],y);
 }
 const direction=(a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1;return [dx/L,dz/L];};
 const side=(p,v,w)=>[p[0]-v[1]*w,p[1]+v[0]*w];
 function edgeAt(A,B,C,h,s){
  if(!C)return side(A,direction(A,B),h*s);
  const a=direction(C,A),b=direction(A,B),den=Math.max(.35,1+a[0]*b[0]+a[1]*b[1]);
  const m=[-(a[1]+b[1])*s*h/den,(a[0]+b[0])*s*h/den],L=Math.hypot(...m),f=Math.min(1,h*1.72/(L||1));
  return [A[0]+m[0]*f,A[1]+m[1]*f];
 }
 // Test endpoint eligibility once per source edge, not every paved slice.
 // Preserve the exact radius tests and their tolerances, including mask counts.
 const ringRows=rounds.map(r=>({centre:[r.x,r.z],radius:r.centreline}));
 function edgeRings(a,b){
  const out=[];
  for(const rr of ringRows){
   const {centre:[x,z],radius}=rr,max=radius+1.9;
   if(Math.abs(x-a[0])>=max||Math.abs(z-a[1])>=max||
      Math.abs(projected(rr.centre,a)-radius)>=1.9)continue;
   if(Math.abs(projected(rr.centre,b)-radius)<1.9)out.push(rr);
  }
  return out;
 }
 function overlaps(candidates,m){
  return candidates.some(r=>Math.abs(projected(r.centre,m)-r.radius)<.42);
 }

 for(const segs of rows)for(let i=0;i<segs.length;i++){
  const d=segs[i];if(!d)continue;
  const {a,b,L,w}=d,c=color(d),h=w*.5-.045,nearRings=edgeRings(a,b);
  const sa=segs[i-1]?.a,sb=segs[i+1]?.b;
  const A0=edgeAt(a,b,sa,h,1),B0=edgeAt(a,b,sa,h,-1),
        A1=edgeAt(b,a,sb,h,-1),B1=edgeAt(b,a,sb,h,1);
  // Add small section bins; preserve mapped branches without stacking a UV-painted duplicate.
  const n=Math.ceil(L/(d.outer?3.8:2.55)),crossN=Math.max(2,Math.ceil(w/(d.outer?4.05:2.9)));
  const A=t=>fundMix(A0,A1,t),B=t=>fundMix(B0,B1,t);
  const f=(t,u)=>fundMix(A(t),B(t),u);
  const y=.023+(c==='service'?.001:c==='asphalt'?.003:.004);
  for(let j=0;j<n;j++){
   const t=j/n,v=(j+1)/n,md=(t+v)*.50,mid=f(md,.50);
   const ringMask=overlaps(nearRings,mid);
   if(backstop(...mid)||(d.osm&&outerBridges.mask(...mid,d.osm))||ringMask){skips++;if(ringMask)foundRings++;continue;}
   metres+=L/n;
   for(let k=0;k<crossN;k++){
    const l=k/crossN,r=(k+1)/crossN,mc=f(md,(l+r)*.5);
    if(k>0&&k<crossN-1||!backstop(...mc))quad(c,f(t,l),f(v,l),f(v,r),f(t,r),y);
   }
  }
  const both=d.n>=2?Math.min(d.n,5):(!d.one&&w>=7&&['primary','secondary','tertiary'].includes(d.c)?2:0);
  if(both<2||L<5)continue;
  const offA=(sampleNodes.get(key(a))?.length||0)>2?Math.min(5,L*.3):.45;
  const offB=(sampleNodes.get(key(b))?.length||0)>2?Math.min(5,L*.3):.45;
  for(let j=1;j<both;j++){
   const u=j/both,dw=.073/w;
   for(let s=offA;s+1.6<L-offB;s+=7.0){
    const t=s/L,v=(s+Math.min(2.5,L-s-offB))/L,md=(t+v)*.5,mid=f(md,u);
    if(backstop(...mid)||(d.osm&&outerBridges.mask(...mid,d.osm))||overlaps(nearRings,mid))continue;
    quad('paint',f(t,u-dw),f(v,u-dw),f(v,u+dw),f(t,u+dw),.041);marks++;
   }
  }
 }
 // Fill only true branch nodes (3 or more unique outgoing vectors). Edges
 // connecting as a simple bend are already mitred by their source polyline.
 for(const arms of sampleNodes.values()){
  if(arms.length<2)continue;
  const p=arms[0].a;
  if(backstop(...p)||rounds.some(r=>projected([r.x,r.z],p)<r.centreline+1.3))continue;
  const rays=arms.map(o=>({u:direction(p,o.b),d:o.data}));
  const angled=Math.min(...rays.slice(1).map(o=>rays[0].u[0]*o.u[0]+rays[0].u[1]*o.u[1]))>-.996;
  if(arms.length===2&&!angled&&Math.abs(arms[0].data.w-arms[1].data.w)<.20)continue;
  let outer=rays.flatMap(({u,d})=>{
   const wm=d.w*.5-.045,q=[p[0]+u[0]*.37,p[1]+u[1]*.37];
   return [side(q,u,wm),side(q,u,-wm)];
  });
  outer=outer.sort((a,b)=>Math.atan2(a[1]-p[1],a[0]-p[0])-Math.atan2(b[1]-p[1],b[0]-p[0]));
  const c=arms.some(o=>color(o.data)==='asphalt')?'asphalt':color(arms[0].data),C=point(p,.025);
  for(let i=0;i<outer.length;i++)roadTriangle(c,[C,point(outer[i],.025),point(outer[(i+1)%outer.length],.025)],.025);joins++;
 }
 // Tuck the surveyed local aprons over the matching draped centreline
 // finish. No edges are added to the navigation graph.
 let apronTriangles=0;
 for(const {q} of bohemiosAprons.polygons) {
  for(const idx of T.ShapeUtils.triangulateShape(q.map(p=>new T.Vector2(...p)),[])){
   const v=idx.map(i=>q[i]);
   if(cross(...v)>0)[v[1],v[2]]=[v[2],v[1]];
   roadTriangle('asphalt',v.map(p=>point(p,.049)),.049);apronTriangles++;
  }
 }
 const colors={asphalt:urbanAsphaltColor,service:0x686b6e,gravel:0xa69b82,pavers:0x90897f,concrete:0x797e7a,paint:0xd9d8c6},materials=new Map();
 function material(kind){
  if(materials.has(kind))return materials.get(kind);
  const m=mat(colors[kind]).clone();
  if(kind!=='paint'){
   m.onBeforeCompile=makeRoadFinish(kind);
   m.customProgramCacheKey=()=> 'rivas-solid-road-'+kind;
  }
  const roadShader=m.onBeforeCompile;
  m.onBeforeCompile=shader=>{
   roadShader.call(m,shader);
   shader.uniforms.streetParkingMask={value:parkingMask};
   shader.uniforms.streetParkingBox={value:parkingCutBox};
   shader.vertexShader='varying vec2 streetXZ;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nstreetXZ=position.xz;');
   shader.fragmentShader='varying vec2 streetXZ; uniform sampler2D streetParkingMask; uniform vec4 streetParkingBox;\n'+shader.fragmentShader
    .replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
     if(streetXZ.x>-59.&&streetXZ.x<-30.&&streetXZ.y>-65.&&streetXZ.y<-31.){
      vec2 uvPark=(streetXZ-streetParkingBox.xy)/streetParkingBox.zw;
      if(texture2D(streetParkingMask,vec2(uvPark.x,1.-uvPark.y)).r>.50) discard;
     }`);
  };
  if(kind==='paint'){
   const withParking=m.onBeforeCompile;
   m.onBeforeCompile=shader=>{
    withParking(shader);
    shader.uniforms.juanPaintAxis={value:new T.Vector4(...metroBridges.juanMask)};
    shader.uniforms.juanPaintLength={value:metroBridges.juanLength};
    shader.fragmentShader='uniform vec4 juanPaintAxis; uniform float juanPaintLength;\n'+shader.fragmentShader
     .replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
      vec2 jgp=streetXZ-juanPaintAxis.xy;
      float juanAlong=dot(jgp,juanPaintAxis.zw);
      float juanSide=dot(jgp,vec2(-juanPaintAxis.w,juanPaintAxis.z));
      if(juanAlong>0.&&juanAlong<juanPaintLength&&abs(juanSide)<.45)discard;`);
   };
  }
  m.customProgramCacheKey=()=> 'rivas-solid-road-west-portal-'+kind;
  materials.set(kind,m);return m;
 }
 for(const {c,verts} of bins.values()){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.computeVertexNormals();g.computeBoundingSphere();
  const mesh=new T.Mesh(g,material(c));mesh.name='DRIVABLE '+c;mesh.receiveShadow=true;scene.add(mesh);
 }
 return {ways,metres:Math.round(metres),joins,marks,skips,foundRings,triangles,drapedTriangles,apronTriangles,tiles:bins.size};
})();
