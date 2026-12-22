/* Arcade air attitude and non-restituting response for contacts with traffic.
   No thrust in the air: controls only change orientation, not momentum. */
const RivasAirContact=(()=>{
 const sat=(x,a,b)=>Math.max(a,Math.min(x,b));
 const smooth=(x,target,k,dt)=>target+(x-target)*Math.exp(-k*dt);
 function init(yaw){return {heading:yaw,yawOffset:0,yawRate:0,pitch:0,roll:0};}
 function tilt(a,steering,pedal,dt){
  const turn=sat(steering,-1,1),p=sat(pedal,-1,1);
  // W points the nose down, S up, A/D adjusts the approach to landing.
  a.yawRate=smooth(a.yawRate,turn*.83,6.7,dt);
  const old=a.yawOffset;
  a.yawOffset=sat(old+a.yawRate*dt,-.49,.49);
  if(a.yawOffset!==old+a.yawRate*dt)a.yawRate=0;
  a.pitch=smooth(a.pitch,-p*.21,4.7,dt);
  a.roll=smooth(a.roll,turn*.13,5.1,dt);
  return a.heading+a.yawOffset;
 }
 function settle(vx,vz,nx,nz){
  // Remove only the component towards the other body. No reflected component,
  // position kick or artificial gain of energy. Some energy is lost scraping.
  const inward=Math.min(0,vx*nx+vz*nz);
  return {vx:(vx-inward*nx)*.79,vz:(vz-inward*nz)*.79,impact:-inward};
 }
 return {init,tilt,settle};
})();
