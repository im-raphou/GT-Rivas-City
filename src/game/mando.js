// Standard Gamepad API; keyboard/touch retain priority over analog inputs.
const RivasPad = (() => {
  const neutral = Object.freeze({ x:0, y:0, lookX:0, lookY:0, steer:0, throttle:0, hand:false });
  let input=neutral, prior=null, hint=null;
  const unit = n => Number.isFinite(n) ? Math.max(-1, Math.min(1, n)) : 0;
  function stick(x,y) {
    x=unit(x); y=unit(y);
    const length=Math.hypot(x,y), zone=.16;
    if(length<=zone) return [0,0];
    const scale=(Math.min(1,length)-zone)/(1-zone)/length;
    return [x*scale,y*scale];
  }
  function update(enabled) {
    let pad;
    if(enabled && !document.hidden) {
      try { pad=Array.from(navigator.getGamepads?.()||[]).find(p=>p?.connected && p.mapping==='standard'); } catch {}
    }
    if(!pad){ input=neutral; prior=null; if(hint) hint.hidden=true; return; }
    if(!hint) {
      hint=document.createElement('span');
      hint.className='pad-status';
      hint.textContent='Mando · Y coche · LT/RT freno/gas · X freno de mano';
      $('#hud .tag').append(hint);
    }
    hint.hidden=false;
    const [x,y]=stick(pad.axes[0],pad.axes[1]);
    const [lookX,lookY]=stick(pad.axes[2],pad.axes[3]);
    const button=i=>pad.buttons[i]?.pressed===true;
    const trigger=i=>Math.max(0,unit(pad.buttons[i]?.value??Number(button(i))));
    input={x,y,lookX,lookY,steer:-x,throttle:trigger(7)-trigger(6),hand:button(2)};
    // On connection, don't trigger an action from the button that woke the device.
    const action=button(3);
    if(prior?.index===pad.index && !prior.action && action && !mapLarge && !aerial &&
       !garage.on && !commerce.isOpen && !RivasInterior.active && !cameraMode) toggleCar();
    prior={index:pad.index,action};
  }
  return {update, get input(){return input;}};
})();
function drivingInputs() {
  const k=(...s)=>s.some(v=>keys.has(v));
  const pad=RivasPad.input;
  return {
    throttle: (Number(k('KeyW','ArrowUp'))-Number(k('KeyS','ArrowDown'))) || pad.throttle,
    steering: (Number(k('KeyA','ArrowLeft'))-Number(k('KeyD','ArrowRight'))) || pad.steer,
    hand:k('Space') || pad.hand
  };
}
