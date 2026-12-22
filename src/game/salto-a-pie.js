/* Foot-height controller. Horizontal navigation remains the owner of walls and layers. */
const footJump=(()=>{
 const gravity=9.81;
 let active=false,held=false,vy=0,floor=0,expected=null,lastLand=0;
 function reset(){active=false;held=false;vy=0;expected=null;}
 function intent(pressed,permitted,footY,groundY,forwardSlope=0){
  const edge=pressed&&!held;held=pressed;
  if(active&&expected!==null&&Math.abs(footY-expected)>.25){active=false;vy=0;}
  if(edge&&permitted&&!active&&Math.abs(footY-groundY)<.18){
   active=true;floor=groundY;vy=4.55+Math.min(3.55,Math.max(0,forwardSlope));expected=footY;
  }
 }
 function advance(y,groundY,dt){
  floor=groundY;
  if(!active)return groundY;
  const next=y+vy*dt-.5*gravity*dt*dt;
  vy-=gravity*dt;
  if(next<=groundY){
   lastLand=Math.max(0,-vy);active=false;vy=0;expected=null;return groundY;
  }
  expected=next;return next;
 }
 return {reset,intent,advance,get airborne(){return active;},get ground(){return floor;},get vertical(){return vy;},get impact(){return lastLand;}};
})();

function stepFoot(dt){
  const k = (...s) => s.some((v) => keys.has(v));
  if (k('ArrowLeft')) yaw += dt * 1.7;
  if (k('ArrowRight')) yaw -= dt * 1.7;
  const pad = RivasPad.input;
  yaw -= pad.lookX * dt * 2.45;
  pitch = Math.max(-1.25, Math.min(1.25, pitch - pad.lookY * dt * 1.65));
  const f = (Number(k('KeyW', 'ArrowUp')) - Number(k('KeyS', 'ArrowDown'))) || -pad.y;
  const r = (Number(k('KeyD')) - Number(k('KeyA'))) || pad.x;
  const footY=cam.position.y-1.72;
  const here=[cam.position.x,cam.position.z],basis=footJump.airborne?footJump.ground:footY;
  const floor= navigation(here[0],here[1],walkLayer,basis,.32,here);
  const speed=k('ShiftLeft','ShiftRight')?8.3:4.7;
  const n=Math.max(1,Math.hypot(f,r));
  const dx=(-f*Math.sin(yaw)+r*Math.cos(yaw))/n,dz=(-f*Math.cos(yaw)-r*Math.sin(yaw))/n;
  const up=floor&&(f||r)?(heightAt(here[0]+dx*.55,here[1]+dz*.55)-heightAt(...here))/.55:0;
  const travel=speed/Math.sqrt(1+Math.min(1.05,Math.abs(up))**2);
  footJump.intent(k('Space'),!!floor&&walkLayer==='ground'&&!outsideCut(...here),footY,floor?.y??footY,up*travel);
  let landed=floor,xx=here[0],zz=here[1];
  if(f||r){
    const x=xx+dx*travel*dt,z=zz+dz*travel*dt;
    for(const [a,b] of [[x,z],[x,zz],[xx,z]]){
      const nav=navigation(a,b,walkLayer,floor?.y??basis,.32,here);
      if(!nav||parkedBlocks(a,nav.y,b,nav.layer))continue;
      if(footJump.airborne&&(nav.layer!==walkLayer||nav.y>footY+.28))continue;
      landed=nav;xx=a;zz=b;break;
    }
  }
  if(landed){
    if(footJump.airborne&&walkLayer!==landed.layer)footJump.reset();
    walkLayer=landed.layer;
    cam.position.set(xx,footJump.advance(footY,landed.y,dt)+1.72,zz);
  }else if(footJump.airborne){
    cam.position.y=footJump.advance(footY,basis,dt)+1.72;
  }
}
