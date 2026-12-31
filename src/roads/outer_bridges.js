/* M-823 / Cristo de Rivas. The two road decks follow OSM w31512036 and w31512013.
   Municipal 2024 reopening plan: existing M-823 → new west/east roundabouts →
   Enlace M-50 → Av. de la Democracia / Paseo de las Provincias. Phase published in
   May 2025 is used; unbuilt links are not rendered. Heights are IGN-based fits
   with separate lower paths, not a survey of the structures. */
const outerBridges=(()=>{
 const ref=new Map(EXPANSION.r.map((r,i)=>[EXPANSION.rTags[i]?.[0],r])), colliders=[],list=[];
 const way=id=>ref.get(id)?.[0];
 const norm=(a,b)=>{const x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z)||1;return {x:x/l,z:z/l,l};};
 const trim=(q,L)=>{const r=[q[0]];let left=L;for(let i=1;i<q.length;i++){const a=q[i-1],b=q[i],v=norm(a,b);if(left<=v.l){r.push([a[0]+left*v.x,a[1]+left*v.z]);return r;}r.push(b);left-=v.l;}return r;};
 function build(i,id,prevId,nextId,enterM,leaveM){
  const [A,B]=way(id),before=way(prevId),after=way(nextId),p=projected(before[0],A)<.1?before:before.slice().reverse(),q=projected(after[0],B)<.1?after:after.slice().reverse();
  const head=trim(p,enterM).reverse(),tail=trim(q,leaveM),chain=[...head,A===head.at(-1)?null:A,B,...tail.slice(1)].filter(Boolean);
  // q records share equal node coordinates but not object identity.
  const real=chain.filter((v,k)=>!k||projected(v,chain[k-1])>.015);
  const r=makeRoute({q:real,span:[A,B],width:i===0?10.24:9.88},'outerBridge'+i,true);
  Object.assign(r,{outerDeck:true,osm:id,adjacent:[prevId,nextId],baseWidth:i===0?8.50:8.30,name:i===0?'M-823 · paso sobre la M-50':'M-823 · puente oeste'});
  routeById[r.id]=r;list.push(r);
  const f=(t,y)=>[t,y];
  const ground=s=>{const p=planAt(r,s);return heightAt(p.x,p.z)+.052;};
  const H0=ground(0),H1=ground(r.total),T=r.end-r.start;
  // The actual lower M-50 lanes cross 37.08m and 62.98m into the east deck;
  // the existing operational link passes under it at 85.91m. Use three finite
  // clearance controls, not the old sinusoidal hump or an invented junction.
  const deck0=i===0?61.12:51.33,deck1=i===0?64.41:51.68;
  r.knots=i===0?[
   f(0,H0),f(r.start*.52,Math.max(ground(r.start*.52),59.47)),f(r.start,deck0),
   f(r.start+37.08,62.24),f(r.start+62.98,63.31),f(r.start+85.91,64.23),f(r.end,deck1),
   f(r.end+(r.total-r.end)*.43,Math.max(ground(r.end+(r.total-r.end)*.43),62.79)),f(r.total,H1)
  ]:[f(0,H0),f(r.start*.64,Math.max(ground(r.start*.64),50.86)),f(r.start,deck0),f(r.end,deck1),f(r.end+(r.total-r.end)*.45,Math.max(ground(r.end+(r.total-r.end)*.45),51.53)),f(r.total,H1)];
  r.knots=r.knots.map((v,k,a)=>{
   const m=(x,y)=>(y[1]-x[1])/Math.max(.001,y[0]-x[0]), l=k>0?m(a[k-1],v):0,rr=k+1<a.length?m(v,a[k+1]):0;
   return [...v,k===0||k===a.length-1?0:l*rr<=0?0:clampN(2*l*rr/(l+rr),-.075,.075)];
  });
  return r;
 }
 const shape=build(0,'31512036','1302890023','1302928893',77,79);
 build(1,'31512013','1302928894','1050793401',61,59);
 function center(r,d){
  const s=clampN(d,0,r.total),k=r.knots;let i=1;while(i+1<k.length&&k[i][0]<s)i++;
  const [a,y,m]=k[i-1],[b,z,n]=k[i],L=b-a,u=(s-a)/L,v=u*u,w=v*u;
  return (2*w-3*v+1)*y+(w-2*v+u)*m*L+(-2*w+3*v)*z+(w-v)*n*L;
 }
 function at(r,d,v=0){
  const s=clampN(d,0,r.total),p=planAt(r,s),p0=planAt(r,s-.60),p1=planAt(r,s+.60),u=norm([p0.x,p0.z],[p1.x,p1.z]);
  const x=p.x-u.z*v,z=p.z+u.x*v, ground=heightAt(x,z)+.043;
  const join=smoothN(Math.min(s,r.total-s)/8);
  const h=center(r,s)-.0105*Math.abs(v),y=mixR(ground,(s<r.start||s>r.end)?Math.max(ground,h):h,join)+(Math.abs(v)>r.baseWidth*.5?.075*join:0);
  return {...p,x,z,dx:u.x,dz:u.z,y,side:v,covered:false};
 }
 function entry(x,z,layer,currentY,radius,from){
  const is=typeof layer==='string'&&layer.startsWith('outerBridge');
  if(layer!=='ground'&&!is)return null;
  if(x<-128||x>759||z<-3650||z>-3405)return null;
  for(const r of is?[routeById[layer]]:list){
   if(!r)continue;
   const hit=nearestRoute(r,x,z),p=at(r,hit.s,hit.side),f=planAt(r,0),b=planAt(r,r.total);
   const p0=(x-f.x)*f.dx+(z-f.z)*f.dz,p1=(x-b.x)*b.dx+(z-b.z)*b.dz;
   const old=from||[x,z],vel=(x-old[0])*p.dx+(z-old[1])*p.dz;
   const outside=p0<-.075||p1>.075,wide=(radius>=.55?r.baseWidth:r.width)*.5;
   if(is&&outside){
    const y=heightAt(x,z)+curbGrid.rise(x,z);
    if(Math.abs(y-currentY)<.90)return {layer:'ground',y,hit:null};
    continue;
   }
   if(outside||hit.dist>wide-radius-.065)continue;
   if(is)return {layer:r.id,y:p.y,hit};
   if((hit.s<4.2&&vel>=-.01||hit.s>r.total-4.2&&vel<=.01)&&Math.abs(currentY-p.y)<.58)return {layer:r.id,y:p.y,hit};
  }
  return null;
 }
 const highSpeed=[
  [[-165.99,-3364.18],[-112.13,-3433.87],[-47.98,-3511.08],[22.56,-3591.54],[88.08,-3663.34],[272.41,-3847.86]],
  [[-163.29,-3358.95],[-105.93,-3436.10],[-47.96,-3502.02],[25.78,-3588.81],[97.98,-3665.47],[276.54,-3844.86]]
 ];
 const mats={ballast:0x848078,trackhead:0x989d99,tracktie:0x79756a,asphalt:0x454954,shoulder:0x777a72,concrete:0x96948a,steel:0x697a80,paint:0xe6e1d1,earth:0x9b8b6a};
 const g=Object.fromEntries(Object.keys(mats).map(k=>[k,[]]));
 const add=(k,p,q,r,s)=>g[k].push(...p,...q,...r,...p,...r,...s);
 const members=[];
 function beam(a,b,w,d){
  const p=new T.Vector3(...a),q=new T.Vector3(...b),v=q.clone().sub(p),L=v.length();
  members.push({p:p.lerp(q,.5),q:new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()),s:new T.Vector3(w,L,d)});
 }
 function vert(r,s,v=0,h=0){const p=at(r,s,v);return [p.x,p.y+h,p.z];}
 function distSeg(p,a,b){const u=norm(a,b),t=clampN((p[0]-a[0])*u.x+(p[1]-a[1])*u.z,0,u.l);return Math.hypot(p[0]-a[0]-t*u.x,p[1]-a[1]-t*u.z);}
 function deck(r){
  const N=Math.ceil(r.total/.88), W=r.baseWidth*.5,E=r.width*.5;
  const strip=(k,a,b,x,y,h=0)=>add(k,vert(r,a,x,h),vert(r,b,x,h),vert(r,b,y,h),vert(r,a,y,h));
  const wall=(k,a,b,x,h,v)=>add(k,vert(r,a,x,h),vert(r,b,x,h),vert(r,b,x,v),vert(r,a,x,v));
  for(let i=0;i<N;i++){
   const a=i*r.total/N,b=(i+1)*r.total/N,mid=(a+b)*.50;
   strip('asphalt',a,b,-W,W,.028);
   const physical=a>=r.start-.30&&b<=r.end+.30;
   if(physical)strip('concrete',a,b,-E,E,-.59);
   if(mid%8.2<3.75)strip('paint',a,b,-.058,.058,.053);
   for(const side of [-1,1]){
    strip('paint',a,b,side*(W-.19)-.054,side*(W-.19)+.054,.051);
    strip('shoulder',a,b,side*W,side*E,.031);
    if(physical)wall('concrete',a,b,side*E,-.58,.116);
    if(mid>r.start-16&&mid<r.end+16)wall('steel',a,b,side*(E-.105),.555,.72);
    if(physical)wall('steel',a,b,side*(E-.075),.81,.867);
    // Downsloped shoulder sides meet existing relief and do not fill under the bridge.
    if(!physical){
     const x=vert(r,a,side*E,.026),z=vert(r,b,side*E,.026);
     const da=.98+Math.min(3,Math.max(0,x[1]-heightAt(x[0],x[2]))*.72),db=.98+Math.min(3,Math.max(0,z[1]-heightAt(z[0],z[2]))*.72);
     const p=vert(r,a,side*(E+da)),q=vert(r,b,side*(E+db));p[1]=heightAt(p[0],p[2])-.035;q[1]=heightAt(q[0],q[2])-.035;
     add('earth',x,z,q,p);
    }
   }
  }
  for(const side of [-1,1])for(let s=Math.max(2,r.start-15);s<=Math.min(r.total-2,r.end+15);s+=2.79)
   beam(vert(r,s,side*(E-.14),.089),vert(r,s,side*(E-.14),s>=r.start&&s<=r.end?.88:.73),.061,.066);
  // Pillar locations are selected in the medians and never within any lower live roadway.
  const lower=EXPANSION.r.filter(([q,w,c],i)=>!(r.osm===EXPANSION.rTags[i]?.[0]||r.adjacent.includes(EXPANSION.rTags[i]?.[0]))&&
   ['motorway','motorway_link','secondary','unclassified','primary'].includes(c)&&
   q.some(p=>projected(p,r.q[Math.floor(r.q.length*.5)])<510));
  let supports=0;
  function support(s){
   const p=at(r,s),base=heightAt(p.x,p.z)-.13;
   if(p.y-base<1.6||r!==shape&&highSpeed.some(q=>q.slice(1).some((b,j)=>distSeg([p.x,p.z],q[j],b)<2.78))||lower.some(([q,w])=>q.slice(1).some((b,j)=>distSeg([p.x,p.z],q[j],b)<w*.5+1.24)))return false;
   const m=new T.Mesh(new T.BoxGeometry(1.43,p.y-.60-base,1.30),mat(0x9f9e96));m.position.set(p.x,(p.y-.60+base)/2,p.z);m.rotation.y=-Math.atan2(p.dz,p.dx);
   m.castShadow=true;m.receiveShadow=true;scene.add(m);
   const head=new T.Mesh(new T.BoxGeometry(1.63,.37,4.70),mat(0x9d9b91));head.position.set(p.x,p.y-.68,p.z);head.rotation.y=m.rotation.y;head.castShadow=true;head.receiveShadow=true;scene.add(head);
   colliders.push([[-.72,-.65],[.72,-.65],[.72,.65],[-.72,.65]].map(([u,v])=>[p.x+p.dx*u-p.dz*v,p.z+p.dz*u+p.dx*v]));
   supports++;return true;
  }
  for(const f of [.15,.48,.72,.92])for(const x of [0,-1.7,1.7,-3.4,3.4,-5.7,5.7]){
   if(support(r.start+f*(r.end-r.start)+x))break;
  }
  return supports;
 }
 // ADIF high-speed line passes beneath the western span, separate from Metro L9.
 // The exposed cutting was already in the IGN terrain; these are the two exact mapped rails.
 const surveyedRail=highSpeed.map(q=>makeRoute({q,span:[q[0],q.at(-1)]},'',true));
 function railPoint(r,s,v,y){
  const p=planAt(r,s),x=p.x-p.dz*v,z=p.z+p.dx*v;
  return [x,heightAt(p.x,p.z)+y,z];
 }
 function railwaySurface(r,k,s,t,v,w,y){
  add(k,railPoint(r,s,v,y),railPoint(r,t,v,y),railPoint(r,t,w,y),railPoint(r,s,w,y));
 }
 for(const r of surveyedRail){
  const n=Math.ceil(r.total/1.6);
  for(let i=0;i<n;i++){
   const a=i*r.total/n,b=(i+1)*r.total/n;
   railwaySurface(r,'ballast',a,b,-1.92,1.92,.055);
   for(const v of [-.7175,.7175])railwaySurface(r,'trackhead',a,b,v-.029,v+.029,.19);
  }
  for(let u=.5;u<r.total-.20;u+=.72)railwaySurface(r,'tracktie',u-.08,u+.08,-1.19,1.19,.115);
  // Light contact wire, below the bridge soffit and exact rail profile unchanged by motorway.
  for(let u=0;u<r.total;u+=12.0)beam(railPoint(r,u,0,4.85),railPoint(r,Math.min(r.total,u+12),0,4.85),.032,.032);
 }
 const mm=surveyedRail[0];
 for(let u=24;u<mm.total;u+=44){
  const a=railPoint(mm,u,-6.0,.03),b=railPoint(mm,u,-6.0,5.55);
  if(distSeg([a[0],a[2]],way('31512013')[0],way('31512013')[1])<10.5)continue;
  beam(a,b,.13,.13);beam(b,railPoint(mm,u,2.4,5.56),.087,.082);
 }
 const supports=list.map(deck);
 // The marked cityward continuation already exists at its precise centerlines,
 // and stays at grade; do not make a diagonal route through the old dismantled alignment.
 const cityIds=['1154052268','1315518736','1302889442','1302889444','883788435','1302896190','1302890596'];
 for(const [id,side] of [['1302889442',1],['1302889444',1]]){
  const q=way(id),continuous=makeRoute({q,span:[q[0],q.at(-1)]},'',true);
  const xyz=(s,v,h)=>{const p=planAt(continuous,s),x=p.x-p.dz*v,z=p.z+p.dx*v;return [x,heightAt(x,z)+h,z];};
  for(let s=12;s<continuous.total-14;s+=3.05){
   const a=xyz(s,side*4.86,.69),b=xyz(s+3.05,side*4.86,.69);
   beam(a,b,.136,.11);beam(xyz(s,side*4.86,.036),a,.058,.069);
  }
 }
 // Near the historic ermita (NOT the M-50): exact northern M-823 approach into
 // the Paseo de las Provincias / Democracia roundabout indicated by Policía Local.
 const hermitaRural=way('674704572').slice(0,20).reverse();
 const hermitaOpen=way('113217555').slice().reverse();
 const hermitaFork=way('1079840278').slice().reverse();
 const hermitaFeeder=way('113217547');
 const ring=way('32682519'),ringIn=ring.findIndex(p=>projected(p,hermitaFeeder.at(-1))<.035);
 const exit=way('32682376'),ringOut=ring.findIndex(p=>projected(p,exit[0])<.035);
 const province=way('113217564'),directed=[...hermitaRural,...hermitaOpen.slice(1),...hermitaFork.slice(1),...hermitaFeeder.slice(1),...ring.slice(ringIn+1,ringOut+1),...exit.slice(1),...province.slice(1)];
 const cristoVector=norm(hermitaRural[4],hermitaRural[5]),crP=hermitaRural[4];
 const cristoStart=[crP[0]-cristoVector.z*1.52,crP[1]+cristoVector.x*1.52];
 const cristoLook=[cristoStart[0]+cristoVector.x*16,cristoStart[1]+cristoVector.z*16];
 const cristoYaw=forwardYaw(cristoVector.x,cristoVector.z);
 // Smooth wide road ribbons through the long mapped bends, keeping the divided
 // approaches and roundabout lane exits at their actual positions. Ground navigation remains legal.
 const cristoOmit=new Set(['113217555','1079840278','113217547']);
 const groundWays=[['674704572',hermitaRural,7.36,false],['113217555',hermitaOpen,7.36,false],['1079840278',hermitaFork,7.12,false],['113217547',hermitaFeeder,5.75,true]];
 for(const [id,q,w,one] of groundWays){
  const rr=makeRoute({q,span:[q[0],q.at(-1)]},'',true);
  const mark=(s,v,h)=>{
   const p=planAt(rr,s),a=planAt(rr,s-.94),b=planAt(rr,s+.94),u=norm([a.x,a.z],[b.x,b.z]),x=p.x-u.z*v,z=p.z+u.x*v;
   return [x,heightAt(x,z)+h,z];
  };
  const strip=(k,a,b,x,y,h)=>add(k,mark(a,x,h),mark(b,x,h),mark(b,y,h),mark(a,y,h));
  const N=Math.ceil(rr.total/.79);
  for(let i=0;i<N;i++){
   const a=rr.total*i/N,b=rr.total*(i+1)/N,m=(a+b)*.50,W=w*.50;
   // For tie-ins inside a junction do not paint across either neighboring lane.
   for(let j=0;j<8;j++)strip('asphalt',a,b,-W+2*W*j/8,-W+2*W*(j+1)/8,.045);
   for(const side of [-1,1]){
    strip('shoulder',a,b,side*W,side*(W+.40),.048);
    if(m>3&&m<rr.total-3)strip('paint',a,b,side*(W-.15)-.046,side*(W-.15)+.045,.060);
   }
   if(!one&&m>5&&m<rr.total-5&&m%7.25<3.12)strip('paint',a,b,-.058,.058,.063);
  }
 }
 // v0.501 · Close the actual gap at the junction of the dedicated Cristo
 // ribbon (OSM 674704572) with the ordinary roadway. The existing way
 // supplies both tangents. No new route, no terrain or collider changes.
 {
  const way674=way('674704572'),J=hermitaRural[0],u=norm(hermitaRural[1],J),v=norm(J,way674[20]),end=4.5,start=-.22;
  const seamP=[],seamC=[],dark=new T.Color(mats.asphalt),light=new T.Color(urbanAsphaltColor);
  const seam=(s,f)=>{
   const blend=smoothN(Math.max(0,s)/end),dx=mixR(u.x,v.x,blend),dz=mixR(u.z,v.z,blend),L=Math.hypot(dx,dz)||1;
   const C=s<0?[J[0]+u.x*s,J[1]+u.z*s]:[J[0]+v.x*s,J[1]+v.z*s],w=mixR(3.68,4.205,blend),x=C[0]-dz/L*f*w,z=C[1]+dx/L*f*w;
   // The existing ordinary asphalt begins ~2.8m past the end of the
   // dedicated strip. Match its base color by there, with an invisible
   // overlap taper in height rather than a jagged dark patch.
   const rise=.046-.022*blend,col=dark.clone().lerp(light,smoothN(Math.max(0,s)/2.45));
   return {p:[x,heightAt(x,z)+rise,z],c:[col.r,col.g,col.b]};
  };
  const emit=(...rows)=>{for(const r of rows){seamP.push(...r.p);seamC.push(...r.c);}};
  const n=Math.ceil((end-start)/.22);
  for(let i=0;i<n;i++){const a=mixR(start,end,i/n),b=mixR(start,end,(i+1)/n);for(let k=0;k<8;k++){const l=-1+k*.25,r=l+.25,A=seam(a,l),B=seam(b,l),C=seam(b,r),D=seam(a,r);emit(A,B,C,A,C,D);}}
  const gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute(seamP,3));gg.setAttribute('color',new T.Float32BufferAttribute(seamC,3));gg.computeVertexNormals();
  const mm=new T.Mesh(gg,new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,side:T.DoubleSide,roughness:.89}));mm.receiveShadow=true;mm.name='M-823: asphalt';scene.add(mm);
 }
 for(const [key,a] of Object.entries(g)){
  if(!a.length)continue;
  const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(a,3));geom.computeVertexNormals();
  const m=new T.Mesh(geom,new T.MeshStandardMaterial({color:mats[key],side:T.DoubleSide,roughness:.89}));m.receiveShadow=true;m.castShadow=key==='concrete';m.name='M-823: '+key;scene.add(m);
 }
 const mesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),mat(mats.steel),members.length),matrix=new T.Matrix4();
 members.forEach((v,i)=>mesh.setMatrixAt(i,matrix.compose(v.p,v.q,v.s)));mesh.castShadow=true;scene.add(mesh);
 const bounds=[-117,758,-3640,-3403];
 function mask(x,z,id){
  if(id==='674704572'&&x>=2373&&x<2535&&z>=-2912&&z<-2865){return hermitaRural.slice(1).some((b,j)=>distSeg([x,z],hermitaRural[j],b)<3.80);}
  if(x<bounds[0]||x>bounds[1]||z<bounds[2]||z>bounds[3])return false;
  return list.some(r=>{if(id&&!r.adjacent.includes(id)&&id!==r.osm)return false;const p=nearestRoute(r,x,z);return p.s>.42&&p.s<r.total-.42&&p.dist<r.baseWidth*.5-.02;});
 }
 return {shape,list,entry,at,colliders,mask,highSpeed,cristoStart,cristoLook,cristoYaw,cristoRoute:directed,cityStart:[1045.15,-3478.00],cityEnd:[1456.33,-3266.46],omit:(p,id)=>cristoOmit.has(id)||list.some(r=>r.osm===id),stats:{name:'M-823 · Cristo de Rivas',osm:shape.osm,spanM:shape.end-shape.start,deck0:at(shape,shape.start).y,deck1:at(shape,shape.end).y,supports:supports.reduce((a,b)=>a+b,0),cityIds,decks:list.map((r,i)=>({id:r.id,osm:r.osm,spanM:r.end-r.start,supports:supports[i]}))}};
})();
