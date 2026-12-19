/* The retaining walls, ground aperture and walkable steps use a shared courtyard profile. */
const mallPatioMesh=(()=>{
 const c=mallCourtyard,{U0,U1,V0,V1,stairWidth,stairStart,stairEnd,n,topY,lowY}=c;
 const A=[],V=[],P=[],E=[],J=[],St=[];
 const xyz=(u,v,y)=>{const [x,z]=c.point(u,v);return [x,y,z];};
 const rim=(u,v)=>heightAt(...c.point(u,v))+.05;
 const quad=(ar,a,b,c,d)=>ar.push(...a,...b,...c,...a,...c,...d);
 const box=(ar,a,b,l,h,y)=>quad(ar,xyz(a,l,y),xyz(b,l,y),xyz(b,h,y),xyz(a,h,y));
 box(A,U0,U1,V0,V1,lowY);
 for(let i=0;i<n;i++){
  const t=stairStart-(stairStart-stairEnd)*i/n,u=stairStart-(stairStart-stairEnd)*(i+1)/n,y=topY-(topY-lowY)*(i+1)/n;
  const prev=i?topY-(topY-lowY)*i/n:topY;
  box(St,U0,U0+stairWidth,u,t,y);
  quad(V,xyz(U0,t,y),xyz(U0+stairWidth,t,y),xyz(U0+stairWidth,t,prev),xyz(U0,t,prev));
  box(E,U0+.10,U0+stairWidth-.05,t-.060,t-.002,y+.012);
  quad(V,xyz(U0+stairWidth,u,lowY),xyz(U0+stairWidth,t,lowY),xyz(U0+stairWidth,t,y),xyz(U0+stairWidth,u,y));
 }
 const railSegments=[[U0,V0,U1,V0],[U1,V0,U1,V1],[U1,V1,U0+stairWidth,V1],[U0,V1,U0,V0]];
 for(const [u,v,s,t] of railSegments){
  const count=Math.ceil(Math.hypot(u-s,v-t)/.86);
  for(let i=0;i<count;i++){
   const k=i/count,l=(i+1)/count,a=u+(s-u)*k,b=v+(t-v)*k,x=u+(s-u)*l,z=v+(t-v)*l;
   const y0=rim(a,b),y1=rim(x,z);
   quad(V,xyz(a,b,lowY-.042),xyz(x,z,lowY-.042),xyz(x,z,y1),xyz(a,b,y0));
   quad(P,xyz(a,b,y0),xyz(x,z,y1),xyz(x,z,y1+.15),xyz(a,b,y0+.15));
   for(const e of [.22,.88])quad(J,xyz(a,b,y0+e),xyz(x,z,y1+e),xyz(x,z,y1+e+.040),xyz(a,b,y0+e+.04));
   const ar=xyz(a,b,y0+.1),br=xyz(a,b,y0+.94),pos=new T.Mesh(new T.BoxGeometry(.046,br[1]-ar[1],.046),mat(0x555d5d));pos.position.set(ar[0],(ar[1]+br[1])*.5,ar[2]);scene.add(pos);
  }
 }
 function mesh(ar,col){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(ar,3));g.computeVertexNormals();const m=new T.Mesh(g,mat(col));m.receiveShadow=true;scene.add(m);}
 mesh(A,0xa5aaa0);mesh(V,0x69787f);mesh(P,0xc0c1ad);mesh(St,0xacaa9b);mesh(E,0x696e68);mesh(J,0x5d686a);
 return {width:U1-U0,length:V1-V0,depth:topY-lowY,steps:n};
})();
