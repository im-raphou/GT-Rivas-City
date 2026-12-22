const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const now=require('../src/driving/tire_physics.js');
const before=vm.runInNewContext(fs.readFileSync(process.env.QA_BASE||'../rivas-v113-integrada/src/driving/tire_physics.js','utf8')+'\nRivasTires');
const roll=vm.runInNewContext(fs.readFileSync('src/driving/rollover.js','utf8')+'\nRivasRollover');
const args={mode:1,motor:1,model:'coupe',grip:1,throttle:1,turn:0,hand:false};
const dt=1/120;
function warm(warm=true){
 const s=now.init();
 if(warm)for(let i=0;i<120;i++)now.step(s,{...args,hand:true},dt);
 const before={v:s.speed,rpm:s.rpm,spin:s.burnout};
 for(let i=0;i<72;i++)now.step(s,args,dt);
 return {before,after:s.speed};
}
const cold=warm(false),hot=warm(true);
assert.ok(hot.before.rpm>4000&&Math.abs(hot.before.v)<.05&&hot.before.spin>.8);
assert.ok(hot.after>cold.after*1.05&&hot.after<cold.after*1.35);
function drift(core){
 const s=core.init();s.vx=7;s.vz=-20;
 const path=[];
 for(let i=0;i<90;i++){
  core.step(s,{...args,throttle:.3,turn:.70,hand:true},dt);
  path.push({speed:Math.hypot(s.vx,s.vz),slip:Math.abs(s.slipR)});
 }
 return {min:Math.min(...path.map(p=>p.speed)),drift:Math.max(...path.map(p=>p.slip)),last:path.at(-1)};
}
const d0=drift(before),d1=drift(now);
assert.ok(d1.min>d0.min+.7&&d1.drift>.22);
assert.equal(roll.trigger({sideSpeed:18,fall:.205,bank:.205,tall:1}),null);
let r=roll.trigger({sideSpeed:11.2,fall:.92,bank:.71,tall:1});
assert.ok(r);let frames=0;while(!r.settled&&frames<300){roll.step(r,dt);frames++;}
assert.ok(r.settled&&r.angle===Math.PI&&frames>35);
console.log(JSON.stringify({cold,hot,drift:{old:d0,current:d1},roll:{frames,angle:r.angle}}));
