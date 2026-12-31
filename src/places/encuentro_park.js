/* Parque del Encuentro, Pablo Lima Pro. Public walking routes from
   OpenStreetMap; surface layout and canopy samples interpreted from IGN PNOA.
   This pass fills gaps between paths already surfaced in naranjo_ground.js. */
const encuentroPark=(()=>{
 if(publicPlaces400){
  const r=globalThis.__RIVAS_GREEN_MANIFEST__.records.find(r=>r.key==='encuentro400');
  const g=greenStream363.group('encuentro400',{features:[]},'Encuentro · ');
  return {...r.detail,trees:g.trees,meshes:g.meshes};
 }

 const routes=[
  [151,1.10,1,'paseo-a-plaza'],[1424,1.00,0,'hacia-ensenanza'],
  [261,1.03,0,'curva-oeste'],[262,1.08,0,'ramal-alto'],
  [152,1.08,0,'diagonal-interior'],[153,1.24,0,'transversal']
 ].flatMap(([i,w,cut,name])=>{const [q,_,k]=D.r[i]||[];return k==='footway'?[[q.slice(cut),w,name]]:[];});
 const previous=[259,264,265].map(i=>D.r[i][0]);
 const gardens=[100,101,102,103,104,105,106].map(i=>D.p[i]);
 const local=([x,z])=>x>-329&&x<74&&z>-646&&z<-339;
 const solids=[...D.b,...EXPANSION.b].map(b=>b[0]).filter(q=>q.some(local));
 const routing=D.r.filter(([q,w,c])=>q.some(local)&&[
  'motorway','primary','secondary','tertiary','unclassified','residential','service','living_street','cycleway'
 ].includes(c));
 const between=(a,b,t=.5)=>a.map((x,i)=>x+(b[i]-x)*t);
 function dist([x,z],q){
  let L=Infinity;for(let i=1;i<q.length;i++){
   const [a,b]=q[i-1],[u,v]=q[i],dx=u-a,dz=v-b,F=clampN(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1),0,1);
   L=Math.min(L,(x-a-dx*F)**2+(z-b-dz*F)**2);
  }return Math.sqrt(L);
 }
 const inSolid=surveyFootprints(solids),onRoute=surveyWayMask(routing.map(([q,w])=>[q,w*.5+.16]));
 const hard=p=>curbGrid.surfaceBlocked(...p)||outsideCut(...p)||onRoute(...p);
 const clear=p=>local(p)&&!hard(p)&&!inSolid(...p);
 const surfaces=[
  ['glorieta-inferior',[[-135.99,-499.23],[-125.71,-505.64],[-114.67,-498.03],[-111.63,-490.71],[-117.91,-483.32],[-125.94,-488.95]]],
  ['ensanche-alto',[[-96.27,-537.86],[-85.98,-543.60],[-75.92,-532.31],[-89.17,-520.55]]],
  ['descanso-central',[[-99.48,-518.48],[-93.84,-522.85],[-88.48,-516.21],[-93.44,-510.51]]]
 ];
 const inPoly=(p,q)=>fundInside(...p,q);
 const okay=p=>clear(p)&&!gardens.some(q=>inPoly(p,q))&&!previous.some(q=>dist(p,q)<1.07);
 const pos={walk:[],plaza:[]}, features=[];
 function triangle(a,b,c,stat,kind){
  const center=a.map((x,i)=>(x+b[i]+c[i])/3);
  const pts=[a,b,c,center,between(a,b),between(b,c),between(c,a)];
  if(!pts.every(p=>okay(p)&&(kind==='plaza'||!surfaces.some(([,q])=>inPoly(p,q)))))return false;
  const det=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  if(Math.abs(det)<.00001)return false;
  for(const [x,z] of det<0?[a,b,c]:[a,c,b])pos[kind].push(x,heightAt(x,z)+(kind==='plaza'?.077:.067),z);
  stat.area+=Math.abs(det)*.5;stat.centres.push(center);return true;
 }
 for(const [q,hw,name] of routes){
  const stat={name,area:0,length:0,walk:[],centres:[],kind:'walk'};
  for(let i=1;i<q.length;i++){
   const a=q[i-1],b=q[i],L=projected(a,b);if(L<.01)continue;
   const nx=(a[1]-b[1])/L,nz=(b[0]-a[0])/L,N=Math.ceil(L/.42);
   const p=(j,s)=>[a[0]+(b[0]-a[0])*j/N+nx*s,a[1]+(b[1]-a[1])*j/N+nz*s];
   for(let j=0;j<N;j++){
    let count=0;for(let k=0;k<4;k++){
     const l=(k-2)*hw/2,r=l+hw/2, A=p(j,l),B=p(j+1,l),C=p(j+1,r),D=p(j,r);
     count+=+triangle(A,B,C,stat,'walk')+ +triangle(A,C,D,stat,'walk');
    }
    const m=between(p(j,0),p(j+1,0));
    if(count>=4&&okay(m)&&!surfaces.some(([,q])=>inPoly(m,q))){stat.walk.push(m);stat.length+=L/N;}
   }
  }
  features.push(stat);
 }
 for(const [name,q] of surfaces){
  const stat={name,area:0,centres:[],kind:'plaza'};
  function sub(a,b,c,n=0){
   if(n<6&&Math.max(projected(a,b),projected(b,c),projected(c,a))>1.08){
    const u=between(a,b),v=between(b,c),w=between(a,c);
    sub(a,u,w,n+1);sub(u,b,v,n+1);sub(w,v,c,n+1);sub(u,v,w,n+1);return;
   }
   triangle(a,b,c,stat,'plaza');
  }
  for(const t of T.ShapeUtils.triangulateShape(q.map(([x,z])=>new T.Vector2(x,z)),[]))sub(...t.map(i=>q[i]));
  features.push(stat);
 }
 const trees=[[-129.89,-482.92,5],[-123.5,-472.61,4.7],[-117.79,-464.64,3],[-118.37,-449.95,3.8],
 [-113.67,-444.64,4],[-108.33,-441.33,4.5],[-104.64,-438.02,4],[-101.71,-448.38,5],[-81.7,-497.9,4.8],
 [-71.72,-498.3,5.2],[-52.55,-522.11,4.6],[-42.85,-516.16,4.8],[-31.94,-528.24,4],[-15.65,-532.35,3.7],
 [-3.72,-541.44,4.8],[9.51,-555.87,5.2],[20.11,-566.28,4.9],[34.03,-575.38,5.1],[39.98,-583.42,4.1],
 [28.6,-593.36,3.8],[21.91,-598.0,4.6],[14.62,-592.28,3.4],[-25.71,-544.3,4.8],[-39.03,-544.22,4.5],
 [-57.65,-539.43,3.9],[-67.94,-534.7,4],[-89.08,-505.86,3.2],[-91.71,-501.17,3]]
 .filter(([x,z])=>clear([x,z])&&!surfaces.some(([,q])=>inPoly([x,z],q))&&
 ![...previous,...routes.map(([q])=>q)].some(q=>dist([x,z],q)<1.95)&&
 !D.t.some(p=>projected(p,[x,z])<2.8));
 const meshes={};
 for(const [k,v] of Object.entries(pos)){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();
  const material=new T.MeshStandardMaterial({color:k==='plaza'?0xc1b6a1:0xb4a893,roughness:.96});
  material.onBeforeCompile=s=>{
   s.vertexShader='varying vec2 encXZ;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nencXZ=position.xz;');
   s.fragmentShader='varying vec2 encXZ;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 v=encXZ/vec2(.65,.36);v.x+=.5*mod(floor(v.y),2.);vec2 a=abs(fract(v)-.5);
    float crisp=1.-smoothstep(.17,.53,max(length(dFdx(v)),length(dFdy(v))));
    float joints=smoothstep(.454,.486,max(a.x,a.y));
    diffuseColor.rgb*=1.-crisp*joints*${k==='plaza'?'.14':'.10'};
   `);
  };
  material.customProgramCacheKey=()=> 'encuentro-paving-'+k;
  const mesh=new T.Mesh(g,material);mesh.name='Encuentro · '+k;mesh.receiveShadow=true;scene.add(mesh);meshes[k]=mesh;
 }
 return {features,trees,meshes,okay,surfaces};
})();
