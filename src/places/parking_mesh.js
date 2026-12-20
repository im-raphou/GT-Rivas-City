/* Original underground interior, loosely reconstructed; no exact stalls/doors are claimed. */
const parkingMesh=(()=>{
 const A=[],lines=[],V=[],C=[],Tops=[],arrows=[];
 const outline=(s,v,h)=>{const a=parking.sample(s);return [a.x-a.dz*v,parking.floor(s)+h,a.z+a.dx*v];}
 const quad=(arr,a,b,c,d)=>arr.push(...a,...b,...c,...a,...c,...d);
 const westWallTop=(p,s)=>p[1]+(Math.max(p[1]+.31,heightAt(p[0],p[2])+.19)-p[1])*smoothN((s-parking.westApron)/3.0);
 const C1=0x9e9c94,stations=parking.stations;
 for(let i=1;i<stations.length;i++){
  const s=stations[i-1],t=stations[i];
  const throat=parking.total-parking.throat;
  if(s>=throat)break;
  if(t<=parking.westApron)continue;
  const w=parking.width(s)*.5,d=parking.width(t)*.5;
  quad(A,outline(s,-w-.13,0),outline(t,-d-.13,0),outline(t,d+.13,0),outline(s,w+.13,0));
  const inside=s>=parking.west-.20&&t<=parking.east+.7;
  for(const k of [-1,1]){
   const a=outline(s,k*w,0),b=outline(t,k*d,0),A=inside?outline(s,k*w,3.35):[a[0],(s<parking.west?westWallTop(a,s):Math.max(a[1]+.31,heightAt(a[0],a[2])+.19)),a[2]],
    B=inside?outline(t,k*d,3.35):[b[0],(t<parking.west?westWallTop(b,t):Math.max(b[1]+.31,heightAt(b[0],b[2])+.19)),b[2]];
   const fork=parking.legs.branch.near((a[0]+b[0])/2,(a[2]+b[2])/2);
   if(parking.civicExit&&fork.s>1&&fork.s<28&&fork.d<parking.legs.branch.width(fork.s)/2+.16)continue;
   quad(V,a,b,B,A);
   quad(Tops,A,B,[B[0],B[1]-.20,B[2]],[A[0],A[1]-.20,A[2]]);
   const h=Math.min(s>parking.west+18&&s<parking.east-18?3.47:parking.width(s)*.5-.45,parking.width(s)*.5-.31)*k;
   quad(lines,outline(s,h-.055,.028),outline(t,h-.055,.028),outline(t,h+.055,.028),outline(s,h+.055,.028));
  }
  if(inside)quad(C,outline(s,-w,3.35),outline(t,-d,3.35),outline(t,d,3.35),outline(s,w,3.35));
 }
 for(let s=parking.west+38;s<parking.east-33;s+=2.68)for(const k of [-1,1]){
  const n=parking.width(s)*.5;if(n<7.0)continue;
  quad(lines,outline(s-.045,k*3.59,.04),outline(s+.045,k*3.59,.04),
    outline(s+.045,k*(n-.38),.04),outline(s-.045,k*(n-.38),.04));
 }
 function mesh(arr,c){if(!arr.length)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(arr,3));g.computeVertexNormals();
  const o=new T.Mesh(g,mat(c));o.receiveShadow=true;scene.add(o);}
 const branch=parking.legs.branch;
 const bp=(s,v,h=0)=>{const a=branch.sample(s);return [a.x-a.dz*v,branch.floor(s)+h,a.z+a.dx*v];};
 if(parking.civicExit)for(let i=1;i<parking.branchStations.length;i++){
  const s=parking.branchStations[i-1],t=parking.branchStations[i],w=branch.width(s)*.5,v=branch.width(t)*.5,mid=(s+t)*.5;
  const a0=branch.sample(mid),base=parkingBase.near(a0.x,a0.z),inBase=base.d<parkingBase.width(base.s)*.5-.22;
  quad(A,bp(s,-w-.13,-.012),bp(t,-v-.13,-.012),bp(t,v+.13,-.012),bp(s,w+.13,-.012));
  const indoor=mid<branch.portal+.34;
  for(const k of [-1,1]){
   const a=bp(s,k*w),b=bp(t,k*v),near=parkingBase.near((a[0]+b[0])/2,(a[2]+b[2])/2);
   if(s<28&&near.d<parkingBase.width(near.s)*.5-.10)continue;
   const c=indoor?bp(t,k*v,3.35):[b[0],Math.max(b[1]+.31,heightAt(b[0],b[2])+.19),b[2]],d=indoor?bp(s,k*w,3.35):[a[0],Math.max(a[1]+.31,heightAt(a[0],a[2])+.19),a[2]];
   quad(V,a,b,c,d);quad(Tops,d,c,[c[0],c[1]-.20,c[2]],[d[0],d[1]-.20,d[2]]);
   const m=k*(w-.29);quad(lines,bp(s,m-.055,.027),bp(t,m-.055,.027),bp(t,m+.055,.027),bp(s,m+.055,.027));
  }
  if(indoor&&!inBase)quad(C,bp(s,-w,3.35),bp(t,-v,3.35),bp(t,v,3.35),bp(s,w,3.35));
 }
 // The first and last metres share the existing street; no slab overlaps it.
 // Opposing directional markings tie each lane to the correct access.
 function oneArrow(s,side,dir){
  const v=side*1.52;
  quad(lines,outline(s-.60,v-.068,.031),outline(s+.60,v-.068,.031),outline(s+.60,v+.068,.031),outline(s-.60,v+.068,.031));
  const lead=s+dir*.92,base=s+dir*.32;
  const a=outline(base,v-.31,.031),b=outline(base,v+.31,.031),c=outline(lead,v,.031);lines.push(...a,...b,...c);
 }
 oneArrow(parking.total-9,-1,-1);oneArrow(parking.total-9,1,1);
 if(parking.civicExit){
  const s=branch.total,q=branch.sample(s),r=branch.width(s)*.5;
  const p=(j,v)=>{const x=q.x+q.dx*j-q.dz*v,z=q.z+q.dz*j+q.dx*v,t=Math.min(1,j/2.5);
   return [x,branch.floor(s)*(1-t)+(heightAt(x,z)+.034)*t+.014,z];};
  for(let j=0;j<2.5;j+=.5)quad(A,p(j,-r),p(j+.5,-r),p(j+.5,r),p(j,r));
 }
 // The west pedestrian crossing is on the asphalt, not on the removed terrain plane.
 for(let v=-2.25;v<2.25;v+=.56)
  quad(lines,outline(12.6,v,.032),outline(14.98,v,.032),outline(14.98,Math.min(2.28,v+.29),.032),outline(12.6,Math.min(2.28,v+.29),.032));
 for(let s=parking.east-5;s<parking.total-parking.throat;s+=2.9){const t=Math.min(s+1.5,parking.total-parking.throat);if(t>s)quad(lines,outline(s,-.056,.032),outline(t,-.056,.032),outline(t,.056,.032),outline(s,.056,.032));}
 // The exposed east mouth shares the street asphalt tone. Blend it into
 // the older parking surface along the ramp, without changing collision.
 const surface=new T.BufferGeometry(), tones=[],oldAsphalt=new T.Color(0x848582),streetAsphalt=new T.Color(0x555b64),tone=new T.Color();
 surface.setAttribute('position',new T.Float32BufferAttribute(A,3));
 for(let i=0;i<A.length;i+=3){
  const [x,z]=[A[i],A[i+2]];
  const near=x>128&&z<-37?parkingBase.near(x,z):null;
  const west=x<-37&&z>-59&&z<-31?parkingBase.near(x,z):null;
  const f=near?smoothN(clampN((near.s-parkingBase.total+13)/9,0,1)):west?1-smoothN(clampN((west.s-parkingBase.west+2)/8,0,1)):0;
  tone.copy(oldAsphalt).lerp(streetAsphalt,f);tones.push(tone.r,tone.g,tone.b);
 }
 surface.setAttribute('color',new T.Float32BufferAttribute(tones,3));surface.computeVertexNormals();
 const rampMaterial=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.89,side:T.DoubleSide});
 rampMaterial.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec2 apronPosition;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\napronPosition=position.xz;');
  shader.fragmentShader='varying vec2 apronPosition;\nfloat apronGrain(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }\n'+shader.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
    float aa=1.-smoothstep(.2,.8,max(length(dFdx(apronPosition))*16.,length(dFdy(apronPosition))*16.));
    float gr=mix(apronGrain(floor(apronPosition*26.)),apronGrain(floor(apronPosition*115.)),.33)-.5;
    float shade=sin(apronPosition.x*.083+apronPosition.y*.029)*sin(apronPosition.y*.104-apronPosition.x*.032);
    diffuseColor.rgb*=1.+aa*gr*.35+.032*shade;`);
 };
 const pavement=new T.Mesh(surface,rampMaterial);pavement.name='Rivas Centro · rampas';
 pavement.receiveShadow=true;scene.add(pavement);
 mesh(lines,0xe5ddd0);mesh(V,C1);mesh(C,0xa0a09b);mesh(Tops,0x707575);
 const bright=new T.MeshStandardMaterial({color:0xf0f6ff,roughness:.58,emissive:0xecf5fd,emissiveIntensity:1.04});
 function box(c,xyz,X,Y,Z){const o=new T.Mesh(new T.BoxGeometry(X,Y,Z),typeof c==='number'?mat(c):c);o.position.set(...xyz);o.receiveShadow=true;scene.add(o);return o;}
 if(parking.civicExit)for(let s=15;s<branch.portal-2;s+=7.6){const a=branch.sample(s),o=box(bright,bp(s,0,3.14),2.0,.13,.23);o.rotation.y=Math.atan2(-a.dz,a.dx);}
 for(let s=parking.west+8;s<parking.east-6;s+=7.6){
  const a=parking.sample(s),p=outline(s,0,3.14),x=box(bright,p,2.0,.13,.23);x.rotation.y=Math.atan2(-a.dz,a.dx);
  const w=parking.width(s);if(w>12&&Math.floor(s/7.6)%2===0)for(const k of [-1,1]){
   const t=outline(s,k*(w*.5-.38),1.62);box(0xb2b1a3,t,.42,3.23,.42);box(0xb7a04d,[t[0],t[1]-.77,t[2]],.445,.59,.445);
  }
  for(const k of [1,-1]){
   const y=parking.floor(s)+1.4,w=parking.width(s)*.5-.04,p=outline(s,k*w,0),q=parking.sample(s-1.1),f=parking.sample(s+1.1),L=Math.hypot(f.x-q.x,f.z-q.z)||1;
   const e={a:[p[0],p[2]],L:2.2,dx:(f.x-q.x)/L,dz:(f.z-q.z)/L,nx:k*a.dz,nz:-k*a.dx};
   if(Math.floor(s/7.6)%3===0)sign('P  −1',e,0,y,.10,1.53,.39,'#eee9d9','#3a6482');
  }
 }
 for(const [s,name] of [[parking.west+.32,'P · RIVAS CENTRO'],[parking.east-.5,'← ENTRADA   |   SALIDA →']]){
  const f=parking.sample(s),p=outline(s,0,3.15);
  const e={a:[p[0],p[2]],L:3,dx:-f.dz,dz:f.dx,nx:-f.dx,nz:-f.dz};
  sign(name,e,0,p[1]-.07,.095,3.9,.45,'#f1f0e6','#365064');
 }
 return {length:parking.total+(parking.civicExit?branch.total:0),approximate:true};
})();
