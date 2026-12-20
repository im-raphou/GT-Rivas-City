const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync('src/driving/vehicle.js','utf8');
const sandbox={Math,VEHICLE_GRAVITY:9.81,clampN:(x,a,b)=>Math.max(a,Math.min(x,b)),clear:()=>true,outsideCut:()=>false,parking:{isCut:()=>false},noCarStair:()=>false,espiralRingHeight:()=>null,curbGrid:{rise:()=>0}};
vm.runInNewContext(src.slice(src.indexOf('function crestRelease('),src.indexOf('function carStep(')),sandbox);
const scenarios={
  flat:s=>0,
  hill:s=>s*.30,
  valley:s=>.027*s*s,
  convex:s=>.14*s-.027*s*s,
};
const out={};
for(const [id,f] of Object.entries(scenarios)){
 sandbox.heightAt=(x,z)=>f(x);out[id]={slow:sandbox.crestRelease(0,0,f(0),1,0,30/3.6),fast:sandbox.crestRelease(0,0,f(0),1,0,100/3.6)};
 assert.equal(out[id].slow,null);
 assert((id==='convex')===Boolean(out[id].fast));
}
sandbox.curbGrid.rise=()=>.15;sandbox.heightAt=scenarios.convex;
assert.equal(sandbox.crestRelease(0,0,0,1,0,100/3.6),null);
console.log(JSON.stringify({...out,curbExcluded:true}));
