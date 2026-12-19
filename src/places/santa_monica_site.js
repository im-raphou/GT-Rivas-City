/* Calle de las Acacias 120; public exterior. OSM W9192029 / amenity W1171245151.
   Municipal visual reference:
   https://sede-electronica.rivasciudad.es/wp-content/uploads/sites/6/2018/04/centro-de-salud-santa-monica.jpg */
function buildSantaMonica(THREE,scene,height){
 const q=[[1143.68,-543.1],[1141.24,-547.2],[1186.44,-575.34],[1188.04,-572.64],[1213.88,-528.99],[1168.58,-501.67]];
 const a=q[1],b=q[2],L=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
 const P=(u,v)=>[a[0]+u*dx-v*dz,a[1]+u*dz+v*dx], W=(u,v,y)=>{const [x,z]=P(u,v);return [x,y,z];};
 const Y=height(...P(25,-1.7)),roof=Y+5.25,fasciaBottom=roof-2.37, angle=-Math.atan2(dz,dx);
 const grp=new THREE.Group(), out=new Map(),inst=new Map();grp.name='Centro de Salud Santa Mónica · exterior';
 const tri=(c,...p)=>{if(!out.has(c))out.set(c,[]);out.get(c).push(...p.flat());};
 const quad=(c,p0,p1,p2,p3)=>{tri(c,p0,p1,p2);tri(c,p0,p2,p3);};
 const box=(c,u,v,y,w,h,d)=>{
  const o=new THREE.Object3D();o.position.set(...W(u,v,y));o.rotation.y=angle;o.scale.set(w,h,d);o.updateMatrix();
  if(!inst.has(c))inst.set(c,[]);inst.get(c).push(o.matrix.clone());
 };
 const hcol=0xb9b8ad,upper=0xaaa99e,soffit=0xd4d0c3, glass=0x344c50,metal=0xa7aaa5,dark=0x414749;
 for(let i=0;i<15;i++){
  const u0=L*i/15,u1=L*(i+1)/15;box(i%4===0?0xb7b6ac:hcol,(u0+u1)/2,-.11,(roof+fasciaBottom)*.5,u1-u0-.032,roof-fasciaBottom,.31);
 }
 quad(soffit,W(0,-.17,fasciaBottom),W(L,-.17,fasciaBottom),W(L,2.52,fasciaBottom),W(0,2.52,fasciaBottom));
 box(upper,L*.5,0,roof+.045,L+.032,.1,.23);
 const low=(u,v=2.45)=>height(...P(u,v))-.08;
 for(let i=0;i<12;i++){
  const u0=1.15+i*(L-2.3)/12,u1=1.15+(i+1)*(L-2.3)/12,u=(u0+u1)/2;
  const l=low(u),isDoor=i===4||i===5, window=i>=3&&i<=8;
  const c=isDoor?0x253938:window?glass:0x878a82;
  quad(c,W(u0,2.42,low(u0)),W(u1,2.42,low(u1)),W(u1,2.42,fasciaBottom-.14),W(u0,2.42,fasciaBottom-.14));
  box(dark,u0,2.34,(l+fasciaBottom)*.5,.105,Math.max(.35,fasciaBottom-l),.105);
  if(!isDoor&&(i===1||i===2||i===6||i===7||i===8||i===10)){
   for(let h=l+.47;h<fasciaBottom-.31;h+=.143)box(metal,u,2.28,h,u1-u0-.115,.056,.084);
  }
  if(isDoor){
   box(0x536161,u,2.33,(l+fasciaBottom)*.5,.075,Math.max(.65,fasciaBottom-l),.077);
   box(0x777e70,u,2.31,l+1.02,u1-u0-.14,.052,.09);
   box(0x989d90,u,2.63,l+.06,u1-u0-.11,.085,.58);
  }
  if(i%2===0)box(0xece7cc,u,1.14,fasciaBottom-.019,.115,.033,.115);
 }
 const pol=q.map(([x,z])=>new THREE.Vector2(x,z));
 for(const ids of THREE.ShapeUtils.triangulateShape(pol,[]))tri(0xb9b4a1,...ids.map(i=>[q[i][0],roof,q[i][1]]));
 for(let i=0;i<q.length;i++){
  if(i===1)continue;
  const A=q[i],B=q[(i+1)%q.length],n=Math.max(1,Math.ceil(Math.hypot(B[0]-A[0],B[1]-A[1])/4));
  for(let j=0;j<n;j++){
   const mix=t=>[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t],a=mix(j/n),b=mix((j+1)/n);
   quad(i===4?0xa2a298:0xaeada2,[a[0],height(...a)-.27,a[1]],[b[0],height(...b)-.27,b[1]],[b[0],roof,b[1]],[a[0],roof,a[1]]);
  }
 }
 for(const [u,v,w] of [[24.8,12.3,36.3],[27.9,25.9,46.6],[27.9,43.2,45.4]]){
  box(0x8c8d80,u,v,roof+.25,w,.48,2.09);box(0x505c5a,u,v,roof+.52,w-.32,.11,1.58);
  for(let t=-w*.5+.7;t<w*.5-.3;t+=1.46)box(0x929d95,u+t,v,roof+.59,.065,.09,1.73);
 }
 for(const [u,v] of [[7.5,35],[42,36],[44.5,39.6]])box(0xa6a598,u,v,roof+.32,1.78,.63,1.23);
 const floorColors=new Set([0xb3b0a5,0xb1aea2,0x537c95,0xd1bb61,0xe3e0cd]);
 const at=(u,v,d=.043)=>{const p=P(u,v);return [p[0],height(...p)+d,p[1]];};
 for(let i=0;i<24;i++)for(let j=0;j<6;j++){
  const u=L*i/24,U=L*(i+1)/24,v=-6.66+j*1.52,V=v+1.52;
  quad(i%3===0?0xb1aea2:0xb3b0a5,at(u,v),at(U,v),at(U,V),at(u,V));
 }
 // Representative accessible space visible in the municipal exterior photograph.
 for(let u=29.4;u<34.85;u+=.39){
  const U=Math.min(u+.39,34.85);
  quad(0x537c95,at(u,-9.6,.057),at(U,-9.6,.057),at(U,-7.22,.057),at(u,-7.22,.057));
 }
 for(let u=19.9;u<27.7;u+=1.17){
  quad(0xd1bb61,at(u,-9.41,.054),at(u+.1,-9.41,.054),at(u+.90,-7.22,.054),at(u+.80,-7.22,.054));
 }
 const marking=(a,b,w=.097)=>{const x=b[0]-a[0],z=b[1]-a[1],L=Math.hypot(x,z)||1,dx=-z/L*w*.5,dz=x/L*w*.5;
  quad(0xe3e0cd,at(a[0]+dx,a[1]+dz,.066),at(b[0]+dx,b[1]+dz,.066),at(b[0]-dx,b[1]-dz,.066),at(a[0]-dx,a[1]-dz,.066));};
 const symbol=[32.2,-8.51];
 for(let i=0;i<17;i++){const a=.06+5.25*i/17,b=.06+5.25*(i+1)/17;marking([symbol[0]+.43*Math.cos(a),symbol[1]+.43*Math.sin(a)],[symbol[0]+.43*Math.cos(b),symbol[1]+.43*Math.sin(b)]);}
 for(const [A,B] of [[[-.12,.62],[-.03,.22]],[[-.03,.22],[.41,.22]],[[.41,.22],[.58,-.16]],[[.58,-.16],[.73,-.12]],[[-.05,.44],[.26,.43]]])marking([symbol[0]+A[0],symbol[1]+A[1]],[symbol[0]+B[0],symbol[1]+B[1]]);
 for(let i=0;i<12;i++){
  const a=i/12*Math.PI*2,b=(i+1)/12*Math.PI*2;
  tri(0xe3e0cd,at(symbol[0]-.19,symbol[1]+.74,.067),at(symbol[0]-.19+.097*Math.cos(a),symbol[1]+.74+.097*Math.sin(a),.067),at(symbol[0]-.19+.097*Math.cos(b),symbol[1]+.74+.097*Math.sin(b),.067));
 }
 for(const [c,vertices] of out){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:c,side:THREE.DoubleSide,roughness:.92}));
  if(c===0xb3b0a5||c===0xb1aea2){
   m.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 tileP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntileP=position.xz;');
    shader.fragmentShader='varying vec2 tileP;\n'+shader.fragmentShader
     .replace('#include <color_fragment>',`#include <color_fragment>
      vec2 uv=mat2(${dx},${-dz},${dz},${dx})*tileP/vec2(.325,.38);
      vec2 f=abs(fract(uv)-.5);float aa=1.-smoothstep(.20,.64,max(length(dFdx(uv)),length(dFdy(uv))));
      diffuseColor.rgb*=1.-aa*.20*smoothstep(.454,.493,max(f.x,f.y));`);
   };m.customProgramCacheKey=()=> 'santa-monica-pavement-33';
  }
  m.receiveShadow=true;m.castShadow=!floorColors.has(c);grp.add(m);
 }
 const cube=new THREE.BoxGeometry(1,1,1);
 for(const [c,mats] of inst){const m=new THREE.InstancedMesh(cube,new THREE.MeshStandardMaterial({color:c,roughness:.81}),mats.length);mats.forEach((v,i)=>m.setMatrixAt(i,v));m.instanceMatrix.needsUpdate=true;m.castShadow=(c!==metal);m.receiveShadow=true;grp.add(m);}
 const canvas=document.createElement('canvas');canvas.width=1536;canvas.height=132;const g=canvas.getContext('2d');
 g.font='600 80px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';
 g.fillStyle='rgba(49,45,38,.68)';g.fillText('Centro de Salud  SANTA MÓNICA',769,70);
 g.fillStyle='#d5d0bc';g.strokeStyle='#7d796e';g.lineWidth=1.1;g.strokeText('Centro de Salud  SANTA MÓNICA',766,64);g.fillText('Centro de Salud  SANTA MÓNICA',766,64);
 const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;
 const m=new THREE.Mesh(new THREE.PlaneGeometry(34.0,2.2),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,alphaTest:.07}));
 m.position.set(...W(29.3,-.279,(roof+fasciaBottom)*.5));m.rotation.y=angle+Math.PI;grp.add(m);
 scene.add(grp);
 return {id:'9192029',amenity:'1171245151',footprint:q,entrance:P(22.7,-.85),visit:P(22.7,-6.15),streetLength:+L.toFixed(2),external:true,estimated:true};
}
const santaMonicaSite=buildSantaMonica(T,scene,heightAt);
blocks.push({...datumOf(santaMonicaSite.footprint),q:santaMonicaSite.footprint,kind:'santaMonica'});
