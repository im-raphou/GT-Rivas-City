/* Rivas — Web Audio synthesis only: no files, media permissions, or network. */
const RivasAudio=(()=>{
 let ctx=null,n=null,muted=false,blocked=false,resume=null,last=-Infinity,gear=0,shiftAt=-Infinity;
 const finite=(v,f=0)=>Number.isFinite(Number(v))?Number(v):f,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const top=[8,13.8,20.2,27.7,36.4,61.5],low=[0,5.2,9.5,14.4,20.1,30.0];
 const param=(obj,value,now,tc)=>obj.setTargetAtTime(value,now,tc);
 function master(){if(!ctx||!n)return;n.master.gain.cancelScheduledValues(ctx.currentTime);param(n.master.gain,muted||blocked?0:.51,ctx.currentTime,.028);}
 function makeGraph(){
  const C=globalThis.AudioContext||globalThis.webkitAudioContext;if(!C)return false;ctx=new C();
  const gain=(v)=>{const a=ctx.createGain();a.gain.value=v;return a;};
  const filter=(type,frequency,q)=>{const a=ctx.createBiquadFilter();a.type=type;a.frequency.value=frequency;if(q!==undefined)a.Q.value=q;return a;};
  const compressor=ctx.createDynamicsCompressor();compressor.threshold.value=-16;compressor.knee.value=11;compressor.ratio.value=7;compressor.attack.value=.008;compressor.release.value=.15;
  const out=gain(0),bus=gain(1),air=filter('lowpass',5500,.5);bus.connect(air);air.connect(compressor);compressor.connect(out);out.connect(ctx.destination);
  const wet=gain(0),delay=ctx.createDelay(.3),damp=filter('lowpass',1700,.45),regen=gain(.21);
  bus.connect(delay);delay.delayTime.value=.083;delay.connect(damp);damp.connect(regen);regen.connect(delay);damp.connect(wet);wet.connect(compressor);
  const eg=gain(0),ef=filter('lowpass',480,.82),res=filter('peaking',155,1.42);res.gain.value=5.1;ef.connect(res);res.connect(eg);eg.connect(bus);
  const cycle=ctx.createPeriodicWave(new Float32Array(10),Float32Array.of(0,1,.46,.38,.19,.25,.125,.11,.08,.07));
  const base=ctx.createOscillator(),body=ctx.createOscillator(),detail=ctx.createOscillator();
  base.setPeriodicWave(cycle);base.frequency.value=33;base.connect(ef);
  body.type='triangle';body.frequency.value=17;const bodyGain=gain(.21);body.connect(bodyGain);bodyGain.connect(ef);
  detail.type='sawtooth';detail.frequency.value=67;const detailGain=gain(.16);detail.connect(detailGain);detailGain.connect(ef);
  const size=Math.round(ctx.sampleRate*1.25),buffer=ctx.createBuffer(1,size,ctx.sampleRate),data=buffer.getChannelData(0);let prng=795031;
  for(let i=0;i<size;i++){prng=(Math.imul(prng,1664525)+1013904223)|0;data[i]=((prng>>>0)/2147483648-1)*.86;}
  const road=ctx.createBufferSource(),rg=gain(0),rf=filter('bandpass',380,.9);road.buffer=buffer;road.loop=true;road.connect(rf);rf.connect(rg);rg.connect(bus);
  const skid=ctx.createBufferSource(),sg=gain(0),sf=filter('bandpass',1800,3.8);skid.buffer=buffer;skid.loop=true;skid.connect(sf);sf.connect(sg);
  const squeal=ctx.createOscillator(),qg=gain(0);squeal.type='triangle';squeal.frequency.value=680;squeal.connect(qg);qg.connect(sg);sg.connect(bus);
  [base,body,detail,road,skid,squeal].forEach(s=>s.start());
  n={master:out,wet,air,eg,ef,res,base,body,detail,rg,rf,road,sg,sf,squeal,qg};return true;
 }
 function reset(){
  last=-Infinity;gear=0;shiftAt=-Infinity;if(!ctx||!n)return;const now=ctx.currentTime;
  for(const a of [n.eg,n.rg,n.sg,n.qg,n.wet]){a.gain.cancelScheduledValues(now);param(a.gain,0,now,.024);}
 }
 async function unlock(){
  try{
   if(!ctx){if(globalThis.navigator?.userActivation&&!globalThis.navigator.userActivation.isActive)return false;if(!makeGraph())return false;}
   blocked=globalThis.document?.hidden===true;
   if(ctx.state!=='running'){if(!resume)resume=Promise.resolve(ctx.resume()).finally(()=>{resume=null;});await resume;}
   master();return ctx.state==='running';
  }catch{return false;}
 }
 function setMuted(v){muted=!!v;if(muted)reset();master();return muted;}
 function update(o={}){
  if(!ctx||!n||ctx.state!=='running'||muted||blocked)return;
  const now=ctx.currentTime,dt=clamp(finite(o.dt,0),0,.1);if(now-last<.03)return;last=now;
  const speed=Math.min(60,Math.abs(finite(o.speed))),gas=clamp(Math.abs(finite(o.throttle)),0,1),slip=clamp(Math.abs(finite(o.slip)),0,20);
  const drive=o.driving===true,tunnel=o.insideTunnel===true,hand=o.hand===true;
  const dirt=/hierba|tierra|grass|dirt|gravel|arena/i.test(String(o.surface||'')),paved=/pavimento|paving|plaza/i.test(String(o.surface||''));
  const safeTc=.034+dt*.11;
  if(!drive){for(const a of [n.eg,n.rg,n.sg,n.qg,n.wet])param(a.gain,0,now,.047);gear=0;shiftAt=-Infinity;return;}
  if(Number.isInteger(o.gear)&&o.gear!==gear){gear=clamp(o.gear,0,5);shiftAt=now;}
  else if(!Number.isInteger(o.gear)&&now-shiftAt>.23){
   if(gear<top.length-1&&speed>top[gear]+.16){gear++;shiftAt=now;}
   else if(gear>0&&speed<low[gear]-.40){gear--;shiftAt=now;}
  }
  const torqueCut=now-shiftAt<.11?.73:1,span=top[gear]-low[gear],shaft=clamp((speed-low[gear])/span,0,1.22),rev=Number.isFinite(o.rpm)?Math.max(880,o.rpm*.79)+gas*410:890+3300*shaft+gas*(940-310*shaft),freq=rev/30;
  param(n.base.frequency,freq,now,safeTc);param(n.detail.frequency,freq*2.013,now,safeTc);param(n.body.frequency,freq*.501,now,safeTc);
  param(n.ef.frequency,410+1550*gas+freq*.68,now,.083);param(n.res.frequency,125+freq*.66,now,.073);param(n.eg.gain,(.065+.085*gas+speed*.0011)*torqueCut,now,.066);
  const roll=clamp((speed-.65)/28,0,1);param(n.rf.frequency,(dirt?304:paved?510:410)+speed*10,now,.092);
  param(n.road.playbackRate,.66+speed*.028,now,.12);param(n.rg.gain,roll*(dirt?.122:paved?.079:.054),now,.057);
  const sk=clamp((slip-(hand?.83:1.55))/4.7,0,1)*clamp((speed-2.8)/6.7,0,1);
  param(n.sf.frequency,(dirt?840:1880)+sk*430,now,.073);param(n.sf.Q,dirt?1.06:4.65,now,.093);
  param(n.squeal.frequency,(dirt?430:705)+speed*16+sk*240,now,.072);param(n.qg.gain,dirt?0:.115+.055*sk,now,.054);param(n.sg.gain,sk*(dirt?.125:.175),now,.047);
  param(n.wet.gain,tunnel?.24:0,now,.24);param(n.air.frequency,tunnel?4100:5600,now,.24);
 }
 function hide(){blocked=true;reset();master();}
 function show(){blocked=globalThis.document?.hidden===true;if(!blocked)master();}
 globalThis.addEventListener?.('blur',hide);globalThis.addEventListener?.('focus',show);
 globalThis.addEventListener?.('pagehide',hide);
 globalThis.document?.addEventListener?.('visibilitychange',()=>globalThis.document.hidden?hide():show());
 return Object.freeze({unlock,setMuted,update,reset});
})();
