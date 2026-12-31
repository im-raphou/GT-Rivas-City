/* Exterior detail from user photographs cross-checked against the preserved PNOA base.
 Titles name places. The reference photos are never copied into textures. */
const oesteDetalles=(()=>{
 const middle=[
  [-399,278,3.8,0],[-389,288,5,0],[-385,301,4.2,0],[-379,309,3.4,1],[-371,322,3.1,0],
  [-359,339,3.7,1],[-350,347,5.1,0],[-339,355,4.9,0],[-327,367,3.7,0],[-315,374,4.4,1],
  [-307,365,3.4,0],[-317,355,2.2,1],[-330,348,3.1,0],[-343,332,4.1,0],[-355,318,2.5,1],
  [-371,303,3.2,0],[-397,288,2.6,1],[-369,314,2.4,0],[-319,364,4.2,0],[-313,383,3.0,1],
  [-302,375,3.4,0],[-290,365,2.6,0],[-343,359,3.1,0],[-353,330,2.7,1]
 ];
 // Cypresses along the ring and in front of the south-side commercial frontage.
 const tall=[
  [-222,58,8.5,2],[-206.5,63.4,7.6,2],[-190.3,61.0,8.7,2],[-182.5,53.0,8.0,2],
  [-189.1,75.2,8.6,2],[-169.5,58.4,8.5,2],[-214.2,24.0,8.1,2],[-202.4,26.8,9.1,2],
  [-188.4,33.2,7.1,2],[-182.2,28.5,7.9,2],[-226.1,45.1,8.7,2],[-169.1,85.0,6.6,2],
  [-237.3,121.7,6.0,2],[-210.5,115.9,6.8,2],[-209.2,143.0,6.0,2],[-244.7,142.8,7.9,2]
 ];
 const ridge=[[-329,105,4.2,1],[-330,117,6.2,0],[-313,121,4.7,0],[-320,139,3.9,0],[-304,132,5.0,0],[-308,104,4.3,1],[-296,119,5.1,0],[-335,135,4.1,1],[-347,143,4.8,0],
 [-374,151,3.9,0],[-350,143,4.3,0],[-376,165,3.8,1],[-343,154,5.45,0],[-351,169,4.5,1],[-356,162,5.4,0],[-381,172,3.8,1],[-366,178,4.9,0],[-351,181,4.3,0],[-340,170,4.5,1],[-340,181,3.8,0],[-362,191,4.6,0],[-378,192,3.3,0],[-369,208,3.9,1],[-344,202,4,0]];
 const major=[];
 for(const a of D.r){const [q,w,c]=a;if(walk.has(c))continue;for(let i=1;i<q.length;i++)if(q[i][0]>-465&&q[i][0]<-132&&q[i][1]>-32&&q[i][1]<500)major.push([q[i-1],q[i],w*.45]);}
 for(const [,q,n] of D.motorways)for(let i=1;i<q.length;i++)if(q[i][0]>-505&&q[i][0]<-100&&q[i][1]>-32&&q[i][1]<510)major.push([q[i-1],q[i],n*1.72+1.68]);
 function free(x,z){
  for(const [a,b,w] of major){
   if(x<Math.min(a[0],b[0])-w||x>Math.max(a[0],b[0])+w||z<Math.min(a[1],b[1])-w||z>Math.max(a[1],b[1])+w)continue;
   const dx=b[0]-a[0],dz=b[1]-a[1],s=clampN(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1),0,1);
   if(Math.hypot(x-a[0]-s*dx,z-a[1]-s*dz)<w+.38)return false;
  }
  return !outsideCut(x,z)&&!blocks.some(p=>x>=p.l-.22&&x<=p.r+.22&&z>=p.t-.22&&z<=p.b+.22);
 }
 const mm=new Map(),tmp=new T.Object3D(),foliage=new T.IcosahedronGeometry(1,2),stem=new T.CylinderGeometry(.065,.092,1,7);
 function leaf(m,g,x,y,z,X,Y,Z){const k=m+':'+g;let a=mm.get(k);if(!a){a={m,g,l:[]};mm.set(k,a);}a.l.push([x,y,z,X,Y,Z]);}
 const westTieTrees=(D.oeste?.westTie||[]).flatMap(([id,q,n])=>q.slice(1).map((b,j)=>({a:q[j],b,w:id==='320826408'?overpass.width*.5:n*1.63+.60})));
 const plants=[...middle,...tall,...ridge].filter(([x,z,h,k])=>free(x,z)&&!westTieTrees.some(({a,b,w})=>{
 const dx=b[0]-a[0],dz=b[1]-a[1],t=clampN(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1),0,1);
 return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)<w+(k===2?.8:h*.55)+.35;
 }));
 plants.forEach(([x,z,h,k],i)=>{
  const y=heightAt(x,z),g=hashF(x*i*.113+z);
  leaf(0x736047,1,x,y+h*.39,z,Math.max(.7,h*.23),h*.80,Math.max(.7,h*.23));
  if(k===2){
   for(let j=0;j<4;j++){const v=[1.0,.95,.77,.53][j];leaf(j%2?0x3d5642:0x344c39,0,x+(g-.50)*.29*j,y+h*(.32+j*.18),z,v*(.66+h*.086),h*(.27-j*.026),v*(.69+h*.056));}
  }else if(k===1){
   for(let j=0;j<5;j++){const a=j*Math.PI*.40+g;const r=h*.23;leaf(j%2?0x6a764c:0x596a3e,0,x+Math.sin(a)*r,y+h*.88,z+Math.cos(a)*r,r*1.12,h*.21,r*1.20);}
  }else{
   for(let j=0;j<6;j++){const a=j*2.15+g,r=h*.25;leaf([0x58683f,0x59744d,0x6c794b][j%3],0,x+Math.sin(a)*r*.86,y+h*(.69+(j%3)*.10),z+Math.cos(a)*r*.88,r*1.16,h*.29,r*1.08);}
  }
 });
 for(const {m,g,l} of mm.values()){
  const o=new T.InstancedMesh(g?stem:foliage,mat(m),l.length);
  l.forEach(([x,y,z,X,Y,Z],i)=>{tmp.position.set(x,y,z);tmp.scale.set(X,Y,Z);tmp.updateMatrix();o.setMatrixAt(i,tmp.matrix);});
  o.receiveShadow=true;o.castShadow=true;scene.add(o);
 }
 return {plants:plants.length,sameGrade:'real topographic basis; planting only approximated'};
})();
