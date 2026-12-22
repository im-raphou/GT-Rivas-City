/* Public paths and garden geometry: OpenStreetMap contributors (ODbL).
   Width, finish and planting treatment are illustrative; no changes to navigation. */
const naranjoGround=(()=>{
 const axes={"197921117":[[62.22,-637.75],[60.24,-637.48],[13.52,-606.21],[-39.86,-570.5],[-87.15,-540.03],[-106.13,-527.79],[-140.17,-505.59]],"197921124":[[29.25,-570.95],[26.29,-565.28],[-20.0,-534.09],[-44.7,-517.58],[-49.02,-515.54],[-55.39,-515.54],[-64.95,-512.58],[-69.95,-509.86],[-76.32,-503.94],[-80.19,-498.72],[-84.06,-492.36],[-114.28,-471.28],[-118.42,-468.39]],"197921127":[[13.52,-606.21],[9.91,-597.07],[9.91,-591.39],[11.04,-584.8],[13.55,-580.95],[21.74,-573.9],[29.25,-570.95],[38.85,-568.26],[42.19,-567.69],[44.02,-567.38]],"539378454":[[9.07,-843.28],[12.2,-841.92],[13.76,-839.1],[43.71,-737.98],[44.37,-735.73],[47.44,-725.03],[50.3,-715.03],[55.24,-695.33],[58.94,-673.84],[60.29,-662.95],[60.48,-661.37],[60.48,-654.48],[60.58,-645.08],[60.54,-643.48],[60.48,-640.29],[60.24,-637.48],[57.74,-617.79],[54.86,-604.73],[50.16,-586.62],[42.19,-567.69],[12.72,-503.98]],"539385208":[[54.5,-642.4],[-142.62,-515.29],[-144.86,-514.01],[-186.36,-490.21],[-228.19,-473.23]],"539385210":[[54.5,-642.4],[59.26,-644.5],[60.58,-645.08],[68.04,-647.03],[75.74,-649.55]],"1409770176":[[-36.18,-570.95],[6.38,-599.45],[5.35,-593.73],[6.15,-588.93],[8.15,-584.04],[-30.65,-561.0],[-36.18,-570.95]],"1409770177":[[-24.02,-550.98],[12.11,-574.84],[19.49,-571.36],[26.26,-569.59],[-18.01,-540.41],[-24.02,-550.98]],"1409770178":[[58.41,-633.25],[15.49,-604.96],[11.94,-597.21],[11.94,-590.79],[13.2,-585.46],[17.7,-580.41],[24.86,-576.44],[33.58,-575.18],[42.25,-575.74],[44.43,-576.01],[49.21,-587.03],[57.87,-625.88],[58.41,-633.25]]};
 const pathIds=['197921117','197921127','197921124'];
 const gardenIds=['1409770176','1409770177','1409770178'];
 const cycling=['539378454','539385208','539385210'];
 const modelBounds=([x,z])=>x>-175&&x<80&&z>-760&&z<-440;
 const collisionBuildings=D.b.map(b=>b[0]).filter(q=>q.some(modelBounds));
 const hardRoads=D.r.filter(([q,w,c])=>q.some(modelBounds)&&['living_street','residential','service','tertiary','secondary','primary','unclassified'].includes(c));
 const strips=hardRoads.map(([q,w])=>[q,w*.5+.09]).concat(cycling.map(id=>[axes[id],1.22]));
 const edgeDist=(p,q)=>{
  let min=Infinity;
  for(let i=1;i<q.length;i++){
   const a=q[i-1],b=q[i],x=b[0]-a[0],z=b[1]-a[1];
   const u=clampN(((p[0]-a[0])*x+(p[1]-a[1])*z)/(x*x+z*z||1),0,1);
   min=Math.min(min,(a[0]+u*x-p[0])**2+(a[1]+u*z-p[1])**2);
  }
  return Math.sqrt(min);
 };
 const gardens=gardenIds.map(id=>axes[id].slice(0,-1));
 const allPaths=pathIds.map(id=>axes[id]);
 const midpoint=(a,b)=>[(a[0]+b[0])*.5,(a[1]+b[1])*.5];
 const inBuilding=surveyFootprints(collisionBuildings),inStrip=surveyWayMask(strips),inWalk=surveyWayMask(allPaths.map(q=>[q,1.07])),inGarden=surveyFootprints(gardens);
 function allowed(p,isGarden){
  const [x,z]=p;
  return modelBounds(p)&&!curbGrid.carriageway(x,z)&&!curbGrid.rise(x,z)&&
   !outsideCut(x,z)&&!inBuilding(x,z)&&
   !inStrip(x,z)&&
   (isGarden?!inWalk(x,z):!inGarden(x,z));
 }
 const features=[],geom={garden:[],walk:[]};
 function triangle(k,a,b,c,stat){
  const center=[(a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3];
  if(![a,b,c,midpoint(a,b),midpoint(b,c),midpoint(c,a),center].every(p=>allowed(p,k==='garden')))return false;
  const det=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  if(Math.abs(det)<.00001)return false;
  for(const [x,z] of det<0?[a,b,c]:[a,c,b])geom[k].push(x,heightAt(x,z)+(k==='garden'?.042:.062),z);
  stat.area+=Math.abs(det)*.5;stat.centres.push(center);return true;
 }
 for(const id of pathIds){
  const q=axes[id],stat={id,area:0,length:0,centres:[],walk:[]};
  const W=.91;
  for(let i=1;i<q.length;i++){
   const a=q[i-1],b=q[i],L=projected(a,b),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L,N=Math.ceil(L/.45);
   const p=(j,s)=>[a[0]+j*L/N*dx-s*dz,a[1]+j*L/N*dz+s*dx];
   for(let j=0;j<N;j++){
    let valid=0;
    for(const [l,h] of [[-W,-W/2],[-W/2,0],[0,W/2],[W/2,W]]){
     const u=p(j,l),v=p(j+1,l),w=p(j+1,h),x=p(j,h);
     valid+=Number(triangle('walk',u,v,w,stat))+Number(triangle('walk',u,w,x,stat));
    }
    if(valid>=4){stat.length+=L/N;stat.walk.push([p(j,0),p(j+1,0)]);}
   }
  }
  features.push(stat);
 }
 for(let i=0;i<gardens.length;i++){
  const q=gardens[i],stat={id:gardenIds[i],area:0,centres:[]};
  function sub(a,b,c,depth){
   if(depth<=0||Math.max(projected(a,b),projected(b,c),projected(c,a))<1.6){triangle('garden',a,b,c,stat);return;}
   const u=midpoint(a,b),v=midpoint(b,c),w=midpoint(c,a);
   sub(a,u,w,depth-1);sub(u,b,v,depth-1);sub(w,v,c,depth-1);sub(u,v,w,depth-1);
  }
  for(const is of T.ShapeUtils.triangulateShape(q.map(a=>new T.Vector2(...a)),[]))sub(...is.map(j=>q[j]),6);
  features.push(stat);
 }
 const meshes={};
 for(const [k,v] of Object.entries(geom)){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();
  const m=new T.MeshStandardMaterial({color:k==='garden'?0x657445:0xc2b39e,roughness:.96});
  m.onBeforeCompile=s=>{
   s.vertexShader='varying vec2 nrGround;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nnrGround=position.xz;');
   s.fragmentShader='varying vec2 nrGround;\nfloat nrRand(vec2 p){return fract(sin(dot(p,vec2(71.11,18.79)))*9471.75);}\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 p=nrGround;
    float damp=1.-smoothstep(.06,.45,max(fwidth(p.x),fwidth(p.y)));
    diffuseColor.rgb*=1.+(nrRand(floor(p*26.))-.5)*damp*.16+(nrRand(floor(p*3.))-.5)*.09;
    ${k==='walk'?'vec2 q=mat2(.834,-.552,.552,.834)*p/vec2(.45,.30); q.x+=.5*mod(floor(q.y),2.); float a=1.-smoothstep(.13,.5,max(fwidth(q.x),fwidth(q.y))); vec2 d=abs(fract(q)-.5); diffuseColor.rgb*=1.-.24*a*smoothstep(.454,.499,max(d.x,d.y));':''}
   `);
  };
  m.customProgramCacheKey=()=> 'naranjo055-'+k;
  const o=new T.Mesh(g,m);o.name='Naranjo · '+k;o.receiveShadow=true;scene.add(o);meshes[k]=o;
 }
 return {features,allowed,meshes};
})();
