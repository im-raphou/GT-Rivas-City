/* Four verified OSM street overpasses of the exposed L9B. Heights are IGN-based
   estimates along physical chords. Standalone: place after terrain and levels.
   Hook atRoute + navigation as noted by integrator; do not lower highway grade. */
const metroBridges=(()=>{
 const defs=[
  ['32683603','César Manrique',[419.09,32.44],[445.56,8.97],7.56,9.28,8,1.35],
  ['32683598','José Saramago',[680.48,389.07],[706.69,365.8],9.81,11.56,8,1.12],
  ['90056352','Francisco de Quevedo',[1510.33,1025.61],[1529.76,988.64],-5.01,-3.66,8,1.06],
  ['445310068','Juan Gris',[2177.97,2144.31],[2204.93,2132.33],-28.53,-25.52,8,1.32]
 ];
 const list=defs.map(([osm,name,A,B,ga,gb,baseWidth,sideW],i)=>{
  const length=Math.hypot(B[0]-A[0],B[1]-A[1]),dx=(B[0]-A[0])/length,dz=(B[1]-A[1])/length,ramp=8.35,west=i===3?22.35:ramp,
   p=(a)=>[A[0]+a*dx,A[1]+a*dz],
   r=makeRoute({q:[p(-west),A,B,p(length+ramp)],span:[A,B],width:baseWidth+sideW*2},'metroBridge'+i,true);
  Object.assign(r,{osm,name,ga,gb,baseWidth,sideW,dx,dz,metroDeck:true,juanGris:i===3,clearanceLift:[.58,0,0,.49][i],approach0:0,approach1:r.total});
  routeById[r.id]=r;return r;
 });
 function at(r,d,side=0){
  d=clampN(d,0,r.total);
  const a=planAt(r,d),x=a.x-a.dz*side,z=a.z+a.dx*side,T=r.end-r.start;
  const g=heightAt(x,z)+.065;
  const s=d-r.start;
  const f=clampN(s/T,0,1),deck=.115+mixR(r.ga,r.gb,f)+r.clearanceLift*Math.sin(Math.PI*f)**2;
  if(r.juanGris){
   // MDS05 samples centred on the asphalt at both abutments and the span
   // are 570 m (5 m cells, integer metres). Do not follow the DEM rail cut.
   const measured=570-ELEVATION.origin,edge=Math.abs(side)>r.baseWidth*.5;
   const node=d<r.start?r.q[0]:r.q.at(-1),X=node[0]-r.dz*side,Z=node[1]+r.dx*side;
   const join=Math.min(d/r.start,(r.total-d)/(r.total-r.end)),f=smoothN(join);
   const anchor=heightAt(X,Z)+curbGrid.rise(X,Z);
   const y=mixR(anchor,measured+(edge?.084:0),f);
   return {...a,x,z,y,side,covered:false};
  }
  let y=deck;
  if(s<0)y=Math.max(g,mixR(g,deck,smoothN((d/r.start))));
  else if(d>r.end)y=Math.max(g,mixR(deck,g,smoothN((d-r.end)/(r.total-r.end))));
  if(Math.abs(side)>r.baseWidth*.5)y+=.084*smoothN(Math.min(d,r.total-d)/4);
  return {...a,x,z,y,side,covered:false};
 }
 function entry(x,z,layer,currentY,radius,from){
  const is=typeof layer==='string'&&layer.startsWith('metroBridge');
  if(layer!=='ground'&&!is)return null;
  for(const r of is?[routeById[layer]]:list){
   if(!r)continue;
   const hit=nearestRoute(r,x,z),p=at(r,hit.s,hit.side);
   const fromAlong=from?((x-from[0])*r.dx+(z-from[1])*r.dz):0;
   const pastStart=((x-r.q[0][0])*r.dx+(z-r.q[0][1])*r.dz)<-.11;
   const pastEnd=((x-r.q.at(-1)[0])*r.dx+(z-r.q.at(-1)[1])*r.dz)>.11;
   const laneW=radius>=.55?r.baseWidth:r.width;
   if(is&&(pastStart||pastEnd)){
    const ground=heightAt(x,z)+(typeof curbGrid==='undefined'?0:curbGrid.rise(x,z));
    return Math.abs(ground-currentY)<1.17?{layer:'ground',y:ground,hit:null}:null;
   }
   if(hit.dist>laneW*.50-radius-.07||pastStart||pastEnd)continue;
   if(is)return {layer:r.id,y:p.y,hit};
   const onEnd=(hit.s<r.start+3.1&&(!from||fromAlong>.0))||
    (hit.s>r.end-3.1&&(!from||fromAlong<.0));
   if(onEnd&&Math.abs(p.y-currentY)<1.1)return {layer:r.id,y:p.y,hit};
  }
  return null;
 }
 function quad(arr,a,b,c,d){arr.push(...a,...b,...c,...a,...c,...d);}
 const asphaltDeck=mat(0x535965).clone(), walkwayDeck=mat(0xbeb9ad).clone();
 function joinShader(m,joints){
  m.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec2 worldRoad;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nworldRoad=position.xz;');
   shader.fragmentShader='varying vec2 worldRoad;\nfloat rdHash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }\n'+shader.fragmentShader
    .replace('#include <color_fragment>',`#include <color_fragment>
    float dn=1.-smoothstep(.2,.8,max(length(dFdx(worldRoad))*16.,length(dFdy(worldRoad))*16.));
    float n=mix(rdHash(floor(worldRoad*26.)),rdHash(floor(worldRoad*115.)),.33)-.5;
    diffuseColor.rgb*=1.+dn*n*.35;
    ${joints?'vec2 e=abs(fract(worldRoad/vec2(.255,.151))-.5);diffuseColor.rgb*=1.-dn*.24*smoothstep(.417,.492,max(e.x,e.y));':''}
    `);
  };
  m.customProgramCacheKey=()=> 'rivas-deck-29-'+Number(joints);
 }
 joinShader(asphaltDeck,false);joinShader(walkwayDeck,true);
 const juanAsphalt=mat(urbanAsphaltColor).clone();
 juanAsphalt.onBeforeCompile=makeRoadFinish('asphalt');juanAsphalt.customProgramCacheKey=()=> 'rivas-juan-asphalt';
 const juan=list.find(r=>r.juanGris),juanMask=[...juan.q[0],juan.dx,juan.dz];
 for(const r of list){
  const geo={asphalt:[],side:[],fascia:[],strip:[],rail:[]};
  const xyz=(d,s,v=0)=>{const a=at(r,d,s);return [a.x,a.y+v+(r.juanGris?.026:0),a.z];};
  const W=r.baseWidth*.5,E=r.width*.5,N=Math.ceil(r.total/.94);
  for(let i=0;i<N;i++){
   const a=i*r.total/N,b=(i+1)*r.total/N,mid=(a+b)*.5;
   quad(geo.asphalt,xyz(a,-W),xyz(b,-W),xyz(b,W),xyz(a,W));
   for(const side of [-1,1]){
    quad(geo.side,xyz(a,side*W,.081),xyz(b,side*W,.081),xyz(b,side*E),xyz(a,side*E));
    if(mid>=r.start-.4&&mid<=r.end+.4){
     quad(geo.fascia,xyz(a,side*E,-.29),xyz(b,side*E,-.29),xyz(b,side*E),xyz(a,side*E));
     quad(geo.rail,xyz(a,side*(E-.07),.13),xyz(b,side*(E-.07),.13),xyz(b,side*(E-.07),.45),xyz(a,side*(E-.07),.45));
    }
    if(r.juanGris&&(mid<r.start||mid>r.end)){
     const A=xyz(a,side*E),B=xyz(b,side*E);
     const low=([x,y,z])=>[x,Math.min(y,heightAt(x,z)-.016),z];
     if(A[1]-low(A)[1]>.22||B[1]-low(B)[1]>.22)quad(geo.fascia,A,B,low(B),low(A));
    }
    const k=side*(W-.27);
    quad(geo.strip,xyz(a,k-.052,.021),xyz(b,k-.052,.021),xyz(b,k+.052,.021),xyz(a,k+.052,.021));
   }
   if(i%5<3)quad(geo.strip,xyz(a,-.048,.021),xyz(b,-.048,.021),xyz(b,.048,.021),xyz(a,.048,.021));
  }
  for(const [k,c] of Object.entries({asphalt:0x555859,side:0xa8aaa3,fascia:0x8c938f,strip:0xc9c9b8,rail:0x838d86})){
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(geo[k],3));g.computeVertexNormals();
   const m=new T.Mesh(g,k==='asphalt'?(r.juanGris?juanAsphalt:asphaltDeck):k==='side'?walkwayDeck:mat(c));m.receiveShadow=true;m.castShadow=k==='fascia';scene.add(m);
  }
  // Existing verge rail texturing must not project on top of the elevated slab.
  const g=new T.BoxGeometry(.061,.55,.06),m=mat(0x697771);
  for(const k of [-1,1])for(let s=r.start;s<=r.end;s+=2.72){
   const [x,y,z]=xyz(s,k*(E-.105),.62),o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;scene.add(o);
  }
 }
 return {
  list,at,entry,juanMask,juanLength:juan.total,
  hasPaint(q){return q.length===2&&list.some(r=>{
   const a=r.q[1],b=r.q[2],near=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<.13;
   return near(q[0],a)&&near(q[1],b)||near(q[1],a)&&near(q[0],b);
  });}
 };
})();
