/* Two actual visibly aligned roof planes clipped to the original core
   footprint. Same wall eave, collision and footprint as before; no measured
   pitch or additional stories claimed. */
const coreRidge204Audit=[];
function coreRidge204Fit(id,q,y){
 const fit=coreRidge204Data[id];if(!fit)return null;
 const [family,x0,z0,x1,z1,tone]=fit,u=x1-x0,v=z1-z0,L=Math.hypot(u,v);
 const signed=([x,z])=>((x-x0)*v-(z-z0)*u)/L;
 const ext=q.map(signed),left=-Math.min(...ext),right=Math.max(...ext);
 if(Math.min(left,right)<1.05||Math.max(left,right)>11||Math.min(left,right)/Math.max(left,right)<.25)return null;
 const rise=fit[6]??Math.min(1.8,Math.max(1.2,(left+right)*.157));
 const h=p=>y+rise-Math.abs(signed(p))*rise/(signed(p)<0?left:right);
 const seam=(a,b)=>{const sa=signed(a),sb=signed(b),t=sa/(sa-sb);return [mixR(a[0],b[0],t),mixR(a[1],b[1],t)];};
 function clip(poly,sign){
  const out=[];
  for(let i=0;i<poly.length;i++){
   const a=poly[i],b=poly[(i+1)%poly.length],sa=sign*signed(a),sb=sign*signed(b);
   if(sa>=-1e-8)out.push(a);
   if((sa>1e-8&&sb< -1e-8)||(sa< -1e-8&&sb>1e-8))out.push(seam(a,b));
  }return out;
 }
 function cuts(a,b){const sa=signed(a),sb=signed(b);return sa*sb< -1e-10?[0,sa/(sa-sb),1]:[0,1];}
 const faces=[],caps=[];
 function render(out){
  for(const tri of T.ShapeUtils.triangulateShape(q.map(([x,z])=>new T.Vector2(x,z)),[]))for(const sign of [-1,1]){
   const C=new T.Color(typeof tone==="number"?tone:(({arena:0xb4a18b,grafito:0x62676b,teja:0xa16e54})[tone]??0x9d715b)).multiplyScalar((sign<0?.91:1.04)*(1+((Number(id)%5)-2)*.012));
   const part=clip(tri.map(i=>q[i]),sign);
   for(let j=1;j<part.length-1;j++){
    const [a,b,d]=[part[0],part[j],part[j+1]],A=(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0]);if(Math.abs(A)<1e-8)continue;
    for(const P of A>0?[a,d,b]:[a,b,d])out.push(P[0],h(P),P[1],C.r,C.g,C.b);
    faces.push({q:[a,b,d],sign,area:Math.abs(A)*.5,rc:C.toArray()});
   }
  }
 }
 return {id,q,y,family,tone,h,cuts,signed,clip,rise,render,faces,caps};
}
