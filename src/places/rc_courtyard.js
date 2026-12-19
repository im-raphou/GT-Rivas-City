/* Sunken square on Rivas Centro's southwest frontage, traced by eye from the reference.
   No access beyond the visible courtyard is asserted. */
const mallCourtyard=(()=>{
 const o=[-32.39,-62.93],D0=[20.97,8.80],len=Math.hypot(...D0),ux=D0[0]/len,uz=D0[1]/len,vx=-uz,vz=ux;
 const U0=8.95,U1=20.15,V0=3.45,V1=14.05,stairWidth=2.38,n=16;
 const project=(x,z)=>{const a=x-o[0],b=z-o[1];return [a*ux+b*uz,a*vx+b*vz];};
 const point=(u,v)=>[o[0]+u*ux+v*vx,o[1]+u*uz+v*vz];
 const outline=[point(U0,V0),point(U1,V0),point(U1,V1),point(U0,V1)];
 const stairStart=V1,stairEnd=V0+2.55,topY=heightAt(...point(U0+stairWidth/2,V1))+.025,lowY=topY-2.64;
 function contains(x,z,pad=0){const [u,v]=project(x,z);return u>U0-pad&&u<U1+pad&&v>V0-pad&&v<V1+pad;}
 function stair(u,v){return u>=U0+.04&&u<=U0+stairWidth+.07&&v>=stairEnd&&v<=stairStart;}
 function level(u,v){if(!stair(u,v))return lowY;const s=Math.max(0,Math.min(n,Math.floor((stairStart-v)/(stairStart-stairEnd)*n)+1));return topY-(topY-lowY)*s/n;}
 function navigation(x,z,layer,currentY,radius){
  if(x<-38||x>-8||z<-62||z>-36)return null;
  const [u,v]=project(x,z);
  if(layer==='mallPatio'){
   if(radius>=.55)return null;
   if(v>V1-.075&&v<V1+.6&&u>=U0+.14&&u<=U0+stairWidth-.05&&Math.abs(currentY-heightAt(x,z))<.45)return {layer:'ground',y:heightAt(x,z)};
   if(u<U0+.095||u>U1-.095||v<V0+.095||v>V1-.075)return null;
   const y=level(u,v);
   if(Math.abs(y-currentY)<.44)return {layer:'mallPatio',y};
   return null;
  }
  if(layer!=='ground'||radius>=.55||v>V1+.05||v<V1-.67||u<U0+.12||u>U0+stairWidth-.05)return null;
  const y=level(u,Math.min(v,V1));return Math.abs(y-currentY)<.47?{layer:'mallPatio',y}:null;
 }
 return {o,ux,uz,vx,vz,U0,U1,V0,V1,stairWidth,stairStart,stairEnd,n,topY,lowY,outline,project,point,contains,level,navigation};
})();
