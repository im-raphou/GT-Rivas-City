/* Avenida de Covibar → Clarín. OSM w367909247; five flights as documented
   by the municipality. Rise/tread dimensions below are game estimates. */
const clarinSteps=(()=>{
 const n=EXPANSION.rTags.findIndex(t=>t[0]==='367909247'),axis=n<0?[]:EXPANSION.r[n][0];
 if(axis.length!==13)return {at:()=>null,near:()=>false,polys:[],axis};
 const lo=heightAt(...axis[0])+.055,hi=heightAt(...axis.at(-1))+.055;
 const levels=[0,.012,.175,.175,.34,.34,.55,.55,.765,.765,.99,.99,1].map(t=>lo+(hi-lo)*t);
 const flights=new Set([1,3,5,7,9]),width=1.42,half=width*.5,polys=[],surfaces=[],body=[],nosing=[];
 const normal=(a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);return [-dz/L,dx/L];};
 const normals=axis.map((p,i)=>{
  const a=i?normal(axis[i-1],p):normal(p,axis[i+1]),b=i<axis.length-1?normal(p,axis[i+1]):a;
  const d=Math.max(1.05,1+a[0]*b[0]+a[1]*b[1]);return [(a[0]+b[0])/d,(a[1]+b[1])/d];
 });
 const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
 const rail=[];
 let steps=0,maxRise=0;
 function quad(arr,a,b,c,d){arr.push(...a,...b,...c,...a,...c,...d);}
 for(let k=0;k<axis.length-1;k++){
  const a=axis[k],b=axis[k+1],y0=levels[k],y1=levels[k+1],flight=flights.has(k);
  const K=flight?Math.ceil(Math.abs(y1-y0)/.157):Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.7);
  const edge=(t,w)=>{const [x,z]=mix(a,b,t),[nx,nz]=mix(normals[k],normals[k+1],t);return [x+w*nx,z+w*nz];};
  const elev=(p,y)=>[p[0],y,p[1]];
  polys.push([edge(0,-half+.025),edge(1,-half+.025),edge(1,half-.025),edge(0,half-.025)]);
  for(let i=0;i<K;i++){
   const t=i/K,u=(i+1)/K,h0=y0+(y1-y0)*t,h1=y0+(y1-y0)*u,s=flight?h1:h0;
   const A=edge(t,-half),B=edge(u,-half),C=edge(u,half),D=edge(t,half);
   const p=elev(A,s),q=elev(B,h1),r=elev(C,h1),v=elev(D,s);
   surfaces.push([p,q,r],[p,r,v]);quad(body,p,q,r,v);
   if(flight){
    quad(body,p,v,elev(D,h0),elev(A,h0));steps++;maxRise=Math.max(maxRise,h1-h0);
    const e=t+Math.min((u-t)*.24,.018);
    quad(nosing,elev(A,s+.004),elev(edge(e,-half),s+.004),elev(edge(e,half),s+.004),elev(D,s+.004));
   }
   for(const [U,V] of [[p,q],[v,r]]){
    const base=([x,y,z])=>[x,Math.min(y-.09,heightAt(x,z)-.35),z];
    quad(body,U,V,base(V),base(U));
   }
  }
  if(k>0&&k<axis.length-2)for(const o of [-half+.055,half-.055]){
   const A=elev(edge(0,o),y0+.93),B=elev(edge(1,o),y1+.93);rail.push([A,B],[A,elev(edge(0,o),y0)]);
  }
 }
 for(const [name,v,color] of [['Clarín escalones',body,0x985e53],['Clarín cantos',nosing,0xb48474]]){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();
  const m=new T.Mesh(g,new T.MeshStandardMaterial({color,roughness:.89,side:T.DoubleSide}));m.name=name;m.receiveShadow=true;scene.add(m);
 }
 if(rail.length){
  const m=new T.InstancedMesh(new T.CylinderGeometry(.025,.025,1,6),mat(0x454947),rail.length),dummy=new T.Object3D();
  const up=new T.Vector3(0,1,0);
  rail.forEach(([a,b],i)=>{const A=new T.Vector3(...a),d=new T.Vector3(...b).sub(A);
    dummy.position.copy(A).addScaledVector(d,.5);dummy.quaternion.setFromUnitVectors(up,d.clone().normalize());dummy.scale.set(1,d.length(),1);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);
  });m.name='Clarín barandillas';scene.add(m);
 }
 const bounds=(x,z)=>x> -471&&x< -451&&z> -690&&z< -667;
 function at(x,z){
  if(!bounds(x,z))return null;
  let y=null;
  for(const [a,b,c] of surfaces){
   const x0=x-a[0],z0=z-a[2],ux=b[0]-a[0],uz=b[2]-a[2],vx=c[0]-a[0],vz=c[2]-a[2],d=ux*vz-uz*vx;
   if(Math.abs(d)<1e-8)continue;
   const u=(x0*vz-z0*vx)/d,v=(ux*z0-uz*x0)/d;
   if(u>=-1e-5&&v>=-1e-5&&u+v<=1.00001){const Y=a[1]+u*(b[1]-a[1])+v*(c[1]-a[1]);y=y===null?Y:Math.max(Y,y);}
  }
  return y;
 }
 function near(x,z,margin=0){
  if(!bounds(x,z))return false;
  return at(x,z)!==null||margin>0&&[[margin,0],[-margin,0],[0,margin],[0,-margin]].some(([u,v])=>at(x+u,z+v)!==null);
 }
 return {at,near,polys,axis,steps,maxRise,levels,flights:flights.size,width};
})();
