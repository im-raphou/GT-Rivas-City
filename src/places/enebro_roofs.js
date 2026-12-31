/* Clip each footprint triangle at the manually fitted ridge; this preserves
   returns and recesses on concave units instead of approximating their bounds. */
function enebroRoofFit(id,q,y){
 const fit=enebroRidgeFit[id];if(!fit)return null;
 if(String(fit[0]).startsWith('hip-'))return northHipProfile(id,q,y,fit);
 const [family,x0,z0,x1,z1,tone]=fit,u=x1-x0,v=z1-z0,L=Math.hypot(u,v);
 const signed=([x,z])=>((x-x0)*v-(z-z0)*u)/L;
 const along=([x,z])=>((x-x0)*u+(z-z0)*v)/L;
 const extent=q.map(signed),left=-Math.min(...extent),right=Math.max(...extent);
 if(Math.min(left,right)<1.05||Math.max(left,right)>11||Math.min(left,right)/Math.max(left,right)<.25)return null;
 const rise=fit[6]??Math.min(1.8,Math.max(1.2,(left+right)*.157));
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
 return {id,family,y,q,signed,along,roofY,clip,rise,seam,tone};
}

/* Hipped roof on a visually identified single house. Four continuous
   planes are clipped to the precise existing footprint, not its box. */
function northHipProfile(id,q,y,fit){
 const [family,u0,v0,,,,,rise]=fit,U=Math.hypot(u0,v0),u=u0/U,v=v0/U;
 // Recompute box extents on the exact decoded footprint. Rounding the
 // stored unit axis independently from its large-coordinate offsets
 // otherwise leaves thin strips beyond the eave and breaks linear faces.
 const s=q.map(([x,z])=>x*u+z*v),h=q.map(([x,z])=>-x*v+z*u);
 const l=Math.min(...s),r=Math.max(...s),t=Math.min(...h),b=Math.max(...h),end=(b-t)*.5;
 const planes=p=>{const [x,z]=p,s=x*u+z*v,h=-x*v+z*u;return [(h-t)/end,(b-h)/end,(s-l)/end,(r-s)/end];};
 const roofY=p=>y+rise*clampN(Math.min(...planes(p)),0,1);
 function clipPlane(poly,k){
  for(let i=0;i<4;i++){if(i===k||!poly.length)continue;
   const val=p=>{const a=planes(p);return a[i]-a[k];};
   const next=[];let a=poly.at(-1),d=val(a);
   for(const p of poly){const f=val(p);
    if((d>=0)!==(f>=0)){const t=d/(d-f);next.push([a[0]+t*(p[0]-a[0]),a[1]+t*(p[1]-a[1])]);}
    if(f>=0)next.push(p);a=p;d=f;
   }poly=next;
  }return poly;
 }
 function cuts(A,B){
  const a=planes(A),b=planes(B),times=[0,1];
  for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){
   const k=a[i]-a[j],d=b[i]-b[j];if(k*d>=0)continue;
   const t=k/(k-d);if(t>.000001&&t<.999999)times.push(t);
  }times.sort((a,b)=>a-b);
  return times.filter((t,i)=>!i||t-times[i-1]>1e-6);
 }
 return {id,q,y,family,hip:true,roofY,planes,clipPlane,cuts,rise,along:([x,z])=>x*u+z*v,signed:([x,z])=>-x*v+z*u};
}
