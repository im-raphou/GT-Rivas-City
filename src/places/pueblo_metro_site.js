/* CRTM INTATME p. 29: two 115 × 4 m lateral platforms, 80 m cantilevered canopies.
   CRTM station 4_184 and July 2026 zonal plan identify the Wenceslao García entrance.
   OSM W445288558/N4427405181 fix site footprint and entrance; no photographs are embedded.
   Interior gradients and passenger circulation are modeled, not a measured floor plan. */
const puebloMetroSite = (() => {
 const data=puebloMetroData, O=[2288.10,2997.07], l=Math.hypot(.409,.913), ux=.409/l,uz=.913/l,vx=uz,vz=-ux;
 const stationIds=new Set(['445288558']);
 const xy=(u,v)=>[O[0]+u*ux+v*vx,O[1]+u*uz+v*vz];
 const uv=(x,z)=>{x-=O[0];z-=O[1];return [x*ux+z*uz,x*vx+z*vz];};
 const [du,dv]=uv(...data.entrance), door=data.entrance, loc=xy(du,dv+5.25);
 const tag='puebloMetro', H=heightAt(...door)+.14;
 const mat=(color,props={})=>new T.MeshStandardMaterial({color,roughness:.89,side:T.DoubleSide,...props});
 const brick=mat(0xb68b68),trim=mat(0x474e51),white=mat(0xd0cec6),grey=mat(0x8e9292),
       stone=mat(0x9a9790),edge=mat(0xc9c4ad),windowMaterial=mat(0x7d9292,{transparent:true,opacity:.43,depthWrite:false,roughness:.34});
 brick.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 brickP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbrickP=position;');
  s.fragmentShader='varying vec3 brickP;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec2 sz=vec2(dot(brickP.xz,vec2(${ux.toFixed(5)},${uz.toFixed(5)}))/.28,brickP.y/.079);
  sz.x+=mod(floor(sz.y),2.0)*.5;
  float seam=min(min(fract(sz.x),1.-fract(sz.x))*2.,min(fract(sz.y),1.-fract(sz.y))*2.);
  float aa=1.-smoothstep(.15,.80,max(length(dFdx(sz)),length(dFdy(sz))));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.405,.348,.277),aa*.55*(1.-smoothstep(.10,.19,seam)));
  diffuseColor.rgb*=.91+.14*fract(sin(dot(floor(sz),vec2(12.9898,78.233)))*43758.5453);`);
 };
 brick.customProgramCacheKey=()=> 'rivas-pueblo-brick-v1';
 const group=new T.Group();group.name='Metro Pueblo · Rivas Vaciamadrid';scene.add(group);
 const batches=new Map();
 function tris(m,a,b,c,d){let p=batches.get(m);if(!p)batches.set(m,p=[]);p.push(...a,...b,...c,...a,...c,...d);}
 const V=(u,v,y)=>{const [x,z]=xy(u,v);return [x,y,z];};
 function slab(m,u0,u1,v0,v1,y,depth=.12){
  const A=V(u0,v0,y),B=V(u1,v0,y),C=V(u1,v1,y),D=V(u0,v1,y);
  tris(m,A,B,C,D);
  for(const [a,b] of [[A,B],[B,C],[C,D],[D,A]])tris(m,a,b,[b[0],b[1]-depth,b[2]],[a[0],a[1]-depth,a[2]]);
 }
 function wall(m,u0,v0,u1,v1,y0,y1){tris(m,V(u0,v0,y0),V(u1,v1,y0),V(u1,v1,y1),V(u0,v0,y1));}
 function box(m,u,v,y,w,h,d){
  const a=new T.Mesh(new T.BoxGeometry(w,h,d),m);const [x,z]=xy(u,v);
  a.position.set(x,y,z);a.rotation.y=-Math.atan2(uz,ux);a.castShadow=false;a.receiveShadow=true;group.add(a);return a;
 }
 const getRail=(i,u)=>metroSurface.sampleAt(i,...xy(u,0));
 const py=(i,u)=>getRail(i,u).y+1.075;
 const pv=(i,u)=>uv(getRail(i,u).x,getRail(i,u).z)[1];
 const limits=(i,u)=>{const c=pv(i,u),s=i===0?1:-1;return [c+s*1.63,c+s*5.63];};
 const bridgeY=Math.max(...[-1,0,1].map(k=>Math.max(getRail(0,31+k*4).y,getRail(1,31+k*4).y)))+5.83;
 function platformPoint(i,u,span=.60){const [a,b]=limits(i,u);return xy(u,mixR(a,b,span));}
 const name=['Arganda del Rey · La Poveda','Puerta de Arganda · Rivas Futura'];
 function sign(label,small,u,v,y,w,h,look=1,ink='#143a68'){
  const c=document.createElement('canvas');c.width=640;c.height=112;let g=c.getContext('2d');
  g.fillStyle=ink;g.fillRect(0,0,640,112);g.fillStyle='#9f2588';g.fillRect(0,0,640,12);
  g.fillStyle='#fff';g.font='bold 34px sans-serif';g.fillText(label,19,57);g.font='20px sans-serif';g.fillText(small,20,90);
  const a=new T.CanvasTexture(c);a.colorSpace=T.SRGBColorSpace;
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:a,side:T.FrontSide}));
  mesh.position.set(...V(u,v,y));mesh.rotation.y=Math.atan2(look*vx,look*vz);group.add(mesh);
 }
 function glassDoor(p,k){
  for(const v of [-1,1])box(trim,du+v*1.35,dv+.04,H+1.32,.08,2.64,.13);
  box(trim,du,dv+.04,H+2.64,2.78,.09,.13);
  for(const v of [-1,1]){
   const w=.43,c=du+v*1.17;box(windowMaterial,c,dv+.06,H+1.34,w,2.58,.04);
   box(edge,c,dv+.08,H+.95,w,.075,.05);
  }
 }
 // Public street approach, traced vestibule footprint east of the tracks, and modeled overhead connection.
 const hallPoly=[[21.32,22.36],[24.72,22.63],[28.01,23.59],[du-1.23,dv],[du+1.23,dv],[32.82,23.92],[35.19,23.35],[37.82,22.56],[41.07,22.72],[41.26,9.1],[21.25,9.1]];
 const roof=bridgeY+2.08;
 for(let i=0;i<hallPoly.length;i++){
  const p=hallPoly[i],q=hallPoly[(i+1)%hallPoly.length];
  if(i===3){wall(brick,...p,...q,H+2.64,roof);continue;}
  if(i===8){wall(brick,41.26,9.1,35.04,9.1,H-.15,roof);wall(brick,27.29,9.1,23.5,9.1,H-.15,roof);continue;}
  if(i===9){wall(brick,21.25,11.1,...p,H-.12,H+.1);wall(brick,21.25,11.1,...q,H-.12,roof);continue;}
  wall(brick,...p,...q,Math.min(heightAt(...xy(...p)),heightAt(...xy(...q)),H)-.10,roof);
 }
 function poly(m,q,y){
  for(const [a,b,c] of T.ShapeUtils.triangulateShape(q.map(([u,v])=>new T.Vector2(u,v)),[])){
   const a0=V(...q[a],y),b0=V(...q[b],y),c0=V(...q[c],y);const v=batches.get(m)||[];v.push(...a0,...b0,...c0);batches.set(m,v);
  }
 }
 poly(stone,hallPoly,H+.025);poly(white,hallPoly,roof+.04);glassDoor();
 sign('9  Rivas Vaciamadrid','Metro · Entrada Wenceslao García',du,dv+.075,H+3.03,4.1,.68);
 sign('Rivas Vaciamadrid','Andenes · Línea 9',du,dv-3.45,H+2.47,3.8,.59,-1);
 // Street area deliberately transitions into existing MDE; the doorway retains the map position.
 for(let i=0;i<10;i++){
  const a=dv-.35+i*.60,b=a+.60,q0=xy(du,a),q1=xy(du,b),f=v=>mixR(H,heightAt(...xy(du,v))+.025,smoothN((v-dv)/4.3));
  tris(grey,V(du-1.55,a,f(a)),V(du+1.55,a,f(a)),V(du+1.55,b,f(b)),V(du-1.55,b,f(b)));
 }
 const bridge={u0:27.5,u1:34.8,v0:-9.0,v1:11.0,y:bridgeY};
 slab(white,bridge.u0,bridge.u1,bridge.v0,bridge.v1,bridgeY,.47);
 slab(white,bridge.u0,bridge.u1,bridge.v0,bridge.v1,bridgeY+2.15,.18);
 for(const u of [bridge.u0,bridge.u1]){
  wall(windowMaterial,u,bridge.v0,u,bridge.v1,bridgeY+.62,bridgeY+1.98);
  wall(trim,u,bridge.v0,u,bridge.v1,bridgeY,bridgeY+.65);
 }
 const es={u0:27.55,u1:34.74,v0:10.5,v1:19.1,high:bridgeY,low:H};
 const ws={u0:5.7,u1:34.65,v0:-8.98,v1:-6.15,high:bridgeY,low:py(1,5.7)};
 const entr={u0:5.9,u1:22.3,v0:6.25,v1:9.55,high:H,low:py(0,5.9)};
 const smoothStairs=(s,t)=>mixR(s.low,s.high,clampN(s===ws?t*1.24:t,0,1));
 function steps(o,alongU,reverse=false){
  const n=Math.max(2,Math.ceil(Math.abs(o.high-o.low)/.155)),ua=o.u0,ub=o.u1,va=o.v0,vb=o.v1;
  for(let i=0;i<n;i++){
   const a=i/n,b=(i+1)/n,y=smoothStairs(o,reverse?1-a:b);
   if(alongU)slab(stone,mixR(ua,ub,a),mixR(ua,ub,b),va,vb,y,.17);
   else slab(stone,ua,ub,mixR(va,vb,a),mixR(va,vb,b),y,.17);
  }
 }
 steps(es,false,true);steps(ws,true);steps(entr,true);
 for(const u of [es.u0,es.u1])wall(trim,u,es.v0,u,es.v1,H+.25,Math.min(roof,bridgeY+.76));
 // A compact rail/canopy view is assembled with original geometry, not ripped imagery.
 for(const i of [0,1]){
  const side=i===0?1:-1;
  for(let u=-60;u<55;u++){
   const U=u+1,a=limits(i,u),b=limits(i,U),h=py(i,u),j=py(i,U);
   tris(grey,V(u,a[0],h),V(U,b[0],j),V(U,b[1],j),V(u,a[1],h));
   tris(stone,V(u,a[0],h-.93),V(U,b[0],j-.93),V(U,b[0],j),V(u,a[0],h));
   tris(edge,V(u,a[0]+side*.12,h+.014),V(U,b[0]+side*.12,j+.014),V(U,b[0]+side*.38,j+.014),V(u,a[0]+side*.38,h+.014));
   if(u>=-30&&u<50){
    tris(white,V(u,a[0]-.24*side,h+2.97),V(U,b[0]-.24*side,j+2.97),V(U,b[1]+.08*side,j+3.10),V(u,a[1]+.08*side,h+3.10));
    const aU=(i===0&&u>=5&&u<24)||(i===1&&u>=4&&u<35);
    if(!aU)tris(brick,V(u,a[1],h-.04),V(U,b[1],j-.04),V(U,b[1],j+3.08),V(u,a[1],h+3.08));
    if(u%8===0)box(trim,u,a[1]-side*.13,h+1.43,.13,2.86,.13);
    if(u%11===0){// procedural diffuser strip under each canopy
     box(white,u,a[0]+side*.72,h+2.906,1.9,.062,.09);
    }
   }else if(u%4===0)box(trim,u,a[1],h+.49,.055,1.0,.07);
  }
  for(const u of [-48,-18,42]){
   const v=limits(i,u)[1]-.65*side,h=py(i,u);
   box(trim,u,v,h+.42,1.92,.1,.48);
   for(const du of [-.62,.62])box(trim,u+du,v,h+.19,.08,.38,.32);
  }
  for(const u of [-23,8,45]){
   const v=limits(i,u)[1]-side*.145;
   sign('Rivas Vaciamadrid',name[i],u,v,py(i,u)+2.29,3.56,.60,-side);
  }
 }
 // Outside the passenger zones, fence the ballast and prevent stepping off platform ends.
 function zone(u,v,radius=.0){
  const eps=.035;
  const inQ=(a,b,c,d)=>u>=a-eps+radius&&u<=b+eps-radius&&v>=c-eps+radius&&v<=d+eps-radius;
  const z=[];
  if(inQ(du-1.31,du+1.31,21.96,dv+4.4))z.push({l:tag+'Hall',y:mixR(H,heightAt(...xy(u,v)),smoothN((v-dv)/4.3))});
  if(inQ(21.3,40.8,9.0,22.55)&&!(u>es.u0+.07&&u<es.u1-.07&&v>=es.v0&&v<es.v1-.04))z.push({l:tag+'Hall',y:H});
  if(inQ(es.u0,es.u1,es.v0,es.v1+.22))z.push({l:tag+'Hall',y:smoothStairs(es,(es.v1-v)/(es.v1-es.v0))});
  if(inQ(bridge.u0,bridge.u1,bridge.v0,bridge.v1))z.push({l:tag+'Hall',y:bridgeY});
  if(inQ(5.58,6.48,-9.0,-4.75))z.push({l:tag+'West',y:py(1,u)});
  if(inQ(ws.u0,ws.u1,ws.v0,ws.v1))z.push({l:tag+'West',y:smoothStairs(ws,(u-ws.u0)/(ws.u1-ws.u0))});
  if(inQ(entr.u0,entr.u1,entr.v0,entr.v1))z.push({l:tag+'East',y:smoothStairs(entr,(u-entr.u0)/(entr.u1-entr.u0))});
  for(const i of [0,1]){
   const [a,b]=limits(i,clampN(u,-60,55)),iv0=Math.min(a,b),iv1=Math.max(a,b);
   if(inQ(-60,55,iv0,iv1))z.push({l:tag+(i?'West':'East'),y:py(i,u)});
  }
  return z;
 }
 function contains(x,z){const [u,v]=uv(x,z);return u>-63&&u<58&&v>-10.4&&v<24.75;}
 function nav(x,z,layer,currentY,radius,from){
  const mounted=layer.startsWith(tag),[u,v]=uv(x,z);
  if(!mounted&&(!contains(x,z)&&!(u>du-1.5&&u<du+1.5&&v>dv&&v<dv+5.1)))return null;
  if(radius>=.55)return null;
  const zz=zone(u,v,Math.min(.20,radius*.45)),mouth=u>=du-1.23&&u<=du+1.23&&v>=dv+.08;
  if(!mounted&&!mouth)return null;
  const best=zz.sort((a,b)=>Math.abs(a.y-currentY)-Math.abs(b.y-currentY))[0];
  if(best&&Math.abs(best.y-currentY)<1.07)return {layer:best.l,y:best.y,hit:null};
  if(mounted&&v>dv+3.92&&u>=du-1.50&&u<=du+1.50&&Math.abs(heightAt(x,z)-currentY)<.90)return {layer:'ground',y:heightAt(x,z),hit:null};
  return null;
 }
 function blocked(x,z,radius=0){const [u,v]=uv(x,z);return (u>-60.25&&u<55.25&&v>-9.55-radius&&v<9.85+radius)||(u>20.92&&u<41.45&&v>8.85-radius&&v<dv+.10+radius);}
 // Preserve traffic under the real L9 span at the end of Avenida de Francia.
 // A simple concrete rail deck follows the already-correct train profile there.
 const br=data.railBridge;
 for(let j=0;j<20;j++){
  const A=br[0],B=br[1],ga=[mixR(A[0],B[0],j/20),mixR(A[1],B[1],j/20)],gb=[mixR(A[0],B[0],(j+1)/20),mixR(A[1],B[1],(j+1)/20)];
  const fan=(p,k,d)=>{let r=metroSurface.sampleAt(k,...p);return [r.x+r.nx*d,r.y-.50,r.z+r.nz*d];};
  const p=fan(ga,0,1.73),q=fan(gb,0,1.73),r=fan(gb,1,-1.73),s=fan(ga,1,-1.73);
  tris(stone,p,q,r,s);for(const [a,b] of [[p,q],[s,r]])tris(stone,a,b,[b[0],b[1]+.64,b[2]],[a[0],a[1]+.64,a[2]]);
 }
 slab(grey,5.58,6.48,-9.0,-4.75,py(1,6),.32);
 for(const [m,points] of batches){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.computeVertexNormals();g.computeBoundingSphere();
  const a=new T.Mesh(g,m);a.receiveShadow=true;group.add(a);
 }
 const plans={
  arganda:[loc,xy(du,dv+2),xy(du,22.29),xy(39,20.18),xy(39,9.30),xy(35.25,9.30),xy(22,9.30),xy(20.64,8.0),xy(6.6,7.44),platformPoint(0,5.95),platformPoint(0,-26),platformPoint(0,-55)],
  puerta:[loc,xy(du,dv+2),xy(du,22.29),xy(du,19.05),xy(du,10.72),xy(31,-7.21),xy(24,-7.21),xy(13,-7.21),xy(6,-7.21),platformPoint(1,5.95),platformPoint(1,-26),platformPoint(1,-55)]
 };
 return {loc,door,blocked,nav,id:tag,plans,platformPoint,stationIds,stats:()=>({source:'CRTM y OSM',platformLength:115,platformWidth:4,canopyLength:80,door,loc,directions:name,visit:'Wenceslao García'})};
})();
