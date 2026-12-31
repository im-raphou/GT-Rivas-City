/* Arcade air attitude and non-restituting response for contacts with traffic.
   No thrust in the air: controls only change orientation, not momentum. */
/* Lane-constrained inelastic gameplay contact model.
   NPC's dynamic speed is scalar along its current road tangent; the player
   remains free in 2D. No restitution, no teleport, no force on map colliders.
   A cap on externally induced rebound dissipates the remaining head-on
   momentum rather than creating a backwards launch on the road rails. */
const RivasTrafficImpact=(()=>{
function massOf(spec={}){
 const m=spec.mass;
 if(Number.isFinite(m)&&m>=75)return Math.min(30000,m);
 if(spec.bike)return 260;
 const L=spec.length??spec.L??4.35,W=spec.width??spec.W??1.8,H=spec.roof??spec.H??1.48;
 if(spec.heavy)return Math.max(2200,Math.min(18000,L*W*H*200));
 return Math.max(850,Math.min(2800,L*W*H*120));
}
function solve(vx,vz,nx,nz,npcVX,npcVZ,npcSpeed,playerMass,npcMass){
 const N=Math.hypot(nx,nz)||1;nx/=N;nz/=N;
 const U=Math.hypot(npcVX,npcVZ)||1;const ux=npcVX/U,uz=npcVZ/U;
 const projection=nx*ux+nz*uz;
 const p0=vx*nx+vz*nz,closing=Math.max(0,Math.max(0,npcSpeed)*projection-p0);
 if(closing<=.015)return {vx,vz,npcSpeed:Math.max(0,npcSpeed),impact:0,impulse:0,relativeNormalAfter:p0-npcSpeed*projection};
 const mp=Math.max(75,playerMass),mn=Math.max(75,npcMass);
 // Lane constrained NPC (only longitudinal inverse mass) plus free player.
 let j=closing/(1/mp+projection*projection/mn);
 let p1=p0+j/mp,n1=npcSpeed-j*projection/mn;
 if(n1<0){n1=0;p1=Math.max(p0,0);j=(p1-p0)*mp;}
 // Prevent the rail vehicle imparting a backwards launch. Head-on excess
 // is dissipated by brakes/impact response; moving outward is allowed.
 const outwardCap=Math.max(p0,1.8);
 if(p1>outwardCap){p1=outwardCap;if(projection>1e-5)n1=Math.min(n1,p1/projection);}
 // Actual relative motion cannot remain closing after the normal response.
 if(n1*projection>p1){
  if(projection>1e-5)n1=Math.min(n1,Math.max(0,p1/projection));
  else p1=n1*projection;
 }
 // Glancing collisions retain tangent velocity with modest speed-dependent friction.
 const tx=vx-p0*nx,tz=vz-p0*nz,keep=1-Math.min(.23,.015+closing*.006);
 return {vx:tx*keep+p1*nx,vz:tz*keep+p1*nz,npcSpeed:Math.max(0,n1),impact:closing,impulse:j,relativeNormalAfter:p1-n1*projection};
}
/* Off-centre collision angular impulse. Approximate a rectangular body support
 * face, and spend only a bounded share of the translational energy dissipated
 * by the existing inelastic lane-constrained response. */
function spin(vx,vz,nx,nz,npcSpeed,playerMass,npcMass,response,px,pz,heading,npcX,npcZ,length,width,omega){
 const clip=(v,a,b)=>Math.max(a,Math.min(b,v));
 if(!response||response.impact<.3||![vx,vz,nx,nz,npcSpeed,playerMass,npcMass,px,pz,heading,npcX,npcZ,length,width,omega].every(Number.isFinite)||length<=0||width<=0)return {rate:omega,delta:0,available:0,added:0};
 const fx=-Math.sin(heading),fz=-Math.cos(heading),rx=Math.cos(heading),rz=-Math.sin(heading);
 const nf=nx*fx+nz*fz,nr=nx*rx+nz*rz,dx=npcX-px,dz=npcZ-pz;
 let atF,atR;
 if(Math.abs(nf)>=Math.abs(nr)){atF=-Math.sign(nf||1)*length*.423;atR=clip(dx*rx+dz*rz,-width*.43,width*.43);}
 else{atR=-Math.sign(nr||1)*width*.43;atF=clip(dx*fx+dz*fz,-length*.423,length*.423);}
 const ax=fx*atF+rx*atR,az=fz*atF+rz*atR;
 const jx=playerMass*(response.vx-vx),jz=playerMass*(response.vz-vz);
 const inertia=playerMass*(length*length+width*width)/12;
 const torque=az*jx-ax*jz;
 const d=clip(torque/inertia,-1.30,1.30);
 const before=.5*playerMass*(vx*vx+vz*vz)+.5*npcMass*npcSpeed*npcSpeed;
 const after=.5*playerMass*(response.vx*response.vx+response.vz*response.vz)+.5*npcMass*response.npcSpeed*response.npcSpeed;
 const available=Math.max(0,before-after)*.32;
 const cap=Math.sqrt(Math.max(0,omega*omega+2*available/inertia));
 const rate=clip(omega+d,-Math.min(2.36,cap),Math.min(2.36,cap));
 return {rate,delta:rate-omega,available,added:.5*inertia*(rate*rate-omega*omega),arm:[ax,az],torque};
}

return {solve,massOf,spin};
})();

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
