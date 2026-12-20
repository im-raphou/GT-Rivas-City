/* Calle Venus 3 · OSM w669085033, Catastro 3578611VK5637N.
   Only the photographed public elevation is interpreted in detail. */
const venusResidence=(()=>{
 const row=D.b.find(b=>b[3]==='669085033');if(!row)return null;
 const q=row[0], datum=datumOf(q),Y=datum.cy;
 const winding=(p)=>Math.sign(p.reduce((acc,[x,z],i)=>{const [a,b]=p[(i+1)%p.length];return acc+x*b-z*a;},0))||1;
 const edge=(a,b,dir=1)=>{const L=projected(a,b),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;return {a,b,L,dx,dz,nx:dz*dir,nz:-dx*dir};};
 const border=(p)=>p.map((a,i)=>edge(a,p[(i+1)%p.length],winding(p)));
 const front=edge(q.at(-1),q[0],winding(q)), L=front.L;
 const pt=(u,n)=>localPt(front,u,n), pane=0x465754, pink=0xb87872, pinkShade=0xa66460, ledge=0xd4c4a9,
    rail=0x747c72,sill=0xbeb4a3, roof=0x9c8981, recess=0x80504d;
 const surface=M=>{
  const material=mat(M).clone();material.roughness=.97;
  material.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 venusPosition;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvenusPosition=position;');
   s.fragmentShader='varying vec3 venusPosition;\nfloat venusHash(vec3 p){return fract(sin(dot(p,vec3(73.31,23.41,112.5)))*44837.89);}\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float fade=1.-smoothstep(.15,.80,max(length(dFdx(venusPosition))*24.,length(dFdy(venusPosition))*24.));
    float speck=venusHash(floor(venusPosition*29.))-.5;
    float coarse=sin(venusPosition.x*.7+venusPosition.z*.83)*sin(venusPosition.y*1.3);
    diffuseColor.rgb*=1.+speck*.21*fade+coarse*.021;
   `);
  };material.customProgramCacheKey=()=> 'venus-mineral-render';return material;
 };
 const salmonFace=surface(pink), shaded=surface(pinkShade);
 function mesh(points,material,name){
  if(points.length<9)return;
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.computeVertexNormals();
  const o=new T.Mesh(g,material);o.name='Venus 3 · '+name;o.receiveShadow=true;o.castShadow=true;scene.add(o);
 }
 function horizontal(p,h,c,label){
  const tri=T.ShapeUtils.triangulateShape(p.map(([x,z])=>new T.Vector2(x,z)),[]);
  mesh(tri.flatMap(v=>v.flatMap(i=>[p[i][0],Y+h,p[i][1]])),mat(c),label);
 }
 function walls(p,lo,hi,label,m=salmonFace){
  const xyz=[];
  for(const e of border(p)){
   const a=[e.a[0],Y+lo,e.a[1]],b=[e.b[0],Y+lo,e.b[1]],c=[e.b[0],Y+hi,e.b[1]],d=[e.a[0],Y+hi,e.a[1]];
   xyz.push(...a,...b,...c,...a,...c,...d);
  }mesh(xyz,m,label);
 }
 const shellLow=Math.min(...q.map(a=>heightAt(...a)-Y))-.29;
 const eave=6.97;
 walls(q,shellLow,eave,'volumen inferior');
 horizontal(q,eave,roof,'terraza de primera crujía');
 // Upper masses are kept inside the PNOA/OSM outline, set behind the rail.
 const mass=(a,b,depth)=>[pt(a,-1.69),pt(b,-1.69),pt(b,-depth),pt(a,-depth)];
 const main=mass(.058*L,.972*L,7.99);
 walls(main,eave,8.95,'servicios retranqueados',shaded);
 horizontal(main,8.95,roof,'cubierta plana');
 const masses=[mass(.362*L,.575*L,6.42),mass(.805*L,.95*L,6.84)];
 for(const [i,p] of masses.entries()){
  walls(p,8.95,11.92+i*.26,'casetón retranqueado');
  horizontal(p,11.92+i*.26,roof,'remate plano');
 }
 const box=(a,w,h,t,c,n=.046,d=.095)=>edgeBox(c,front,a,Y+h,n,w,t,d);
 box(.50*L,.998*L,6.93,.19,ledge,.018,.29);
 box(.50*L,.995*L,6.66,.111,ledge,.006,.15);
 box(.50*L,.991*L,.12,.17,pinkShade,.014,.11);
 // The long light railing and the three narrow clustered bays are visible
 // through the trees. One broader opening is only partially observable.
 for(const h of [7.23,7.50,7.75])box(.50*L,.97*L,h,.052,rail,.035,.057);
 for(let i=0;i<15;i++)box(L*(.024+i*.068),.035,7.39,.76,rail,.035,.042);
 const ends=[[.37,1.08],[.48,1.12],[.59,1.06],[.72,1.69]];
 for(const [i,[at,w]] of ends.entries()){
  const u=at*L,y=5.28,h=i===3?1.54:1.52;
  box(u,w+.11,y,h+.09,recess,.035,.093);
  box(u,w,y,h,pane,.093,.052);
  box(u,w+.106,y-h*.51,.074,sill,.11,.21);
  for(const x of [-.47,0,.47])box(u+x*w,.034,y,h+.018,sill,.138,.049);
  box(u,w,y+h*.478,.040,sill,.137,.057);
  for(const x of [-.33,-.18,.18,.33])if(i<2)box(u+x*w,.022,y,h-.05,rail,.160,.037);
 }
 // The low band is largely foliage-hidden in the reference; this is a
 // low-detail terracotta recess, deliberately not a guessed door count.
 box(.5*L,.92*L,2.50,.24,ledge,.012,.22);
 box(.5*L,.70*L,1.46,1.56,recess,.013,.081);
 for(const h of [.77,1.10,1.43])box(.50*L,.67*L,h,.044,rail,.091,.053);
 blocks.push({q,l:datum.l,r:datum.r,t:datum.t,b:datum.b,kind:'venus3'});
 return {id:'669085033',edge:front,front:pt(.55*L,.1),view:pt(.55*L,14),photoVisible:{clearNarrowBays:3,partialWiderBay:1},exactDimensions:false,untouchedFootprint:true};
})();
