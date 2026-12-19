/* Broad IGN hill and local terraces resolved separately.
   IGN MDT: crest ~643m, visible immediate foot ~638m, ornamental pond ~627m.
   Face heights and small ramp shapes are informed estimates, not engineering plans. */
const zigurat=(()=>{
 const center=[1712.1,4.85],top=642.90-H.origin,mid=640.68-H.origin;
 const foot=637.80-H.origin,angle=.34,c=Math.cos(angle),s=Math.sin(angle);
 const shape=(x,z)=>{let a=x-center[0],b=z-center[1];const u=(a*c+b*s)*1.035,v=(-a*s+b*c)*.95;return {r:Math.hypot(u,v),p:Math.atan2(v,u)};};
 const radius=(i,a)=>i===0?12.03+Math.cos(a+.52)*.58:22.45+Math.cos(a+.1)*1.12;
 const delta=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
 const gate=(i,a)=>1-Math.min(1,Math.max(0,(delta(a,i===0?2.54:-.52)-.13)/.54));
 function pt(r,a){const u=Math.cos(a)*r/1.035,v=Math.sin(a)*r/.95;return [center[0]+u*c-v*s,center[1]+u*s+v*c];}
 function height(x,z,base){
  if(x<1676||x>1748||z<-33||z>45)return base;
  const {p,r}=shape(x,z);if(r>35.0)return base;
  const a=radius(0,p),b=radius(1,p),g=gate(0,p),j=gate(1,p);
  const clip=(x)=>Math.max(0,Math.min(1,x)),S=x=>{x=clip(x);return x*x*(3-2*x);};
  const u=S((a+(.21+2.10*g)-r)/(.42+4.20*g)),v=S((b+(.25+2.64*j)-r)/(.50+5.28*j));
  const pad=foot+(mid-foot)*v+(top-mid)*u;
  const f=S((35-r)/10.5);
  return base+(pad-base)*f;
 }
 function blocked(x,z){
  if(x<1684||x>1740||z<-24||z>37)return false;
  const {p,r}=shape(x,z);
  return [0,1].some(i=>Math.abs(radius(i,p)-r)<.19&&gate(i,p)<.36);
 }
 return {center,top,mid,foot,shape,radius,gate,pt,height,blocked};
})();
