/* Clip each footprint triangle at the manually fitted ridge; this preserves
   returns and recesses on concave units instead of approximating their bounds. */
function enebroRoofFit(id,q,y){
 const fit=enebroRidgeFit[id];if(!fit)return null;
 const [family,x0,z0,x1,z1]=fit,u=x1-x0,v=z1-z0,L=Math.hypot(u,v);
 const signed=([x,z])=>((x-x0)*v-(z-z0)*u)/L;
 const along=([x,z])=>((x-x0)*u+(z-z0)*v)/L;
 const extent=q.map(signed),left=-Math.min(...extent),right=Math.max(...extent);
 if(Math.min(left,right)<1.05||Math.max(left,right)>11||Math.min(left,right)/Math.max(left,right)<.25)return null;
 const rise=Math.min(1.8,Math.max(1.2,(left+right)*.157));
 const roofY=p=>y+rise-Math.abs(signed(p))*rise/(signed(p)<0?left:right);
 const seam=(a,b)=>{const sa=signed(a),sb=signed(b),t=sa/(sa-sb);return [a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];};
 function clip(poly,sign){
  const out=[];
  for(let i=0;i<poly.length;i++){
   const a=poly[i],b=poly[(i+1)%poly.length],sa=sign*signed(a),sb=sign*signed(b);
   if(sa>=-1e-8)out.push(a);
   if((sa>1e-8&&sb< -1e-8)||(sa< -1e-8&&sb>1e-8))out.push(seam(a,b));
  }
  return out;
 }
 return {id,family,y,q,signed,along,roofY,clip,rise,seam};
}
