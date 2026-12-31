/* Rivas — Web Audio synthesis only: no files, media permissions, or network. */
const RivasAudio=(()=>{
 let ctx=null,n=null,muted=false,blocked=false,resume=null,last=-Infinity,gear=0,shiftAt=-Infinity;
 const finite=(v,f=0)=>Number.isFinite(Number(v))?Number(v):f,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const top=[8,13.8,20.2,27.7,36.4,61.5],low=[0,5.2,9.5,14.4,20.1,30.0];
 const param=(obj,value,now,tc)=>obj.setTargetAtTime(value,now,tc);
 const classes={
  four:{cyl:4,idle:870,scale:1,body:.26,detail:.16,filter:1.04,res:1,gain:1},
  rotary:{cyl:4,idle:900,scale:1.13,body:.16,detail:.26,filter:1.20,res:1.12,gain:1.04},
  five:{cyl:5,idle:810,scale:1.04,body:.31,detail:.18,filter:1.02,res:.99,gain:1.04},
  w16:{cyl:16,idle:690,scale:1.04,body:.38,detail:.22,filter:.91,res:.96,gain:1.13},
  w12:{cyl:12,idle:650,scale:.82,body:.36,detail:.20,filter:.84,res:.95,gain:1.02},
  six:{cyl:6,idle:780,scale:1.04,body:.28,detail:.16,filter:1.07,res:1.04,gain:1.02},
  v8:{cyl:8,idle:720,scale:.91,body:.39,detail:.19,filter:.86,res:.91,gain:1.15},
  v10:{cyl:10,idle:900,scale:1.14,body:.18,detail:.24,filter:1.24,res:1.16,gain:1.08},
  v12:{cyl:12,idle:940,scale:1.17,body:.18,detail:.23,filter:1.18,res:1.25,gain:1.04},
  diesel:{cyl:6,idle:560,scale:.34,body:.47,detail:.26,filter:.57,res:.75,gain:1.18},
  moto:{cyl:4,idle:1150,scale:1.55,body:.15,detail:.25,filter:1.35,res:1.2,gain:.92},
  flat6:{cyl:6,idle:790,scale:1.13,body:.31,detail:.22,filter:1.09,res:1.08,gain:1.08},
  single:{cyl:1,idle:1250,scale:1.42,body:.25,detail:.21,filter:1.18,res:1.17,gain:.81},
  twin:{cyl:2,idle:700,scale:.92,body:.53,detail:.13,filter:.80,res:.82,gain:1.12},
  classic:{cyl:8,idle:650,scale:.78,body:.43,detail:.22,filter:.70,res:.83,gain:1.08},
  electric:{cyl:0,idle:0,scale:0,body:0,detail:0,filter:1,res:1,gain:1},
  hybrid:{cyl:4,idle:780,scale:.90,body:.23,detail:.12,filter:.9,res:1,gain:.9}
 };
 const exact={freightliner487:'diesel',aktttds200:'single',yamahayz250:'single',yamahadt125:'single',bajajpulsar135:'single',harleynightrod:'twin',harleyiron883:'twin',yamaharx115:'single',yamahayai:'single',kawasakikx300:'single',yamahayzfr3:'twin',bmw7f01:'six',toyotahilux:'diesel',hilux2015:'diesel',mitsubishil200:'diesel',sprinter485:'diesel',fordf150tremor:'v8',scaniar:'diesel',yamaharaptor:'four',kawasakiz1000:'four',gtr35:'six',gtr35rocket:'six',silvias14:'four',silvias15:'four',starion:'four',porsche930:'flat6',audirs7:'v8',datsun280z:'six',datsun240z:'six',landcruiser6x6:'diesel',mclaren570s:'v8',opelkadette:'four',opelcalibradtm:'six',fordsierracos:'four',mitsubishipajero:'diesel',suzukiswift:'four',renaultscenic:'four',bmwm3e92:'v8',mazda3:'four',hondaaccord08:'four',mercedess55:'v8',bmwm1:'six',mercedesw124:'six',kiasportage:'four',popcamper:'diesel',refrigeratedvan:'diesel',minibus16:'diesel',craneplatform:'diesel',refusetruck:'diesel',recoverytruck:'diesel',lutonlift:'diesel',dropsidevan:'diesel',rollertruck:'diesel',ladder4x4:'four',ambulanceestate:'four',drivingschool:'four',golfmk1:'four',teslamodelsoriol:'electric',citroends19:'four',hyundaii30fd:'four',golfmk1stance:'four',bmwe90m3:'v8',bmw320ie90:'four',kiaceed:'four',citroenc4:'four',peugeot404pickup:'four',peugeot504break:'four',peugeot504coupe:'six',peugeot405:'four',mazda6sam:'four',mercedes560sec:'v8',mercedesslr:'v8',bmwi8low:'hybrid',miura66:'v12',astonmartindb5:'six',bugattiveyronss:'w16',hondaprelude2:'four',alfagiulia65:'four',alfa33tt:'v12',lancia037low:'four',lanciamontecarlo:'four',fordgt40psx:'v8',fordcapri3d:'six',skodafelicia:'four',vwpolo:'four',volvo850btcc:'five',fiatpunto:'four',bmwe36m3:'six',peugeot206:'four',sprinterpassenger:'diesel',peugeot208low:'four',suzukijimny2019:'four',fiatuno70:'four',citroen2cv:'twin',motorhomegmc:'v8',audittconvertible:'four',minicountryman:'four',fiatducato:'diesel',mercedessclass:'six',porsche911rwb:'flat6',trabant601:'twin',miataclassic:'four',ultimagtr:'v8',subaruforester:'four',piaggiosi:'single',audiq7:'six',hyundaitucson:'diesel',regera:'hybrid',mclarenp1gtr:'hybrid',abarth500:'four',opelastra:'four',bmws1000rr:'four',ducatimonster:'twin',yamahar1:'four',audirs6pippin:'v8',maseratigt:'v8',peugeot205gti:'four',audiquattros1:'five',m3e92gtr:'v8',passatb2:'four',passat90:'six',gallardo:'v10',teslaroadster:'electric',mazdarx8:'rotary',miniscooper:'four',lanciastratosrally:'six',mercedesa45:'four',amggtgame:'v8',rangeroverclassic:'v8',bentleygt:'w12',skyliner33:'six',vantage2019:'v8',agerar:'v8',bronco:'v8',hondansx90:'six',saab900:'four',volvov70:'five',alpine110street:'four',alpine110rally1:'four',alpine110rally2:'four',rangerraptor:'diesel',carreragt:'v10',g63mansory:'v8',nissan370z:'six',murcielagosv:'v12',hummerh2:'v8',lct95:'diesel',lct07:'diesel',shvan92:'v8',canyontaxi75:'v8',amggtcarvalho:'v8',wranglerdf:'six',fiat126p:'twin',fiat126rally:'twin',lotuselise:'four',diablosv:'v12',hondalegend:'six',hondalegendtuned:'six',hilux14:'diesel',chevyc10:'v8',bmwm8concept:'v8',audir8jason:'v10',zondarevolucion:'v12',koenigseggone:'v8',mr2w20:'four',ae86trueno:'four',skyliner34:'six',lexuslfa:'v10',bmwm5azri:'v8',impreza99:'four',lancerevo9:'four',lancerevo10:'four',miatawide:'four',silviarocket:'four',hondas2000:'four',evoque:'four',volvo240gl:'four',volvo240turbo:'four',viperdix:'v10',a4avant:'four',m3e46:'six',renault5:'four',countach74:'v12',corvettec4:'v8',beetleclassic:'four',mercedes300sl:'six',lanciadelta:'four',fiestaxr2:'four',focus05:'four',focusrs:'four',celica02:'four',panda84:'four',allerautowolf:'four',vwtransporter1:'four',hazer81:'six',club90:'electric',bokaroo67:'v8',fairheaven80cop:'v8',kiri86:'four',riverside88:'four',conquer89:'diesel',phoenix455:'v8',fairheavensw84:'v8',sialia68:'four',fiat500classic:'twin',nissanzproto:'six',nissan350z:'six',doutrive78:'v8',daciaduster:'four',milano95:'four',roadroller:'diesel',baggagetractor:'diesel',pushbacktug:'diesel',forklift:'diesel',mixertruck:'diesel',m4:'six',m2f87:'six',bmwe30:'four',m3e30:'four',skyline1970:'six',supra:'six',x5:'six',aventador:'v12',aventadorsvj:'v12',laferrari:'v12',huracanpanther:'v10',mclarenp1:'v8',mustang65:'v8',camaro85:'v8',deckardconejo:'v8',porsche963:'v8',silberw25b:'classic',guthrieeagle:'v12',motorunionc:'classic',ettoret59:'classic',murasamansx:'six',vortexgt:'six',murasama37a:'v12',harleylowrider:'twin',chopperbike:'twin',sidecarmoto:'twin',roadtrike:'twin',caferacer:'twin',vwt2:'four',prius:'hybrid',microlino:'electric'};
 function profile(model,kind){const id=String(model||'').toLowerCase(),k=String(kind||'').toLowerCase();if(exact[id])return exact[id];if(/eléctric|electric/.test(k))return 'electric';if(/híbrido|hybrid/.test(k))return 'hybrid';if(/camión|autobús|tractora|furgoneta|ambulancia/.test(k)&&!/kei|minicamión|microfurgoneta/.test(k))return 'diesel';if(/moto|scooter|quad/.test(k))return 'moto';if(/muscle/.test(k))return 'v8';if(/monoplaza histórico|gran premio/.test(k))return 'classic';if(/hypercar|hiperdeport/.test(k))return 'v12';if(/gran turismo|deportivo|coupé|prototipo/.test(k))return 'six';return 'four';}
 let lastClass='four',lastModel='';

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
  const ev=ctx.createOscillator(),evDetail=ctx.createOscillator(),evBlend=gain(.17),evGain=gain(0),evFilter=filter('lowpass',1800,.5);ev.type='sine';ev.frequency.value=95;evDetail.type='triangle';evDetail.frequency.value=210;ev.connect(evFilter);evDetail.connect(evBlend);evBlend.connect(evFilter);evFilter.connect(evGain);evGain.connect(bus);
  [base,body,detail,road,skid,squeal,ev,evDetail].forEach(s=>s.start());
  n={master:out,bus,wet,air,eg,ef,res,base,body,detail,bodyGain,detailGain,ev,evDetail,evGain,evFilter,rg,rf,road,sg,sf,squeal,qg};return true;
 }
  /* One-shot synthetic contact sound on the already unlocked vehicle bus.
  * Reuses the existing procedural noise buffer; no extra media asset. */
 let impactAt=-Infinity,impactCount=0,impactSpeed=0;
 function impact(speed,heavy=false){
  if(!ctx||!n||ctx.state!=='running'||muted||blocked)return false;
  const v=clamp(finite(speed),0,42),t=ctx.currentTime;
  if(v<.7||t-impactAt<.15)return false;
  const next=impactCount+1;
  const strength=Math.sqrt(clamp(v/18,0,1)),duration=.11+.22*strength;
  try{
   const source=ctx.createBufferSource(),low=ctx.createBiquadFilter(),metal=ctx.createBiquadFilter(),thud=ctx.createGain(),ring=ctx.createGain();
   source.buffer=n.road.buffer;source.playbackRate.value=heavy?.78:1.04+strength*.13;
   low.type='lowpass';low.frequency.value=(heavy?235:320)+strength*240;low.Q.value=.8;
   metal.type='bandpass';metal.frequency.value=(heavy?990:1580)+strength*430;metal.Q.value=1.5;
   source.connect(low);source.connect(metal);low.connect(thud);metal.connect(ring);thud.connect(n.bus);ring.connect(n.bus);
   const env=(p,peak,tail)=>{p.setValueAtTime(.0001,t);p.linearRampToValueAtTime(peak,t+.008);p.exponentialRampToValueAtTime(.0001,t+tail);};
   env(thud.gain,.07+.22*strength,duration);env(ring.gain,.025+.11*strength,duration*.66);
   source.onended=()=>{for(const a of [source,low,metal,thud,ring])try{a.disconnect();}catch{}};
   source.start(t,Math.min(.5,(next%5)*.09));source.stop(t+duration+.02);impactAt=t;impactCount=next;impactSpeed=v;return true;
  }catch{return false;}
 }

 function reset(){
  last=-Infinity;gear=0;shiftAt=-Infinity;if(!ctx||!n)return;const now=ctx.currentTime;
  for(const a of [n.eg,n.evGain,n.rg,n.sg,n.qg,n.wet]){a.gain.cancelScheduledValues(now);param(a.gain,0,now,.024);}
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
  const dirt=/hierba|tierra|grass|dirt|gravel|grava|arena/i.test(String(o.surface||'')),paved=/pavimento|paving|plaza|adoqu[ií]n|hormig[oó]n/i.test(String(o.surface||''));
  const safeTc=.034+dt*.11;
  if(!drive){for(const a of [n.eg,n.evGain,n.rg,n.sg,n.qg,n.wet])param(a.gain,0,now,.047);gear=0;shiftAt=-Infinity;return;}
  const model=String(o.model||''),className=profile(model,o.kind),p=classes[className],electric=className==='electric',hybrid=className==='hybrid';if(model!==lastModel){lastModel=model;lastClass=className;gear=clamp(Number.isInteger(o.gear)?o.gear:0,0,11);shiftAt=-Infinity;}
  if(!electric&&Number.isInteger(o.gear)&&o.gear!==gear){gear=clamp(o.gear,0,11);shiftAt=now;}
  else if(!electric&&!Number.isInteger(o.gear)&&now-shiftAt>.23){
   if(gear<top.length-1&&speed>top[gear]+.16){gear++;shiftAt=now;}
   else if(gear>0&&speed<low[gear]-.40){gear--;shiftAt=now;}
  }
  const torqueCut=now-shiftAt<.11?.73:1,gidx=Math.min(gear,top.length-1),span=top[gidx]-low[gidx],shaft=clamp((speed-low[gidx])/span,0,1.22),reference=Number.isFinite(o.rpm)?Math.max(880,o.rpm*.79)+gas*410:890+3300*shaft+gas*(940-310*shaft),rev=p.idle+Math.max(0,reference-880)*p.scale,freq=Math.max(15,rev*p.cyl/120),hybridElectric=hybrid&&speed<7&&gas<.32;
  param(n.base.frequency,freq,now,safeTc);param(n.detail.frequency,freq*2.013,now,safeTc);param(n.body.frequency,freq*.501,now,safeTc);param(n.bodyGain.gain,p.body,now,.06);param(n.detailGain.gain,p.detail,now,.06);
  param(n.ef.frequency,Math.min(7000,(410+1550*gas+freq*.68)*p.filter),now,.083);param(n.res.frequency,(125+freq*.66)*p.res,now,.073);param(n.eg.gain,electric||hybridElectric?0:(.065+.085*gas+speed*.0011)*torqueCut*p.gain,now,.066);
  const evHz=100+speed*14+gas*75;param(n.ev.frequency,evHz,now,safeTc);param(n.evDetail.frequency,evHz*2.49,now,safeTc);param(n.evFilter.frequency,1100+speed*27,now,.08);param(n.evGain.gain,electric||hybridElectric?(.016+gas*.022+speed*.0007)*(hybridElectric?.7:1):0,now,.065);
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
 return Object.freeze({unlock,setMuted,update,reset,profile,impact,status:()=>({class:lastClass,model:lastModel,impactCount,impactSpeed,active:ctx?.state==='running'&&!muted&&!blocked,engineGain:n?.eg?.gain.value??0,electricGain:n?.evGain?.gain.value??0,frequency:n?.base?.frequency.value??0})});
})();
