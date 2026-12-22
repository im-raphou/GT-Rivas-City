/*
 * Rivas vehicle dynamics. Independent JS implementation, informed by RVP's
 * separation of surface grip, steering, axle friction and suspension.
 * Reference: https://github.com/JustInvoke/Randomation-Vehicle-Physics
 * No upstream code or Unity assets included.
 */
const RivasTires=(()=>{
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const mix=(a,b,t)=>a+(b-a)*t;
 const sig=(n)=>n<0?-1:1;
 const presets=[
  {label:'CALLE',front:1.04,rear:1.05,hand:.24,steer:.97,returnGrip:10.1},
  {label:'DRIFT',front:1.03,rear:.86,hand:.145,steer:1.12,returnGrip:5.7}
 ];
 // Longitudinal envelopes of fictional setups, in m/s and m/s².
 const drive=[
  {name:'Serie',top:46.5,launch:5.25,power:153,ratios:[.205,.34,.49,.665,.835,1.016]},
  {name:'Sport',top:61.5,launch:6.65,power:256,ratios:[.19,.315,.465,.63,.808,1.012]},
  {name:'Rally',top:54.0,launch:7.45,power:229,ratios:[.18,.295,.427,.58,.762,1.014]}
 ];
 const profiles={
  hatch:[1,1,1,1,1,1,1,1,1,1,1],
  coupe:[1.10,1.21,1.10,.93,1.07,1.05,1.04,.93,.95,1.06,1],
  gt:[1.33,1.71,1.31,.86,.92,1.18,1.12,1.15,.84,1.17,.87],
  kumo:[1.14,1.28,1.12,1.00,1.04,1.09,1.06,1.03,.96,1.08,1.05,2.72,.47],
  regente:[1.18,1.50,1.20,1.04,.94,1.20,1.07,1.10,.86,1.12,1.19,2.982,.39],
  offroad:[.92,1,.86,1.30,1,1.29,.94,1.01,1.22,.93,1.22]
 };
 function init(yaw=0){return {yaw,yawRate:0,vx:0,vz:0,turn:0,grip:1,handMix:0,load:0,fx:0,fy:0,slipF:0,slipR:0,speed:0,steer:0,gear:0,shift:0,rpm:890,drifting:false,burnout:0,launchGrip:0};}
 function tire(latRequest,longitudinal,capacity){
  const maxLat=Math.sqrt(Math.max(0,capacity*capacity-longitudinal*longitudinal));
  return Math.tanh(latRequest/Math.max(.15,maxLat))*maxLat;
 }
 function step(st,input,dt){
  const p=(!input.parking&&!input.maneuver&&Object.hasOwn(profiles,input.model)?profiles[input.model]:profiles.hatch);
  const [launch,power,top,aero,steer,inert,front,rear,loose,brake,weight,wheelbase=2.4,frontDrive]=p;
  const up=v=>Math.max(0,Math.min(2,Math.floor(Number(v)||0)));
  const upgrades=input.parking||input.maneuver?0:up(input.brakes);
  const suspension=input.parking||input.maneuver?0:up(input.suspension);
  const cfg=presets[input.mode]||presets[0];
  const sf=-Math.sin(st.yaw),cf=-Math.cos(st.yaw),sr=Math.cos(st.yaw),cr=-Math.sin(st.yaw);
  const u=sf*st.vx+cf*st.vz,v=sr*st.vx+cr*st.vz,mag=Math.hypot(u,v);
  const turn=clamp(input.turn,-1,1),throttle=clamp(input.throttle,-1,1);
  st.turn=mix(st.turn,turn,1-Math.exp(-dt*(turn===0?13:10.3)));
  st.grip=mix(st.grip,input.grip,1-Math.exp(-dt*7.5));
  st.handMix=mix(st.handMix,Number(input.hand),1-Math.exp(-dt*(input.hand?17:cfg.returnGrip)));
  // More lock for manoeuvres, less input at speed.
  const limit=mix(.54,.142,clamp((mag-2)/24,0,1))*mix(1,.50,clamp((mag-25)/35,0,1))*cfg.steer*steer;
  const delta=-st.turn*limit;st.steer=delta;
  const L=wheelbase,a=L*.475,b=L-a;
  // Engine, brake, aerodynamic drag, and slope in longitudinal coordinates.
  const engine=drive[input.motor]||drive[0],parking=!!input.parking,forward=Math.max(0,u),vTop=engine.top*top;
  const launchAllowed=!parking&&!input.maneuver&&!input.loose;
  const spin=launchAllowed&&input.hand&&throttle>.68&&mag<1.6;
  if(spin){
   st.burnout=mix(st.burnout,1,1-Math.exp(-dt*3.1));
   st.launchGrip=0;st.gear=0;st.shift=0;st.turn*=Math.exp(-dt*8);
   st.rpm=mix(st.rpm,4920,1-Math.exp(-dt*5.2));
   st.vx*=Math.exp(-dt*14);st.vz*=Math.exp(-dt*14);st.yawRate*=Math.exp(-dt*12);
   st.fx=st.fy=0;st.speed=Math.hypot(st.vx,st.vz);st.drifting=false;return st;
  }
  if(st.burnout>.06&&!input.hand&&launchAllowed&&throttle>.68&&mag<2)st.launchGrip=st.burnout*.78;
  st.burnout=0;
  st.launchGrip=launchAllowed&&throttle>.58?Math.max(0,st.launchGrip-dt):0;
  const roadFactor=input.loose?(loose===1?(.63+st.grip*.34):Math.min(1.02,(.63+st.grip*.34)*loose)):1;
  const gearSpeed=vTop*engine.ratios[st.gear];
  st.shift=Math.max(0,st.shift-dt);
  if(!parking&&st.shift<=0){
   if(st.gear<5&&forward>gearSpeed){st.gear++;st.shift=.14;}
   else if(st.gear>0&&forward<vTop*engine.ratios[st.gear-1]*.77){st.gear--;st.shift=.10;}
  }
  const ratio=clamp(forward/(vTop*engine.ratios[st.gear]),0,1.04);
  st.rpm=890+5900*ratio+2860*st.launchGrip;
  const traction=clamp(.34+st.grip*.66,.60,1.11);
  const gearPush=(.91+.105*Math.sin(Math.PI*ratio))*(1+.31*st.launchGrip);
  const enginePush=Math.min(engine.launch*traction*launch,engine.power*power/Math.max(1,forward))*gearPush*roadFactor;
  const governed=vTop*(input.loose?(loose===1?.69+.20*st.grip:Math.min(.95,(.69+.20*st.grip)*(.5+loose*.5))):1);
  const governor=clamp((governed+.90-forward)/3.2,0,1);
  const gas=parking?5.0:enginePush*governor*(st.shift>0?.30:1);
  const target=throttle>0?(u<-1.35?8.7:gas):throttle<0?(u>1.7?-10.6*traction*brake*(1+upgrades*.095):-3.35):0;
  const coast=throttle===0?.057:.018;
  let longitudinal=target*Math.abs(throttle)-.00072*aero*u*Math.abs(u)-coast*u-Math.tanh(u*1.6)*(input.loose?.43:.19);
  longitudinal+=input.slope||0;
  if(u>governed+1.5)longitudinal=Math.min(longitudinal,-.6*(u-governed));
  if(u<-5.0)longitudinal=Math.max(longitudinal,-.8*(u+5.0));
  if(input.maneuver){
   // The existing low-speed controller fits the three hand-aligned parking mouths.
   const pull=u>3.9&&throttle<0?-17.1:throttle>0?12.4:throttle<0?-6.65:0;
   longitudinal=pull-.018*u*Math.abs(u)-(.19+(throttle===0?.37:0))*u+(input.slope||0);
   if(u<-8.1)longitudinal=Math.max(longitudinal,-.9*(u+8.1));
  }
  // Space loads the rear brake but never commands reverse by itself.
  const momentum=clamp((mag-3.8)/6.7,0,1)*(1-clamp(input.maneuver?1:0,0,1));
  // Handbrake triggers slip primarily by reducing rear grip. At drift speed it
  // should not also behave like dragging a locked second service brake.
  const trail=1-momentum*(input.mode===1?.79:.52);
  longitudinal-=st.handMix*trail*(2.15*Math.tanh(u*1.35)+.12*u);
  const transfer=clamp(-longitudinal*.024*weight*(1-suspension*.085),-.23,.25);
  st.load=mix(st.load,transfer,1-Math.exp(-dt*8));
  const inertia=1.34*inert,vDenom=Math.max(Math.abs(u),2.8);
  const sF=Math.atan2(v-a*st.yawRate,vDenom)-delta*sig(u);
  const sR=Math.atan2(v+b*st.yawRate,vDenom);
  st.slipF=sF;st.slipR=sR;
  const gFront=st.grip*cfg.front*front*(1+st.load),gRear=st.grip*cfg.rear*rear*(1-st.load)*mix(1,cfg.hand,st.handMix);
  // Braking can use up part of available tire force, leaving less for cornering.
  const fxF=clamp(Math.abs(longitudinal)*(longitudinal<0?.36:frontDrive==null?.28:.69*frontDrive),0,gFront*4.3);
  const fxR=clamp(Math.abs(longitudinal)*(longitudinal<0?.24:frontDrive==null?.41:.69*(1-frontDrive))+st.handMix*1.7,0,gRear*2.7);
  const Ff=tire(-sF*19.0,fxF,gFront*7.15), Fr=tire(-sR*23.0,fxR,gRear*7.15);
  const low=1-clamp((mag-.7)/3.7,0,1);
  let lateral=mix(Ff*Math.cos(delta)+Fr,-v*7.8,low);
  if(u<-.3)lateral=mix(lateral,-v*7.3,.80);
  const kine=-Math.tan(delta)*u/L;
  const yawMoment=(-a*Ff+b*Fr)/inertia-.94*st.yawRate;
  let desiredRate=st.yawRate+yawMoment*dt;
  const kWeight=u<-.3?.86:low*.94;
  desiredRate=mix(desiredRate,kine,kWeight*(1-Math.exp(-dt*16)));
  if(mag<.26&&throttle===0)desiredRate*=Math.exp(-dt*10);
  // Retain a modest, predictable handbrake rotation on keyboard controls.
  desiredRate+=st.turn*st.handMix*clamp((mag-2.6)/8.5,0,1)*2.7*dt;
  st.yawRate=clamp(desiredRate,-2.36,2.36);
  st.fx=longitudinal;st.fy=lateral;
  st.vx+=(sf*longitudinal+sr*lateral)*dt;
  st.vz+=(cf*longitudinal+cr*lateral)*dt;
  st.yaw+=st.yawRate*dt;
  if(Math.abs(st.yaw)>8*Math.PI)st.yaw=Math.atan2(Math.sin(st.yaw),Math.cos(st.yaw));
  st.speed=Math.hypot(st.vx,st.vz)*sig(u||throttle||1);
  if(Math.abs(st.speed)<.10&&throttle===0){st.vx=st.vz=0;st.speed=0;}
  const latNow=st.vx*Math.cos(st.yaw)-st.vz*Math.sin(st.yaw);
  st.drifting=Math.abs(latNow)>1.65&&Math.abs(st.speed)>4.4&&(st.handMix>.11||Math.abs(sR)>.22);
  return st;
 }
 return {init,step,presets,drive};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=RivasTires;
