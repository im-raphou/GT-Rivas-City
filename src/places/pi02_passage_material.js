/* PI-02 · Calle de Zeus shoulder finish (OSM w90056317). The OSM axis and width are mapped;
   concrete modules, joints and shallow edges are a visual interpretation.
   No road, grade, fixtures, colliders or navigation are added. */
const pi02Passage=(()=>{
 const row=D.coreRoadSurvey?.roads?.find(r=>r[7]==='Calle de Zeus'&&Math.hypot(r[0][0][0]+218.8,r[0][0][1]+110.08)<.03);
 if(!row)return null;
 const [[a,b],width]=row,[x,z]=a,dx=b[0]-x,dz=b[1]-z,L=Math.hypot(dx,dz), ux=dx/L,uz=dz/L;
 const Q=(u,v)=>[x+ux*u-uz*v,z+uz*u+ux*v];
 const scope=q=>q.some(([x,z])=>x>-227&&x<-167&&z>-129&&z<-96);
 const building=D.b.map(b=>b[0]).filter(scope),existingGreen=D.p.filter(scope);
 const dseg=(x,z,a,b)=>{const u=b[0]-a[0],v=b[1]-a[1],t=clampN(((x-a[0])*u+(z-a[1])*v)/(u*u+v*v||1),0,1);return Math.hypot(x-a[0]-u*t,z-a[1]-v*t);};
 const insideOrNear=(x,z,q,d)=>fundInside(x,z,q)||q.some((b,i)=>dseg(x,z,q[(i+q.length-1)%q.length],b)<d);
 const allow=(u,v)=>{
  if(Math.abs(v)<width*.5+.075||u<2.10||u>L-2.60)return false;
  const [x,z]=Q(u,v);
  return !curbGrid.carriageway(x,z)&&!curbGrid.rise(x,z)&&!parking.isCut(x,z,.15)&&
   !mallCourtyard.contains(x,z,.18)&&!outsideCut(x,z)&&
   !building.some(q=>insideOrNear(x,z,q,.11))&&!existingGreen.some(q=>insideOrNear(x,z,q,.04));
 };
 const groups={slabs:{xyz:[],uv:[]},trim:{xyz:[],uv:[]}};
 const pavingColor=0xbcb4a7,naturalKerb=0xb2a999;
 const height=(u,v,lift)=>{const p=Q(u,v);return [p[0],heightAt(...p)+lift,p[1]];};
 const K=(u)=>smoothN(Math.min((u-2.1)/3.35,(L-2.60-u)/3.35));
 function quad(g,a,b,c,d,offsets){
  const [A,B,C,E]=[a,b,c,d].map(([u,v],k)=>height(u,v,offsets[k]*K(u)+.006));
  if(c[1]>b[1]){g.xyz.push(...A,...C,...B,...A,...E,...C);g.uv.push(...a,...c,...b,...a,...d,...c);}
  else{g.xyz.push(...A,...B,...C,...A,...C,...E);g.uv.push(...a,...b,...c,...a,...c,...d);}
 }
 const clean=[];
 let discarded=0,paintedArea=0,maxLift=0;
 const N=Math.ceil((L-4.77)/.41);
 for(let i=0;i<N;i++){
  const u0=2.15+i*(L-4.82)/N,u1=2.15+(i+1)*(L-4.82)/N,u=(u0+u1)/2;
  for(const s of [-1,1]){
   const edge=width*.5+.082,wide=edge+1.62*mixR(.46,1,K(u));
   // Test both ends, midpoint, and inset boundary so no strip crosses a setback or mapped curb.
   const tested=(v,w)=>[u0,u,u1].every(t=>[v,(v+w)*.5,w].every(p=>allow(t,s*p)));
   if(tested(edge,edge+.155)){
    quad(groups.trim,[u0,s*edge],[u1,s*edge],[u1,s*(edge+.155)],[u0,s*(edge+.155)],[.016,.016,.045,.045]);
    maxLift=Math.max(maxLift,.045*K(u)+.006);
   }
   for(let v=edge+.155;v<wide-.006;v+=.23){
    const w=Math.min(v+.23,wide);
    if(w-v<.035||!tested(v,w)){discarded++;continue;}
    const rise=n=>n>wide-.26?mixR(.045,.012,clampN((n-wide+.26)/.26,0,1)):.045;
    quad(groups.slabs,[u0,s*v],[u1,s*v],[u1,s*w],[u0,s*w],[rise(v),rise(v),rise(w),rise(w)]);
    paintedArea+=(u1-u0)*(w-v);clean.push(Q(u,s*(v+w)*.5));
   }
  }
 }
 function pavingMaterial(color,isSlab){
  const matl=new T.MeshStandardMaterial({color,roughness:.89,side:T.DoubleSide});
  matl.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec2 piModule;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npiModule=uv;');
   shader.fragmentShader='varying vec2 piModule;\nfloat piNoise(vec2 p){return fract(sin(dot(p,vec2(71.37,111.19)))*11793.5);}\n'+shader.fragmentShader
    .replace('#include <color_fragment>',`#include <color_fragment>
     vec2 run=piModule/vec2(${isSlab?'.36,.28':'1.02,.18'});
     run.x+=${isSlab?'.5':'0.'}*mod(floor(run.y),2.0);
     vec2 f=abs(fract(run)-.5);
     float flatness=1.-smoothstep(.16,.66,max(fwidth(run.x),fwidth(run.y)));
     float joint=smoothstep(.467,.5,${isSlab?'max(f.x,f.y)':'f.x'});
     float seam=smoothstep(.30,.457,max(f.x,f.y))*(1.-joint);
     float stone=(piNoise(floor(run))-.5)*.135+(piNoise(floor(piModule*104.))-.5)*.055;
     diffuseColor.rgb*=1.+flatness*(stone+seam*.10-joint*.28);
    `);
  };
  matl.customProgramCacheKey=()=>isSlab?'pi02-module-slip-cast':'pi02-module-kerb';
  return matl;
 }
 const meshes=[];
 for(const [name,{xyz,uv}] of Object.entries(groups)){
  if(!xyz.length)continue;
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.computeVertexNormals();
  // Both carriageway flanks are separate; keep their authored surface normals
  // upwards even on the opposite offset, without rendering a thick obstruction.
  const norm=geo.getAttribute('normal');
  for(let i=0;i<norm.count;i++)if(norm.getY(i)<0)norm.setXYZ(i,-norm.getX(i),-norm.getY(i),-norm.getZ(i));
  const o=new T.Mesh(geo,pavingMaterial(name==='slabs'?pavingColor:naturalKerb,name==='slabs'));
  o.name='PI-02 Zeus · '+name;o.receiveShadow=true;scene.add(o);meshes.push(o);
 }
 return {length:L,paintedArea:+paintedArea.toFixed(2),centres:clean,discarded,maxLift,triangles:meshes.reduce((s,o)=>s+o.geometry.attributes.position.count/3,0)};
})();
