/* Northeast IGN MDT05 terrain surface and fitted M-823 pavement.
   Same triangulation for the mesh and the collision queries. */
const cristoRelief=(()=>{
 const e=/*CRISTO_MDT05*/, raw=atob(e.h), q=new Float32Array(e.cols*e.rows);
 for(let j=0;j<e.rows;j++)for(let i=0;i<e.cols;i++){
  const k=j*e.cols+i,b=raw.charCodeAt(2*k)|(raw.charCodeAt(2*k+1)<<8),x=e.x0+i*e.step,z=e.z0+j*e.step;
  const u=Math.min(1,Math.min(x-e.x0,e.x1-x,z-e.z0,e.z1-z)/30);
  const old=baseHeight(x,z);q[k]=old+u*u*(3-2*u)*((b<<16>>16)/100-old);
 }
 const contains=(x,z)=>x>e.x0&&x<e.x1&&z>e.z0&&z<e.z1;
 const get=(x,z,base)=>{
  if(!contains(x,z))return base;
  const u=(x-e.x0)/e.step,v=(z-e.z0)/e.step,i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j,k=j*e.cols+i;
  const a=q[k],b=q[k+e.cols],c=q[k+e.cols+1],d=q[k+1];
  return f+g<1?a+(d-a)*f+(b-a)*g:c+(b-c)*(1-f)+(d-c)*(1-g);
 };
 return {contains,get,bounds:[e.x0,e.z0,e.x1,e.z1]};
})();
