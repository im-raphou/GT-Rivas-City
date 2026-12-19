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
   if(parking.isCut(x,z,.02)||mallCourtyard.contains(x,z,.03)||outsideCut(x,z)||noCarStair(x,z,0))return true;
   // Main motorway and dedicated ramp/roundabout meshes take precedence.
   if(x<-105&&x>-440&&z>-32&&z<198&&nearCorridors(x,z,-.11).length)return true;
   if(nearCorridors(x,z,-.13).some(([C])=>C.type==='motor'))return true;
   return false;
  }
  return true;
 }
 function point(p,y){return [p[0],heightAt(...p)+y,p[1]];}
 function add(c,a,b,d,count=true){
  const k=coords(a)+':'+c,v=bins.get(k)||{c,verts:[]};
  v.verts.push(...a,...b,...d);bins.set(k,v);
  if(count)triangles++;
 }
 function quad(c,a,b,d,e,y){
  const P=point(a,y),Q=point(b,y),R=point(d,y),S=point(e,y);
  add(c,P,Q,R);add(c,P,R,S);
 }
 const direction=(a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1;return [dx/L,dz/L];};
 const side=(p,v,w)=>[p[0]-v[1]*w,p[1]+v[0]*w];
 function edgeAt(A,B,C,h,s){
  if(!C)return side(A,direction(A,B),h*s);
  const a=direction(C,A),b=direction(A,B),den=Math.max(.35,1+a[0]*b[0]+a[1]*b[1]);
  const m=[-(a[1]+b[1])*s*h/den,(a[0]+b[0])*s*h/den],L=Math.hypot(...m),f=Math.min(1,h*1.72/(L||1));
  return [A[0]+m[0]*f,A[1]+m[1]*f];
 }
 function overlaps(a,b,m){
  return rounds.some(r=>Math.abs(projected([r.x,r.z],m)-r.centreline)<.42 &&
   Math.abs(projected([r.x,r.z],a)-r.centreline)<1.9&&Math.abs(projected([r.x,r.z],b)-r.centreline)<1.9);
 }
 for(const segs of rows)for(let i=0;i<segs.length;i++){
  const d=segs[i];if(!d)continue;
  const {a,b,L,w}=d,dir=direction(a,b),c=color(d),dl=w*.5,h=dl-.045;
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
   if(backstop(...mid)||(d.osm&&outerBridges.mask(...mid,d.osm))||overlaps(a,b,mid)){skips++;if(overlaps(a,b,mid))foundRings++;continue;}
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
    if(backstop(...mid)||(d.osm&&outerBridges.mask(...mid,d.osm))||overlaps(a,b,mid))continue;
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
  for(let i=0;i<outer.length;i++)add(c,C,point(outer[i],.025),point(outer[(i+1)%outer.length],.025));joins++;
 }
 const colors={asphalt:0x555b64,service:0x686b6e,gravel:0xa69b82,pavers:0x90897f,concrete:0x797e7a,paint:0xd9d8c6},materials=new Map();
 function material(kind){
  if(materials.has(kind))return materials.get(kind);
  const m=mat(colors[kind]).clone();
  if(kind!=='paint'){
   m.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 asphaltPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nasphaltPos=position.xz;');
    shader.fragmentShader='varying vec2 asphaltPos;\nfloat roadHash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }\n'+shader.fragmentShader
     .replace('#include <color_fragment>',`#include <color_fragment>
      float aa=1.-smoothstep(.2,.8,max(length(dFdx(asphaltPos))*16.,length(dFdy(asphaltPos))*16.));
      float gr=mix(roadHash(floor(asphaltPos*26.)),roadHash(floor(asphaltPos*115.)),.33)-.5;
      float shade=sin(asphaltPos.x*.083+asphaltPos.y*.029)*sin(asphaltPos.y*.104-asphaltPos.x*.032);
      diffuseColor.rgb*=1.+aa*gr*.35+.032*shade;
      ${kind==='pavers'?'vec2 grout=abs(fract(asphaltPos/vec2(.34,.21))-.5);diffuseColor.rgb*=1.-aa*.22*smoothstep(.42,.49,max(grout.x,grout.y));':''}`);
   };
   m.customProgramCacheKey=()=> 'rivas-solid-road-'+kind;
  }
  materials.set(kind,m);return m;
 }
 for(const {c,verts} of bins.values()){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.computeVertexNormals();g.computeBoundingSphere();
  const mesh=new T.Mesh(g,material(c));mesh.name='DRIVABLE '+c;mesh.receiveShadow=true;scene.add(mesh);
 }
 return {ways,metres:Math.round(metres),joins,marks,skips,foundRings,triangles,tiles:bins.size};
})();
