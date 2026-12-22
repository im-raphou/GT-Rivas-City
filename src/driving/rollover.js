/* Arcade trip/rollover: needs a drop or a large difference in wheel support,
   paired with lateral motion. An ordinary 15–21 cm curb is not a trip. */
const RivasRollover=(()=>{
 function trigger({sideSpeed,fall,bank,tall=0,excess=.2,axleBank=bank}) {
  if(![sideSpeed,fall,bank,tall,excess,axleBank].every(Number.isFinite))return null;
  const speed=Math.abs(sideSpeed),height=Math.max(0,fall);
  if(speed<7.7-tall*.8||height<.57||bank<.46)return null;
  // A planar camber does not mean the leading side has lost its footing.
  // Allow a genuinely steep bank at higher lateral energy, or a discontinuity
  // supported by an axle sample. Do not treat noise in the central sample as a trip.
  const ledge=excess>=.105&&axleBank>.24;
  const severe=bank>=.85&&height>=1.12&&speed>=11.4-tall*.6&&axleBank>.60;
  if((!ledge&&!severe)||speed*height<5.55-tall*.6)return null;
  const sign=Math.sign(sideSpeed);
  return {sign,angle:.16*sign,spin:Math.min(5.2,2.1+speed*.22+height*.48),fx:0,fy:0,settled:false};
 }
 function step(roll,dt){
  if(roll.settled)return roll;
  const u=Math.abs(roll.angle);
  roll.spin=Math.max(.82,roll.spin*Math.exp(-dt*.72)+dt*(u<1.6?.7:-1.45));
  const next=u+roll.spin*dt;
  roll.angle=roll.sign*Math.min(Math.PI,next);
  if(next>=Math.PI){roll.settled=true;roll.spin=0;}
  return roll;
 }
 return {trigger,step};
})();
