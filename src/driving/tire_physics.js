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
  m4:[1.28,2.52,1.49,.95,.97,1.13,1.12,1.16,.83,1.24,1.18,2.857,.0],
  x5:[1.02,1.66,1.19,1.18,.92,1.36,1.04,1.05,1.11,1.11,1.38,2.996,.45],
  offroad:[.92,1,.86,1.30,1,1.29,.94,1.01,1.22,.93,1.22]
 };
 for(const [id,asset] of Object.entries(globalThis.__RIVAS_VEHICLE_ASSETS__||{}))if(asset?.profile?.length===13&&asset.profile.every(Number.isFinite))profiles[id]=asset.profile.slice();
 const specialGearboxes=new Map(Object.entries(globalThis.__RIVAS_VEHICLE_ASSETS__||{}).filter(([,a])=>a?.playerSpec?.gearbox).map(([id,a])=>[id,a.playerSpec.gearbox]));
 const heavyRatios=[.105,.18,.27,.39,.53,.69,.85,1.015];
 const bikeRatios={bike4:[.29,.50,.73,1.016],bike5:[.24,.42,.61,.80,1.016],bike6:[.205,.34,.49,.665,.835,1.016]};
 const bikeEngines=new Map(Object.entries(globalThis.__RIVAS_VEHICLE_ASSETS__||{}).filter(([,a])=>a?.playerSpec?.motorcycleEngine).map(([id,a])=>[id,a.playerSpec.motorcycleEngine]));
 const electricModels=new Set(Object.entries(globalThis.__RIVAS_VEHICLE_ASSETS__||{}).filter(([,a])=>a?.playerSpec?.electric===true).map(([id])=>id));
 const rearSteerModels=new Set(Object.entries(globalThis.__RIVAS_VEHICLE_ASSETS__||{}).filter(([,a])=>a?.playerSpec?.rearSteer).map(([id])=>id)),workMachines=new Set(Object.entries(globalThis.__RIVAS_VEHICLE_ASSETS__||{}).filter(([,a])=>a?.playerSpec?.workMachine).map(([id])=>id));
 const raceAero=Object.fromEntries(Object.entries(globalThis.__RIVAS_VEHICLE_ASSETS__||{}).filter(([id,a])=>Number.isFinite(a?.playerSpec?.downforce)||Number.isFinite(a?.playerSpec?.speedCap)).map(([id,a])=>[id,{load:Math.max(0,Math.min(1.5,a.playerSpec.downforce??0)),cap:a.playerSpec.speedCap}]));
 function init(yaw=0){return {yaw,yawRate:0,vx:0,vz:0,turn:0,grip:1,handMix:0,load:0,fx:0,fy:0,slipF:0,slipR:0,speed:0,steer:0,gear:0,shift:0,rpm:890,transmission:"geared",engineRpm:890,frontDrive:null,drifting:false,burnout:0,launchGrip:0};}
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
  const highway=!input.parking&&!input.maneuver?clamp((mag-15)/20,0,1):0;
  st.turn=mix(st.turn,turn,1-Math.exp(-dt*(turn===0?13+highway*1.5:10.3+highway*3.2)));
  st.grip=mix(st.grip,input.grip,1-Math.exp(-dt*7.5));
  st.handMix=mix(st.handMix,Number(input.hand),1-Math.exp(-dt*(input.hand?17:cfg.returnGrip)));
  // More lock for manoeuvres, less input at speed.
  const limit=mix(.54,mix(.142,.174,highway),clamp((mag-2)/24,0,1))*mix(1,mix(.50,.65,highway),clamp((mag-25)/35,0,1))*cfg.steer*steer;
  const delta=-st.turn*limit;st.steer=delta;
  const L=wheelbase,a=L*.475,b=L-a;
  // Engine, brake, aerodynamic drag, and slope in longitudinal coordinates.
  const engine=drive[input.motor]||drive[0],parking=!!input.parking,forward=Math.max(0,u),race=!input.parking&&!input.maneuver?raceAero[input.model]:null,vTop=Math.min(engine.top*top,race?.cap??Infinity);
  const electric=electricModels.has(input.model)&&!parking&&!input.maneuver,special=(!parking&&!input.maneuver)?specialGearboxes.get(input.model):null,workDrive=special==="work",heavyDrive=special==="heavy8",cvt=special==="cvt",bikeEngine=(!parking&&!input.maneuver)?bikeEngines.get(input.model):null,bikeDrive=!!bikeRatios[special],single=electric||workDrive||cvt,ratios=heavyDrive?heavyRatios:bikeRatios[special]||engine.ratios;st.transmission=electric?"single":workDrive?"work":heavyDrive?"heavy8":cvt?"cvt":bikeDrive?special:"geared";st.frontDrive=frontDrive;st.gear=clamp(st.gear,0,ratios.length-1);
  const launchAllowed=!parking&&!input.maneuver&&!input.loose&&!workMachines.has(input.model);
  const spin=launchAllowed&&input.hand&&throttle>.68&&mag<1.6;
  if(spin){
   st.burnout=mix(st.burnout,1,1-Math.exp(-dt*3.1));
   st.launchGrip=0;st.gear=0;st.shift=0;st.turn*=Math.exp(-dt*8);
   st.rpm=mix(st.rpm,electric?4200:4920,1-Math.exp(-dt*5.2));if(bikeEngine)st.engineRpm=Math.round(bikeEngine.idle+(bikeEngine.redline-bikeEngine.idle)*.72);
   st.vx*=Math.exp(-dt*14);st.vz*=Math.exp(-dt*14);st.yawRate*=Math.exp(-dt*12);
   st.fx=st.fy=0;st.frictionBudget=null;st.speed=Math.hypot(st.vx,st.vz);st.drifting=false;return st;
  }
  if(st.burnout>.06&&!input.hand&&launchAllowed&&throttle>.68&&mag<2)st.launchGrip=st.burnout*.78;
  st.burnout=0;
  st.launchGrip=launchAllowed&&throttle>.58?Math.max(0,st.launchGrip-dt):0;
  const roadFactor=input.loose?(loose===1?(.63+st.grip*.34):Math.min(1.02,(.63+st.grip*.34)*loose)):1;
  if(single){st.gear=0;st.shift=0;}
  const gearSpeed=vTop*ratios[st.gear];
  st.shift=Math.max(0,st.shift-dt);
  if(!single&&!parking&&st.shift<=0){
   if(st.gear<ratios.length-1&&forward>gearSpeed){st.gear++;st.shift=heavyDrive?.24:bikeDrive?.095:.14;}
   else if(st.gear>0&&forward<vTop*ratios[st.gear-1]*(heavyDrive?.71:.77)){st.gear--;st.shift=heavyDrive?.19:bikeDrive?.08:.10;}
  }
  const ratio=clamp(forward/(vTop*(single?1:ratios[st.gear])),0,1.04);
  st.rpm=electric?900+7800*ratio+1200*st.launchGrip:890+5900*ratio+2860*st.launchGrip;st.engineRpm=electric?Math.round(st.rpm):heavyDrive?Math.round(650+1750*ratio):workDrive?Math.round(780+1650*ratio):bikeEngine?Math.round(bikeEngine.idle+(bikeEngine.redline-bikeEngine.idle)*(cvt?clamp(.12*ratio+throttle*.65+ratio*.23,0,1):clamp(ratio+.08*st.launchGrip,0,1))):Math.round(st.rpm);
  const traction=clamp(.34+st.grip*.66,.60,1.11);
  const gearPush=(electric?1.06-.18*ratio:heavyDrive?.99+.13*Math.sin(Math.PI*ratio):workDrive?1.02-.11*ratio:.91+.105*Math.sin(Math.PI*ratio))*(1+.31*st.launchGrip);
  const enginePush=Math.min(engine.launch*traction*launch,engine.power*power/Math.max(1,forward))*gearPush*roadFactor;
  const governed=vTop*(input.loose?(loose===1?.69+.20*st.grip:Math.min(.95,(.69+.20*st.grip)*(.5+loose*.5))):1);
  const governor=clamp((governed+.90-forward)/3.2,0,1);
  const gas=parking?5.0:enginePush*governor*(st.shift>0?.30:1);
  const target=throttle>0?(u<-1.35?8.7:gas):throttle<0?(u>1.7?-10.6*traction*brake*(1+upgrades*.095):-3.35):0;
  const coast=throttle===0?(electric?.083:.057):.018;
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
  const cgHeight=heavyDrive?1.12:workDrive?.62:bikeDrive?.72:clamp(.52*weight,.38,.86);
  const transfer=parking||input.maneuver?clamp(-longitudinal*.024*weight*(1-suspension*.085),-.23,.25):clamp(-(st.fx||0)*cgHeight/(9.81*Math.max(1.3,L)),-.24,.26);
  st.load=mix(st.load,transfer,1-Math.exp(-dt*8));
  const inertia=1.34*inert,vDenom=Math.max(Math.abs(u),2.8);
  const rearSteer=rearSteerModels.has(input.model),frontDelta=rearSteer?0:delta,rearDelta=rearSteer?-delta:0;
  const sF=Math.atan2(v-a*st.yawRate,vDenom)-frontDelta*sig(u);
  const sR=Math.atan2(v+b*st.yawRate,vDenom)-rearDelta*sig(u);
  st.slipF=sF;st.slipR=sR;
  const aeroLoad=race&&!input.loose?clamp(race.load*(forward/60)**2,0,1.55):0;st.aeroLoad=aeroLoad;const gFront=st.grip*cfg.front*front*(1+st.load)*(1+aeroLoad*.78),gRear=st.grip*cfg.rear*rear*(1-st.load)*mix(1,cfg.hand,st.handMix)*(1+aeroLoad);
  // The legacy low-speed parking controller is intentionally unchanged.
  let fxF,fxR,Ff,Fr;
  if(parking||input.maneuver){
   fxF=clamp(Math.abs(longitudinal)*(longitudinal<0?.36:frontDrive==null?.28:.69*frontDrive),0,gFront*4.3);
   fxR=clamp(Math.abs(longitudinal)*(longitudinal<0?.24:frontDrive==null?.41:.69*(1-frontDrive))+st.handMix*1.7,0,gRear*2.7);
   Ff=tire(-sF*19.0,fxF,gFront*7.15);Fr=tire(-sR*23.0,fxR,gRear*7.15);st.frictionBudget=null;
  }else{
   // Mass-normalized forces in m/s². Grip is not assigned an artificial .60
   // minimum: low-friction surfaces have correspondingly small force budgets.
   const mu=clamp(st.grip,.075,1.42),frontStatic=heavyDrive?.43:workDrive?.49:frontDrive==null?.52:mix(.49,.57,clamp(frontDrive,0,1));
   const frontLoad=clamp(frontStatic+st.load,.24,.78),rearLoad=1-frontLoad;
   const CF=9.81*mu*cfg.front*front*frontLoad*(1+aeroLoad*.78),CR=9.81*mu*cfg.rear*rear*rearLoad*(1+aeroLoad)*mix(1,cfg.hand,st.handMix);
   const env=-.00072*aero*u*Math.abs(u)-Math.tanh(u*1.6)*(input.loose?.43:.19)+(input.slope||0);
   const requested=longitudinal-env,serviceBrake=(u>1.7&&throttle<0)||(u< -1.35&&throttle>0);
   const rearHand=-st.handMix*trail*(2.15*Math.tanh(u*1.35)+.12*u);
   const driveShare=frontDrive==null?(input.model==='hatch'?.75:input.model==='offroad'?.42:.18):clamp(frontDrive,0,1);
   const brakeShare=clamp(.58+(frontLoad-frontStatic)*.68,.46,.78);
   const split=serviceBrake?brakeShare:driveShare;
   // Engine/coast and hand brake enter the same contact patch force circle.
   const demandF=(requested-rearHand)*split,demandR=(requested-rearHand)*(1-split)+rearHand;
   const latF=-sF*19.0,latR=-sR*23.0;
   // Let a tire preserve some cornering authority at large simultaneous
   // demands instead of allowing full braking and full lateral force at once.
   const allocate=(d,lat,cap)=>{
    const reserve=Math.min(cap*.78,Math.abs(lat)*.48);
    const maxLong=Math.sqrt(Math.max(0,cap*cap-reserve*reserve));
    return clamp(d,-maxLong,maxLong);
   };
   const appliedF=allocate(demandF,latF,CF),appliedR=allocate(demandR,latR,CR);
   fxF=Math.abs(appliedF);fxR=Math.abs(appliedR);longitudinal=env+appliedF+appliedR;
   Ff=tire(latF,fxF,CF);Fr=tire(latR,fxR,CR);
   Object.assign(st.frictionBudget??(st.frictionBudget={}),{frontLoad,rearLoad,grip:mu,frontCap:CF,rearCap:CR,frontLong:appliedF,rearLong:appliedR,frontLat:Ff,rearLat:Fr,limited:Math.abs(requested-appliedF-appliedR)>.15});
  }
  const low=1-clamp((mag-.7)/3.7,0,1);
  let lateral=mix(Ff*Math.cos(frontDelta)+Fr*Math.cos(rearDelta),-v*7.8,low);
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
