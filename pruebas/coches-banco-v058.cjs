const assert=require('node:assert/strict');
const model=require('../src/driving/tire_physics.js');
const hz=120,dt=1/hz;
function run(id,changes={},loose=false){
 const base={throttle:1,turn:0,hand:false,grip:loose?.64:1.04,slope:0,mode:0,motor:0,parking:false,maneuver:false,loose,model:id,...changes};
 const s=model.init();let launch=null,brakeDistance=0,brakeTime=0;
 for(let i=1;i<=3600;i++){
  model.step(s,base,dt);if(s.speed*3.6>=100){launch=i*dt;break;}
 }
 if(!launch)return {launch:null};
 const start=s.speed;
 for(let i=1;i<=1200;i++){
  model.step(s,{...base,throttle:-1},dt);brakeDistance+=Math.max(0,s.speed)*dt;
  if(s.speed*3.6<=6.1){brakeTime=i*dt;break;}
 }
 const handling=model.init();handling.vz=-65/3.6;
 for(let i=1;i<=120;i++)model.step(handling,{...base,turn:.6,throttle:0},dt);
 const drift=model.init();drift.vz=-58/3.6;let enteredDrift=false,peakSlip=0;
 for(let i=0;i<200;i++){
  model.step(drift,{...base,throttle:.74,turn:.78,hand:i<45,mode:1},dt);
  enteredDrift||=drift.drifting;peakSlip=Math.max(peakSlip,Math.abs(drift.vx*Math.cos(drift.yaw)-drift.vz*Math.sin(drift.yaw)));
 }
 const f=x=>+x.toFixed(3);
 return {launch:f(launch),fromKmh:f(start*3.6),brakeUntilKmh:6.1,brakeDistance:f(brakeDistance),brakeTime:f(brakeTime),yawRad:f(handling.yaw),enteredDrift,peakSlip:f(peakSlip)};
}
const stock=Object.fromEntries(['hatch','coupe','gt','offroad'].map(id=>[id,run(id)]));
const tune={hatchSport:run('hatch',{motor:1,brakes:2,suspension:2}),gtLoose:run('gt',{},true),offroadLoose:run('offroad',{},true)};
assert(stock.gt.launch<stock.coupe.launch&&stock.coupe.launch<stock.hatch.launch&&stock.hatch.launch<stock.offroad.launch);
assert(tune.hatchSport.brakeDistance<stock.hatch.brakeDistance&&tune.hatchSport.launch<stock.hatch.launch);
assert(tune.offroadLoose.launch-stock.offroad.launch<tune.gtLoose.launch-stock.gt.launch);
assert(stock.coupe.enteredDrift);
console.log(JSON.stringify({hz,stock,tune},null,2));
