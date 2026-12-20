/* Carga del sitio estático. Los datos se piden en paralelo antes de arrancar la escena. */
let D, RELIEF, CITYWIDE, URBAN_COVER, EXPANSION, ELEVATION, TRAFFIC, ORTHO;
const mobileEdition = document.documentElement.dataset.edicion === 'movil';
const loadGame = (COMMERCE) => {
(() => {
  'use strict';
  const extraGroundObstacles = [];
  const $ = (s) => document.querySelector(s),
    touch = matchMedia('(pointer:coarse)').matches;
  if (touch) document.body.classList.add('touch');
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

  /* Offline waypoint routing using connected shared OpenStreetMap vertices. */
const RivasWaypoints=(()=>{
 const noDrive=new Set(['footway','steps','path','cycleway','pedestrian','bridleway','corridor','platform','construction','proposed']);
 const noWalk=new Set(['motorway','motorway_link','construction','proposed']);
 const valid=p=>Array.isArray(p)&&Number.isFinite(p[0])&&Number.isFinite(p[1]);
 const xy=p=>[p[0],p[1]],key=p=>Math.round(p[0]*100)+','+Math.round(p[1]*100);
 const len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 const dedupe=ps=>ps.filter((p,i)=>!i||len(ps[i-1],p)>1e-6);
 function build(ways,mode){
  const excluded=mode==='drive'?noDrive:noWalk,seen=new Map(),nodes=[],edges=[],adj=[],unique=new Set();
  function node(p){const k=key(p);if(!seen.has(k)){seen.set(k,nodes.length);nodes.push(p);adj.push([]);}return seen.get(k);}
  for(const w of ways){
   if(!Array.isArray(w)||!Array.isArray(w[0])||excluded.has(w[2]))continue;
   let prior=-1;
   for(const p of w[0]){
    if(!valid(p)){prior=-1;continue;}
    const at=node(xy(p));
    if(prior>=0&&prior!==at){
     const k=Math.min(prior,at)+':'+Math.max(prior,at);
     if(!unique.has(k)){unique.add(k);const d=len(nodes[prior],nodes[at]);if(d>1e-7){adj[prior].push({to:at,d});adj[at].push({to:prior,d});edges.push({a:prior,b:at,d});}}
    }
    prior=at;
   }
  }
  const component=new Int32Array(nodes.length).fill(-1);let id=0;
  for(let i=0;i<nodes.length;i++){
   if(component[i]>=0)continue;const todo=[i];component[i]=id;
   while(todo.length)for(const e of adj[todo.pop()])if(component[e.to]<0){component[e.to]=id;todo.push(e.to);}
   id++;
  }
  return {nodes,edges,adj,component};
 }
 function snap(p,g){
  let best=null,dd=Infinity;
  for(const e of g.edges){
   const a=g.nodes[e.a],b=g.nodes[e.b],dx=b[0]-a[0],dz=b[1]-a[1];
   const t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(e.d*e.d)));
   const x=a[0]+t*dx,z=a[1]+t*dz,d=(p[0]-x)**2+(p[1]-z)**2;
   if(d<dd-1e-8){dd=d;best={edge:e,t,p:[x,z]};}
  }
  if(best)best.off=Math.sqrt(dd);return best;
 }
 class Heap{
  constructor(){this.items=[];}
  static before(a,b){return a.f<b.f||(a.f===b.f&&a.i<b.i);}
  push(item){const q=this.items;let i=q.length;q.push(item);while(i>0){const p=(i-1)>>1;if(!Heap.before(item,q[p]))break;q[i]=q[p];i=p;}q[i]=item;}
  pop(){const q=this.items,first=q[0],last=q.pop();if(q.length){let i=0;while(i*2+1<q.length){let c=i*2+1;if(c+1<q.length&&Heap.before(q[c+1],q[c]))c++;if(!Heap.before(q[c],last))break;q[i]=q[c];i=c;}q[i]=last;}return first;}
 }
 function solve(from,to,g){
  const f=from.edge,t=to.edge;
  if(f===t)return {road:dedupe([from.p,to.p]),meters:Math.abs(from.t-to.t)*f.d};
  if(g.component[f.a]!==g.component[t.a])return null;
  const h=new Heap(),cost=new Float64Array(g.nodes.length).fill(Infinity),prev=new Int32Array(g.nodes.length).fill(-1);
  function add(i,n,via){if(n>=cost[i]-1e-9)return;cost[i]=n;prev[i]=via;h.push({i,g:n,f:n+len(g.nodes[i],to.p)});}
  add(f.a,from.t*f.d,-1);add(f.b,(1-from.t)*f.d,-1);
  let best=Infinity,goal=-1;
  while(h.items.length){
   const k=h.pop();if(k.f>=best-1e-9)break;if(k.g!==cost[k.i])continue;
   if(k.i===t.a||k.i===t.b){const n=k.g+(k.i===t.a?to.t:1-to.t)*t.d;if(n<best){best=n;goal=k.i;}}
   for(const e of g.adj[k.i])add(e.to,k.g+e.d,k.i);
  }
  if(goal<0)return null;
  const road=[to.p];for(let i=goal;i>=0;i=prev[i])road.push(xy(g.nodes[i]));road.push(from.p);
  return {road:dedupe(road.reverse()),meters:best};
 }
 function create(ways){
  const data=Array.isArray(ways)?ways:[],graphs={};
  function route(start,finish,options={}){
   if(!valid(start)||!valid(finish))return null;
   const mode=options.mode==='drive'?'drive':'walk';
   const limit=Number.isFinite(options.maxSnap)?Math.max(0,options.maxSnap):(mode==='drive'?65:55);
   const a=xy(start),b=xy(finish);
   const direct=reason=>({kind:'direct',reason,points:dedupe([a,b]),road:[],connectors:[],distance:len(a,b),roadDistance:0});
   const g=graphs[mode]||(graphs[mode]=build(data,mode));
   if(!g.edges.length)return direct('no-roads');
   const from=snap(a,g),to=snap(b,g);
   if(from.off>limit||to.off>limit)return direct('off-network');
   const res=solve(from,to,g);if(!res)return direct('disconnected');
   const connectors=[];
   if(from.off>.001)connectors.push([a,from.p]);if(to.off>.001)connectors.push([to.p,b]);
   return {kind:'road',reason:null,road:res.road,connectors,points:dedupe([a,...res.road,b]),distance:from.off+res.meters+to.off,roadDistance:res.meters};
  }
  return {route};
 }
 return {create};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=RivasWaypoints;

  const T = THREE,
    canvas = $('#view'),
    ctxMap = $('#map').getContext('2d');
  let renderer,
    performanceMode = touch;
  try {
    renderer = new T.WebGLRenderer({ canvas, antialias: !touch, powerPreference: 'high-performance' });
  } catch (e) {
    $('#help').textContent =
      'Este navegador no permite WebGL. Abre el archivo en Chrome o Edge en el ordenador.';
    $('#enter').disabled = true;
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, performanceMode ? 0.86 : 1.4));
  renderer.setClearColor(0xa6c0cb);
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.03;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  const scene = new T.Scene();
  scene.fog = new T.FogExp2(0xb6c4cd, 0.0021);
  const cam = new T.PerspectiveCamera(68, 1, 0.1, 1800);
  const fly = new T.PerspectiveCamera(44, 1, 1, 2100);
  const sky = new T.Mesh(
    new T.SphereGeometry(1600, 20, 12),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: {
        lightDir: { value: new T.Vector3(-0.69, 0.55, 0.44).normalize() },
        nightSky: { value: 0 },
        daySky: { value: 0 },
        amberSky: { value: 0 },
      },
      vertexShader: `varying vec3 dv; void main(){dv=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 dv; uniform vec3 lightDir; uniform float nightSky,daySky,amberSky;
 float nh(vec2 q){return fract(sin(dot(q,vec2(127.13,311.71)))*43758.513);}
 float noise2(vec2 q){
  vec2 i=floor(q),f=fract(q); f=f*f*(3.-2.*f);
  return mix(mix(nh(i),nh(i+vec2(1.,0.)),f.x),mix(nh(i+vec2(0.,1.)),nh(i+1.),f.x),f.y);
 }
 void main(){ vec3 d=normalize(dv); float f=smoothstep(-.02,.72,d.y);
 vec3 c=mix(vec3(.78,.78,.70),vec3(.20,.41,.62),f);
 c=mix(c,mix(vec3(.71,.81,.92),vec3(.11,.35,.64),f),daySky);
 c=mix(c,mix(vec3(.92,.56,.27),vec3(.11,.29,.55),smoothstep(-.05,.60,d.y)),amberSky);
 float sun=max(dot(d,lightDir),0.);
 c+=vec3(.37,.23,.09)*pow(sun,18.)+vec3(1.,.72,.38)*pow(sun,500.);
 if(nightSky<.5&&d.y>.035){
   vec2 sc=d.xz/(d.y+.27)*3.1+vec2(-1.2,3.8);
   float cloud=(.58*noise2(sc)+.27*noise2(sc*2.7+.3)+.12*noise2(sc*5.4-1.6)+.03*noise2(sc*11.+2.))*smoothstep(.04,.19,d.y);
   float k=smoothstep(.57,.74,cloud)*smoothstep(.04,.16,d.y);
   vec3 cloudC=mix(vec3(.85,.89,.92),vec3(1.,.79,.58),clamp(amberSky*.64+sun*.27,0.,1.));
   c=mix(c,cloudC,k*.59);
 }
 vec2 p=vec2(atan(d.z,d.x)*200.,asin(d.y)*260.);
 float stars=step(.994,fract(sin(dot(floor(p),vec2(49.7,124.4)))*21451.76))*(1.-smoothstep(.07,.44,length(fract(p)-.5)))*smoothstep(.04,.31,d.y);
 vec3 nightC=mix(vec3(.07,.089,.147),vec3(.009,.025,.079),f)+stars*.36;
 gl_FragColor=vec4(mix(c,nightC,nightSky),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`,
    })
  );
  scene.add(sky);
  const ambient = new T.HemisphereLight(0xffefd7, 0x899093, 1.6);
  scene.add(ambient);
  const sun = new T.DirectionalLight(0xffdbad, 2.4);
  sun.position.set(-310, 265, 215);
  sun.castShadow = true;
  sun.shadow.mapSize.set(performanceMode ? 1024 : 2048, performanceMode ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -670, right: 670, top: 735, bottom: -735, near: 1, far: 1750 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = 0.32;
  sun.shadow.bias = -0.00075;
  scene.add(sun, sun.target);
  sun.target.position.set(0, 0, 0);
  const mats = {};
  function mat(c) {
    return (mats[c] ??= new T.MeshStandardMaterial({ color: c, roughness: 0.89, side: T.DoubleSide }));
  }
const H=RELIEF;
/* Expansion height decoder + geometry. Insert before terrain.js's baseHeight definition. */
function makeExpandedHeight(E,H,legacyFn) {
 const raw=atob(E.h), q=new Int16Array(E.cols*E.rows);
 let pos=0,above=0;
 for(let j=0;j<E.rows;j++){
  let previous=above;
  for(let i=0;i<E.cols;i++){
   let f=0,k=0,v;do{v=raw.charCodeAt(pos++);f|=(v&127)<<k;k+=7;}while(v&128);
   previous+=(f>>>1)^-(f&1);if(i===0)above=previous;
   q[j*E.cols+i]=previous;
  }
 }
 if(pos!==raw.length||E.origin!==H.origin)throw Error('MDE de ampliación incompatible');
 const core=[H.x0,H.z0,H.x0+(H.cols-1)*H.step,H.z0+(H.rows-1)*H.step];
 const clampH=(v,a,b)=>Math.max(a,Math.min(v,b));
 const coarse=(x,z)=>{
  const u=clampH((x-E.x0)/E.step,0,E.cols-1.00001);
  const v=clampH((z-E.z0)/E.step,0,E.rows-1.00001);
  const i=Math.floor(u),j=Math.floor(v),fx=u-i,fz=v-j,k=j*E.cols+i;
  const a=q[k],b=q[k+E.cols],c=q[k+E.cols+1],d=q[k+1];
  return (fx+fz<1?a+(d-a)*fx+(b-a)*fz:c+(b-c)*(1-fx)+(d-c)*(1-fz))*E.quantM;
 };
 const get=(x,z)=>{
  const p=clampH(x,core[0],core[2]),rz=clampH(z,core[1],core[3]);
  if(p===x&&rz===z)return legacyFn(x,z);
  const u=Math.min(1,Math.hypot(x-p,z-rz)/95);
  return coarse(x,z)+(1-u*u*(3-2*u))*(legacyFn(p,rz)-coarse(p,rz));
 };
 return {get,core,coarse};
}
/* Call after v30 terrain mesh: addExpandedTerrain(T,scene,heightAt,expHeight.core,D.bounds). */
function addExpandedTerrain(THREE,scene,heightAt,core,extent){
 const [L,T,R,B]=core,[A,C,East,E]=extent;
 const mats=new Map(), step=25, density=5;
 // Four open-interior bands cover the entire complement and meet only at shared edges.
 const rings=[[A,C,East,T],[A,B,East,E],[A,T,L,B],[R,T,East,B]];
 const axes=(a,b,extra)=>[a,...[...Array(Math.max(0,Math.ceil(b/step)-Math.floor(a/step)-1)).keys()].map(i=>(Math.floor(a/step)+i+1)*step),...extra.filter(v=>a<v&&v<b),b].sort((a,b)=>a-b).filter((v,i,arr)=>!i||v!==arr[i-1]);
 const mids=(a,b,origin)=>{const d=b[0]===a[0]?1:0,s=a[d]<b[d]?1:-1,q=[];
  let v=origin+(s>0?Math.floor((a[d]-origin)/density)+1:Math.ceil((a[d]-origin)/density)-1)*density;
  for(;s*(b[d]-v)>.0001;v+=s*density)q.push(d===0?[v,a[1]]:[a[0],v]);return q;};
 const vert=(p,out)=>{
  const [x,z]=p,y=heightAt(x,z);
  const a=heightAt(x+2,z)-heightAt(x-2,z),b=heightAt(x,z+2)-heightAt(x,z-2),m=Math.hypot(a,4,b);
  out.pos.push(x,y,z);out.norm.push(-a/m,4/m,-b/m);out.uv.push((x-A)/(East-A),1-(z-C)/(E-C));
 };
 let count=0;
 for(const [l,t,r,b] of rings){
  if(l>=r||t>=b)continue;
  const xs=axes(l,r,[L,R]),zs=axes(t,b,[T,B]);
  for(let j=0;j<zs.length-1;j++)for(let i=0;i<xs.length-1;i++){
   const x=xs[i],z=zs[j],X=xs[i+1],Z=zs[j+1];
   const k=Math.floor((x+x+X)/1500)+','+Math.floor((z+z+Z)/1500);
   let out=mats.get(k);if(!out){out={pos:[],norm:[],uv:[]};mats.set(k,out);}
   if(cristoRelief.contains((x+X)/2,(z+Z)/2)){
    for(let i=x;i<X;i+=5)for(let j=z;j<Z;j+=5){
     const u=Math.min(X,i+5),v=Math.min(Z,j+5);
     for(const a of [[i,j],[i,v],[u,j],[i,v],[u,v],[u,j]])vert(a,out);
    }
    continue;
   }
   const ring=[[x,z],[x,Z],[X,Z],[X,z]], poly=[];
   for(let p=0;p<4;p++){
    const a=ring[p],b=ring[(p+1)%4];poly.push(a);
    const [cl,ct,cr,cb]=cristoRelief.bounds;
    if(a[1]===b[1]&&(a[1]===ct||a[1]===cb)&&Math.min(a[0],b[0])>=cl&&Math.max(a[0],b[0])<=cr)poly.push(...mids(a,b,cl));
    if(a[0]===b[0]&&(a[0]===cl||a[0]===cr)&&Math.min(a[1],b[1])>=ct&&Math.max(a[1],b[1])<=cb)poly.push(...mids(a,b,ct));

    if(a[1]===b[1]&&(a[1]===T||a[1]===B)&&Math.min(a[0],b[0])>=L&&Math.max(a[0],b[0])<=R)poly.push(...mids(a,b,L));
    if(a[0]===b[0]&&(a[0]===L||a[0]===R)&&Math.min(a[1],b[1])>=T&&Math.max(a[1],b[1])<=B)poly.push(...mids(a,b,T));
   }
   if(poly.length===4){
    for(const n of [0,1,3,1,2,3])vert(poly[n],out);
   }else{
    const c=[(x+X)/2,(z+Z)/2];
    for(let n=0;n<poly.length;n++){vert(c,out);vert(poly[n],out);vert(poly[(n+1)%poly.length],out);}
   }
  }
 }
 const tex=document.createElement('canvas'),N=touch?1536:2560;tex.width=tex.height=N;
 const ctx=tex.getContext('2d');ctx.scale(N/(East-A),N/(E-C));ctx.translate(-A,-C);
 ctx.fillStyle='#a49c81';ctx.fillRect(A,C,East-A,E-C);ctx.lineJoin='round';ctx.lineCap='round';
 const trace=q=>{ctx.beginPath();q.forEach(([x,z],i)=>i?ctx.lineTo(x,z):ctx.moveTo(x,z));};
 // Built-up blocks sit on compact ground; mapped green space remains green.
 ctx.fillStyle='rgba(185,177,158,.74)';
 for(const [q] of EXPANSION.b){const x=q[0][0],z=q[0][1];ctx.fillRect(x-9,z-9,24,24);}
 ctx.fillStyle='rgba(102,127,82,.65)';
 for(const q of EXPANSION.p){trace(q);ctx.closePath();ctx.fill();}
 const tags=new Map(EXPANSION.r.map((row,i)=>[row,EXPANSION.rTags[i]]));
 for(const row of D.r){
  const [q,w,c]=row,tag=tags.get(row);
  if(tag&&(outerBridges.omit(q,tag[0])||tag[0]==='30111327'))continue;
  if(c==='steps'||c==='footway'||c==='pedestrian'||c==='cycleway'||c==='path'||c==='track'){
   trace(q);ctx.lineWidth=Math.max(c==='track'?2:w,c==='pedestrian'?4:1.55);
   ctx.strokeStyle=c==='track'?'#ad9e7f':c==='path'?'#b4a890':'#bdb5a3';ctx.stroke();continue;
  }
  trace(q);ctx.lineWidth=w+.38;ctx.strokeStyle='#898779';ctx.stroke();
  const surface=tag?.[4],soft=['unpaved','compacted','gravel','ground','dirt'].includes(surface);
  ctx.strokeStyle=soft?'#a69b82':surface==='paving_stones'||c==='living_street'?'#90897f':surface==='concrete'?'#797e7a':c==='service'?'#686b6e':'#555b64';
  ctx.lineWidth=w+.10;ctx.stroke();
 }
 const mapped=new THREE.CanvasTexture(tex);mapped.colorSpace=THREE.SRGBColorSpace;
 mapped.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 const material=new THREE.MeshStandardMaterial({map:mapped,color:0xffffff,roughness:.98});
 material.onBeforeCompile=shader=>{
  shader.uniforms.nearAtlas={value:texture};shader.uniforms.nearEdge={value:new THREE.Vector4(L,T,R,B)};
  shader.vertexShader='varying vec2 farXZ;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfarXZ=position.xz;');
  shader.fragmentShader='varying vec2 farXZ; uniform sampler2D nearAtlas; uniform vec4 nearEdge;\nfloat farHash(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453); }\n'+shader.fragmentShader
   .replace('#include <map_fragment>',`#include <map_fragment>
    ${puebloLevels.glsl('farXZ')}
    vec2 p=farXZ,e=clamp(p,nearEdge.xy,nearEdge.zw),uv=(e-nearEdge.xy)/(nearEdge.zw-nearEdge.xy);
    vec3 n=texture2D(nearAtlas,vec2(uv.x,1.-uv.y)).rgb;
    float blend=smoothstep(0.,24.,length(p-e));
    diffuseColor.rgb=mix(n,diffuseColor.rgb,blend);
    float nm=1.-smoothstep(.17,.95,max(length(dFdx(p))*13.,length(dFdy(p))*13.));
    diffuseColor.rgb*=1.+nm*(farHash(floor(p*22.))-.5)*.24;
  `);
 };
 material.customProgramCacheKey=()=> 'rivas-outside-paving-v31';
 for(const out of mats.values()){
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(out.pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(out.norm,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(out.uv,2));g.computeBoundingSphere();
  const mesh=new THREE.Mesh(g,material);mesh.name="EXPANDED TERRAIN";mesh.receiveShadow=true;scene.add(mesh);count++;
 }
 return count;
}

const legacyHeight=(x,z)=>{
 const u=Math.max(0,Math.min(H.cols-1.00001,(x-H.x0)/H.step)), v=Math.max(0,Math.min(H.rows-1.00001,(z-H.z0)/H.step));
 const i=Math.floor(u),j=Math.floor(v), fx=u-i, fz=v-j, k=j*H.cols+i;
 const a=H.data[k], b=H.data[k+H.cols], c=H.data[k+H.cols+1], d=H.data[k+1];
 return (fx+fz<1?a+(d-a)*fx+(b-a)*fz:c+(b-c)*(1-fx)+(d-c)*(1-fz))*.01;
};
const expHeight=makeExpandedHeight(ELEVATION,H,legacyHeight);
const baseHeight=expHeight.get;
/* Northeast IGN MDT05 terrain surface and fitted M-823 pavement.
   Same triangulation for the mesh and the collision queries. */
const cristoRelief=(()=>{
 const e={"x0":1950,"x1":2600,"z0":-3900,"z1":-2575,"step":5,"cols":131,"rows":266,"h":"Xw9eD10PXQ9cDz8P9w72DvYO9Q6qDqgOjw6ODkEOKQ7aDcMNXw0ODakMqAynDKUMkgwsDGMLrAqbCjUKagk9CBIHRwYnBWAE8gONAzMDLwPTAtECzwLRAjADLgPEAmICVQKMAcQA//+b/zz/N//L/v/9Jv3x+1T6dvga+Bf4E/hu+Gv4c/g0+U36HPvn+1v8bfwo/Bv8G/wU/LD7TPvo+or6cfoS+v/5/vn9+fv58vmN+TD5Hvld+Pj3kvcv9+P2ifaj9qP2o/aj9qP2o/aT9vL1lfV39Xf1d/V39Xf1cfU19Q311vTX9M30dPR19HX0a/QS9BP0FPQJ9LHzsvOy87Pzs/Ou8/sOPg/6DvkO+A74DtsOkw6SDpEOLQ4sDuAN3g3GDcUNYQ0RDawMRgzhC+AL3wveC9wLdgutCjkK4gl8CbII2wewBuUFugTzA44DKgPHAsQCYgJhAl4CAQIEAgIC+gGVATEBygBhAJ//n/+b/zP/Zf4n/Tj7+fkP+J32nfaY9jz2m/aa9p72/Pa098j48fki+wf8bfwp/Cn8FvzC+277CfuF+h/6qflL+Uv5Sfk0+Sv5xvho+Fr4rfcz9+X2iPaE9mH2o/aj9qP2o/aj9qD2ffY29tL1d/V39Xf1d/V39Xf1cfU29RP1E/UN9dT0r/Sv9Kn0dvRy9Ev0RfQV9BD05/Pn8+fz4fPZDvkO3A7bDpYOlA6TDncOLw4tDsoNyA1kDWMNYg0UDa8MSgzlC38LGgsYCxcLFgvBClsK5gksCcYIYAjsByIHTAYrBVcEkAMsAyIDvgJiAlsCWQL9AfUBlQE3ATMB0ADKAGYAAQCf/5//nP8w//T9oPun+bz3m/Y/9j/2O/bf9T/2P/Y/9j/2Ofaa9qj3Ovkf+wb8cvx6/Cr8K/wl/Kf7lvob+ln5+vjn+OD4gPhk+AD4tveY9y/3ofaE9j/2Rvaj9qP2o/aj9qP2o/ab9j/2N/bT9Xf1d/V39Xf1d/V39XT1S/UT9RP1E/UJ9a/0r/Sv9K/0pfRL9Eb0HfQX9Ofz5/Pn8+Lzlg6WDpYOlQ54DjEOLw4vDswNyQ1nDRoNAA20DLEMmgw2DNILbQsIC6MKUQpPCvwJlgkwCcsIVQibBzUHzwZcBpIFvgT1A4YDIwMiA74CWwJbAloC9wH2AZEBLQHOAMkAaQBlAAMAAwAAAJj/xf7R/Nz6j/gF90T2P/Y/9jz25fU39j/2P/Y89uX12/Xr9Wf3Qvkn+/b7VPxh/G78Vfyc+9P6C/pa+fb4lvh++C34yfdq90736vah9oX2P/Y/9kb2o/aj9qP2o/aj9qP2nPY/9jf20/V39Xf1d/V39Xf1d/Vv9RP1E/UT9Q/15fSv9K/0r/Sr9H70S/RB9Ofz4vO487jzt/Ox8zEOMg4yDjEOMQ7PDcsNyw1pDWUNAw2fDFIMNww2DOoL0QshC7oKVQrwCYoJNwnRCL0IBgigBzoHxQZgBvoFlQXMBFsEkgOHAyMDIwO/AlsCWwL+AfYBmAGSAS4BywDKAGcAZgABAJ7/Of/O/p/9E/yF+vX4bvel9kT2P/Y/9jz23vU/9j/2P/Y89ub17fWt9sf3jPmg+g/7f/vo+5P7Oftx+r75Wvn2+JL4M/gu+Mr3ZvcC96P2nfY/9j/2P/ZF9qP2o/aj9qP2o/ah9n/2P/Y49tT1d/V39Xf1d/V39Xf1b/UT9RP1E/UL9a/0r/Sv9K/0pvRL9Ev0QvTn897zg/OD84PzfvOKDcwNzg3NDc0NsA1qDWcNBQ0CDaAMOwzXC9MLiAtuCyELqApCCpAJKQnDCF4ISQj3B4EHHQe4Bv8FmAUzBc4EXAT3A4gDLgMjAyMDvwJbAlsC9wH3AZMBkwEvASsBygBmAAQAn/84/wz+QP17/BX87Ppk+Tb4Evem9j/2P/Y99uX1P/Y/9j/2P/Y/9kL2pvYM97r3ZvgR+fP50Pre+sb6Evqu+Vv5+Pin+Ef4LvjK92b3A/e59p72P/Y/9j/2Q/aJ9qP2o/ah9oX2gPY/9j32GvbV9Xf1d/V39Xf1d/V09U31E/UT9RP1C/Wv9K/0r/Sv9Kf0R/Qf9Bb0uvO084Pzg/N/807zBw0lDSUNJA1mDWgNCA0DDaIMngw9DNgLcwsmCwsLvwqmCkQKkgkXCWQISwjoB+UHgwfNBmUGAAY5BdEEwQReBPkD6wOIAyQDIwMjA8ACtwJcAlQCVQLyAZMBjwEvASwByAACANj+Sf22++36s/u2+1T7jfoE+Tj4DvdE9j/2P/Y/9j/2P/Y/9j/2P/ZB9qX2B/cH9/n2BPeG+Cr6iPo0+sD5cPlc+Q359/iT+C/4y/do9x33A/eg9lf2P/Y/9j/2Q/aH9of2gvY/9j/2P/Y59tv11/WW9Xf1d/V39Xf1cfUT9RP1E/UT9Q/11PSv9K/0rPR99Bv05PO284Pzg/OD84Pze/Mf82AMXgyfDKEMvQwBDaQMnwyEDD0M2gt1CxALqwpdCvkJ9AmSCcwIZAg4COkHhQcyB80GBgaeBTkFxQSzBF8ETwTtA+sDiQN9AyUDIwMaAxsDFAO5ArkCVgLzAfMB7wGQAS0BBACx/fX6/fj5+If6svu0+1L7LfoC+df3qPY/9j/2OPY39jb2NvY19jX2Qfal9vv2+PaW9qr23fcq+pv6l/rl+dL5cflv+Qz5p/gw+Mz3gPdn9wT3u/a49lj2WPY/9j/2P/Y/9j/2P/Y/9j/2Ovbb9dv11vV39Xf1d/V39XP1NvUT9RP1E/UT9Q31r/Ss9H70HPTn8+Dzg/OD84Pzg/OD83vzH/OYC9cL+As6DD0MmwyFDD8MOwzbC3YLEgutCkgK4wl/CS8JywidCDsI6geGByIHvQYJBpAFKwUYBbYEswRSBE8E7gPrA4oDhwN9A30DfgPZA4EDeQMeA7sCtQK2ArcCVgLzAcoAsv3O+dP3a/f1+IP6TPtN++j6w/mS+AH3P/Y49tv12/Xb9dv12/Xc9TX2mPaj9qL2QPao9uj3Ovr/+v36mvpJ+vr55/mD+Qr5Rfjj97b3Uffw9u/27Paj9qD2WfZa9lr2P/Y/9j/2P/Y/9jv22/Xb9dj1l/V39Xf1d/V39XL1E/UT9RP1E/UN9a30gPQe9Ofz5/Ph84Pzg/OD84Pzg/N88x/zDwsxC3ILkwvVCzYMPAwhDB8MfAsTC64KSgrlCYAJGwm3CJwIUAjtB4gHIwdxBggG4AV/BRsFFwW3BLMEUwRPBO4D6wPgA4oDhwPfAzoEnwScBEME4APZA9sDgAN/Ax4DGgP1AT///Pra96j2aPfx+Br6ffoX+rD5J/ig9j/22/Xb9dv12/Xb9dv12/Xb9T/2l/ai9kD2p/Y5+I36Q/tS+wD7AfsA+6/6Svpv+an4Gvho9+/2o/aj9qP2o/aj9qP2o/ah9lr2P/Y/9j/2PvYd9tv12/Xb9df1d/V39Xf1d/V09Tf1E/UT9RP1EPXQ9Eb05/Pn8+fz4fOD84Pzg/OD84PzffMf86gKrwoLCxILbgvSC9gLGgzbC18L+QpQCuYJggkdCbgInAhRCO4HPgfVBm8G+AXgBZEFfAUcBRcFtwSzBFMETwRDBEME7gPgA+EDQgT+BGcFawVlBQYFqgSoBKUEpgSlBEgE4gP2AXz+Ovrc9xH3bvcu+I74K/jF9wD3QfY/9tz12/Xb9dv12/Xb9dv12/U/9j/2o/ZM9rL2Nvh9+vD6U/tT+1P7U/tS+9j6wPni+Lj3Uvej9qP2o/aj9qT2vPaj9qP2o/ah9lv2P/Y/9jz22/Xb9dv12/XX9Xf1d/V39Xf1d/V09Tf1E/UT9RP1CvVG9Ofz5/Pn8+Lzg/OD84Pzg/OD84DzTPNJCksKpwquCgoLbQu2C9ULvQuiC/8KOAqICdgItQicCFMI7weLBxIHrQZJBuUF3wWABXsFawUbBQgFtwSlBKUEUwRPBEQERAREBPsEbQXSBdcF2AXSBc0FzgXQBdIF1AXTBXQFrAS/Akr/L/w8+q/45Pd/9xb3sPZF9kT2P/bj9dv12/Xb9dv12/Xb9dv1PvY/9qP2o/YH9zL4J/rv+lP7U/tT+0H7Lftj+pn5bPhV9/D2o/aj9qP2o/a99gb3vfa99qP2o/ah9lv2P/Y99vn12/Xb9dr1uPV39Xf1d/V39Xf1d/Vz9RP1E/UT9Qv1R/Tn8+fz5/Pi84Pzg/OD84Pzg/OD837z6AnnCQQKRAqlCgkLbAv3CwMMwAsCCzoKLAmkCFUITwjxB9UHdgcSB60GSQblBd8FgQV7BXsFbAUcBQkFCQUJBasEpgSnBKgE/QRsBdEFNgaTBpgGmQaaBvYG/Ab+BgAHAQejBp0G2wXyA6QBtf9p/X37UPrC+O73wPat9kf2P/bk9dv12/Xb9dv12/Xb9T72P/aW9pb2Bvc/+CT63/oz+zL7Qvvd+mb6nfnT+Lr38vaj9qP2o/aj9qT2B/cH9wf3Bvej9qP2o/ai9lz2P/Y99tv12/XZ9Xf1d/V39Xf1d/V39Xf1dPUT9RP1EvXl9Ef05/Pn8+fz4/OD84Pzg/OD84Pzg/N+84oJgwmDCd0JQQqkCkkLzQsZDIELugrxCREJXgg5CPEH1QfTB3YHEgeuBkoGMQYwBtMFzQXOBc8FwQXBBcIFcgUQBQoFCwUMBWsF0AU0BpkG/gZbB2EHuwchCCcIhAiLCDEILAjRB20HqQaEBb0EOgOyAc3/JP3L+s/4kfe59kj2P/be9dv12/Xb9dv15fU99j/2P/Y/9gT3kfgT+lz6PPo5+qr6aPqg+db4DfhD96P2o/aj9qP2o/a79iD3IPch9wf3vva+9qP2o/ai9j/2Pvb69fn11/WW9Xf1d/V39Xf1d/V39XX1E/UT9RD1q/Qh9Ofz5/Pn8+Tzg/OD84Pzg/OD84Pzf/NtCWMJYwl/CZ4JOQq+CiQLBAtHCnwJ9Qh1CPcH7AfVB9MH0we/BxkHrwaUBpMGSQYyBjEGMgYzBjMGgwaKBi4GywV0BW8FwwUnBo0G8gZXB2YHHQiACI4IRwmtCbkJuwm5CV8J/QibCNkHcgcQB68G7wXQBO0C5f/E/AX6APi/9kn25fXb9dv12/Xk9T32P/Y09jP2P/b29nP4hPkk+Wv4ZvgY+Y356/gj+Fr3kfaO9qP2o/aj9qP2B/dr94T3a/ch9wf3B/e/9qP2o/Zd9j/2P/Y19un1xfV29Xb1dvV29Xf1d/V19RP1E/UQ9YT05/Pn8+fz5/Pk84Pzg/OD84Pzg/OD84DzbQknCR8JHgkeCZMJ+AnbCXoJ+gh5CBEI7wfVB9MH0wfTB9MHjAcVB/gG9watBpUGlQaVBuIG6gY5B08HAgegBj0G2QXTBTEGlQb6BrMHHggmCIwI8ghQCRMKfgrfCuYK6AqLCs0JCAmeCDsINwg4CNoH1we/Bn8EuACR/XD6BPi89kr25vXb9dv1PPY/9j/23vXb9TD2k/ae9/f3pPdO9zv3q/dw+HP4rff39kL2P/ai9o32jfaj9gb3avfO94X3a/ci9wf3B/ej9qP2o/Zd9j/2LfYJ9q/1dfV29XT1dfV29Xf1dvU49RP1EPVJ9Ofz5/Pn8+fz5fOD84Pzg/OD84Pzg/OA8zMJAwn/CP8I/wgaCTcJ3wh6CFYIOgjdB9MH0wfTB9MHjgeGB3EHFAcLBwsHsAbxBkMHlgevB7IHDwgYCL0HCwehBo4GjgbsBv8GsAclCIsI5whMCVsJugl8CucKTAusC7QLVwuWCs8JZgkDCf8IogicCJsIPggjB4sEHQGZ/Q76mfez9kT25/Xb9Tv2P/Y/9un15/Xb9S/2kvaV9pT2k/ZB9vH2p/e99/n2kvZB9lP2ofZB9j/2ofYF92n3zvfP94b3a/cj9wf3wPaj9qP2o/Ze9iX27fWZ9XT1dfVz9XT1dvV39Xf1UfUT9RH1SvTn8+fz5/Pn8+bzg/OD84Pzg/OD84PzgfMWCf8I/wj/CP8IwQi5CJ4IQgg3CDcIHwjbB9MH0wfTB3kHbwdvB1sHoQdiB0kHowdSCHUIeAh5CNYI4Ag4CHEHBgf+Bv8GWwe1B3YI4whJCa4JvgkVCiQKhwrsCqgLFAwbDL4L/QqSCi8KKQrNCWoJBgmhCJsIPwgjB4kEvQB1/N74I/dJ9j/24PUy9jX2NfY09jP23/Xb9S72MfYw9jD2PvaQ9vL2RfeW9kH2P/ag9o/2QfY/9or2BPdp98336Pfp94f3a/ck9wf3pPaj9qP2hPYg9tb1hfVz9XX1cfVz9XX1d/V39RP1E/US9Uv05/Pn8+fz5/Pm84Pzg/OD84Pzg/OD84HzFwn/CP8I/wj/CKcImwibCIIIPwg3CDcI3gfTB9MH0we+B7wHvAcDCCAIEAhXCLsIewmQCZIJlAmlCVsJngjXB2oHYgdiB74HdAg9Cf0JFwohCiMKfwqICuUKSguzCxgMHwwcDL0LWgv3CvEKlQoyCnEJqQibCJsI4wdjBmkD2f55+pr3V/Y/9uD12/Xb9dv12/Xb9dv12/Xb9dv12/Xb9Sz2PvaP9pH2QvYt9j72jPZC9j/2P/Y/9gH3aPfM9zD4M/jr94j3bPcJ96X2o/aF9kD2HfbJ9Xn1cvV19XH1cvV19VT1UvUT9RP1E/Vz9A/05/Pn8+fz5/OD84Pzg/OD84Pzg/OC8xAJ/wj/CP8I/winCJsImwibCEMINwg3CN8H0wfTB9MH0wcXCCAINQh9CM0IeAkuCq4KcwpsCm0KIwp1Ca8IMwjPB8YHxgdxCDoJAwp7CoUKhgqHCuMK7ApIC60LEgx2DH8MgAwkDMALuAtdC1YL+grdCQ0JogibCD4IIwdBBSEBuPsO+Lb2Rfbh9dv12/Xb9dv12/Xb9dv12/Xb9dv12/Xb9Sv2LvY+9i723vUo9j72P/Y/9j/2P/YA92j3zPcw+Ez4Tfjt92/3Cvem9qP2QfY/9h/2vfV49XL1dfVx9XL1XvUX9RP1E/UT9e30ifQk9OfzvvO9873zg/NX81fzVvNV81XzVPMMCf8I/wj/CP8IqAibCJsImwhDCDcINwjfB9MH0wfTBxYINAg3CDcI1QiJCVAKGgtCCzQL6griCj4KeAn8CJcIMwgqCCoIkAhPCWgK3wrpCuoK6gpGC1ALqwsQDB8MegyDDNsMiAwlDB0Mwgu7CwMLOwoWCaEIlgg7CHoH9wU9Aoj8fvi+9kb26fXc9dv12/Xb9dv12/Xb9dv12/Xb9dv12/Xb9dv1Kfbw9e717vU79j/2P/Y/9j/2//Z+9+P3SPiU+Jf4UPiN9wv3pvaj9kL2P/Yh9qL1efVy9Xb1cfVy9Tf1F/UT9RP1E/Wx9Ez06POX81vzWfNZ81jzH/Mf8x/zH/Px8vDyRgkICf8I/wj/COQIpAibCJsIRAg3CDcIIAjcB9MH0wfoBy4INwh7CDUJ/gnHCkkLngtgC0cLRguVCs0JEwmmCI4IQAg3CJEI/wjICYYK6grzCkULVgurCw8MHgx1DIMM2gznDOQMiQwoDMQLYAv7CjwKFwlFCNkHzQcXB5YFMgLj/OH4yPZG9j/24vXb9dv12/Xb9dv12/Xb9dv12/Xb9dv12/Xb9ev1OvY/9j/2P/Y/9j/2P/Y/9v72xvcu+JP4r/ix+Jj41/cq96j2o/Zf9kD2Cvak9Xr1cvV29XD1a/U49Rf1E/UT9RP1sfQn9MHz+/LO8szyy/L08vTy8/Ly8vLyvPKN8mMJDgn/CP8I/wj/CKkImwibCEUINwg3CDcIIAgeCN0H0wcqCL0IbQnwCWsK5ApLC68LqwupC2EL8Ap8Cr8JUQn6CJkIjgiaCPQIYgkgCo4K6QpMC1cLsQsVDHMMggzZDOcM5wyPDIMMKAzEC2AL/Ao9Cr8I4wd1BxMHrAYwBXQBf/zf+Mv2R/Y49uL12/Xb9dv12/Xb9dv12/Xb9dv12/Xb9dv12/U59j/2P/Y/9j/2P/Y/9j/2P/b89sT3LviS+Pb4+/ic+Nj3cPfH9sD2pPZD9tL1pPV79XH1dvVw9WD1OfUY9RP17/Tt9LH07PNf85jyMfIu8lbyj/KQ8o/yjvKO8o3yWPJjCUYJQglDCUMJCQmqCJsImwiCCH8IQQg3CDcINwghCB8IuAh+CUcKugrbCjULmgu5CwIMxQusC1IL7wo0CsQJYQn9CKUImwjzCFcJxQkqCt4KTAupC7oLZwzWDOEM5gznDOcMjQwsDB8MxQthC/0KPgrBCIsHFAcLB1IGcARXABH83PjO9kf24/Xb9dv12/Xb9dv12/Xb9dv12/Xb9dv12/Xb9dv1KPYt9i32PvY/9j/2P/Y/9j/2+/bD9y34kfj1+Pv4nPja91b3C/cH96j2RPbU9ab1efVx9Xb1cPVh9Tr1GfUT9bP0r/Sv9O7zJvNd8vbx8/Er8lbyV/JX8lfyV/JX8lfymgmlCd4J6gmyCVMJ8AimCJsImwibCIMIgAjACMwIjQiDCHAJhgoZCz4LhQujC/0LUQxuDBoMDQy3C1QLmQopCsUJYglKCf0ISwliCbsJbgrmCksLrwsNDHcM3AznDOcM5wySDIMMKgzIC7sLYQukCjUKwwiNBxUHCAf8BWYDQP+t+9740vZI9uv13PXb9dv12/Xb9dv12/Xb9dv12/Xb9dv12/Xb9dv12/Xb9Tj2P/Y/9j/2P/Y/9vr2rPcr+JH49fj7+J342/ct9wn3B/eo9kT28PWp9XL1cfV39XD1Y/U89Rr18PSy9K/0ivTt8yfzX/Ie8hzyHfJV8lfyV/JX8lfyV/JX8vgJQApoCm4KGwq4CRoJ5gjhCOII4wjjCCIJRQlJCTQJcgk+Ch8L2AvzCwYMTgxsDMUM1Ax+DHEMGwy4C0cLmAoqCsYJugmvCbkJuwkTCtAKQQumC7oLEwx3DNsMOg1GDfIMjwwuDB8MxgtkC/8KmgrdCbsIjwcWB7EG9AVuA1P/G/xY+fL2UfZA9uX12/Xb9dv12/Xb9dv12/Xb9dv12/Xb9dv12/Xb9dv12/U39j/2P/Y/9j/2P/b59mT3JfiQ+PT4+/ie+PX3c/cN9wf3xfZj9i/2rfVy9XH1d/Vw9WT1K/X69LL0r/SL9E70x/MB817yV/JX8lfyV/JX8lfyV/JX8lfyV/KdCgILFAveCoAK4wlaCUUJCgk6CUcJRwmcCawJ6wk3CpkKFAuRC04MbQywDM8M0wwpDfMM1wyPDHQMHQxxC/QKjgp1CikKHgofCmwKggrkCkoLrgsLDG4M0wzmDD8NSw3zDI8MKwzKC2ULVwunCjcKegmxCJEHFgeyBvUFzwN4AKv99vo++Nn2Uvbt9dz12/Xb9dv12/Xb9dv12/Xb9dv12/Xb9dv12/Xb9dv1N/Y/9j/2P/Y/9j/24/Zh9w74d/jb+Pn4tvg8+Hn3DvcH9wf3qvY29q/1cvVw9Xf1cfVl9Q31wfSv9Iz0TvQn9IvzxfJc8lfyV/JX8lfyV/JX8lfyV/JX8oPyIwuHC2MLBAugCukJrQlvCUoJmQmqCecJCwpOCq8KFAs6C5ML9wtwDMQM5AwqDTYNSA07DTgN5AyPDC4MvAtWCzsL8QqQCoIKgwqNCtsKPwujCwgMbQzRDOYMOA1KDfkMlQwwDB8MyAtjCwELmwo3CnsJWwiHBxcHtQb5BYcEUwKw/1L9oPo0+NX2S/bm9dv12/Xb9dv12/Xb9dv12/Xb9dv12/Xb9dv12/Xb9SX2PfY/9j/2P/ZT9pz2WvfH9yv4j/jz+Pv4W/iV9yr3CfcH96r2OPay9XP1cPV39XH1ZvUR9cP0jfRP9Ev07fNl88TyXfJX8lfyV/JX8lfyV/JX8oHyBfNt84YLtQtpCwULoQojCgwKugmpCfwJSQpuCrAK1AosC1MLlQv2C1sMfwzXDCgNSA2ODZsNnA1YDTwN5QyCDB4MuwtkC0sL9ArmCuYK5wo9C1ULrQsRDHUM2Qw3DUoN+gzoDJEMLAzMC2cLAwueCjkK1QkZCVAIiAcZBwsHXgaaBYMEsgJvAGX9PPrA92P25vXb9dv12/Xb9dv12/Xb9dv12/Xb9dv12/Xb9dv12/Xb9TX2UfZT9lT2nPaj9ln3xvdA+Kf49fj7+Lj4E/iR9xH3B/eQ9h72s/Vz9XD1dvVx9Wf1FfXF9FL0KfQm9MjzBvOb8lvyV/JX8lfyV/JX8lfyV/Lg8ln0z/S0C7sLagsGC6IKdQo4ChIKRgpsCsQK1wruCi8LUguUC/ULGwxyDMMMIw1HDYwNrA2vDa8Nnw1YDTwN5gyDDB8MvAtkC0sLAAvzCj4LVQujCwYMawzPDDQNSg38DOgMlgwyDCAMyQtlC60KOwrWCXEJtghECIoHcQccB7kGWQb0BeYEFgPH/9z7nPiD9u/13PXb9dv12/Xb9dv12/Xb9dv12/Xb9dv12/Xb9dv12/U19pn2o/aj9qP2o/ZY98b3hPjy+Pv4+/j7+KD4+vc19wn3UPbe9bH1c/Vw9Xb1cfVo9Rj1q/RQ9O7z5/Nn88byXvJX8lfyV/JX8lfyV/JX8lfyPfMi9Z/1uwu7C2oLPAvmCtMKugq1Cs8K1QruCi0LOwtSC5ML8wsaDF0MvQzjDDkNiw2rDfAN/w3/DQAOrQ1ZDfgMlAx2DCAMvQutC1oLSgufC68LBAwdDHQM2Aw8Df0M6AznDJIMLgzOC2oLBQueCuUJcwkOCVMI4QfTB9MH1QeBB3MHxQb6BdoEowHH/Bf56/ZN9uf12/Xb9dv12/Xb9dv12/Xb9dv12/Xb9dv12/Xb9ev1NvaY9qP2o/aj9qP2V/fF94P48fj7+Pv4+/i5+D/4l/cT91H23/Wz9XP1cPV19XL1afUc9Xv0KvTs88XzLPPD8l/yV/JX8lfyV/JX8lfyV/JX8m/zVvXV9fwLyAugC2QLPQs3CzcLOAs5CzkLOgtSC5ELoAvyCxoMXAx+DNUMJg1HDZ0Nrw0BDhMOEw4TDgQOrg1LDegMkQwwDBMMyQuwC64LuQsFDB0MagyBDNcM7gzoDOcM5wySDC4MygtmC7AKPQqDCRAJqwhGCOIH1AfUBykINwjeByMHCAbYBKMBJf3R+Vf3Wfbo9dv12/Xb9dH12vXb9dv12/Xb9dv12/Xb9dv12/Uz9lD2mvaj9qP2o/aj9lX3xPeC+PD4+/gS+RX5/vhg+Nz3G/dt9v71t/V09XD1dfVy9Wr1H/V/9PDzxvOI8yfzofJc8lfyV/JX8lfyV/JX8lfyV/Jt81P11PUfDNALuwugC5oLmwtlC44LnQudC54Lngu2C/YLGgxbDH4MwAziDDgNig2rDe8NDw4TDhMOEw4TDsENoQ1MDekMhQwuDBMMEQwSDBMMHQxpDIEMzgwxDUINQw32DJkMhAwvDMsLZwuuCukJcwkOCaoIRgg3CDgIOAg5CDcIjAfEBv8FiQRKAWr9LPpn91v26fXb9dv12/WO9c/12/Xb9dv12/Xb9dv12/Xb9er1NfaX9qP2o/aj9qP2o/ZA98H3bPjY+Pj4VPlf+R35vfgA+Dj3sPZE9r31dPVw9XT1cfVq9SL1g/Tw84zzg/Mo82nyV/JX8lfyV/JX8lfyV/JX8lfya/NQ9dP1YAxFDD8MCwz+C/8LsAu1C/ILAQwCDAIMAwwZDFoMfgy/DOIMJA2EDasNrw0ADhMOEw4TDhMOEw4EDr4NXQ35DNoMhgx1DC4MHwxnDHcMygzcDDANSQ1LDUsN+AyUDIMMMAzLC2cLsAo4CoMJDwmrCJoImwibCJsImwhGCJAHyQZWBqIEWwEn/dX5Xvdc9un12/Xb9dv12/Xb9dv12/Xb9dv12/Xb9dv12/Uy9k/2mfaj9qP2o/aj9qP2+/aj9yT4i/jv+FP5X/lf+Qb5YviE97n2Rfa/9XT1b/Vz9XH1avUl9Yf08fON84PzKfOM8lvyV/JX8lfyV/JX8lfyV/JX8mnzTfXT9cMMxAzFDHcMYgxiDBUMAAwYDB8MHwwfDFgMZwy3DM0M4gwjDUYNmw2vDe0NDw4TDhMOEw4TDhMOEw7CDV4NPg33DNsMkwx4DHYMyAwjDT0NQA2TDaUNpg1bDfkMlAyDDDAMzAtoCwELTArVCXEJDgmrCJsImwibCJoIRwjjByoHtwZdBS0CrP32+WT3Xfbq9dv12/Xb9dv12/Xb9dv12/Xb9dv12/Xb9dv1MvaW9qP2o/aj9qP2o/aj9uf2XPca+Iv47/hT+V/5X/kf+ab4jvfU9kr2wvVz9W71cvVw9Wr1KPVz9M/zavNf8yXzxfJh8lfyV/JX8lfyV/JX8lfyV/Jo80r10vUnDSgNKQ3cDMYMkgxqDGQMZAxlDGUMZgx9DLwM4QwhDTENRg2HDaoN7A0ODhMOEw5SDmMOYw4jDhMOww2hDVsNPg33DNsM2QzaDCsNkA2jDaQNrQ2vDa8NXQ35DOEMlAwxDM0LaQsFC54KOQonCtUJIAmsCJsImwhICDUI4QcrB7cGAwZJA9r+zfqM91/28fXc9dv12/Xb9dv12/Xb9dv12/Xb9dv12/Xb9TH2lfaj9qP2o/aj9qP2o/aj9lH3BfiH+O74Uvlf+V/5X/nI+Kz3F/dV9sP1cvVs9XD1bvVp9R/1RvSO8yrzH/Mf88byhPJb8lfyV/JX8lfyV/JX8lfyZvNH9dH1iw2MDYwNQA0qDd0MxwzHDMgMyQzJDMoMywzhDCANRQ1LDYYNqg3rDQ4OEw5QDmEOcw53DncOaA4kDgUOwA2iDVwNPw08DT0NPQ2PDfMNBw4IDgkOCQ7ADV4NRQ34DJYMMQzNC2kLBQuhCo0KjQo7CtcJIQmtCJsISQjkB34HGwe4BlcGBQSp/0z79vd39kD26/Xb9dv12/Xb9dv12/Xb9dv12/Xb9dv12/Uw9pT2o/aj9qP2o/aj9qP2o/Y89773fPjt+FL5X/lf+V/5CPkO+D33dPbb9Xr1afVt9Wz1ZvUM9Ub0j/Mr8x/zH/PG8rvyYvJX8lfyV/JX8lfyV/JX8mTzRPXR9e8N8A3wDaQNjg11DTsNKw0sDS0NLQ0uDS4NLw1FDUsNhA2pDeoNDg4TDk8Ocg53DncOdw53DncOaA4kDgUOwA2iDZ8NoA1cDZAN8g0RDhMOEw4TDhMOww1eDUsN+gyWDDIMzgtqCwYL8ArwCqEKjQo8CocJEQmtCJsI+AcxBwwHuwaoBr8EfAAX/HT43vZR9uz12/Xb9dv12/Xb9dv12/Xb9dv12/Xb9dv1MPaU9qP2o/aj9qP2o/aj9qP2+fay92b46fhR+V/5X/lf+SD5aviK97z2EfaP9Wb1afVo9WP1D/VL9JDzK/Mf8x/zx/K78mPyV/JX8lfyV/JX8lfyV/Ji80H10PVTDlQOVA4JDvEN8g2nDY8NkA2QDZENXA1LDUsNgw2UDakN6A0NDhMOTg5yDncOdw53DncOdw53DncOKQ4TDgYOAw7BDa8NpA3wDRAOEw4TDhMOEw7LDbENXw1LDfsMlwwzDM8LagtTCwYL8wrxCqIKjgrsCSQJrgibCEkIlQcgBwwHvAZnBZ4Br/wy+VX3Y/bs9dv12/Xb9dv12/Xb9dv12/Xb9dv12/Xb9S/2k/aj9qP2o/aj9qP2o/aj9vj2sfck+Mn4OPlb+V/5X/lf+bP4rffC9hT2jvVi9WT1ZPVf9RD1OvRv8wnz+/L78sPymvJf8lfyV/JX8lfyV/JX8lfyYPM99dD1tw63DrgObQ5VDiMO+g3zDcANrw2vDZkNkg2TDagNrw3nDQ0OEw5NDnEOdw6zDsUOxg7GDokOdw53DmkOZQ5mDiUOBw4EDgQOEA4TDhMOEw4TDhMOxA2vDWANAg2fDIQMMwzPC2sLVwtUCwYL8wqjCkAKKgqJCRIJrghKCOgHhQchBwwHHga+AuL9EfrI93X27fXb9dv12/Xb9dv12/Xb9dv12/Xb9dv12/Uu9oT2oPaj9qP2o/aj9qP2o/b39rD3JPiI+Oz4UPlf+V/5X/nM+PD3zvYX9o31XfVe9V/1WvUR9Sv0NfPJ8rvyu/K78mTyV/JX8lfyV/JX8lfyV/JX8l7zOvXP9QoPGw8cD9IOuQ5vDlYOJA77DfQN9Q31DfYN9w33DfgNDQ4TDkwOcQ53DrIO1g7bDtsO2w7LDooOdw53DncOdw5qDiYOEw4TDhMOEw4TDhMOEw7NDbENaA1NDfwMmAyDDDQM0Au3C7YLawsHC6YKQQorCisK2wknCbAITAg3COkHgwceB7oG1gMV/+z67/d39u312/Xb9dv12/Xb9dv12/Xb9dv12/Xb9dv1LvY/9pL2o/aj9qP2o/aj9qP29/av9yP4h/jr+E/5X/lf+V/5Cvn999H2GvaM9Vf1V/VY9VT1EPVZ9EHzyfK78rvyu/Jl8lfyV/JX8lfyV/JX8lfyV/Jc8zf1zvU1Dz8PPw/1DtsOkQ53Dl8OJQ4TDhMOEw4TDkkOWw5cDlwOXQ5xDncOdw7DDtsO2w7bDtsO2w6PDncOdw53DncOdw5rDmgOaA5pDicOEw4TDs4NsQ1pDU0NBA3pDJkMOgwgDNALuwtwC1gLCAukCkAKKwrdCccJdwkTCa8ISwg3CJkHIAe7BngEKwB6+wz4gPbw9dv12/Xb9dv12/Xb9eX16PXp9d712/Xb9S32P/aR9qP2o/aj9qP2o/aj9vb2m/ce+Ib46/hP+V/5X/lf+Qv5//fq9iD2ivVQ9VD1UfVM9Q/1SfQ/88ryu/K78rvyhfJc8lfyV/JX8lfyV/JX8lfyW/M09c71Lg8/DxAP5A7bDpEOdw53DmAOWA4lDhMOSA5wDncOdw53DncOdw53DncOwg7bDtsO2w7bDp8OfA53DncOdw53DncOdw53DncOdw4qDhMO0A2yDWoNTQ0FDekMoAyFDDUM1gu8C3ELWAsMC6gKRAosCt4Jxwl5CRQJ/wiwCEwINwjoBzQHuwbIBJEA3/tu+N/2Cfbd9dv12/Xb9dv15fUu9j/2P/b59d712/Ut9j/2kfaj9qP2o/aj9qP2o/b19lr3EPiG+Or4Tvlf+XX5evkn+Rz4RPdE9or1SfVH9Un1RPUN9Tr0PvPK8rvyu/K78rvyZvJX8lfyV/JX8lfyV/JX8lnzMfXN9fYO/w7lDqwOmQ6ADncOdw53DncOYQ4mDikOZA53DncOdw53DncOdw53DokOjg6NDo0OjA58DncOdw53DncOdw53DncOdw53DncOKw7RDbINrw1iDUsN/gznDJoMPAzZC70LcwtYCw0LqgpFCiwK3wnHCXoJFgn/CP8IsAhMCDUI5Qc0B7wG0ASiAO77evji9lP27/Xb9dv12/Xk9S72SfZM9kz2Qvb69d71LPY/9pD2sfam9qP2o/aj9qP29fZZ9/z3gfjp+E35X/my+cP5cPl9+JL3g/aY9UL1P/VB9Tz1CvVk9Ezzy/K78rvynPKW8mHyV/JX8lfyV/JX8lfyV/JX8y71zPWcDpsOmw6BDncOdw53DncOdw5FDjIOGw4TDigOLw4vDmQOdw53DncOdw53DncOdw53DncOdw53DncOdw53DncOdw53DncOdw43DhYOxw2vDWwNTg0HDekMogxADCEM0gt0C1kLDwv0CqYKQgrgCcgJewkXCf8I/wixCJoISwjoB4UHIwfBBicFaQGK/PT4AfdW9vD12/Xb9dv1K/ZI9pH2o/aj9l72Qvbv9Sv2P/aQ9vT2xfa29rf2t/an9vT2WPe891/45PhN+V/5sfnD+Yf51vi896D2s/U89Tb1OfU09Qf1Z/RQ88zyu/K78mfyV/JX8lfyV/JX8lfyV/JX8lfyVfMr9cz1dw53DncOdw53DkgONA40DjMOHA4TDhMOEw4TDhMOEw4nDi0OLQ4sDiwOKw5jDncOdw49DigOJw4nDiYOJQ4lDiQOYg53DjgOFw4TDsgNrw1kDUsNAA3nDJsMNwzaC3cLWQsQC/QKqwpHCuMJyAl8CWQJFgmzCJsImwhNCOkH0QeFB28HIQfbBSYD3v54+p33dPb59eT15fXl9TX2kPaj9qP2o/aj9lP27/Ur9j/2gfbh9gP3B/cH9wf3tvbi9kL3pfcc+ML4NPla+bD5w/nD+Tb5Ivj79rz1NvUu9TH1LPUE9Wr0VPOw8pjytfJo8lfyV/JX8lfyV/JX8lfyV/JX8lPzKPXL9XcOdw5KDjYONg4dDhMOEw4TDhMOEw4TDhMOEw4TDhMOEw4TDhMOEw4TDhMOJA4qDikOGQ4TDhMOEw4TDhMOEw4TDh8OIw4XDhMOEw7JDa8NZA1LDQANpAyFDDgM1AtwC1cLDAusCkkKLArfCX4JZAkZCbQImwibCE4I6gfSB4YHbwdvByUHeAYcBcYB+vzL+Oz2VfY/9j/2R/aQ9qP2o/aj9qP2mPZR9vD1HvY89j/2jvbz9gf3B/cH98j2uPb39lf3DPiD+Oj4TPmw+dj53vmN+Yj4RffQ9TH1JvUr9SX1AfVt9Fnzl/Jd8qnyafJX8lfyV/JX8lfyV/JX8lfyV/JR8yX1y/VLDjgOHg4TDhMOEw4TDhMOEw7jDc4NzQ3NDcwNyw3LDcoNyg3JDcgNyA3HDccNxg3FDcUNxA3DDcMNwg39DRMOEw4TDhMOEw4TDhMOyQ2vDWUNSw0BDZ0Mgww5DNQLcAsSC/UKqApECisK4Al8CRoJAAmzCFAIOAjrB9MHhwdvB28HbwdsByEHJQZ4A+D+afpS92D2SPZI9o/2o/aj9qP2o/aZ9lL2P/bx9dv1HfY79o728vYH9wf3B/cH9wf3B/dX9/j3fvjn+Ev5r/kT+if67fkE+Xf38/Ux9SD1JfUf9f/0cPRe883yafKM8mPyV/JX8lfyV/JX8lfyV/JX8lfyT/Mi9cr1Mg4TDhMOEw4TDuUN0Q3QDc8NuA2vDa8Nrw2vDa8Nrw2vDa8Nrw2vDa8Nrw2vDa8Nrw2vDa8Nrw2vDa8NvQ3BDcAN/A0TDhMOEw7UDbMNrw1mDUsNAQ2dDEEMIQzVC3ELDQvzCqkKiwpDCuAJfAkYCf8ItAiaCJoIUAjsB4kHbwdvB20HIgcIByIGgAOL/0/7Nfjt9rb2tfav9q32pvaj9pr2U/Y/9j/2/fXe9dv1KfaN9vH2B/cH9wf3B/cH9wf3RPe192345vhK+a75E/on+if6h/ni9w72NvUb9SD1GvX+9HP0Y/PO8mryV/JX8lfyV/JX8lfyV/JX8lfyV/JX8k7z2PSX9TIOEw4TDhMO5g26Da8Nrw2vDa8Nrw1/DWkNaA1oDWcNZw1mDWUNZQ1kDWMNYw1iDWINYQ1gDZgNrw2vDa8Nrw2vDfcNEw4TDhMOyw2vDa8NZg1LDQINngw6DN0LvQtyCw0L8wqpCo8KRQrhCX0JYQlgCRYJ/gj+CLQIUQjtB4oHcAckBwsHwAbIBccD5gCP/Vv6Vvie93/3MvcU9732mvZK9jL2PPY/9jT27vXb9Sj2f/bf9gP3B/cH9wf3B/cH9wf3pPda+OH4Svmu+RL6J/on+oj5NPg+9jf1F/Ud9Rb1AfV79Gjzz/Jr8lfyV/JX8lfyV/JX8lfyV/JX8lfyV/Iq8070J/UzDhMOEw7nDboNrw2vDa8NgQ1rDWoNVA1LDUsNSw1LDUsNSw1LDUsNSw1LDUsNSw1LDUsNSw1aDV8NXw2YDa8Nrw27Db8N+w3WDbMNrw2vDWcNSw0DDZ8MOwzWC7sLcgtRCwwLqgqPCkYK4gnECXwJYwlhCWEJYgkZCbUIUgjuB4sHJwcMB8AGGAYQBRUDygCW/VD66/ho+AT4mvfp9mX2//Xe9R32Mfbv9dv12/Uo9j/2jPbw9gf3B/cH9wf3B/cY96j3L/jU+En5rfkR+if6J/qK+XL4XPY59RT1GvUU9Qj1hvSG89bya/JX8lfyV/JX8lfyV/JX8lfyV/JX8lfy+fLw88L0NA4TDhMOzw2vDa8Nrw2CDVUNSw1LDUsNSw0bDQQNAw0DDQINAg0BDQANAA3/DP4M/gz9DDQNSw1LDUsNWA2XDa8Nrw2vDboNsw2vDa8NcQ1PDQwN6gyfDDsM1wu7C3MLVwsPC6sKjwpGCuIJxwnECcQJxQnFCcYJfQkaCbYIUwjvB4wHKAfFBqgGYAZtBbgDngCM/I/6svkz+YP4tPfr9mb2APbe9dv12/Xb9dv1G/Y79n723fYD9wf3B/cH9xf3avfP92/49/hh+bL5Efon+hL6hfl9+If2QfUS9Rj1EvUI9Zj0wvP/8nPyV/JX8lfyV/JX8lfyV/JX8lfyV/JX8vjywPMg9DQOEw4TDtANrw2vDa8Naw1LDUsNSw0cDQUN8AznDOcM5wznDOcM5wznDOcM5wznDOcM5wz2DPwMMw1LDUsNWA1dDZYNrw2vDa8Nrw2vDWgNSw0EDecMoAw8DNgLuwtzC1cLDwurCo8KRwonCicKJwooCikKKQoqCuIJfgkbCbcIVAjwB4oHJQfBBqcGFwYHBSkCZf70+yX7dvqo+Zz4t/fk9lv2/vXe9dv12/Xb9ef1K/Y/9ov27/YH9wf3B/dT98j3MviX+Db5rPnD+RD6J/ra+Xb5h/iT9k71EfUX9RH1CPW39OrzPPOd8l7yO/Iz8k/yV/JX8lfyV/JX8lfyV/L28r/zU/M1DhMOEw7QDa8Nrw2vDWwNSw1LDUsNCA3nDOcM5wznDLYMngyeDJ0MnQycDJsMmwyaDM8M5wznDPUM+wwyDUsNSw2RDa8Nrw2vDa8Nrw1pDUsNBQ3nDKAMPAwYDNULdAtXCxAL7gqqCosKigqLCosKjAqMCo0KjgpGCuMJfwkcCbgIUwinBycHwgajBlwGZwUfA9n/f/1p/Jz7kPqq+Zf4bPeL9k/2Avbp9d/12/Um9j/2P/Z99tz2AvcH9xb3aPcI+H/44/hH+av5w/kP+if62vl2+ZH4oPZT9RD1FvUR9Qj1uvQd9Evz0fJt8gny8/FB8lfyV/JX8lfyV/JX8lfy9fK98/nyNQ4TDhMO0Q2vDa8Nrw1tDUsNSw0eDfEM5wznDLgMoAyMDIMMgwyDDIMMgwyDDIMMgwySDJkMzgznDOcM9AwyDUsNVw2VDa8Nrw2vDXQNTw1LDQUN5wyhDD0MHwzZC7ULcgtSCw4L7gqqCo8KjwrTCvAK8ArxCqsKRworCuMJfwkbCW8I7wdFB8QGXgZDBm0FsQPtAK3+kP2E/J77i/pY+Sr4P/e99mP2Q/YA9ur1KfYz9i72O/aK9u72B/dS97b3KviU+Oj4R/mr+cP5D/on+u/5ffma+Kz2WPUQ9RX1EfUJ9b30IfRN89LybvIK8vPxQfJX8lfyV/JX8lfyV/JX8vTyvPP78jYOEw4TDvsNxQ2vDa8NbQ1LDUsNCQ3nDOcM5wylDIMMgwyDDIMMgwyDDIMMgwyDDIMMgwyDDJEMmAzNDOcMKw1LDUsNVw2VDXUNWg1QDUsNDw3rDOcMogx7DDoMGAzXC3ULVwtSCw8L7wruCu4K8go3Cw8L8wryCqsKSArkCYAJHAlwCO8HiwffBl8GQwa3BR0E6AHc/3r+jP12/Ev71vmP+GT3yvan9mT2Q/Y09i/28fXb9SX2ifbt9gf3Ufe292T44vj7+Eb5mPm9+fv5Ifon+qT5qfi59l31D/UU9RH1CfXB9CX0Z/Pa8m7yJfIX8kjyV/JX8lfyV/JX8lfyV/Lz8rvzHvNeDikOEw4TDtINrw2vDW4NSw1LDQoN5wznDOcMpQyDDIMMgwyDDIMMUgw4DDgMNww2DDYMNQxpDLgM4AwdDUUNSw1LDUsNVg1QDUsNSw0QDesM5wznDKIMgww+DB8M2gu1C3MLVwtSC1ELUgtSC1MLVgtVC1ULEAutCkgK5AmACRwJcwjzB40H4wZkBkQG+wXKBPYCCQGc/yT+3Pyw+zz67fi99yL3yPan9lr29vXb9dv12/Uk9pb28vYH91H3tfdT+Mv49fg0+Vn5l/m9+Q76J/rc+cL4xfZj9Q/1FPUQ9Qr1xPQ+9KPzBPN38lfyV/JX8lfyV/JX8lfyV/JX8lfy8vK6823zdw43DhMOEw7TDa8Nrw1vDUsNSw0KDecM5wznDKYMgwyDDFQMOgw6DCgMHwwfDB8MHwwfDB8MYQzGDOcMKg1LDUsNSw1LDUsNSw1LDREN7AznDOcM5wzfDJ8MfAw8DBkM2Au1C7QLtAu1C7ULtgu3C7cLuAt1C1YLEAutCgMKgQkdCbkIVQisBywHyQZlBv4FUQW9AxUCPwCN/jv9DPyg+hP5y/cm9wf3v/Zb9vf12/Xb9ef1NfbW9gf3B/dC96D3A/hn+Mr49fhF+V/5qfkN+if6yfmw+L/2Z/UP9RP1EPUK9cf0bPTN80DzovJf8lfyV/JX8lfyV/JX8lfyV/JX8tHyj/OQ83cOOA4TDhMO0w2vDa8Nbw1LDUsNCw3nDOcM5wymDIMMgwxCDB8MHwwfDB8MHwwfDB8MHwwfDGEMkQzMDCkNSw1LDUsNFA34DPcM9wzsDOcM5wznDOcM5wyjDIMMfAw8DBkM2Au7C7sLuwv8CxoMGwwbDNkLdgtXCxILrgpKCqAJHwm7CFgI9geUBzEHywYgBlQFRATWAgcBFv9j/Rj87PqB+TT4TfcU9832afYG9t/12/Uj9pT28PYH9wf3B/dQ96X3Avhm+Mn4LflZ+aj5+vkN+nn5VfiW9mj1D/US9RD1CvXT9HX0APRR89TycPJX8lfyV/JX8lfyV/JX8lfyV/Kj8jTzWfN3DjgOEw4TDtQNrw2vDZkNYw1LDQsN5wznDLsMjgyDDIMMQwwfDB8MHwwfDB8MHwwfDB8MHwwtDGgMxAz0DPoM+gz5DO0M5wznDOcM5wznDOcM5wwhDQQN3wzcDKEMfQw9DBkMFwwYDBkMHQxfDH4MPgwdDNgLdgsSC64KSgrnCYMJIAm+CJ8IWQj2B00HgQZyBUoEIAO0AeH/7v2A/Fn7MfrQ+M73f/cx98T2XPYD9uv1J/bC9gL3B/cH9wf3QPdl96T3Efh7+OD4RPmo+cP5w/kx+RT4hfZm9Q/1EvUQ9Qr16fSG9AH0U/PV8nHyV/JX8lfyV/JX8lfyV/JX8lfyovLn8vXydw5fDisOEw78DccNrw2vDXANSw03DQAN5wyoDIMMgwyDDEMMHwwfDB8MHwzvC9ML0wvSC9ILAwxgDJAMlwyXDJYMlQyVDJQMkwzKDOcMHw09DT4NRw1DDUANBQ3gDN0Mmwx7DHsMfAx8DH0MgQyDDIAMPgzbC3cLEwvyCq8KSwroCYUJZgkhCb4IVwitB6AGeAWPBH8DUwKnAL/+Ff0L/Ar7LfoQ+Rv4jffo9nX2U/ZE9j/2hvbq9gf3B/cH9wf3T/dr9+v3dfjf+EP5p/nD+cP5MvkZ+Gn2V/UP9RH1EPUM9e70ifQC9Gzz9/KU8mDyV/JX8lfyV/JX8lfyV/JX8oPysfK78ncOdw46DhMOEw7VDa8Nrw1xDUsNSw0NDecMqAyDDIMMgwxEDB8MHwwfDPALxAu7C7sLuwu7C8kLEQw0DDMMMwwyDDEMMQxmDIMMxAznDCgNSw2EDaINow1pDUQNQQ0GDeEMogyDDIMMgwyDDIMMgwyDDIEMPQzZC3YLEwvzCrAKTAosCukJhgkiCXoIsAelBrwFsgSDA1oCMAHG/zn+7/xP/Kf7//mF+Jr3IfcH98v2bfZP9or23fYC9wf3B/cH9073evfI92T43vhC+af51fnK+TP5Hvhy9lz1D/UR9RD1DfX29Iz0AvSe8zrz1vJy8lfyV/JX8lfyV/JX8lfyV/JX8qHyu/KPDncOYA4sDhMO1g2vDa8Ncg1LDUsNDQ3nDKkMgwyDDIMMRQwfDB8M8QvFC7sLuwu7C7sLuwu7C8kL0AvPC88LzgsCDB8MXwyDDMMM5wwoDYINqg2vDa8Npw2kDaUNZA1CDQEN3wzgDOAM4QzhDOIM4wyjDEEMHQzaC7kLdwsUC7EKkApOCuoJhwngCNQH7AbhBfUEpwOdApQBagAB/7n9EP1d/Dn6QvhB9wf3B/cH98z2s/a09rT27vYH9wf3B/dN97H3Fvh6+N74Qvmm+Qr64Pk1+SL4e/Zg9Q/1EPUQ9Q319/SP9Br0wPNc8+DycvJX8lfyV/JX8lfyV/JX8lfyV/Kh8rvynw53DncOOw4TDv0NyA2vDZoNZQ1LDQ4N5wzUDJ4MgwyDDEUMHwwfDOELuwu7C7sLuwu7C7sLuwu7C7sLuwu7C7sL+gsfDF8MgwzDDOcMJw2LDeYNBg4HDgcOCA4IDsgNaw1FDUMNQw0HDecM5wznDOcMpQyBDEAMHgweDNwLeQsVC/MKsApOCusJRQk6CE4HRQYbBesDwQLWAcgAm/92/or9gvxR+hn4K/cH9wf3B/cH9wf3B/cH9wf3B/cH9wf3P/ec9w74efjd+EH5pfkJ+vL5Pfkl+IT2ZfUQ9RD1EPUN9fj0ovRV9AP0n/Pz8nPyV/JX8lfyV/JX8lfyV/JX8nTyq/K78sQOkA53DjsOEw4TDtcNrw2vDXMNSw03DQIN5wyqDIMMgwxGDB8M8wvFC7sLuwu7C7sLuwu7C7sLuwu7C7sLuwu7C/oLHwxeDIMMwgznDCYNig3vDRMOSw5rDmwOMw4NDskNpg1sDUsNRg0IDecM5wznDKYMgwxCDB8MHwzdC3kLVwsVC7EKjQpKCqUJnAhyB4cGewUQBAMD9gHJAJ3/tP6p/cD8APu9+Gn3GfcL9wf3B/cH9wf3B/cH9wf3B/cH9wf3W/f893j47PhY+az5Cfon+lX5KPiN9nH1EfUP9RD1DfX59Lj0YPQE9KDz9PJ08lfyV/JX8lfyV/JX8lfyV/Kf8rvyu/LbDqAOdw48DhMOEw7YDa8Nrw1zDUsNSw0PDecM1QyfDIMMRwwfDOILuwu7C7sLuwuNC28LbgtuC20LbAudC7sLuwv5Cx8MXQyDDMIM5wwmDYoNuA3zDVIOdw53DnAONA4NDtANqg2nDWwNRw0JDecMqgyEDEUMIAzgC70LewtXCxUL8gqwCksK5wmACZgIrgekBnsFTAQdA/UBywCf/7X+qv3B/MX7I/p4+Kv3OvcW9xb3F/cX9wz3B/cH9wf3B/cH95D3FPiH+Cj5pPnD+Qj6J/pX+Sv4lvaI9RP1D/UQ9Q31+vSY9E30BfSg8/bydPJX8lfyV/JX8lfyV/JX8lfyn/K78rvy2w6hDncOYQ4tDhMO/g3KDa8Nmw1mDUsNOA0DDecMqwyDDEcMHwzjC7sLuwu7C44LYQtXC1cLVwtXC1cLZAucC7sLxwsADF0MgwzBDOcMJQ2JDa8N7Q1SDncOdw53DnAObQ4vDgsO0Q2qDW0NCw3nDKcMRgzjC4ALWgsZC/QKswqPCo0KTAroCYIJ2ggTCEwHRQZYBQ4EwgLXAc0Aof+3/rP9xvw1/B37qvmh+Nf3jfeJ94D3e/c59w33E/cN9wf3B/eP9yL4wvg/+aP5w/kI+if6Wfks+J/2h/UU9Q/1EfUN9fz0qvRX9AX0ofP38nXyV/JX8lfycfJi8lfyV/JX8p7yu/K78tsOxQ6RDncOYQ4uDhMO/g3KDa8Nmw1nDUsNEA3nDKwMgwxIDB8M5Au7C7sLuwt/C1cLVwtXC1cLVwtXC1cLYwucC7sL+AsqDGMMwAznDCQNiQ2vDe0NUQ53Dq4O0A6ZDncOcQ41DtQNrw1wDUcNCg2oDEQM4At8CxkLtQpRCiwK6wnGCcQJggndCBYIjAfoBiAGGgXwA8QC1AHHAKD/uP7w/eb8+/t1+9f62vn/+Hb4R/gK+OX3nfc690T3IvcH9wf3jvdW+Nv4P/mj+cP5B/on+mz5N/in9nn1FPUP9RH1DfX99M30bfQG9KLz+PJ18lfyV/JX8p3yj/Ji8lfyV/Kd8rvyu/L1DtsOxQ6SDncOYg4uDhMO/w3LDa8NdQ1LDREN5wytDIMMSAwfDOQLuwu7C48LYQtXC1cLVwtXC1cLVwtXC1cLkwu7C/cLHwxcDMAM5wwkDYgNrw3sDRsOVQ60DtsO1A7RDtIOlA4xDtINqw1uDQ0NqAxEDOALfAsYC7QKUArsCYgJIwm+CJgIGAiOB+oGYwa+BfUE7AO/ApcBbQCB/7n+8f3v/Aj8evsS+3T68/lX+df4rPhl+AL4nvc79w33B/cH93/3QPjE+Cj5i/ms+d75BvqH+Uj4sPZ+9RX1DvUR9Q31/vTO9G/0BvSi8/nydvJX8lfyV/Kc8rvydfJX8nLyqfK78rvyKQ/1DtsOxg6SDncOYg4vDhMO2g2vDXYNSw0RDecMrQyDDEkMHwzlC7sLkAtiC1cLVwtXC1cLVwtXC1cLVwtXC2MLmgvGC/4LWwyNDMYMIw1UDY0N7A0TDlAOfg64DtsO2w7bDtYOlQ4yDtMNcQ0NDakMRQzhC30LGQu1ClAK7AlKCcAIWwj2B5IH7wZoBgQGYAWYBJADYwJ3AXQAi/++/vL9Kv1p/K37K/vI+lz69PmQ+S35yvhm+AP4n/c89w33B/c89833Svit+BD5Ifkn+XH5HPkp+Lj2g/UW9Q71EfUM9f300PRw9Af0o/P78nfyV/JX8nDyp/K78pDyffKo8rvyu/K78loPKQ/2DtsOxg6TDncOPw4TDtoNrw12DUsNEg3nDK4MgwxKDB8M5Qu7C4ELVwtXC1cLVwsrCwoLCgsJCwgLNgtXC5ILuwv2CykMYQy/DPAMKQ2HDbcN8A0bDlQOsw7bDtsO2w7bDp4Ocg4zDs8NbA0IDaUMQQzeC3oLFwt3Cu0JiQnnCB8IlgczB88GagYEBmQFngSXA2wCfwG4APD/6f79/Tb9rvxK/Of7g/vo+mb6+vmS+S75y/hn+AT4oPc99w73B/c794n35fdI+Cf4NviQ+I/4+fez9oT1F/UO9RH1DPX49ND0cfQI9KTz/PJ38lfyV/Kb8rvyu/K78rvyu/K78rvyu/KND1oPKg/3DtsOxg6TDmMOMA4ADswNdw1LDRMN5wyuDIMMSgwfDOYLuwuCC1cLVwtXC1cLHQvzCvMK8wrzCv8KNguRC7sL9gsfDFoMjQzFDCINVA2MDeoNEw5PDn4Otw7bDtsO2w6fDncOOw7WDasNbQ0JDaYMQgzfC3sL2wpRCrAJJgmECPsHlwc0B5QGCgaiBQEFAQTYAucBHQFVAFT/bP6l/R39uvxQ/Oj7hPsh+4f6+/mT+S/5wfhi+AX4ofc+9w73B/f59jL3h/df9zz3fPfO93T3c/Z29Rb1DvUR9Qz1+PTQ9HH0CPSk8/3yePJX8lfymvK78rvyu/K78rvyu/K78rvyow+ND1sPKg/3DtsOpA53DkAOEw7cDZwNaQ0TDecMrwyDDEsMHwznC7sLggtXC1cLVwssC/0K8wrzCvMK8wrzCv8KQQuZC8YL/QspDGAMjAzNDCgNhg23De8NGg5TDrIO2w7bDtsOnw53DjsODw7VDXMNDw3kDKcMQwzgC0ALtQpRCrEJ6ghgCP4Hmwc2B5YG0AVEBaEEnwN2AoUBugDz/yv/ZP7b/Xf91fxM/On7hfsZ+3r69/mJ+er4nfhX+PP3m/c/9w73x/bW9vH2r/aL9rz21faj9uH1R/UU9Q71EfUM9fr0w/Ro9An0pfP+8nnyV/JX8pryu/K78rvyu/K78rvyu/K78r8Pow9tDz8PCQ/bDqUOdw5ADhMO3A2vDXgNFA3nDLAMgwxLDB8M5wu7C4MLVwtXCy0L/grzCvMK8wrzCvMK8wrzCiwLYguYC8UL/AspDGAMvQzwDC8Niw3pDRMOTQ5+DrYO2w6mDnsOdw48DhMO2A10DUgNRw0LDagMRAylCxoLtgoWCosJKAnDCF4Ivwc2B5UGzgUGBT4EOQMSAigBWwCW/9P+Q/7c/UH9vfxS/OH7Qvu/+lz6ufkx+c34avgG+Nb3j/c499z2q/aV9lv2P/Y/9i/2FfaU9Tz1FfUO9RL1DfUA9ab0UfQJ9KXzAPN58lfyV/KZ8rvyu/K78rvyu/K78rvyu/LxD78Pjg9cDysP+A7HDpQOQQ4TDt0Nrw15DTkNBg2wDIMMTAwfDOgLuwuEC1cLVwsfC/MK8wrzCvMK8wrzCvMK8wr+CgYLPwuYC8UL+wtYDIwMwwwgDYUNtw3uDRoOUg59DoEOew53DkEOFg7cDbINdA1LDUsNEA2sDEgM4gt+C98KUwrwCYsJ7AhgCPsHlAf0Bi4GaQWjBKMDswLpAekANgCS/9H+Rf7d/YH97fwj/Iz7JPvA+h76lfky+c74a/gH+KT3cvcs99X2evZH9j/2MPb29Zv1Z/U89RX1DvUS9Q31APWn9FL0CvSR8/XyevJX8lfymfK78rvyu/K78rvyu/K78rvyIxDSD6MPbg8/DwoP2w6mDkIOEw7dDa8NeQ1LDRUNsQyDDE0MHwzoC7sLhAtXC1cLIAvzCvMK8wrzCsgKpQqkCqQK0ArzCisLjwu7C8ULBAxeDLwMIA2EDa8N6A0TDhoOUQ53DncOQg4XDt4Nsg15DU0NSw1LDRANrAxIDOQLgAsbC7gKVAq1CSgJiQj8B14H0QYyBqgFCQVBBEEDVgKPAcgAAQBw/8z+SP4n/uv9Dv0X/Ij7JfuD+vr5jPkh+b34Wfj195H3LPcH98j2ZPY/9gD22/Wc9Wf1PPUT9Q71EvUN9QD1qPRS9Av0ZvPe8nryV/JX8pjyu/K78rvyu/K78rvyu/K78jcQ8g/AD48PXA8LD9sOpg5CDhMO3g2vDXoNSw0WDbIMgwxNDB8M6Qu7C4ULVwsvC/8K8wrzCskKpgqZCo8KjwqPCpoKzwr+Cj0LaQuWC/MLVwy7DB8Ngw2vDbYN7Q0TDhkOHQ4dDhcO3w1+DVINGA3tDOwM7AyxDEwM6Au8C4ELHQu4ClQK8QlTCcYIKAibB/wGcAYNBm4FpgTfAxcDTwKIAcAA+f84/+f+4/6n/sr9p/zy+4D74vpe+r35M/nQ+Gz4/feR9zr3D/fJ9mX2P/YB9tv1nPVo9Tz1EPUO9RL1DfUA9aj0P/QA9Gfz3/J78lfyV/KX8rvyu/K78rvyu/K78qHyk/I4EAcQ0w+jD28PCw/bDqcOZA4yDt8Nrw16DUsNFg3WDKMMTgwfDBAM3AuGC1cLIQvzCvMKygqaCo8KjwqPCo8KjwqPCpoKzwr9CjILjgvyC1YMuwwfDVMNWQ2JDbYNuw3sDRMO4A24DbMNdg0WDeoMsQyIDFEMJQzpC7wLgwtYCx0LuQqPClUKtwkrCY0IAAhkB9cGcQbTBQsFSASEA70C9gEvAWgA3f9z/0D///4q/kD9efyx+yb7w/oi+pj5Kfm++Cj4pvdz9y73yfZz9kj2Afbb9Z31aPU89RH1DvUS9Qz1APWp9BX05/Np8+DyfPJX8lfyl/K78rvyu/K78rvyu/KU8mXyOBAHENQPow9wDwwP2w6oDncOQw4BDs8New1LDRcN5wyzDHMMQAwfDOoLhgtXC0kLFgvzCr4KjwqPCo8KjwqPCo8KjwqPCpkKzgopC44L8gtWDIwMyQz1DCQNUg2IDa8NtQ26DbMNrw18DU8NEw2zDIYMTgzrC78LvQuEC1gLHwu7ClYKKwoqCvEJjQnxCGQIAQhmB9gGOwZ3BeYERQR+A7sC+AErAZoAAgB0/wX/aP6l/d78H/yR+yf7h/ry+VX50fhu+P73kvcu98r2o/Zm9gL22/Wt9W71OvUU9Q71EfUM9f30pvQU9NTzXvPg8nzyV/JX8pbyu/K78rvyu/K78rvyu/KU8jkQBxDVD6MPcA8MD9sOqA53DkQOEw7gDZ4NbA0XDecMswyDDE8MHwzrC4cLVwtXCyIL8wq+Co8KjwqPCo8KZQpACkAKagqPCsUK/Qo6C54LAQwvDGQMwAzvDCQNgg2vDa8Nrw2vDX0NTw0YDeoMrwxPDO0LvQuFC1sLIgv2Cr0KIAqQCWMJmwnHCY4JKgnHCGUIAghlB9cGOQZ2BbIE6wNZA7gCuwEDAZsA/f82/6n+Cv5D/bf8GPyC++b6JfqZ+Tb5x/gr+Kf3RPfg9qz2ZvYC9tv12/WE9Tf1EvUP9RH1DPX19KP0EvSp81nzAfOe8mTyV/KA8pjyrvK78rvyu/K78rvyu/I5EAcQ1Q+jD3EPLA/6DqkOdw5FDhMO4A2vDXwNOg0IDbQMgwxQDB8M6wusC3oLVwsjC/MKvwqPCo8KjwpmCjUKKworCjYKaQqZCs0K/Ao5C50LywsADGMMvwwdDVINhw2vDa8Nrw14DUsNFA3nDLAMTAzoC4cLJAv3CvQKvQojCpEJLAn/CDcJmwmPCS0JAAnICGYIzAdBB6QGEwZ4BbQE7QMmA18CkgEAAWIAm/8N/3f+rv0S/Xf8tfsf+4P68/mI+fT4ZPj495P3L/fL9mf2Efbl9dv1gfU19RD1D/UR9Qz17vSY9BH0vfOP80bz4fKS8nnyefJk8n/yrfK78rvyu/K78rvyOhAHENYPow9yDz8PDg/JDpcORQ4TDuENrw19DUsNGQ3XDKUMdAxCDOwLuwuIC1cLJAvzCr8KjwqPCmcKNgorCisKKworCjUKaQqZCqEK1Qo4C2cLyAtUDLgM7gwiDVINhg2vDa8NeQ1LDRUN5wyxDEwM6AuECyALvgqSClsK9QlZCf8I/wg3CZsJxwmPCSwJAAnJCGcIBwhtB6oGGwZ9BbYE7wMoAycCaQHHAAcAd/8O/zf+Rv2v/Av8TPu8+iD6m/ks+YX4+PeU9zD3zPZo9j/2BPba9Xr1L/UO9RD1EPUM9d30cfQE9OfzqvNG8+Lyu/K78rvyfvJX8n7ylvKW8pXylPKU8jsQBxDXD6MPcg8/Dw4P2w6qDmUONA4CDtANfQ1LDRkN5wy1DIMMUQwQDN8LiQtXCyQL8wrACo8KaAo2CisKKworCisKKworCjUKaAqPCsMK/AovC8ALVAy4DOcMHA1LDYANrw2vDXoNSw0VDecMsQxNDOkLhQshC70KWwosCvQJjwliCWIJmgnHCcYJjwljCSsJ/wjKCKAINAioBw0HRgZ/BbgE6wPtAv8BOAGjAAEAa/+X/qv92vwV/IT76fpY+u35T/mS+A34nfcx98z2dfZI9gT21/Vy9Sj1DfUR9Q/1CvXJ9Dv01fPJ85/zR/P28sjyu/Km8nHyV/JX8lfyV/JX8lfyV/I7EAcQ1w+jD3MPPw8PD9sOqw53DkYOEw7iDZ8NbQ07DQoN2AymDFEMHwztC60LewslC/MKwQqPCl0KKworCisKKworCisKKworCjUKZwqYCssKJwuTCyoMtwwUDUUNSw1RDVYNVg1QDUsNFg3nDLIMTgzqC4ULIQu9ClkK9wnICcYJkAljCZkJkAliCWEJYQkrCf8I/Qj6CMUIZwjTBw8HSAZ8BX4EjwPIAvsBLgFnAJ//1/4I/gn9Tfyp+xr7hvr1+VD5wfhd+Mv3Rvfj9qz2afYF9tL1afUj9Qz1EvUO9QT1n/QH9KDzg/OD80fzH/Pj8qfycfJX8lfyV/JX8lfyV/JA8jDyPBAHENgPow+QD18PLQ/8DskOmA5mDjUOAg7RDX8NSw0aDecMtgx0DEMM7gu7C4oLSgsYC8EKjwpdCisKKworCgQK3AncCdsJ2gkDCl4KjwrCCvsKNgvNC40M7gwhDUsNSw1LDUsNSw1LDRcNtwyHDE4M6guGCyILvgpaCvYJxwmTCWQJYwljCWIJKwn9CP0I/Aj7CMcImwibCJsIaAjQBwkHDwYfBVgEiwOHApMBzAAEADX/N/5J/YL8uvsi+7b6Gvpc+dX4Zvj695b3PvfX9mn2Bfa+9Vr1HfUM9RL1DfUA9Y/01fOD84Pzg/Nb8yzz5PKA8lfyV/JX8lfyV/JX8lfyG/Lc8T0QBxDYD6MPow90Dz8PEA/bDqwOdw5HDhMO4w2fDW4NPA0LDbcMgwxTDBEM4AuKC1cLJgvCCo8KXgorCisKKwr5CccJxwnHCccJ+Qk0CmYKmArKCiYLvQtZDJEMwwz0DCANSw1LDUsNHA28DIcMgwx/DBgMhwsjC78KWgr2CZQJZAkvCQAJ/wjJCJoImQiZCJgImAiVCJIIkwiVCJQIKwhqB6YG3wUXBRkE7QL4ASoBXABk/27+oP3Y/A/8R/u3+iX6k/kn+ZX4D/ir93T3+fZq9gb2kPVA9Rf1DfUS9Qz1+fR+9Mfzg/OD84Pzg/NJ8/jyovJl8lfyV/JX8kLyMvIb8rnxLPEeEAcQ2Q+jD6MPdQ8/Dy4P/Q7KDpkOSA4TDuQNrw2ADUsNGw3YDKgMUwwfDO8LiwtXCycLwwqPCl4KKworCisK+gnHCccJxwnHCdAJAgo0CmUKlwrRCmcL/AstDF8MkAzCDPMM8gzxDL4MhwyDDIMMgwxMDOULUQu/ClsK9wmTCWMJLwnLCGcINwg3CDYINQg0CDII/AfOBwMIMQgxCP4HnQcIB0QGfAV+BFMDVwJaAWMAlf+e/qj92fwR/FH7v/pU+rj5J/nD+F/4+/eL9/H2a/YH9oj1M/UR9Q71EfUM9ev0bfS784Pzg/OD84PzSfMf8+XygfJX8lfyQvL48aPxSPGn8MbvBxAHENoPow+jD3UPPw8iD+8O2w6tDmcONg4DDtMNoA1vDTwNDA24DHUMRAzwC4sLVwsnC8MKjwpfCisKKwoGCtIJxwnHCccJxwnHCdAJAQpcCo8KwAosC5cLyQv6CywMMQxjDI4MjQxaDCgMKAwnDCYMIgzsC4ULHwuKCvgJxQmSCS8JywhnCDcIAwjSB9EHzweaB2sHawecB8gHxgfFB5MHMQeXBs4F0ASjA3wCiwGUAJ3/zv7Q/dr8EvyA++X6S/qx+Sj5xPhg+Pz3YPfP9mv2B/aA9R71DPUP9RD1DPXe9FT0s/OD84Pzg/OD80rzDPPY8oLyV/JX8gnya/Gt8B3wfe+P7gcQ7Q+6D6MPow92Dz8PEg/bDtsOrQ53DkkOEw7lDa8NgQ1LDR0NuQyDDFQM8AuuC34LKAvECo8KYAorCgcK0wnHCccJxwmhCXcJnQnHCfgJMwpkCsAK+wozC2ULlgvIC8cLzQv9CyoMJAwfDB8MHwwfDB8MHAznC1MLvgpYCvcJlAkwCcwIaAg3CAMInwdvBzsHCQcFBwIHBAcFBwUHAQf4Br4GIwZeBWQEPANJAoEBuAC5/8L+y/3T/Az8ePvf+h76jfkp+cT4YPjx91j30PZs9gH2afUT9Qz1EPUP9Qr1wfQr9K/zg/OD84PzcvM98+byu/KC8lfyQ/Kt8Zvwp+8C72jur+3uD7oPow+jD4gPVQ8/DxIP2w7bDq4Odw5KDhMO5g2vDYENSw0dDbkMgwxVDPELuwuNCykLxAqPCmAKKwr8CccJxwnHCaIJbgljCZMJxwn3CSsKWwqXCscK+gorC14LZAtkC44LwQvGC8ULxAvEC/ELHwwfDB8M7QuGCyALvQpZCvYJkwkvCcwIaAgECKAHbgc5B9YGdAZBBm8GnAaYBl8G+QWTBf0EaASZA6UC3AESAUkAUf9f/pf9oPzd+0X7ufog+o35KfnF+GH4x/c199H2bfb09UP1BPUM9RH1DfUC9Z/0F/Sw84Pzg/OD80vzDfPZ8qnydPJE8ujx7/Cy79HuF+6H7RTtuw+jD6MPow93Dz8PPw8TD9sOvw6LDncOSg4TDuYNrw2CDUsNHg26DIMMVgzxC5oLZgspC8UKjwphCisK/QnHCccJxwmYCWMJYwmSCccJ9gkrCloKjwq/CvMK+goBCwALKgtdC2ILYgthC2ELjAu/C8MLwgvBC74LigsmC/EKvgpaCsYJMQnNCGkIBQihBz0H2AanBnIGCgbWBdIFmgU0Bc4EaAQCBGgDowLfARUBTACJ/8b+/f0t/WT8qvse+7H6GfqO+SD5s/hO+L/3NffR9m321/Uz9Qf1DPUR9Qv19fSE9AH0sPOD84PzcvM+8+jyu/KD8jLyyfEJ8b/vjO7u7WXt5ey57KMPig9oD2gPVg8/DyQP8Q7bDq8Odw5bDicOEw7nDa8Ngw1LDR4NugxkDC8M8guOCzYLAgvGCo8KYQorCv0JxwnHCaMJbwljCWMJbAmcCfYJKwpaCo8KlgqeCsYK8wrzCvkK/wr/Cv4KKAtXC1sLjAu7C7sLuwu7C4oLJgvzCsIKXgrICTIJzghpCAYIogc/B9sGqAZDBnoFFQXfBHgEDASjAz0D1wJDAqwBEwFPAIX/6f5Q/o39l/zY+3T7D/t/+vP5hfnt+GL49PeG9yz30vZg9pr1GvUJ9Q71D/UL9eH0YPTw87Hzg/OD80zzDvPa8qryUvKV8bzwuu9o7oztJ+3C7HHsauxqD1cPPw8/Dz8PJQ/xDtsOwA6MDncOTA4TDvcNwg2SDV0NLQ35DLsMVwwfDPMLjwsqC/MKxgqPCmIKKwr+CccJxwmaCWMJYwljCWMJkQn1CSsKMwpiCo8KjwqWCp0KxQrzCvMK8wrzCvgK/QonC1sLiwu7C7sLjgtaCycL8wrDCl4K+QmVCTEJzghqCAYIogc+B9gGQgZ8BeMEeQTdAxADeAIWArQBSgGyACAAiP+//vX9X/3N/Av8dfsR+7T6V/rq+VP5x/hZ+MH3N/f89r32IPZk9Qr1C/UQ9Q71B/W19Cz06POx84Pzc/M/8+nyqvJU8pjxifCR76PumO3p7ITsM+wX7E7sPw8/Dz8PPw8/DxUP2w7bDrEOdw5cDigOEw7oDa8NhA1LDSAN5wy8DFgMAAzLC48LKwvzCscKjwpjCisK/gnHCaUJbwljCT8JEwkTCT8JownZCf4JMwo7CmEKjwqPCpUKnAqbCpsKxArzCvMK9wonC1sLXgteC1oLKgv2CsUKkQpfCvsJlwkzCc8IawgGCKIHPgepBhEGeQWwBOgD7QLvAVQBHAHlAFIAvv9U/7z++P01/Z78Mvyh+xL7rfp7+kj6uPkj+bb4HfiI9yP3tPZQ9sv1LvUG9Qz1EvUM9fz0l/QR9OfzwfOQ807zD/Pb8oby2/G88IDviO6/7Qjthew07CvsPOxf7B0PPw8/Dz8PJg/yDtsOwQ6NDncOTQ4TDvgNww2TDV4NLw36DMoMlQxYDPQLuwuQCywL8wrICo8KYworCv8JxwmbCWMJQAkLCf8I/wgICT4JmgnPCdgJ/QkyCjoKOQpgCo8KjwqPCpQKmgqZCsIK9womC1cLVwsrC/YKxgqRCmIK/wmaCTUJ0QibCGsIBwiiBz0HqQbiBRoFUASFA4sCYQGXACsAwv9d//f+Yf7J/TL9mvwJ/Hj7E/uv+kr6EPrd+YD56PhS+Lv3JffA9ij2uvVD9fv0CvUP9RH1DPXu9Hb0+PPn8+fzs/NO8+ryu/J28ojxKPDJ7sLtCu2H7DXsF+w57Grse+zKDh0PPw8/DxYP2w7CDo4Odw5dDikO+Q3EDZQNXw0vDfoM5wy9DGYMMQz1C7sLkAssC/MKyAqPCmQKKwoACscJnAljCTcJ/wj/CP8I/wgHCT0JdQmZCc4J1wn8CSsKMQpfCo8KjwqPCo8KjwqTCsIK9wr7CvoK9grHCpIKYwotCvwJawnSCJwIbAgICKMHPwfaBnUG4QUYBR8EIgMpAi0BZACb///+kf4n/pX9Af1w/Nn7bfsI+6P6PfrY+XP5P/kM+X345vdP98L2XfbG9S717fT89BD1E/UR9Qz13PRX9Onz5/Pn87PzQPPN8p3yNPIC8abvVe4+7ZjsNuwX7BfsF+w57FXsiA7JDhwPPw8XD8MOjw53Dl4OKQ75DcQNrw2GDUsNIg3nDMsMlgxZDB8M9Qu7C5ELLQvzCskKjwplCisKAArHCZwJQgkMCf8I/wj/CP8I/wgHCTUJaglzCZgJzgn7CSsKMQo4Cl4KjwqPCo8KjwqTCsEK8wrzCsgKkgpkCgIKnwk8CdUInAhtCAkIpQdAB9sGdwYSBn4FtQS9A8ACygHNAAEAOP9v/qf9Cv2g/Dr81ftF+7L6Tvrp+X35Efms+Hf4Rfjg91H3w/Ze9vr1Y/Xg9OX0C/UU9Rj1EfUL9cr0PPTn8+fz2fOY8wDzefJI8tHxsfBk7zfuP+2I7CfsKew77DvsPOwp7FQOng7rDgQP9A6zDncOXw4qDhMO6w2vDZUNYA0xDfsMzAyWDGcMMgwfDPYLuwuSC0sLHQvJCo8KZQorCgEKpwlxCTkJ/wj/CP8I3QivCNEI/wgHCTQJYwmOCccJzQn7CSsKKwowCjcKNgo1Cl0KjwqTCpcKlgqTCmUKAwqfCToJAQnRCG4ICwimB0EH3QZ4BhMGrwUbBVEEWQNbApEBnwCl/9n+Df5I/YT86/uD+xn7ufpV+ur5f/nq+Fj48/e49373GPez9lf28vWD9QD1y/T39Bj1G/Ub9RX1CfW39Cf02vPM85nzJvOP8ivy+PFu8XPwRu8p7kDtq+xZ7Fzse+x77HvsR+wBDmQOoQ63DsQOkA5fDisOEw77DcYNlg1hDUsNIw3nDL8MgwxbDB8MHwz2C7sLkgtXCy4L6Aq6CmYKKwoCCp0JYwk5Cf8I/wjeCKcImwijCK4I0AgGCTMJagmXCccJzQnVCdQJ0wn5CSsKKwovClwKjwqPCo8KZgoFCsoJmgk2CdQIcQgMCKgHQwfeBnoGFgayBU0FugTCA8MCzgH+AGkAoP+s/rX9Hf2J/PH7XvvK+pH6LPqO+fn4Z/gD+J/3O/fX9nP2D/bS9XD17PS/9N30DPUi9ST1IPUa9f70ivTp84HzTvMb85HyCPKk8WLx7fAB8OTu6e0x7azse+x77HvsaexW7DXs1Q05DncOhw6QDmAOKw4TDvsNxg2XDWENSw0yDfwMzQyXDIMMWwwfDB8M9wu7C5MLVwsvC/MKywqECnYKLwqeCUQJDQn/CP8I1gibCJsImwibCKMIzwgGCTMJjQnHCccJxwnHCccJzAn4CSsKKwovCjQKMwozCi8K/wmeCWYJNwnTCG8ICwimB0IH3ganBnoG6QVPBY8EYwNkApwB1AAMAEb/gv7o/Vf9vfws/JL7L/vL+jn6cvnZ+HX4Eviv90v36PaE9iH2vfVa9R319/T+9CX1LfUw9Sb1HPXO9AH0OfPh8q7yb/IK8qXxQPHc8FTwm++h7pft8Oyc7Hvse+xp7DfsF+wE7L8N/w09Dj0OPA4sDhMO/A3HDZcNYg1LDTMN/QznDMAMgwxpDDMMHwwfDPgLuwuUC1cLLwvzCssKjwpxChIKnwk7Cf8I/wj/CNYImwibCJsImwibCKIIzggpCWoJcglxCXEJcAlwCZQJzAnSCfcJKworCisKKwoDCssJnAljCTcJ0whvCAsIpwdDBwsH3wZ7BhcGhgWRBGUDZQKfAdoAEgB1/+P+Tf6//Sb9kfz3+5P7MPue+tz5RPna+Hf4E/iw90z34fZ89iL2vvVb9S/1N/U99Tz1OvUx9R71rPS28wjzyPKX8kHy0PFe8frwpPBB8Jzvo+537a3se+x77GrsN+wX7AXs0uuLDb8N2Q3ZDdgN2A3XDcgNmA1jDUsNMw3+DOcMzgyYDIMMXQwfDB8MBQzOC7sLlAtXCzAL8wroCrwKaAoDCp8JOwn/CP8I4AioCJsImwibCJsImwibCMQIBgkPCTEJYwljCWMJYwloCZMJxwnxCSsKKworCgQKywnHCZwJYwk4CdQIcAgMCKgHRAcLB98GewYWBoYFkwRoA2oCzQE8AXcAsv8Y/7H+Tv69/fr8Yfz4+5T7Cftw+t75TPnj+Hj4Dfih9xb3rPZ99iP2uvV09VX1UPVO9Uf1PvUe9bf0EvSF8yPz4/Km8iDypfFR8QPxdfCP74buaO2u7Hvse+xK7Abs8+vT66HrWw2LDa8Nrw2vDa8Nrw2ZDWQNSw00Df4M5wzPDJkMgwxqDDQMHwwFDM8LuwugC2kLVwsxC/MK8wrMCmgKBAqgCTwJ4QiyCKgImwibCJsImwibCJsImwiiCM0I/wgFCQ4JDQkMCTAJYwloCZMJywn2CSsKKwoBCscJoAlmCTsJAgnVCHEIDAh/B+IGfgZEBhgGtAVQBZYElwPPAgkCbgHfAEQAtP8a/7L+Jv6M/fz8ZvwE/Jz7Cvtx+gf6dvnV+EP4sfdO9/L2vvaH9g32mPVu9WT1Y/VX9Ur1G/XF9ID0KPTR83rzJfPP8p7yU/Kj8Y3wQu8T7iftnux77HvsSuzm67Proetv60sNWg12DXUNdA10DXMNZA01DQ0N/wznDNAMmgyDDGsMNAwfDAYMzwu7C6ELagtXC1cLMQvzCtcKgwofCroJcgk8CdgImwibCJsIfAhLCEsISghqCJsImwiiCKsIzAj/CP8I/wgECS8JYwloCZIJ8AkrCisKKAr9CZ4JYwk5CdcIdggRCKwHHQd/BkQGQwYZBrUFUgXDBP0DNwOaAgsCcgHkAEgAuv8b/7P+JP6I/SX9vfwr/Jb7Bvtm+tT5FPl5+Bb4ufeF90/34vY+9rn1hPV89Xf1a/VT9RT1ufSM9Fj0KPQB9NPznvNj88HyrvEk8JHubu3D7GzsWuxZ7Cns1euz64PrT+smDUsNSw1LDUsNSw02DQ8NAA3nDNEMqAyaDGwMQgw1DB8MBwzQC7sLogtrC1cLVws9CwUL2AqgCmkKBQqhCUcJ8QiqCJsIfQhNCEQINwg3CDcIPghpCJsImwibCKEIqgjLCP8I/wgECS4JYwmLCcsJ9QkrCgYKywmeCWMJOgmvCBIIrgdJB+MGpgamBqYGfQYaBrcFKgWOBAAEOwOfAjoCrQEQAYMAvP8c/4n+7f2F/fT8Xvz2+1/7nfoD+nH53vh6+EP4F/is9wj3N/a/9Zv1l/WN9YH1XPUS9b30r/SM9GT0WfQp9PbzivOo8kLxXO/E7dXse+xM7BfsF+zo67Prs+uD60/r9gwTDRINEQ0RDRANAQ3SDKoMqgycDG0MRAw2DB8MCAzdC9ELuwujC2sLVwtXCz4LBgvZCqEKdAohCtgJogk+CdoImwibCHUINwg3CDcINwg3CDcIPghJCGgImwibCJsIoQjKCP8I/wgmCWMJiwnHCcsJ0AnMCaIJZwk9CdwIdgjoB3EHRgcKBwkHCgcKBwsH4waABvQFWAXMBC4EoQMFA3YC1gFFAX0Atv/u/lH+w/0i/bP8Ivxh+8T6Ovqm+UL53/in+HT44vca90720PW19bP1pPWY9XH1JfXm9K/0r/Sv9I30WfQd9H/zS/K68Bbvn+3B7HvsTewX7Bfs6Ouz66PrcetP6+cM5wznDNQMrQysDKwMnQyDDIMMbgw4DB8MCQzfC9ILuwukC3gLbAtXC1cLPgsGC9oKoQp1Cj0KBwqsCXMJPgnaCJsIfwhFCDcINwg3CDcINwg3CDcINwg9CGcImwibCJsIoAjKCP8IBAktCWcJbQmQCccJowloCT4JAwnXCHMI5wdvB5QHzQf2BzIINAgOCKsHSAflBoIG+AUzBZQEBQQ8A3ICqgHiABsAU/+y/h/+Vv2T/Pf7Z/vM+mD6Avqn+UP5BPmr+BH4NPdC9t710fXN9b/1rPV49Sj15/Sv9K/0r/Sv9IL0HvRg8wbyg/Aj7+bt6Oxt7DzsF+wX7Onro+ty60/rT+vnDNQMrgyMDEkMSAxIDEcMRgxGDDgMCgzgC9MLuwulC3oLbQtXC1cLVwtXCzQL2gqiCo8KbAorCgcKowlICQ8J2wibCHcINwg3CDcINwg3CDcINwg3CDcINwg9CEcIZgibCJsIoAioCMkIAwkKCSwJZwlsCWgJYwk8Cf8I2Ah0CDMILwgxCDQIXAiZCJoIcwgPCNMHqwdJB+UGWgaVBc4E3wPaAg8CSAGAALj/8f4p/mL9v/ww/Jn7Eft7+j36C/qo+UT52vhB+Ev3Xfbz9e317PXm9dX1l/VN9ef0r/Sv9K/0pPR09B/0bvMx8sXwTO/b7djsTuwX7BfsCOzI63PrT+tP60/rsAyPDEoMPAwfDB8MHwwfDB8MCwzhC9QLuwu7C6ULbgtBCxULFAsUCxMLEwsHC9AKjwqPCoUKcwpRCtQJQAn/CNwIgAhGCDcINwg3CDcINwg3CDcINwg3CDcINwg3CD0IZQibCJsImwigCKcIyAgDCQkJKwljCWMJYAlcCTYJ9wj1CPYI0giYCMAI/QjXCJsIcwgPCNIHqgdHB+QGWwaTBaMEeAN0Aq0B5QAeAFb/jv7H/f/8Yfz9+5r7NvvT+nD6BvqZ+Qv5SfhN92v2D/YM9gr2BPbp9Zv1TfXy9Lz0r/Sv9IP0QPQQ9Jvzt/Im8UHvre2l7D3sF+wX7OrrhutP60/rT+tP63IMPQwfDB8MHwwfDB8MHwwLDNULuwu7C7sLuwuaC1cLNgvzCvMK8wrzCvMK8wrpCtUKvgqPCo8KhgovCooJFgmrCHgINwg3CDcIGwjoB+cH5wcDCDcINwg3CDcINwg3CDwIZQibCJsImwibCMAI/wghCV0JYwljCWMJhgm+CZgJXglfCTkJ/Aj9CP8I2Ah1CDcIDwirB24HRQcIB7gG8AUBBdgD0wILAkYBgwC7//T+MP5v/dH8bvwL/KP7OPvU+kf6qfkc+XX4dfeF9iz2K/Yq9iT2/fWZ9UD1E/Xy9L30r/SE9CD05/O88wHzXvFC75nth+wX7BfsF+zr64frT+tP60/rT+s+DB8MHwwfDB8MHwwMDOML1gu7C7sLuwu7C7sLmwtCCwsL8wrzCvMK8wrzCvMK8wrzCtIKjwqPCo8KZArWCR8JgQhHCDcINwgcCOEH0wfTB9MH2gfmB+UHAgg3CDcINwhVCJIIugjyCPII8wgYCVgJXQmECb4Jvwm/CcMJxwnFCZ4JYwliCWAJPAn/CNkIdQgRCK0HbwdHB+IGowZUBo0FxATYA9sCEwJzAegAIABc/7/+Mv6Z/Tb90/xI/KT7Ofus+gf6cfms+Jj3pvZK9kr2SfZD9hD2i/Ug9RP1E/Xp9K/0hfQh9OfzvPMP853xne+27Wrs+Ov46/fry+t160/rT+tP60/rHwwfDB8MHwwfDA0M1wu7C7sLuwu7C7sLuwu7C5sLNwvzCvMK8wrzCvMK8wrzCvMK8wrSCo8KjwqPCm4K6AkgCXkINwg3CB0I4gfTB9MH0wfTB9MH0wfTB/YHNwhUCIsIrwjwCBQJVglWCVcJewm8Cb0J4gkiCgEKxwnHCccJxwnFCZ8JYwljCWIJPAnaCHUIEQitB0kH5QaBBh0GuQUuBWgEyAM8A3gC1wFQAY4A7v9k/8j+bP4F/pz9Ef1K/KX7EvtK+oL51/i/97r2aPZq9mj2YfYq9rP1V/Ug9RP16fSv9IX0IfTn873zL/P08ebvuO037LPrs+ul63XrT+tP60/rT+te6x8MHwwfDB8MDgzYC7sLuwu7C7sLuwu7C7sLuwucCzgL8wrzCvMK8wrzCvMK8wrzCt0KowqPCo8KjwpuCukJIQl6CDcIHgjjB9MH0wfTB9MH0wfTB9MH0wf1B1MIrQgMCUoJVAl4CboJugm7Cd8JIAohCiUKKwooCiMKAgrHCccJxwnFCaAJYwljCT4J2gh2CBIIrgdLB+cGggYdBrkFMQWQBAcEbQPkAkMC3QFVAbwAMAC5/47/BP9f/s39Bv0+/HH7oPrY+Qf5x/fZ9of2ifaG9oD2Wfbc9Xf1TvUT9er0r/SG9Cz09vO+8zDzFPIx8ALuYeyz67PrietP60/rT+tP60/reusfDB8MHwwODNkLuwu7C7sLuwu7C7sLuwu7C6gLXQsMC/MK8wrzCvMK8wrzCt4KrgqkCo8Kjwp4CkcKJgqhCfAIewg3CBYI0wfTB9MH0wfTB9MH0wfTB9MH9Qd0CBAJdQm4CbgJ2wkdCh4KHwojCkoKhQqFCoYKhgpnCigKAwrHCccJxwmjCWMJYwk/CdsIdwg3CBMIrgcmB4IGHga6BVcF0wRXBDEErwMQA4UCDALAASIBuQBSAML/+v4y/mv9o/y1+7D66fkW+en3+/al9qf2pPad9mr24PV39U/1E/X09L30hvRL9CL0yfNN8yfyNPD57VLss+uz65frYutP60/rT+te647rHwwfDA8M2gu7C7sLuwu7C7sLuwu7C7sLuwudCzkL8wrzCvMK8wrzCvMK3gqlCnoKSQpJCkgKPworCgwKiAnICEgIHwjjB9MH0wfTB9MH0wfTB9MH0wfuB0YIsAggCYQJxwnjCSIKKwpICoMKgwqICq4K6QrLCo8KjApnCikKBArHCccJxQmhCWMJQAnbCJsIdwgTCK8HJweDBh8GvAV/BVsF+QS+BJoEFQR1Aw4DqAIdAn4B7gAnAF//k/7D/fv8EvwQ+z76aPkU+Bj3w/bG9sP2vPZ79uP1d/VY9SH1E/Xr9JH0WvQj9OfzlvNg8knw3+027MXrs+um63frT+tP60/reeuz6x8MEAzbC7sLuwu7C7sLuwu7C7sLqQt+C30LXwsNC/MK8wrzCt8KsQqwCqYKegpBCisKKworCisKKwoMCokJwQg3CBgI0wfTB9MH0we6B4QHhAeDB5wH8wdXCNYIcwm8CeMJIQpHCoEKowrmCucK6ArsCvMK8ArqCswKbQorCgkKxwnHCaYJZgljCWIJPgnbCHgIFAiwBygHhQYiBuEF3wW+BYUFhAVfBQAFewTbA08DqQIbAlMBjADA/9D+0f0F/TT8Rvs/+mb5Lfg39+H25fbh9tj2ivbs9YT1d/VQ9RP17PSv9Ij0JPTn85jzdfJb8NLtU+zv66freOtP60/rT+tP63jrs+voC9wLuwu7C7sLuwu7C7sLqgt/C3MLVwtXCzoL4QqzCrMKsgqnCnwKTApLCkEKKworCisKKworCisKDQqKCcIINwgYCNMH0wfTB7sHfgdvB28HbweoB0QIqAgTCYMJ4gkgCisKSwqPCrAK8woQC0wLTAtNCy8L1QqVCm4KKwoJCscJxwmlCWMJYwljCUEJ3Qh4CBQIsQdNB+oGhgYkBuYFCQZIBicG6QXCBV4F1wQPBEQDdwKuAeYA/v/5/ir+PP01/Ej7Qfpl+TH4S/cA9wT3//b09pn2B/a19Xf1WfUh9ez0r/SI9C709/OO8zXy9u+27WXs7+uL60/rT+tP60/rXeuM67PrhQuEC5ILrAuCC4ILgQuAC3ULVwtXC1cLVws7C9cKjwp9Ck4KTQpDCisKPgpvClwKKworCisKKworCg0KjAnDCCEI5QfTB9MH0we1B28HbwdvB28HlAceCLoIHgmCCcwJ1wnxCTAKOQpYCpwKuwr/ChsLVws3C9IKcQowCgwKywnHCagJZgljCWMJYwlBCd0IeQg3CBUIsgdOB+sGqgaqBqsGrAasBowGLQbHBTwFcgSEA34CsAHnAB8AM/8r/j79NvxK+0L6afk9+GD3H/cj9x73D/eq9hT2vfWF9Xf1UfX29L70ifRL9Bv0TvOn8ZHv1O2R7OTreetP60/rT+tP63frs+uz6yELIAsrCz8LHgseCx0LLAtXC1cLVwtXC0YLDgvYCo8KhQpaCj0KbQpbCjQKSwpCCisKKworCisKKwr5CUQJkQgaCNMH0wfTB9MHtQdvB28HbwdvB40H9weBCB4JaAmNCccJzAnWCfAJLwpTCpMKtwr2Cv0K+grTCm8KDQrMCccJqAlnCWMJYwljCWMJQgneCJsIeQg3CBYIsgdOBw4HDgcPBw8HEAcRB+0GYgaaBa8EpQO9ArcB6QAcAC3/LP5A/Tj8TPtD+oX5aPh59z/3Q/c+9yz3xfZA9tv1vvWF9VL1E/Xu9In0S/T288fy//A678Xtk+zK60/rT+tP60/rXOuK67Prs+u9CrwKvAq7CroKugq5CtMKHAsMC+4KCgvSCqQKWwoQCg8KBArzCR0KQworCisKKworCisKKworChcKvwkqCX4IGgjTB9MH0we9B38HbwdvB28HbweNB/EHWgjLCBAJFQk5CXMJcgmQCdUJ8wk3ClYKtgrzCtcKlQpwCgsKxwmpCWcJYwljCWMJYwljCUMJ3gibCJsImwh6CPUHcQdxB3IHcwdzB3QHcwcrB2MGmwWwBKYD3gL3AfEAAwD9/i3+R/1C/FL7TvqD+YH4oPdf92T3XvdN99n2Sfbo9dv1tvVS9RP17vSK9EL0uPMw8k7wvO5+7YLszOtP60/rT+tP63Xrs+uz67PruAqPCo8KjwqBClYKVQpfCn0KcQpdCm8KQgr5CaQJiAmHCYYJhgmOCbgJ6AnnCfkJKworCisKGArcCZcJ9wh/CBsI0wfTB9MHtwdvB28HbwdvB28HdQefBwMITghyCKwIyQgPCScJZwmLCcsJ7glJCq0K8wrUCo8KcAoMCscJqAljCWMJYwljCWMJRAkBCf4I/gj+CN8IewgYCNUH1QfWB9cH1wfWB7IHLAdkBpwFtQSwA+kCHgIxASoAPP87/m/9gPx7+4z6i/mI+Lj3gPeF93/3bPcC9272G/bb9bf1U/UT9e/0i/Qd9DLzdfHa75LuOO1L7LrrT+tP60/rT+t167Prs+vA6+gKuAqPCo8KdgorCisKHQrwCfAJ7wnuCdQJfwljCWMJYwljCWMJYwlsCYQJgwmLCbQJ5gnlCckJgAlcCeQIgAgcCNMH0wfTB7cHbwdvB28HbwdvB28HdQeeB+UHAQhICGQIqwjHCCcJgAnHCeUJSQqtCvMK1Qp0ChYKzQmrCWgJRgkFCQQJBAkDCQEJ/wj/CP8I/wj/CN8IfAg5CDkIOgg6CDsIGwi2BzAHbAaiBdUEDQRFA14CWwFyAGf/oP62/aj8tfur+sP5mfjX96H3pveg94v3JPee9iP26fW49VT1E/Xv9Iv08fOc8tTweO9L7ijtPeys62LrT+tP61vrieuz67Pr2OvzCtsKjwqPCncKKworChMKxwnHCccJuAmACWMJYwljCWMJUwkiCSEJIQkgCSAJHwknCTwJOwkyCRwJAQmcCDcI5gfTB9MH0we4B28HbwdvB28HbwdvB28HdAeBB50H/Ac8CF8IuAgcCYAJ4AkiCkgKrArZCpYKcQoNCscJqQlHCQQJ/wj/CP8I/wgcCWAJYQlhCWIJRAn/COAInAidCJ4IngieCH0I/AdTB8sG5QXeBBYETwOHAsAB1wDN/wH/EP7j/Lz7u/rl+dH4+ffD98j3wfex90z3pfZN9hz2uPVU9RP18PSM9L7zC/JU8Bbv8+387Ffs8+ua62PrT+tz67Prv+vV6+3rHAvoCrkKjwp4CisKKwoTCscJxwnHCa8JYwljCWMJYwljCUoJ/wj/CP8I/wj/CP8I7gi6CLkIuQi4CJ4ITAgdCNMH0wfTB9MHuAdvB28HbwdvB28HbwdvB28HbweLB+8HTginCAwJWAl/CeMJRAqGCpIKlwp1CjIKDgqsCWkJRgn/CP8I/wj/CP8IHQljCWMJYwljCWMJRQkACf8I/wj/CP8I4QifCGEImgfSBgsGQwV8BLQD7AIiAjYBMgBK/x7+8vzj+xH7Hfrj+BX45ffq9+P3z/dZ9772gfYd9rn1VfUT9fH0hPSx8wXyIvC97rzt6+xY7PTrqOt860/rc+uz69frF+wX7E0LHQvcCo8KeAorCisKFArHCccJxwm+CZIJYwljCWMJYwlLCf8I/wj/CP8I/wj/CPcI4AjhCNAImwiCCDcIHgjTB9MH0wfAB4EHbwdvB28HbwdvB28HbwdvB28HigcECKUICglYCXoJ1Ak5CoYKjwqPCnYKMwoSCrQJaQlJCQQJ5AihCKEIoAi7CBwJYwljCWMJYwljCWMJRQkACQEJAQkCCQMJAwnHCP8HNwdwBqgF4QQZBFIDbgJmAZcAr/+E/lj9LPwh+z76Gfk6+Af4DPgF+PP3cPfK9oL2Hva69V31IvXx9Gv0efPe8dvvhe6S7b3sT+zX633rT+tP63Lrs+vW6xfsI+xXC0EL6Qq6CoUKZApXCiIK9AnHCccJxwmwCWMJYwljCWMJWwlACUAJQQlBCUIJQwkzCf8I7giyCJsIggg3CB4I0wfTB8AHggdvB28HbwdvB28HbwdvB1oHHgczB58HRQjMCG0JtwnTCSAKRgqPCo8KdwozChIKtQlqCUoJ6wijCKAImwibCJsIuAgcCWMJYwljCWMJYwljCWMJZAllCWUJZglnCWYJJwlfCJYH0AYNBkYFfgS3A+wCAQL8ABUA5v61/ZL8hvt++ir5Vvgq+C74J/gT+Kn3/PaC9h72uvV39Vb18vRt9GLzsPHm74DuWu2h7CTsketP60/rT+tx67Pr1usX7DrsgQtNCx4L3gqPCo8KeQorChUKxwnHCccJvgmgCZMJYwljCWMJYwljCWMJYwljCWMJSwn/COcImwiKCE0IJgjoB9MHwQeCB28HbwdvB1wHIgchByAHIAcaBwsHJQeiB2YIDAl9CccJ4QkrCi8KOAo4ChwK0gm3CWoJSgntCKEImwibCJsImwibCLcIGwljCWMJYwljCWMJYwmACccJxwnJCcoJyQmqCSkJZQifB/oGegazBekEHAQ2AykCYQF7ADT/4/3q/N37yfpf+Xj4TPhQ+En4Lvi09/32g/Yf9rv1d/VX9fP0bvRc86Lx+O+h7kTtWuz/667rY+tP60/rceu+6+vrF+w57KcLVwtCC+oKuwqPCoYKWAoiCgIKAgr2CccJxwm/CZQJcQmjCaMJpAmlCaUJlwljCUwJ/wjoCJsIhAg3CCAI0wfCB4MHbwdvB28HbwdXBwsHCwcLBwsHCwcLByQHoQdVCNoIZwlzCYwJ1gnrCSsKFArQCccJrQlLCQYJ5AibCJsIggg+CD0IVgi2CBoJYwljCWMJYwljCWMJfwnHCeMJKworCg8KrglLCcwIJgjBBzwHdAaPBYEEnAOOAsMB2QC1/2v++vzs+9T6bvmW+G/4cvhr+Ez4yvcJ94T2IPa79Xf1V/Xz9Gf0NvNq8dHvcu5G7WPsM+wT7LDrY+tP63DryusB7BfsOeyyC4ILTgsfC98KjwqPCoYKWQorCisKIwr3CccJxwm/CaoJxwnHCccJxwnHCbEJYwlNCfAIswiLCE4IJwjpB8IHhAdvB28HbwdvB28HVwcLBwsHCwcLBwsHCwcjB4wH/QdlCNEIJAlnCXIJignUCdEJxwnHCa0JSQnoCKIIgwg/CDwINwg3CFIItggACQMJAgkBCQEJGwljCX8JxwnjCSsKKworChAKrwlNCe4IbwimB9kG9QXmBAEE8AIGAvwADwDJ/l/9Ufwq+5z5s/iR+JX4jvh2+Ab4PveE9iD2vPV39Vj19PRR9P7yRPGg73TuR+1y7F/sR+z365PrT+tl657ryesB7Djs5guoC1cLQwvqCrwKjwqPCocKZgpmClsKIwoECvgJxwnHCccJ1AkICvoJxwmyCWMJTQnpCJsIhQg3CCEI0we9B28HbwdvB28HbwdvB1gHCwcLBwsHCwcLBwsHEAc1B5kH/AdgCMMIDgkOCSYJcQmGCccJsQlrCUoJ5gibCIIINwg3CDcINwhRCJwIuAj/CP8I/wj/CBoJYwl+CccJ4gkqCisKKworChEKzAmxCTEJTgg8B1UGSQVgBDsDKQJAARwA8f7F/bb8fvvW+db4tPi3+LD4lPgY+ET3k/Yh9r31d/VY9fT0U/Th8vvwie9k7kntXOwX7A7s4+uT60/rT+tv673r9OtZ7BYM3guDC04LIAvrCr0KjwqPCo8KjwqHCmcKXAojCgUKBgoGCg4KHgrjCccJsgljCU4J+AjRCJUIbggxCAsIzQeoB28HbwdvB28HXgcdBwsHCwcLBwsHCwcLBwsHDwc0B5gH+wdfCKsIqgjBCCEJZglvCWwJTQkHCeYIhQg+CCAI2wfaB/EHOAhUCJwInwieCJ4ItggZCWMJfQnHCccJ4QkpCisKKwosCjAKFQqVCa8IiAd2Bo4FggSXA24CYwF2AEr/Hv4O/cX7Bvr5+Nf42fjT+L/4Rvhb98z2Ifa99Xf1WfX19E70vfKy8EDvKu457VzsDuzk67PrlOtP60/rbuvT60HssexKDBcM3wuEC08LIAvrCsgKyQrJCsoKywrLCrgKaApdCisKKworChcKxwnHCbMJYwlPCf8I+QjSCIYINwgiCNMHvgdvB28HbwdfBx4HCwcLBwsHCwcLBwsHCwcLBwsHDwczB5cH+gdHCEYIXQjACAwJIAljCUsJ6gijCIMIIQjZB9MH0wfVB/AHOAg8CDsIUwi0CP0IGAljCX0JxwnHCccJ4AkoCigKRQqPCnQK3QnOCOYHvAavBcgEowOTArABhABY/yz+Hf3N+xX6Fvn6+Pz49vjZ+FD4W/fN9iL2xPWG9VP13/Qp9IvytPBC7x3uIe1w7Pnrquuf657rbetu64Tr3Otr7OnsewxLDBcM4AuEC0UL/QosCy0LLQsuCy4LJAvsCswKugppCl4KKwokCvsJxwnACZkJXQk2Cf8I6wiVCG8IIwjTB74HbwdvB28HWgcLBwsHCwcLBwsHCwcLBwsHCwcLBwsHDwcyB5YH4wfiB/gHXAi8CAIJCwkICegIhgg+CB8IvQd3B4wH0wfUB+8HNwg3CFAItAgXCWIJYwljCXwJxgnGCccJxwnhCUUKjwp2Cv0JGwnvB94G/AXrBAkE9QINAuoAu/+G/nT9Evw7+jT5Hfkf+Rn58vhd+Gf31PY39ur1uPUu9Yz03fN28p7wKu8i7mztpOz565Xrbeuz67Prs+u86wbso+wU7YMMewxMDBcM4Qt9CzMLVwthC4cLVwtXC1ALMAswCx4Lwgp9CisKKwokCvwJxwnBCZkJXQk2CfkI0wiHCDEIDAjNB6kHbwdvB1sHCwcLBwsHCwcLBwsHCwcLBwsHCwcLBwsHDwcxB38HkQfpB00IsQj/CP8I6wiPCD8IIgjFB3YHbwdxB4wH0wfUB+4HNwhPCLMIFwljCWMJYwljCWMJewnFCccJ4AlECo8KjwpcCnwJVQhBB1wGTgVnBEMDLgJEAQAAlP6D/Rv8S/pT+UD5Qvk8+Qr5dPig9+v2h/Yj9qP19/Rw9HvzHPJV8OHu4O1B7Yrs5+ue64DrvOvR69Lr5us+7M3sQ+2DDIMMcwwWDOELqgtXC1cLaAu0C5ILkguIC1cLVwtFC+EKiApfCisKKwoZCscJxwnBCZoJXQk3CfkIzgh+CGsIDQjAB28HbwdbBwsHCwcLBwsHCwcLBwsH+wa7BroGuga5BsoGDwctB4QH6AdNCJ4IqAinCKQIhQgjCMcHdgdvB28HbwdxB4sH0wfqB00IrwgTCWEJYwljCWMJYwljCWMJewnHCd8JRAqPCo4KWQqVCbYIjwd7BpUFhwShA30CUQEiAPD+6P1m/HL6c/lk+WX5X/ki+Xz4oPfs9oj2JPaq9Qf1XPQw8+jxUfDD7ovtqewv7Kvrn+uz69DrF+wX7CDsaOz87EPtewxODD4M4guyC30LVwtgC5cLuwu7C7sLtAuTC4oLUAsgC8MKiQprCmAKJQr9CccJxwnBCZsJXQk4CfkI1QiWCGwICQiqB2EHIAcLBwsHCwcLBwsH/Aa8BrcGpwanBqcGpwarBrgG3QaEB+gHOghXCJsImwiICEAIIQi9B1sHFAcnB28HbwdwB4oH6QdOCLIIAAkCCQEJAAkACRYJYwljCXsJxwnfCUIKiwpzChMKmAnTCO8HyQa0Bc8EwQPYAqwBaQAS/0D+mfyM+pb5ifmJ+YP5OfmC+KD37faI9iT2wPVB9WT0Q/Pk8SDwNO7g7Ebs4euE62Prn+vP6xfsF+wz7KDsEu1D7UgMFwzjC7MLfQtXC2ALlgu7C8QL9Qv2C+0Luwu1C4oLRgvtCs4KxAqJCmEKJQoJCv4JxwnBCZwJXgk5CfoI1QiJCCUIwQddBwsHCwcLBwsHCwf8BrkGpwanBqcGpwanBqcGpwanBr4GQAfWB+EH9QdECEQIQAglCMkHZAcSBwsHDQcTByYHbweFB+kHTQixCP8I/wj/CP8I/wj/CBYJYwl6CccJ3gknCicKJgoPCq8JHQkNCCkHAwbuBAYE2gKuAYEAWP9O/q/8svq4+a35rfmn+VT5iPig9+32ifYl9sH1Q/V69H3zzPGr747tYOz865jrT+tP62rrxuv56wHsM+yz7EztWu3rC+QLswt3CyELKAtmC7sLuwvKCx8MHwwZDO4LuwurC1ELMQsoC+0KxQqJCmIKKwoaCscJuwl9CWMJUgn/CPoIxQglCMEHXQcLBwsHCwcLBwsH+QanBqcGpwanBqcGpwanBqcGpwaqBs0GOgd+B4AHmwfgB98HygdmBxMHCwcLBwsHCwcMByUHhAfoB0wInAieCJ4InQidCJwIsQgVCWMJeQnFCcQJxAnHCccJxwmxCTsJXAhGB2MGPQUSBOYCugGPAHj/pv7h/Mz63PnS+dH5y/l8+Yr4kvfu9or2Jva89TT1dvRp85/xOu9H7WHsA+yz62PrT+ti657rs+vO6zrsyOxe7YzthwuHC3gLGwvzCgELXQuLC7sLygsfDB8MHwwZDO4LtQuLC1cLSAvzCu0Kxgp/CisKGwrHCbcJYwljCVIJ/wjzCK4IbggLCKcHSAcLBwsHCwf9BroGpwanBqcGpwanBqcGpwanBqcGpwaqBskGGgcZBywHfAd7B2cHFAf5BrEGsAbCBgsHCwcfB4QH6AdMCJsImwibCJsImwiwCP8IFQljCWMJYwljCXgJwwnDCccJxwmbCcIIlgeABpwFdwRMAyAC9ADJ/6/+7vzw+v759vn1+e/5lvl/+FX37vaK9ib2qfX19FP0HvNC8bjuCu1P7Bfs/euZ60/rT+tp67PrzetM7ALtbO117VcLUAscC/MK8wr5CicLXQuKC8kLHwwfDB8MHwwRDLILeAtOCxML6gqzCqMKSAohCuMJvQl+CWMJWAkYCfQIswibCIsIMwgMCKgHSQcLBwsH+ganBqcGpwanBqcGpwanBqcGpwanBqcGpwaqBrYGtQbHBhgHFwcEB7IGrwanBqcGqQbBBgsHHweDB+cHOAg7CDsIOgg5CE0IsAj/CBQJYgliCWEJYAlhCWMJeQnICc0JtwkoCfwH0Aa7Bd0EsQOGAlcBJQD+/vP8APsf+hr6GfoS+r/5hfhi9+/2i/Yn9qv14vQa9CHzRvG77v7sKuwX7P7rmutP60/rYeud683rS+wT7Y3tQ+1RCx0L8wrzCvMK8woAC1cLZAvBC+0LHwwfDBcM3QutC1cLSQvqCq4KhgpJCiEK5Am9CX8JWQkfCRkJ9Ai0CJsImwiLCDcIJwjDB2sHSgcLBwcH5wanBqcGpwanBqcGpwanBpkGVAZUBlMGUwZSBlEGYwa0BrMGsQanBqcGpwanBqcGqQavBtMGggfUB9gH1wfXB+kHNwhLCK8I/wj/CP8I/wj/CP8IEwlgCXcJ2AksChwKjgliCDYHHgY8BRcE6QKhAUQAV/8r/Rj7QPo9+jv6M/rU+aD4pfcC95r2J/as9eT0G/Qj80vxxO4l7WPsF+z+65rrT+tP60/rYeuu6yvs8+x27UPtHgvzCvMK7Qq9CsMK+QomC2QLuwvAC+UL5AveC7sLrgtXC0kL5QqGCkEK6wncCYUJgAlZCRsJ/wj1CLUIkQhUCFQIRAjuB+oHxAdjByAHCwcLB/sGpwanBqcGpwanBqcGmQZSBkMGQwZDBkMGQwZDBkUGUAZQBk8GTgZOBl0GpwanBqcGuAYYB4IH0wfTB9MH0wfUB+gHSgiuCP8I/wj/CP4I/Qj9CP8IEwljCYwJPgp2Cu4JyAicB3AGWAVzBDQDvwGKAGj/Z/05+1/6Xfpb+lL68fnU+Lj3VPfZ9ij2rfXl9CL0N/NP8dnuZu187Crs+euH60/rT+tP60/rb+sC7MTsQ+1D7fMK8wrtCrgKjwqbCvMK/wpcC4ILiAu7C7sLtAt/C3kLTwsUC+YKggoeCr4JgQljCVoJHAn2CLsItgiRCFEILQjwB+sHyAeKB3sHIQcLBwsHCwf8BqcGpwanBqcGmgZXBlMGQwZDBkMGQwZDBkMGQwZDBkMGQwZDBkMGQwZFBlwGpwanBrkGHQeBB8IHdAd0B3MHhAfmBzcISwicCJsImwiaCJoIrgj/CBMJYwmKCScKKwoDCiYJ+gfPBqoFfwRTAxICmABv/2T9Sft8+nz6evpz+hv64Pi591X32/Yp9q715vQ09HvzZfHb7nntyOxe7NXrT+tP61bra+ts65XrR+z37DvtI+3zCvMK6AqPCo8KmgrzCv4KVwtXC1wLgQuAC3sLVwtXC0sL8wrnCoMKHgq6CWMJWwkcCfYItwibCJIIUgg3CCkI0wfJB4cHZQciBwsHCwcLBwsH/AanBqcGpwanBpgGQwZDBkMGQwZDBkMGQwZDBkMGQwZDBkMGQwZDBkMGQwZFBkwGWwa4BhwHcAd0B28HbwdvB4EH1AfnBzcIOAg3CDcINwhKCK4I/wgRCWAJdQnVCSUK/wkpCQMI6gYHBtsErwNwAvsAs/9z/Wz7mPqZ+pb6kPox+hX5uvdW99z2Kfav9ez0RvSK85Tx3u567cPsNeyJ60/rT+tg653rs+vK60bs9uwr7d/s8wruCroKjwqJCmMKwgr4CiULUQseCyMLVwtXC1cLUAsVC/MK5wqDCh8KuwljCVcJ/wjzCJsImwiOCDcILgjtB9MHxgdvB2IHCwcLBwsHCwcAB7sGpwanBqcGnAZUBkMGQwZDBkMGQwZDBkMGNgbuBe0F7QXsBfkFQwZDBkMGQwZDBkQGXAa/BhIHEQcRBxAHIAeAB9MH0wfVB9QH1AflBzYISQitCPwI/AgRCV8JdgnHCbQJPQliCDUHCwbmBLoDjQJGAcr/n/15+7H6tPqw+qn6PfoZ+cj3Vvfh9jn2tfUO9YD0YfM08cnuZO2g7OvrT+tP60/rVet767PryutF7O/sFO3f7PMK6gqPCo8KhQo1CpQKwQryCuEKugrECh0LHAsbCxYL8wrzCugKhAogCrwJYwlXCf8I8wibCJsIjwg3CCsI0wfTB8YHbwdrB0sHCwcLBwEHvAanBqcGnAZZBlUGQwZDBkMGQwZDBkMGQwZDBjQG3wXfBd8F3wXuBUMGQwZDBkMGQwZDBlMGqAauBq0GrQa8BgwHHwdyB3IHcQeBB9MH0wfkB0gImgibCKwI/AgRCXQJwgm2CUQJZQg/ByUGQwUWBNcCWgEVALb9mfvG+sv6zPrH+lv6NfkO+GX38/Z69sb1UvV99PDyl/Bo7gHtTuzZ60/rT+tP62Xrs+uz68nrQ+zm7Pfs3+zvCrsKjwqKClUKLwpdCpMKsgpXClYKXwq5Cr4K8wrzCvMK8wroCoQKJwr8CZwJXwk5CfQImwibCI8INwgrCNMH0wfHB28HbwdjBwsHCwf+BqcGpwanBpoGQwZDBkMGQwZDBkMGQwZDBkMGQwY1Bt8F3wXfBd8F4QXrBeoF6gXpBegF9gVEBksGSgZYBqcGqAa7BgwHHgdvB28HbwdwB4AH5Ac2CEgImQiZCKwIEAljCXUJxwmTCX0InQdyBk4FIATbAmYBPwAk/tf74fri+uP64PqQ+lz5Lvio9/P2f/bb9XP1t/TM8l/wHe627ALsnutP60/rT+tk67Pruevf60Ls7uwc7f7s6wqPCo8KhworCisKLwpYCk4K8wnyCfsJVQpeCrgKvQrzCu0KsQqFCisKIQq9CWMJWAn7CNcImwiQCDcINAgRCNMHyAdvB28HYwcLBwsH/wanBqcGpwabBkMGQwZDBkMGQwZDBkMGQwZDBkMGNQbfBd8F3wXfBd8F3wXfBd8F3wXfBeAF9QVDBkMGRAZJBlcGqAa6BgwHDgcNBxwHbwd/B9MH4wc2CDcISAisCBAJYwl0CcgJqwnSCKcHiwaqBWwE7gLBAZUAcP4m/Pz69vr7+vr6vfrM+Xz4qff09pD2LPa49en0XvOl8DbuzuwW7KTrY+tP60/rXuud68jrHexY7N/s9OxD7b0KjwqLClcKKworCicK9AnwCccJxwnLCfEJ+QlZCpMKtgqyCo8KhgolCugJvQldCR4J/wj8CNcImAh8CHUINAgSCNAHrwdvB2wHTAcLBwAHpwanBqcGmwZDBkMGQwZDBkMGQwZDBkMGQwY4Bu0F3wXfBd8F3wXfBdMFhwWGBYUFkQXfBeAF5wXmBfMFQwZSBqcGqAarBqoGuAYLBxsHbwd/B9IH4wc3CEcIqwgPCWMJcwnXCQoKMgkLCNgGrAVwBPgCwwGoAPv+hfwn+wr7EfsQ+/T6Lvqv+Lz3A/eQ9iz2xPUX9VHzufCG7hjtQeyu64vrT+tP60/rY+vH6yvsj+zf7PPsQ+2PCo8KiAorCisKJwrxCccJwwmPCY4JjgmNCZUJ+AlYCo8KjwqKCk0KIgrBCYQJWgn/CP8I/wj8CN8I2QiYCHYINAgTCNAHsAdvB2QHAwe+BqcGpwafBlcGQwZDBkMGQwZDBkMGQwZDBkMGNwbfBd8F3wXfBd8F1AWGBXsFewV7BXwFhAWEBZAF3wXtBUMGRAZIBkcGRwZUBqcGtwYLBxoHbwd+B+IHNwhJCK0IDwljCXMJ1gkGCkMJXAjhBq4FgwRPA9ABswBV/wj9X/se+yj7Jvsc+5X6Z/ke+Ef3kfYt9rf1xvQA86rwie4L7QDsjOtP60/rT+tU637r3esr7I/s3+zt7CrtjwqMClgKKwonCvIJxwnDCYwJYwljCWMJYwlmCZQJ9wlTClIKTgomCuQJhQleCR8J/wj/CP8I/wj/CPwI2giYCHcINAgUCMkHbwdlBwEHpwanBqcGnQZDBkMGQwZDBkMGQwZDBkMGQwY6Bu4F3wXfBd8F3wXfBdMFewV7BXsFewV7BXsFewV8BY8F4AXyBUMGQwZDBkMGQwZTBqcGtgYLBxkHfgfjB0cIqgj/CA4JYwlxCcIJuAlDCWYIMAewBZMErQM0AgABnv9y/ab7M/s8+zz7N/ve+s75ZPhM96H2Kvak9ab0oPJY8HXu+uzz60/rT+tP60/rYuvG6xfsL+ym7N/s3+zy7IwKWQorCigK8wnHCccJwQljCWMJYwlfCSkJLQlqCcoJ8wkrCiYK5QmFCV4JIAn/CP8I/wj/CP8IBQk9CfwI2giSCDcILgjKB28HZgcCB6cGpwanBp0GQwZDBkMGQwZDBkMGQwZDBkMGOAbfBd8F3wXfBd8F1QWHBXsFewV7BXsFewVwBSAFKwWHBd8F4AXlBeQF5AXvBUMGUAanBrQGGAd9B+EHRQibCKsI/wgQCWMJYwlxCbIJMQkYCCwHsgWVBL0DgwIbASsABP75+0n7UftS+1P7Avvv+WX4Wvfm9h32VfVW9D/y9+8X7rzs+Otj60/rT+tU63zr2+sc7FPs3+zf7N/s8uyKCisKKwomCscJxwnECY4JYwljCWAJJwn/CAUJZgmMCZIJ7gnnCYYJXwkhCf8I/wj/CP8I/wj/CAIJHAn5CLIIUwgxCO0HygdpByQHCQfrBqcGpwalBpAGkAaRBooGQwZDBkMGQwZDBkEGKQbfBd8F3wXWBYcFewV7BXsFewV7BXEFHwUXBRgFKwWCBYEFgQWMBd8F6wVDBlAGtAYKByUH4Ac3CEUIqAj/CA0JYwljCWMJYglPCdwIBgjgBrQFlQS3A5MCdQGWAGT+Q/xl+2X7aftp+zj7Fvpu+Fv35/Yi9mf1SfTc8YHvse2r7AbsoutP60/rYOvE6yDsYOzA7Pzs9+zk7ArtWworCikK9QnHCcQJjwljCWAJKwkoCf8I/wgBCSgJKwllCYoJhwlfCR4JwAi/CL8Ivgi9CMEI/wj/CPoIswhTCDII7gfNB4MHJAcLBwsHCQfyBvIG8wbtBqcGpwalBpIGkwaMBkMGQwZDBkEGKgbfBd8F1QV7BXsFewV7BXsFcQUgBRcFFwUXBRgFKQV7BXsFfAWLBesFQwZPBrMGFwd6B98HRAibCKgI/wgMCWAJYgleCVEJ8giACLgH4ga1BYkEawOUAnYBrgD6/q78ift4+3/7fvtV+0P6hvhq9+v2P/as9UD0hPHn7h/tVOzz66PrT+tP61vrrus57PXsX+1b7TLt8OxD7SsKKQr2CccJxQmQCWMJYwleCf8I/wj/CPwIxQjECMkIJwknCSYJIAm/CJsImwibCJsImwidCLwIvAi0CFQIMgjvB84HigdoBwsHCwcLBwsHCwcLBwsHCQf0BvUG7wanBqcGpQaNBkMGQwZDBkEGKwbXBYgFewV7BXsFewVyBSEFFwUXBRcFFwUXBSIFewV7BXsFhgXqBU4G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CgrZCTEJjwh7CFgIJwjlB5EHbwdgBy4H1waBBk8GHAbEBV8F7gR+BOYDUgPuAooCJgLCAYkBVQH6AMsAwgC8ALwAvQDFAPoAiAFMAhYD3wNyBA4FoQUGBmsGnQbVBjcHaAeiBwcINghtCJkIYgg3CMYHNweaBtMFRQXgBHoEFgS1A1MDKQPwAlMCkQEHAWoA3f96/xf/tP5S/u/9hP3o/GL8Yftg+HDzXu+c7Qjt3+y7C7sLsguVC4ALbQtXCz0LCgvZCtYK8woJCyIL8wq/CqcKdgpdCl0KXgpfCl8KYApgCmEKYgpiCjIKuglBCcIIQAgOCA8IIwhVCIgI9wipCQgKFQojCh4K9wl4CdsImwiLCFkIBAigB28Hbwc8B9gGdAZDBg8GqwVHBeMEfwTnA1MD7wKLAicC7QG6AV4BJgEeAfIAywDLAPkAIQFXAfIBuwKDA0wE3wR6BQwGcQbWBgQHOwegBwIIMQg1CGwImgibCJoIYwj/B2QHnAYNBqgFDAV+BBsE8AO4A40DVQO9AjICzwEzAaUAPQDV/3H/Dv+q/hX+hf0c/Yf8hfrs9arw6u0i7efszAv0CyYMLAz6C7cLbgtXCz0LCwvzCggLOgtXCz4LIwsjC/UKwQrBCsIKwgrDCsQKxArFCsYKxgqXCk8KCQp2Cd8IkAhzCHMIhwi5CP4IigkJCioKOwo5CgMKhgkBCd8IvQiLCEoI5weSB28HPQfYBnQGQwYQBqwFSAXkBIAE6ANTA+8CiwJRAh4CwwGKAVYBLwEmAfMA+AAoAV0BuwFUAu4CjQNWBBgFrAUVBnkG3QY9B58H0AcJCGsIlwiZCJsI0QjICJsILQicBwIHcQbWBUYF4wSCBFYEHwT3A8ADWQPyAo8C+AFuAdIARADb/3L/D/+r/hb+j/0s/ez7AfhY8ubuse0c7Q4McgyrDKsMfwwbDLgLbgtXCz4LIAs5C1cLVwtXC1cLVws/CyQLJQsmCw4L8wrzCvMK8wrzCvMK3gqtCnsKIQqoCUUJ9QjXCNgI6wgBCV8J8glCCmgKcQo9Cq0JQgkhCe8IvghqCAUIoQdvBz0H2QZ1BkMGEQatBUkF5ASABBEEogMXA4wCWwIoAu0BuwGKAYIBVwEnASgBWwG5AR4CiQL0AowDVATtBIUFFAZ4BtwGQAekBwUINQhtCJsImwibCNEI/gjICGQIAQhnB9YGOwarBUkFHQXnBL0EuwSGBO4DXwP8ApkCMQKXAQYBbADj/4D/Hf+6/lf+9P3v/Iv5I/Qm8Ejude2GDNYMDg0PDdEMVwzzC44LVwtXC1cLVwtXC1cLVwtXC1cLVwtXC1cLVwtBCycLDwvzCvMK8wrzCvMK3wqtCnsKNgruCaoJWgk8CTwJPQlbCdMJWAqnCs4KoAoMCqYJdglDCRMJrwhMCOgHkwc+B9oGdgZDBhEGrQVJBeUEgQQdBLkDSgPcAoICKAL3Ae4BuwGTAYsBgwGEAbgB8AErAo8C8wKLAyUEvARQBegFRwZ/BuMGeAcICDcIOghuCJsImwjQCMoInAibCGUIAQhoB6IGEgbmBbAFhAWFBVAFIAW0BCcExANhA8cCMgKYAQ4BqwBIAOX/gv8g/73+8v2g+/v2JvIU76zt9wwoDUsNOg3vDG4M8wuiC4ILbwtXC1cLVwtXC1cLVwtXC1cLVwtXC1cLVwtXC0ELKAspCxAL8wrzCvMK3wrICpoKZgpTCvQJnwmgCYQJgQnjCVoKvgrzCuIKcQoKCtoJhgkzCc8IawgHCKIHYQciB78GaAYSBq4FSgXmBKcEawTgA1UD8QKNAikC9wH3Ae4B5gG8AZMBvgHwASMCVAKOAvICXAPzA4gEHwW0BegFSwbbBkMHqQcKCDcIbAibCJsInAicCJsImwhmCAIInwc7B9kGrQZ5BkwGSgYSBq8FSwXoBIQEIQSHA8UCMwLLAWgBBAGhAEUA6P+F//P+lf0Q+tv0T/Ah7icNSw06DQkN5wyjDB4M5QvTC6ILcAtXC1cLVwtXC1cLVwtXC1cLVwtXC1cLVwtXC1cLVwtCCyoLEQvzCvMK8wrgCskKygqKCiQK6Am1CbMJ9glaCqAK7wo0C/YKkQo/CtsJeAkUCbEITQjqB5QHPwfbBncGNgb5BZYFMgXaBIIEEwR+A/ICtQJ6AkgCIAL3AfcB7wHnAe8BIgJUAocC5AIdA1YDwANWBOsEVAWzBRcGfgYRB6MH1gcJCDkIOwhtCJsImwibCJsIZgg3CAMIoQdzB3IHPQcPB9oGdwYQBqkFRQXhBH0E4wNRA7wCMALMAW8BEgHmALAATQDr//T+cvyy9yDy1+5LDTsNCg3nDOcMvQxqDDcMBwzUC6MLcAtXC1cLVwtXC1cLVwtXC1cLVwtXC1cLVwtXC1cLVwtXC0MLKwsrCywLEwvzCvMK4QqeCjoKBArpCfUJWQqtCg4LVwtHCwcLowpfCiAKvgk6CZEICAikB2IHJAfABmoGEwbTBZcFMwXQBEcEsANBA+gCjgJbAlICIQL3AfcB9wEhAlMChgLjAkgDegOtA+UDIwSMBO8EUwW2BRkGsAZEB6UH1gcJCDcIOQg6CDkIbAibCGcINwg4CDkIBQjWB6IHcQc6B9YGPQaqBUYF4gR+BOkDVgPtAo8CNwIPAuEBtAF5ARYBswAiAGP+AvqS81jvOw0LDecM5wzWDKUMgwxrDDgMBwzUC6MLhAtxC1cLVwtXC1cLVwtXC1cLVwtXC1cLVwtXC1cLVwtXC1cLVwtXC0QLLQsuCy4LAgufCk0KGgozCpgK/ApEC1cLVwtHCwgL0gqlCkEKrwnHCAgIpAdvB0AH3AabBl4GBgawBUsF5wRTBLsDVwPzArUChQJbAlICSQJKAksCUwJbAowC8AJ/A94DEAREBEoEgQTlBBwFUQXjBXkG4AZDB6QH1QcICDcINwg3CDgIawibCJsInAidCGkIOAgDCKEHPQfXBj4GqgVGBeIEgwQeBIYD+ALKAtEC1wLYAqQCQQLeAXsBEAHe/wH8C/XN7yIN5wznDOcMvgyDDIMMgwxrDDgM9Qu7C7sLkQtXC1cLVwtXC1cLVwtXC1cLVwtXC1cLVwtXC1cLVwtXC1cLVwtXC1cLVwtXC0UL6ApiCisKWAq8CgMLNAt0C5gLmQtsCxgL5AqmChQKHwkvCKUHbwdBB/4GzgZ4BhQG0wV0BegEVQS8A30DQwPpArYCrAKGAlsCWwJbAlsChAK3AhkDsQMWBEkEegSoBK4E5AQXBUgFsQUYBqoGDgdCB6MH1QcHCDcINwg3CGoImwjOCAAJAAnPCGwIBwjVB2wH1wZCBrEFTgXqBLcETwTAA10DLgNjA5MDlANfAwMDpwI8ApwBnwDY/bn3WPEyDf4M5wzXDKcMgwyDDIMMgwxaDAgM1Qu7C6QLcgtXC1cLVwtXC1cLVwtXC1cLVwtXC1cLVwtXC1cLVwtXC1cLVwtXC1cLVws9C90KYworClcKuwoPC0MLhAu7C7sLrAuLC1wLCgt6CoUJZgilB28HQQfqBrUGeQYVBrwFWgXpBHoECgSxA1gDGQPpAr8CtgKtAq4CrgKvArcC6AJMA+EDcgTRBAUFDAUNBT4FcgV3BawFEAZ4BtsGDgdBB6MH1QcGCDcIaAjMCP4IMQljCWQJZAn+CGgIBAhtB9gGdAYQBqwFRwXoBIgEJQTGA5wDzAP3A/cDygObA2EDyAIBAgQBif60+DTySw0jDecMvwyDDIMMgwyDDIMMWwwfDPYLuwu7C5ILVwtXC1cLVwtrC4kLiQuKC3ULVwtXC1cLVwtXC1cLVwtXC1cLVwtXC1cLLAvICmQKKwpyCvkKQgtXC4MLuwvYC/0L4AutC28L3wrqCb8IzQdvB0IH3gaGBlEGFQaxBU0F6QSoBEsEvQN9A04DGgMQA+oCvwK/Ar8CvwLnAhsDewM8BNUEOgVvBXAFcAV2BacF1gXbBQ8GdAaqBtsGPAdxB6IHBAg3CGgIzAj/CDEJYwmVCZUJAAlqCAUIcAfdBnoGFgazBU8FHwXtBIkEWQRZBFoEWwRbBFwEMATMAy4DZgJqAa3+1vic8ksNMw3+DM8MmwyDDIMMgwyDDFsMHwz3C7sLuwulC3MLVwtqC4cLnQu7C7sLuwunC4sLdgtXC1cLVwtXC1cLVwtXC1cLVwtXCywLrwpBCkUKpAo5C7IL1wvnC/wLDAwfDBEM4QutC0QLMQreCP4HlwdCB94GegZDBhYGsgVOBQwF3QR7BAwEsgN+A3MDTwMaAxEDEQMSAxMDGwNLA64DSQQLBZ0F0wXUBdQF1QUFBjoGOwY/BnMGpwbXBg0HPgefBwQINwhoCMwI/wgwCWMJlQmWCTQJnwgJCKUHQAfZBnUGFAa0BYMFUQXuBL0EvQS+BL8EvwTABMAEWgSTA8MCwAF3/1P65vNiDUsNJQ3YDKgMgwyDDIMMcwxCDB8MCQzWC7sLuwumC4YLrwvrC+wL7QvtC+4L7gvvC8cLdgtXC1cLVwtXC1cLVwtXC1cLVwstC58KKwpVCtMKhgslDF8MXwxEDB8MHwwfDPQLuwtkC2MKCAnsB2AH+wa2BnsGQwYXBrMFTgUXBeoEhgQiBOEDsgOHA34DTwMjAyMDIwMjA0oDfwO1A0cE5wR7Bd8FCAY4BmMGmAaeBp8GnwbPBgQHCAc4B20HnwcDCDcIZwjLCC8JYwmUCccJyAmWCQIJbAgGCHMH3wZ7BkoGGAbnBbYFUgUhBSEFIgUiBSMFJAUeBbEE6QPuAsoBFQAS/MD1cg09DQ0NwQyDDIMMgwyDDF0MHwwfDB8M+Au7C7sLuwvNCxIMTwxQDFAMUQxSDFIMPgwMDMgLjQuNC3gLVwtXC1cLVwtXC1cLLgugCkQKqwpeCw0MbgyDDIMMdAxgDEUMHwwRDOILgwuaChsJ4QdEB+AGiAZSBkMGFwbUBZsFQgUNBdQEcQQ6BA4E1wOzA34DdQN1A3YDdgN+A60D4wMfBLIESwWwBQ0GbAbLBgEHAgcDBy4HZAdoB2kHbAecB9EHAgg3CGcIywgvCZMJxwn3CfwJmQk1CaEICginB0MH4waxBn0GRwYWBrcFhAWFBYAFewV7BXsFQgWsBOMD6ALuAY4AYv3x9z0NDg3ZDKkMgwyDDIMMcwxDDB8MHwwfDAoM1wu7C80L/gtGDIMMgwyDDIMMgwyDDHAMUwwsDPEL3AupC3gLVwtXC1cLVwtXCxYLfgpUCvoKzQtIDIMMgwyDDIMMgwxZDB8MHwwRDLgLywpjCQsIRAfgBnwGQwZDBjgGCQa0BXEFQgXrBKkEewQjBMgDkgOHA4cDhwOHA6wD2wPiA+sDGASCBBQF0AVlBskGLgdlB2YHZgeVB8wHzAfNB80H0AcACDUINwhmCMoILgmSCfYJKwosCv0JmgkICXEICwioB3UHRQfhBn4GRwYXBuQF3wWuBXsFewV1BRIFewSsA7ECtgFfACj+GPoPDecMwgyDDIMMgwyDDF4MHwwfDB8MHwwfDPkLuwvhCx8MRQxxDFIMUgxRDGQMgwyDDIMMcQxADA0M3AupC3kLVwtXC1cLVwsHC38KkApFCyEMbAyDDIMMgwyDDIMMWgwfDB8MHwzMC/cKyglkCG4H4QZ9BkMGQwZDBhgGtAV7BVAFDQUBBdYEUQTiA9cD2APYA9kD2gPiA+sD6wMRBG0E0gQ8BdQFcAbUBjgHmAfKB8oHzwfTB9MH0wfTB/8HNQg3CGQImgjJCC0Jkgn2CVoKjwphCv4JmwkICXAIDAjWB6YHRgfiBn8GRwYTBt8FrwV2BW8FPgXZBEQEUQNdAmMBNwC4/vj75wznDMMMgwyDDIMMgwxfDB8MHwwfDB8MHwz6C7sL4AsfDDMMQAwfDB8MHwwyDFAMYwyDDIMMcQxADPgLuwuUC1cLVwtACwYLwQqPCs4KjwtHDIMMgwyDDIMMgwyDDHUMRgwfDB8M6QtKCzAKrQiAB+IGmwZtBkMGQwYZBtUFpwVxBUMFFwXsBH8EGATrA+sD6wPrA+sD6wPrAxAERwR7BN8EaQUEBpYGLAdpB5sH0wfTB/wHLwgwCDEIMQg0CDcIYwiZCMcI/ghaCfQJKwpZCo8KjwpiCv8JbQnUCHEIDQjWB6cHRwfkBnwGEwbfBa8FSwURBdsEdgTnAyYDXgJlATkAFf82/ecM5wzRDKkMnAyDDHUMRQwfDB8MHwwfDB8M+wu7C88LAgwfDB8MHwwfDB8MHwwfDDEMYwyDDIMMXQwODN0LlQtXC0EL9wqSCmsKvQpVCwcMawyDDIMMgwyDDIMMgwyDDHYMRwwfDPcLagtRCt0IyAcpB9EGfgZDBkMGOAYLBtUFpwVxBUQFDgXYBHQEOwQZBOsD6wPrAw4EPwRGBE8EegTeBEgF2QV0BgUHbwdzB6AH0wf/BzcINwg3CGEIlgiWCJkIxgj9CCsJjwn0CSsKWQqPCo8KjwphCtAJOQnTCG0ICQjTB6QHQAexBh0G5AWrBUEF3AR3BBkEtQMgA18CZwE7AD//xv0="}, raw=atob(e.h), q=new Float32Array(e.cols*e.rows);
 for(let j=0;j<e.rows;j++)for(let i=0;i<e.cols;i++){
  const k=j*e.cols+i,b=raw.charCodeAt(2*k)|(raw.charCodeAt(2*k+1)<<8),x=e.x0+i*e.step,z=e.z0+j*e.step;
  const u=Math.min(1,Math.min(x-e.x0,e.x1-x,z-e.z0,e.z1-z)/30);
  const old=baseHeight(x,z);q[k]=old+u*u*(3-2*u)*((b<<16>>16)/100-old);
 }
 const contains=(x,z)=>x>e.x0&&x<e.x1&&z>e.z0&&z<e.z1;
 const get=(x,z,base)=>{
  if(!contains(x,z))return base;
  const u=(x-e.x0)/e.step,v=(z-e.z0)/e.step,i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j,k=j*e.cols+i;
  const a=q[k],b=q[k+e.cols],c=q[k+e.cols+1],d=q[k+1];
  return f+g<1?a+(d-a)*f+(b-a)*g:c+(b-c)*(1-f)+(d-c)*(1-g);
 };
 return {contains,get,bounds:[e.x0,e.z0,e.x1,e.z1]};
})();

/* Local breaks following the actual retaining-wall path at Fundición and the
 mapped low fence/upper walkway along the service courtyard, never random cliffs.
 The IGN grid is the base. Narrow transition widths are interpreted from aerials. */
const breaks=[];
function terrainEdge(a,b,high,cut,reach,onset=0){
 const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);
 if(L<.3)return;
 breaks.push({a,b,dx:dx/L,dz:dz/L,L,high,cut,reach,onset,left:Math.min(a[0],b[0])-reach,right:Math.max(a[0],b[0])+reach,top:Math.min(a[1],b[1])-reach,bottom:Math.max(a[1],b[1])+reach});
}
const funda=D.interchange.retaining;
terrainEdge(funda[0],funda[1],1,1.42,5.6);
terrainEdge(funda[1],funda[2],1,1.18,4.0);
terrainEdge(funda[2],funda[3],1,1.42,5.1);
function terrainBreak(x,z){
 let delta=0;
 for(const e of breaks){
  if(x<e.left||x>e.right||z<e.top||z>e.bottom)continue;
  const u=(x-e.a[0])*e.dx+(z-e.a[1])*e.dz,v=((z-e.a[1])*e.dx-(x-e.a[0])*e.dz)*e.high;
  if(u<-.50||u>e.L+.50||Math.abs(v)>e.reach)continue;
  const end=Math.min(1,(u+.5)/1.52,(e.L+.50-u)/1.52), rel=Math.min(1,Math.abs(v)/.32),fall=1-Math.max(0,(Math.abs(v)-.32)/(e.reach-.32));
  const amount=e.cut*.5*Math.sign(v)*rel*fall*end;
  if(Math.abs(amount)>Math.abs(delta))delta=amount;
 }
 return delta;
}
const sportGrades=(D.sportGrades||[]).map(([id,q,y,margin])=>({id,q,y,margin,left:Math.min(...q.map(a=>a[0]))-margin,right:Math.max(...q.map(a=>a[0]))+margin,top:Math.min(...q.map(a=>a[1]))-margin,bottom:Math.max(...q.map(a=>a[1]))+margin}));
function sportGrade(x,z){
 let amount=0;
 for(const p of sportGrades){
  if(x<p.left||x>p.right||z<p.top||z>p.bottom)continue;
  let isInside=false,min=10000;
  for(let i=0,j=p.q.length-1;i<p.q.length;j=i++){
   const [a,b]=p.q[j],[c,d]=p.q[i];
   if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)isInside=!isInside;
   const dx=c-a,dz=d-b,t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)));
   const rr=(x-a-t*dx)**2+(z-b-t*dz)**2;if(rr<min)min=rr;
  }
  if(isInside)return p.y-baseHeight(x,z);
  if(min<p.margin*p.margin){
   const f=Math.max(0,(1-Math.sqrt(min)/p.margin))**1.65,val=(p.y-baseHeight(x,z))*f;
   if(Math.abs(val)>Math.abs(amount))amount=val;
  }
 }
 return amount;
}

/* Broad IGN hill and local terraces resolved separately.
   IGN MDT: crest ~643m, visible immediate foot ~638m, ornamental pond ~627m.
   Face heights and small ramp shapes are informed estimates, not engineering plans. */
const zigurat=(()=>{
 const center=[1712.1,4.85],top=642.90-H.origin,mid=640.68-H.origin;
 const foot=637.80-H.origin,angle=.34,c=Math.cos(angle),s=Math.sin(angle);
 const shape=(x,z)=>{let a=x-center[0],b=z-center[1];const u=(a*c+b*s)*1.035,v=(-a*s+b*c)*.95;return {r:Math.hypot(u,v),p:Math.atan2(v,u)};};
 const radius=(i,a)=>i===0?12.03+Math.cos(a+.52)*.58:22.45+Math.cos(a+.1)*1.12;
 const delta=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
 const gate=(i,a)=>1-Math.min(1,Math.max(0,(delta(a,i===0?2.54:-.52)-.13)/.54));
 function pt(r,a){const u=Math.cos(a)*r/1.035,v=Math.sin(a)*r/.95;return [center[0]+u*c-v*s,center[1]+u*s+v*c];}
 function height(x,z,base){
  if(x<1676||x>1748||z<-33||z>45)return base;
  const {p,r}=shape(x,z);if(r>35.0)return base;
  const a=radius(0,p),b=radius(1,p),g=gate(0,p),j=gate(1,p);
  const clip=(x)=>Math.max(0,Math.min(1,x)),S=x=>{x=clip(x);return x*x*(3-2*x);};
  const u=S((a+(.21+2.10*g)-r)/(.42+4.20*g)),v=S((b+(.25+2.64*j)-r)/(.50+5.28*j));
  const pad=foot+(mid-foot)*v+(top-mid)*u;
  const f=S((35-r)/10.5);
  return base+(pad-base)*f;
 }
 function blocked(x,z){
  if(x<1684||x>1740||z<-24||z>37)return false;
  const {p,r}=shape(x,z);
  return [0,1].some(i=>Math.abs(radius(i,p)-r)<.19&&gate(i,p)<.36);
 }
 return {center,top,mid,foot,shape,radius,gate,pt,height,blocked};
})();

const heightAt=(x,z)=>zigurat.height(x,z,cristoRelief.get(x,z,baseHeight(x,z))+terrainBreak(x,z)+sportGrade(x,z));
/* Urban curb profile: explicit mapped sidewalks plus parallel mapped pedestrian lines.
   A width/15cm curb is an interpretation, not surveyed engineering. */
const curbGrid=(()=>{
 const map=new Map(),roads=new Map(),crossMap=new Map(),cell=16;
 const lists=[], explicit=D.coreDetails.sidewalks||[];
 const supported=new Set(['residential','tertiary','secondary','unclassified','living_street','primary']);
 const city=D.bounds;
 const key=(x,z)=>Math.floor(x/cell)+':'+Math.floor(z/cell);
 function index(store,a,b,width,val){
  for(let j=Math.floor((Math.min(a[0],b[0])-width)/cell);j<=Math.floor((Math.max(a[0],b[0])+width)/cell);j++)
   for(let k=Math.floor((Math.min(a[1],b[1])-width)/cell);k<=Math.floor((Math.max(a[1],b[1])+width)/cell);k++){
    const n=j+':'+k,arr=store.get(n)||[];arr.push(val);store.set(n,arr);
   }
 }
 function hit(a,x,z){const [A,B,C,D,L]=a,f=Math.max(0,Math.min(1,((x-A)*C+(z-B)*D)/L));return Math.hypot(x-A-C*f,z-B-D*f);}
 function seg(a,b,w){const dx=b[0]-a[0],dz=b[1]-a[1];return [a[0],a[1],dx,dz,dx*dx+dz*dz,w];}
 function add(row){
  const [q,s,w,derived]=row;lists.push(row);
  for(let i=1;i<q.length;i++){const a=q[i-1],b=q[i],v=seg(a,b,w*.5);if(v[4]>.03)index(map,a,b,w*.52,v);}
 }
 for(const [q,s,t] of explicit)add([q,s,t==='yes'?2.30:1.55,false]);
 const inferredCross=[];
 for(const [q,w,t] of D.r){
  if(!supported.has(t)&&t!=='service')continue;
  for(let i=1;i<q.length;i++){
   const a=q[i-1],b=q[i],v=seg(a,b,w*.5);
   if(v[4]>.05)index(roads,a,b,Math.max(9,w*.5+4),v);
  }
 }
 for(const [q,w,t] of D.r){
  if(t!=='footway'||q.length<2)continue;
  let chain=[];
  const flush=()=>{if(chain.length>=2)add([chain,'paving_stones',1.64,true]);chain=[];};
  for(let i=1;i<q.length;i++){
   const a=q[i-1],b=q[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);
   if(L<.70||L>165){flush();continue;}
   const leg=Math.ceil(L/4.2),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
   for(let j=0;j<leg;j++){
    const u=j/leg,v=(j+1)/leg,from=[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u],to=[a[0]+(b[0]-a[0])*v,a[1]+(b[1]-a[1])*v],
          x=(from[0]+to[0])*.5,z=(from[1]+to[1])*.5;
    if(x<city[0]+1||x>city[2]-1||z<city[1]+1||z>city[3]-1){flush();continue;}
    const r=roads.get(key(x,z))||[];
    const corridor=r.filter(t=>hit(t,x,z)<t[5]+2.7&&hit(t,x,z)>Math.max(1.42,t[5]-.25)&&
       Math.abs((dx*t[2]+dz*t[3])/Math.sqrt(t[4]))>.86);
    const crowded=r.some(t=>hit(t,x,z)<t[5]-.27&&Math.abs((dx*t[2]+dz*t[3])/Math.sqrt(t[4]))<.68);
    if(crowded){inferredCross.push([x,z]);flush();continue;}
    if(!corridor.length||(map.get(key(x,z))||[]).some(t=>hit(t,x,z)<t[5]+.22)){flush();continue;}
    if(chain.length===0)chain=[from,to];
    else if(Math.hypot(chain.at(-1)[0]-from[0],chain.at(-1)[1]-from[1])<.05)chain.push(to);
    else{flush();chain=[from,to];}
   }
  }
  flush();
 }
 const crossings=[...(D.coreDetails.crossings||[]).flatMap(q=>[q[0],q.at(-1)]),...inferredCross];
 for(const p of crossings)index(crossMap,p,p,2.4,p);
 function heightNearCrossing(x,z){
  let b=.152;
  for(const [a,c] of crossMap.get(key(x,z))||[]){
   const r=Math.hypot(x-a,z-c);b=Math.min(b,.025+.127*Math.max(0,Math.min(1,(r-.70)/1.44)));
  }
  return b;
 }
 function carriageway(x,z,dx=0,dz=0){
  const L=Math.hypot(dx,dz);
  return (roads.get(key(x,z))||[]).some(t=>hit(t,x,z)<t[5]-.24&&
   (L<.001||Math.abs((dx*t[2]+dz*t[3])/(L*Math.sqrt(t[4])))<.74));
 }
 function rise(x,z){
  if(carriageway(x,z))return 0;
  const list=map.get(key(x,z));
  if(!list?.length)return 0;
  if(!list.some(t=>hit(t,x,z)<t[5]-.035))return 0;
  return heightNearCrossing(x,z);
 }
 return {rise,carriageway,heightNearCrossing,lists,count:map.size,explicit:explicit.length,derived:lists.length-explicit.length,lowered:crossings.length};
})();

/* Avenida de Covibar → Clarín. OSM w367909247; five flights as documented
   by the municipality. Rise/tread dimensions below are game estimates. */
const clarinSteps=(()=>{
 const n=EXPANSION.rTags.findIndex(t=>t[0]==='367909247'),axis=n<0?[]:EXPANSION.r[n][0];
 if(axis.length!==13)return {at:()=>null,near:()=>false,polys:[],axis};
 const lo=heightAt(...axis[0])+.055,hi=heightAt(...axis.at(-1))+.055;
 const levels=[0,.012,.175,.175,.34,.34,.55,.55,.765,.765,.99,.99,1].map(t=>lo+(hi-lo)*t);
 const flights=new Set([1,3,5,7,9]),width=1.42,half=width*.5,polys=[],surfaces=[],body=[],nosing=[];
 const normal=(a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);return [-dz/L,dx/L];};
 const normals=axis.map((p,i)=>{
  const a=i?normal(axis[i-1],p):normal(p,axis[i+1]),b=i<axis.length-1?normal(p,axis[i+1]):a;
  const d=Math.max(1.05,1+a[0]*b[0]+a[1]*b[1]);return [(a[0]+b[0])/d,(a[1]+b[1])/d];
 });
 const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
 const rail=[];
 let steps=0,maxRise=0;
 function quad(arr,a,b,c,d){arr.push(...a,...b,...c,...a,...c,...d);}
 for(let k=0;k<axis.length-1;k++){
  const a=axis[k],b=axis[k+1],y0=levels[k],y1=levels[k+1],flight=flights.has(k);
  const K=flight?Math.ceil(Math.abs(y1-y0)/.157):Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.7);
  const edge=(t,w)=>{const [x,z]=mix(a,b,t),[nx,nz]=mix(normals[k],normals[k+1],t);return [x+w*nx,z+w*nz];};
  const elev=(p,y)=>[p[0],y,p[1]];
  polys.push([edge(0,-half+.025),edge(1,-half+.025),edge(1,half-.025),edge(0,half-.025)]);
  for(let i=0;i<K;i++){
   const t=i/K,u=(i+1)/K,h0=y0+(y1-y0)*t,h1=y0+(y1-y0)*u,s=flight?h1:h0;
   const A=edge(t,-half),B=edge(u,-half),C=edge(u,half),D=edge(t,half);
   const p=elev(A,s),q=elev(B,h1),r=elev(C,h1),v=elev(D,s);
   surfaces.push([p,q,r],[p,r,v]);quad(body,p,q,r,v);
   if(flight){
    quad(body,p,v,elev(D,h0),elev(A,h0));steps++;maxRise=Math.max(maxRise,h1-h0);
    const e=t+Math.min((u-t)*.24,.018);
    quad(nosing,elev(A,s+.004),elev(edge(e,-half),s+.004),elev(edge(e,half),s+.004),elev(D,s+.004));
   }
   for(const [U,V] of [[p,q],[v,r]]){
    const base=([x,y,z])=>[x,Math.min(y-.09,heightAt(x,z)-.35),z];
    quad(body,U,V,base(V),base(U));
   }
  }
  if(k>0&&k<axis.length-2)for(const o of [-half+.055,half-.055]){
   const A=elev(edge(0,o),y0+.93),B=elev(edge(1,o),y1+.93);rail.push([A,B],[A,elev(edge(0,o),y0)]);
  }
 }
 for(const [name,v,color] of [['Clarín escalones',body,0x985e53],['Clarín cantos',nosing,0xb48474]]){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();
  const m=new T.Mesh(g,new T.MeshStandardMaterial({color,roughness:.89,side:T.DoubleSide}));m.name=name;m.receiveShadow=true;scene.add(m);
 }
 if(rail.length){
  const m=new T.InstancedMesh(new T.CylinderGeometry(.025,.025,1,6),mat(0x454947),rail.length),dummy=new T.Object3D();
  const up=new T.Vector3(0,1,0);
  rail.forEach(([a,b],i)=>{const A=new T.Vector3(...a),d=new T.Vector3(...b).sub(A);
    dummy.position.copy(A).addScaledVector(d,.5);dummy.quaternion.setFromUnitVectors(up,d.clone().normalize());dummy.scale.set(1,d.length(),1);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);
  });m.name='Clarín barandillas';scene.add(m);
 }
 const bounds=(x,z)=>x> -471&&x< -451&&z> -690&&z< -667;
 function at(x,z){
  if(!bounds(x,z))return null;
  let y=null;
  for(const [a,b,c] of surfaces){
   const x0=x-a[0],z0=z-a[2],ux=b[0]-a[0],uz=b[2]-a[2],vx=c[0]-a[0],vz=c[2]-a[2],d=ux*vz-uz*vx;
   if(Math.abs(d)<1e-8)continue;
   const u=(x0*vz-z0*vx)/d,v=(ux*z0-uz*x0)/d;
   if(u>=-1e-5&&v>=-1e-5&&u+v<=1.00001){const Y=a[1]+u*(b[1]-a[1])+v*(c[1]-a[1]);y=y===null?Y:Math.max(Y,y);}
  }
  return y;
 }
 function near(x,z,margin=0){
  if(!bounds(x,z))return false;
  return at(x,z)!==null||margin>0&&[[margin,0],[-margin,0],[0,margin],[0,-margin]].some(([u,v])=>at(x+u,z+v)!==null);
 }
 return {at,near,polys,axis,steps,maxRise,levels,flights:flights.size,width};
})();

/* Local terrain model, layered on top of the IGN five-metre grid. */
const coreFeatures=D.coreDetails;
const hallLine=coreFeatures.hallBridge;
const hallStart=hallLine[0],mappedEnd=hallLine.at(-1);
const hallOutline=D.b.find(b=>b[2]==='hall')[0];
const ray=[mappedEnd[0]-hallStart[0],mappedEnd[1]-hallStart[1]];
const cross=(a,b)=>a[0]*b[1]-a[1]*b[0];
let rearThreshold={t:1,index:-1,u:0};
hallOutline.forEach((a,i)=>{const b=hallOutline[(i+1)%hallOutline.length],s=[b[0]-a[0],b[1]-a[1]],rel=[a[0]-hallStart[0],a[1]-hallStart[1]],div=cross(ray,s);
 if(Math.abs(div)<1e-8)return;
 const t=cross(rel,s)/div,u=cross(rel,ray)/div;
 if(t>0&&t<rearThreshold.t&&u>0&&u<1)rearThreshold={t,index:i,u};
});
const hallThreshold=hallStart.map((v,i)=>v+ray[i]*rearThreshold.t);
const hallEnd=[...mappedEnd];
const hallDX=hallEnd[0]-hallStart[0],hallDZ=hallEnd[1]-hallStart[1],hallLength=Math.hypot(hallDX,hallDZ);
function hallMetric(x,z){
 const t=((x-hallStart[0])*hallDX+(z-hallStart[1])*hallDZ)/(hallLength*hallLength);
 return {t,side:((z-hallStart[1])*hallDX-(x-hallStart[0])*hallDZ)/hallLength};
}
function coreCut(x,z){
 if(x<-66||x>-32||z<47||z>78)return 0;
 const {t,side}=hallMetric(x,z);
 if(t<.025||t>.71||Math.abs(side)>6.8)return 0;
 const u=Math.sin(Math.PI*(t-.025)/.685), lateral=1-Math.min(1,(Math.abs(side)/6.8)**3.0);
 return -2.70*u*lateral;
}
// Update the same grid sampled by collision and rendering in the small southern cut.
for(let z=Math.max(0,Math.floor((46-H.z0)/H.step));z<=Math.min(H.rows-1,Math.ceil((79-H.z0)/H.step));z++)
 for(let x=Math.max(0,Math.floor((-67-H.x0)/H.step));x<=Math.min(H.cols-1,Math.ceil((-30-H.x0)/H.step));x++)
  H.data[z*H.cols+x]+=Math.round(100*coreCut(H.x0+x*H.step,H.z0+z*H.step));
// Low landscaped berms distinguish the public park and road. Heights are interpreted.
for(const [x,z,rx,rz,h] of D.eco?.hills||[]){
 for(let iz=Math.max(0,Math.floor((z-rz-H.z0)/H.step));iz<=Math.min(H.rows-1,Math.ceil((z+rz-H.z0)/H.step));iz++)
 for(let ix=Math.max(0,Math.floor((x-rx-H.x0)/H.step));ix<=Math.min(H.cols-1,Math.ceil((x+rx-H.x0)/H.step));ix++){
  const u=(H.x0+ix*H.step-x)/rx,v=(H.z0+iz*H.step-z)/rz,d=u*u+v*v;
  if(d<1)H.data[iz*H.cols+ix]+=Math.round(100*h*Math.pow(1-d,1.9));
 }
}
const fundLow=[[10.4,-160.9],[16.4,-160.1],[23.6,-157.9],[31.7,-154.74],[38.3,-150.7]];
const fundHigh=[[11.4,-157.1],[16.1,-156.95],[22.75,-153.78],[29.87,-149.58],[35.8,-145.9]];
const fundN=9,fundY=4.18,fundStart=3.00;
const fundDeck=[[-17.9,-129.3],[-13.7,-142.65],[-8.23,-149.93],[.9,-156.18],[6.62,-159.02],...fundHigh,[43.28,-137.4],[47.7,-126.25],[42.28,-107.48],[-2.08,-129.92]];
// The west edge of the forecourt is a graded apron, not a retaining wall across the street.
function fundDeckSurface(x,z){
 const ground=heightAt(x,z)+.017;
 if(x>=11)return Math.max(fundY,ground);
 let d=99;
 for(let i=1;i<5;i++){
  const a=fundDeck[i-1],b=fundDeck[i],dx=b[0]-a[0],dz=b[1]-a[1];
  const k=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));
  d=Math.min(d,Math.hypot(x-a[0]-k*dx,z-a[1]-k*dz));
 }
 const u=Math.max(Math.min(1,d/5.5),Math.max(0,Math.min(1,(x-6)/5)));
 return ground+(Math.max(ground,fundY)-ground)*u*u*(3-2*u);
}
function fundInside(x,z,q){
 let yes=false;for(let i=0,j=q.length-1;i<q.length;j=i++){const a=q[i],b=q[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])yes=!yes;}return yes;
}
const fundMix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const fundStepOutline=[...fundLow,...fundHigh.slice().reverse()];
// A short landing reconciles the stair datum with the surveyed terrain.
 // The same triangles provide the rendered pavement and the walking surface.
 const fundLanding=(()=>{
  const outer=fundLow.map((p,i)=>{
   const q=fundHigh[i],d=projected(p,q);
   return fundMix(p,q,-1.37/d);
  }),tri=[];
  const point=(k,i,t)=>{
   const [x,z]=fundMix(fundMix(fundLow[i],fundLow[i+1],k),fundMix(outer[i],outer[i+1],k),t);
   const ground=heightAt(x,z)+.043;
   return [x,fundStart+(ground-fundStart)*t*t*(3-2*t),z];
  };
  for(let i=0;i<fundLow.length-1;i++){
   const m=Math.ceil(projected(fundLow[i],fundLow[i+1])/.65),n=5;
   for(let j=0;j<m;j++)for(let k=0;k<n;k++){
    const a=point(j/m,i,k/n),b=point((j+1)/m,i,k/n),c=point((j+1)/m,i,(k+1)/n),d=point(j/m,i,(k+1)/n);
    tri.push([a,b,c],[a,c,d]);
   }
  }
  function at(x,z){
   if(x<8||x>42||z<-164||z>-148)return null;
   for(const [a,b,c] of tri){
    if(x<Math.min(a[0],b[0],c[0])||x>Math.max(a[0],b[0],c[0])||z<Math.min(a[2],b[2],c[2])||z>Math.max(a[2],b[2],c[2]))continue;
    const P=b[0]-a[0],Q=b[2]-a[2],R=c[0]-a[0],S=c[2]-a[2],D=P*S-Q*R;
    const u=((x-a[0])*S-(z-a[2])*R)/D,w=((z-a[2])*P-(x-a[0])*Q)/D;
    if(u>=-1e-5&&w>=-1e-5&&u+w<=1.00001)return a[1]+u*(b[1]-a[1])+w*(c[1]-a[1]);
   }return null;
  }
  return {tri,at};
 })();
function noCarStair(x,z,margin=.0){
 if(clarinSteps.near(x,z,margin))return true;
 if(x<8-margin||x>40+margin||z<-163-margin||z>-144+margin)return false;
 if(fundInside(x,z,fundStepOutline))return true;
 if(margin<=0)return false;
 for(let i=0;i<fundStepOutline.length;i++){
  const [a,b]=fundStepOutline[i],[c,d]=fundStepOutline[(i+1)%fundStepOutline.length],dx=c-a,dz=d-b;
  const u=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)));
  if(Math.hypot(x-a-dx*u,z-b-dz*u)<margin)return true;
 }
 return false;
}
function fundLevel(x,z,layer,currentY,radius){
 if(x<-23||x>51||z<-164||z>-105||radius>=.55)return null;
 for(let j=0;j<fundN;j++){
  const t0=j/fundN,t1=(j+1)/fundN,lo=fundLow.map((p,i)=>fundMix(p,fundHigh[i],t0)),hi=fundLow.map((p,i)=>fundMix(p,fundHigh[i],t1));
  if(fundInside(x,z,[...lo,...hi.reverse()])){
   const yy=fundStart+(fundY-fundStart)*(j+1)/fundN;
   if(Math.abs(currentY-yy)<.52)return {layer:'hallNorth',y:yy,hit:null};
  }
 }
 if(fundInside(x,z,fundDeck)){
  const y=fundDeckSurface(x,z);
  if(Math.abs(currentY-y)<.47)return {layer:'ground',y,hit:null};
 }
 const landing=fundLanding.at(x,z);
 if(landing!==null&&Math.abs(currentY-landing)<.32)return {layer:'ground',y:landing,hit:null};
 if(layer==='hallNorth'&&Math.abs(currentY-heightAt(x,z))<.32)return {layer:'ground',y:heightAt(x,z),hit:null};
 return null;
}
const rampPoints=coreFeatures.hallRamp.slice().reverse();
const rampSegments=rampPoints.slice(1).map((b,i)=>{
 const a=rampPoints[i];return {id:'hallRamp',a,b,width:i===1?1.78:2.24,ya:heightAt(...a)+.088,yb:heightAt(...b)+.088};
});
const rawPiruli=D.interchange.footbridge;
const pedDx=rawPiruli[1][0]-rawPiruli[0][0],pedDz=rawPiruli[1][1]-rawPiruli[0][1],pedLen=Math.hypot(pedDx,pedDz);
const pedP=(d)=>[rawPiruli[0][0]+d*pedDx/pedLen,rawPiruli[0][1]+d*pedDz/pedLen];
const pa=pedP(-3.10),pb=pedP(pedLen+3.46),pedY=Math.max(heightAt(...pa),heightAt(...pb))+.44;
const piruliDecks=[
 {id:'piruliWalk',a:pa,b:rawPiruli[0],width:3.40,ya:heightAt(...pa)+.055,yb:pedY},
 {id:'piruliWalk',a:rawPiruli[0],b:rawPiruli[1],width:3.40,ya:pedY,yb:pedY},
 {id:'piruliWalk',a:rawPiruli[1],b:pb,width:3.40,ya:pedY,yb:heightAt(...pb)+.055}
];
const hAp=[hallStart[0]-hallDX/hallLength*2.35,hallStart[1]-hallDZ/hallLength*2.35];
const coreDecks=[
 ...piruliDecks,
 {id:'hallSouth',a:hAp,b:hallStart,width:2.55,ya:heightAt(...hAp)+.04,yb:heightAt(...hallStart)+.09,join:true},
 {id:'hallSouth',a:hallStart,b:hallEnd,width:2.55,ya:heightAt(...hallStart)+.09,yb:-1.45},
 {id:'hallFront',a:[-5.83,1.23],b:[-15.64,25.92],width:5.48,ya:heightAt(-5.83,1.23)+.055,yb:-.85},
 {id:'hallStair',a:coreFeatures.hallSteps[0],b:coreFeatures.hallSteps.at(-1),width:4.85,ya:heightAt(...coreFeatures.hallSteps[0])+.055,yb:-2.30,steps:9},
 ...rampSegments
];
function coreDeckProjection(deck,x,z){
 const dx=deck.b[0]-deck.a[0],dz=deck.b[1]-deck.a[1],L=Math.hypot(dx,dz);
 const u=((x-deck.a[0])*dx+(z-deck.a[1])*dz)/L,lat=((z-deck.a[1])*dx-(x-deck.a[0])*dz)/L,t=Math.max(0,Math.min(1,u/L));
 const f=deck.steps?Math.floor(t*deck.steps+.0001)/deck.steps:t;
 return {u,lat,nx:dz/L,nz:-dx/L,L,y:deck.ya+(deck.yb-deck.ya)*f};
}
function coreFootLevel(x,z,layer,currentY,radius){
 if(radius>=.55||x<-174||x>45||z<-169||z>85)return null;
 const fund=fundLevel(x,z,layer,currentY,radius);if(fund)return fund;
 let groundExit=null;
 for(const d of coreDecks){
  const k=coreDeckProjection(d,x,z),touch=Math.abs(k.lat)<d.width*.5-radius*.48;
  if(!touch)continue;
  if(layer===d.id){
   if(k.u>=-.20&&k.u<=k.L+.17&&Math.abs(currentY-k.y)<.64)return {layer:d.id,y:k.y,hit:null};
   if((k.u>k.L&&Math.abs(currentY-heightAt(x,z))<.55)||(k.u<0&&Math.abs(currentY-heightAt(x,z))<.65))
    groundExit={layer:'ground',y:heightAt(x,z),hit:null};
  }else if(layer==='ground'&&k.u>=0&&k.u<=k.L){
   const oldDifference=Math.abs(currentY-k.y);
   if(oldDifference<(k.u<2.1||k.u>k.L-1.6?.57:.23))return {layer:d.id,y:k.y,hit:null};
  }
 }
 return groundExit;
}
/* Bellavista: use one walkable height function for both the mesh and the controls. */
const bellaBridge=(()=>{
 const q=D.bella?.bridge;if(!q||q.length<2)return null;
 const a=q[0],b=q.at(-1),dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L;
 function axis(t,side=0){return [a[0]+t*dx+side*uz,a[1]+t*dz-side*ux];}
 const H0=heightAt(...a),H1=heightAt(...b);
 const sy=(p,t)=>{const u=Math.max(0,Math.min(1,t)),s=u*u*(3-2*u);
  const mid=Math.min(1,Math.max(0,Math.min(u,1-u)*7)),base=H0+(H1-H0)*s;
  return (1-.08*mid)*base+.08*mid*heightAt(...p)+(.065+mid*.28);
 };
 function height(t){
  const u=Math.max(0,Math.min(1,t)),core=sy(axis(u),u),m=Math.min(1,u*7,(1-u)*7);
  const c=[-1.325,-.65,0,.65,1.325].map(k=>heightAt(...axis(u,k)));
  // A continuous panel must clear the highest part of its cross-section, not just the centreline.
  return Math.max(core,Math.max(...c)+.10+.08*m);
 }
 function navigation(x,z,layer,currentY,radius){
  if(x<1649||x>1691||z<24||z>53)return null;
  const u=(x-a[0])*ux+(z-a[1])*uz,v=(z-a[1])*ux-(x-a[0])*uz, y=height(u/L),g=heightAt(x,z);
  if(layer==='bellaWalk'){
   if(Math.abs(v)>1.325-radius*.55)return null;
   if(u>=-.18&&u<=L+.18&&Math.abs(currentY-y)<.52)return {layer:'bellaWalk',y,hit:null};
   if((u<.00||u>L)&&Math.abs(currentY-g)<.56)return {layer:'ground',y:g,hit:null};
   return null;
  }
  if(layer==='ground'&&Math.abs(v)<1.325-radius*.55&&u>=-.05&&u<=L+.05&&(u<1.6||u>L-1.6)&&Math.abs(currentY-y)<.50)
   return {layer:'bellaWalk',y,hit:null};
  return null;
 }
 return {a,b,L,ux,uz,height,axis,navigation};
})();

/* Rivas Centro vehicle access. Mapped exterior W715737714 / W1079840267;
   connection below building is a route designed for the game, not a surveyed plan. */
const parkingBase=(()=>{
 const q=[[-52.05,-38.7],[-48.8,-41.77],[-42.07,-48.7],[-38.54,-52.34],[-34.29,-63.65],[-29,-71],[-20,-75],[-8,-76],[7,-71],[40,-60],[70,-50],[105,-38],[116,-34],[125,-30],[131.1,-28.1],[132.47,-28.60],[134.3,-33.5],[136.50,-39.84],[140.77,-51.30],[142.1,-55.15]];
 // Round the angular node-to-node bends at 1.4m max, preserving the surveyed approaches.
 const r=[q[0]];
 for(let i=1;i<q.length-1;i++){
  const p=q[i],a=q[i-1],b=q[i+1],A=Math.hypot(p[0]-a[0],p[1]-a[1]),B=Math.hypot(b[0]-p[0],b[1]-p[1]),d=Math.min(1.40,A*.34,B*.34);
  const x=[p[0]+(a[0]-p[0])*d/A,p[1]+(a[1]-p[1])*d/A],y=[p[0]+(b[0]-p[0])*d/B,p[1]+(b[1]-p[1])*d/B];
  for(let k=0;k<=4;k++){const t=k/4,u=1-t;r.push([u*u*x[0]+2*u*t*p[0]+t*t*y[0],u*u*x[1]+2*u*t*p[1]+t*t*y[1]]);}
 }
 r.push(q.at(-1));const dist=[0];for(let i=1;i<r.length;i++)dist.push(dist.at(-1)+Math.hypot(r[i][0]-r[i-1][0],r[i][1]-r[i-1][1]));
 const total=dist.at(-1),low=-4.95;
 function sample(s){
  s=Math.min(total,Math.max(0,s));let i=0;while(i+2<dist.length&&dist[i+1]<s)i++;
  const [x,z]=r[i],[a,b]=r[i+1],L=dist[i+1]-dist[i],t=(s-dist[i])/L;
  return {x:x+(a-x)*t,z:z+(b-z)*t,dx:(a-x)/L,dz:(b-z)/L};
 }
 function near(x,z){
  let best=null,dd=Infinity;
  for(let i=0;i<r.length-1;i++){
   const [a,b]=r[i],[c,d]=r[i+1],L=dist[i+1]-dist[i],u=(c-a)/L,v=(d-b)/L;
   const t=Math.max(0,Math.min(L,(x-a)*u+(z-b)*v)),X=a+u*t,Z=b+v*t,ds=(x-X)**2+(z-Z)**2;
   if(ds<dd){dd=ds;best={s:dist[i]+t,d:Math.sqrt(ds),side:(z-Z)*u-(x-X)*v,dx:u,dz:v};}
  }
  return best;
 }
 const west=near(...q[4]).s,east=near(...q[15]).s;
 const p0=heightAt(...q[0])+.04,p1=heightAt(...q.at(-1))+.045;
 // The last metres share the existing traffic ring: they are not a trench.
 // Depression begins beyond the outer edge, on the mall side only.
 const throat=6.9,westApron=8.1;
 function floor(s){
  const u=Math.min(1,Math.max(0,s/(west+10))),v=Math.min(1,Math.max(0,(total-s)/(total-east+11)));
  const smooth=t=>t*t*(3-2*t);
  const old=s<west+10?p0+(low-p0)*smooth(u):s>east-11?p1+(low-p1)*smooth(v):low;
  if(s<westApron+8.8){
   const p=sample(s),g=heightAt(p.x,p.z)+.037;
   return g+(old-g)*smooth(Math.max(0,Math.min(1,(s-westApron)/8.8)));
  }
  if(s<total-throat-7)return old;
  const p=sample(s),g=heightAt(p.x,p.z)+.037;
  return g+(old-g)*smooth(Math.max(0,Math.min(1,(total-throat-s)/7)));
 }
 function width(s){
  if(s>east-12){
   // Use almost the interior width at the mouth, without expanding onto the ring.
   const t=Math.max(0,Math.min(1,(s-total+6)/6));
   return 6.2+.22*t*t*(3-2*t);
  }
  if(s<west+12)return 5.25;
  return 6.30+10.20*Math.max(0,Math.min(1,(s-west-13)/13,(east-13-s)/13));
 }
 const E0=sample(0),E1=sample(total);
 function allowed(x,z,pad=0){const n=near(x,z);return n.d<=width(n.s)*.5-pad;}
 function under(n){return n.s>west-1&&n.s<east+.75;}
 const cuts=[];
 for(let s=1.6;s<total-1.6;s+=.9){
  if(s>=west+.35&&s<=east-.40)continue;
  const a=sample(s),b=sample(s+.90),y=floor(s);
  if(heightAt(a.x,a.z)-y>.06)cuts.push([[a.x,a.z],[b.x,b.z],width(s)*.5-.07]);
 }
 function transitions(x,z,layer,currentY,radius,from){
  if(x<-60||x>152||z<-95||z>-21)return null;
  const n=near(x,z),dx=from?x-from[0]:0,dz=from?z-from[1]:0;
  const toA=E0.dx*dx+E0.dz*dz,toB=E1.dx*dx+E1.dz*dz;
  const a=(x-E0.x)*E0.dx+(z-E0.z)*E0.dz,b=(x-E1.x)*E1.dx+(z-E1.z)*E1.dz;
  if(layer==='parking'){
   if(n.d>width(n.s)*.5-radius-.05)return null;
   const ground=heightAt(x,z),y=floor(n.s);
   if(((a<=.36&&n.s<2.1&&toA<0)||(b>=-.36&&n.s>total-2.1&&toB>0))&&Math.abs(ground-y)<.65)return {layer:'ground',y:ground,hit:null};
   return {layer:'parking',y,hit:n};
  }
  if(layer==='ground'){
   if(n.d<width(n.s)*.5-radius-.08&&((a>=-.17&&n.s<5.2&&toA>.0003)||(b<=.17&&n.s>total-5.2&&toB<-.0003))){
    const y=floor(n.s);if(Math.abs(currentY-y)<.80)return {layer:'parking',y,hit:n};
   }
  }
  return null;
 }
 return {q:r,dist,total,sample,near,allowed,floor,width,west,east,transitions,cuts,under,throat,westApron,eastSeam:sample(total-throat)};
})();
/* Reference-confirmed one-way west entry and split east entrance/exit,
   plus the mapped exit-only Fundición ramp. The interior connector is fictional. */
const parking=(()=>{
 const base=parkingBase,offset=base.total+2;
 // External axis rebuilt at the new marked Federico García Lorca location; interior approximate.
 // Plaza-side exit follows the yellow trace: along the grey facade, then a left-hand curve.
 const q0=[[40,-60],[49,-53],[63,-48],[79,-47],[91,-37],[98,-21],[99,-3],[98,12],[94,20],[90.8,29.3],[85.0,27.2],[79.8,25.05],[75.0,23.20],[72.0,23.23],[69.65,24.59],[68.15,27.06],[68.16,30.50],[69.80,34.65],[71.04,38.67],[72.28,41.60]],q=[q0[0]];
 for(let i=1;i<q0.length-1;i++){
  const [x,z]=q0[i],[a,b]=q0[i-1],[c,d]=q0[i+1],A=Math.hypot(x-a,z-b),B=Math.hypot(x-c,z-d),p=Math.min(A*.29,B*.29,2.4);
  const a0=x+(a-x)*p/A,b0=z+(b-z)*p/A,a1=x+(c-x)*p/B,b1=z+(d-z)*p/B;
  for(let j=0;j<=4;j++){const f=j/4,g=1-f;q.push([g*g*a0+2*f*g*x+f*f*a1,g*g*b0+2*f*g*z+f*f*b1]);}
 }
 q.push(q0.at(-1));const dist=[0];
 for(let i=1;i<q.length;i++)dist.push(dist.at(-1)+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]));
 const total=dist.at(-1),branchWidth=3.92;
 function branchSample(s){
  s=Math.min(total,Math.max(0,s));let i=0;while(i+2<dist.length&&dist[i+1]<s)i++;
  const [x,z]=q[i],[a,b]=q[i+1],L=dist[i+1]-dist[i],t=(s-dist[i])/L;
  return {x:x+(a-x)*t,z:z+(b-z)*t,dx:(a-x)/L,dz:(b-z)/L};
 }
 function branchNear(x,z){
  let best=null,dd=Infinity;
  for(let i=0;i<q.length-1;i++){
   const [a,b]=q[i],[c,d]=q[i+1],L=dist[i+1]-dist[i],u=(c-a)/L,v=(d-b)/L;
   const t=Math.max(0,Math.min(L,(x-a)*u+(z-b)*v)),X=a+u*t,Z=b+v*t,ds=(x-X)**2+(z-Z)**2;
   if(ds<dd){dd=ds;best={s:dist[i]+t,d:Math.sqrt(ds),side:(z-Z)*u-(x-X)*v,dx:u,dz:v};}
  }
  return best;
 }
 const branchPortal=branchNear(...q0[9]).s,connection=base.near(...q0[0]).s;
 const p0=base.floor(connection),p1=heightAt(...q0.at(-1))+.045;
 function branchFloor(s){
  const t=Math.max(0,Math.min(1,(s-branchPortal+7)/(total-branchPortal+7)));return p0+(p1-p0)*t*t*(3-2*t);
 }
 const branchWidthAt=s=>branchWidth+5.0*Math.max(0,Math.min(1,.35+s/7,(branchPortal-2-s)/26))+.93*Math.max(0,1-Math.abs(s-(branchPortal+20))/17);
 const branch={sample:branchSample,near:branchNear,floor:branchFloor,width:branchWidthAt,total,portal:branchPortal,join:10.0};
 const E0=base.sample(0),E1=base.sample(base.total),E2=branchSample(total),cut=[...base.cuts];
 // Remove the mistaken north façade spur and use the newly marked point instead.
 const civicExit=true;
 if(civicExit)for(let s=branchPortal-1;s<total-1.6;s+=1.1){
  const a=branchSample(s),b=branchSample(s+1.1);
  if(heightAt(a.x,a.z)-branchFloor(s)>.06)cut.push([[a.x,a.z],[b.x,b.z],branchWidth*.5-.09]);
 }
const stations=[...new Set([0,base.westApron,base.total,base.total-base.throat,base.west,base.east,...Array.from({length:Math.ceil(base.total/.68)},(_,i)=>i*.68)])].sort((a,b)=>a-b);
const branchStations=[...new Set([0,branchPortal,total,...Array.from({length:Math.ceil(total/.68)},(_,i)=>i*.68)])].sort((a,b)=>a-b);
 const apertures=[];
 function deck(s,v){const q=base.sample(s);return [q.x-q.dz*v,q.z+q.dx*v];}
 for(let i=1;i<stations.length;i++){
  const a=stations[i-1],b=stations[i],m=(a+b)*.5,p=deck(m,0);
  if(m>base.west&&m<base.east||heightAt(...p)-base.floor(m)<.035)continue;
  const w=base.width(a)*.5-.018,v=base.width(b)*.5-.018;
  apertures.push([deck(a,-w),deck(b,-v),deck(b,v),deck(a,w)]);
 }
 if(civicExit){
  const bd=(s,v)=>{const a=branchSample(s);return [a.x-a.dz*v,a.z+a.dx*v];};
  for(let i=1;i<branchStations.length;i++){
   const a=branchStations[i-1],b=branchStations[i],m=(a+b)*.5,p=bd(m,0),w=branchWidthAt(a)*.5-.025,v=branchWidthAt(b)*.5-.025;
   if(m<branchPortal-.32||m>total-.12)continue;
   apertures.push([bd(a,-w),bd(b,-v),bd(b,v),bd(a,w)]);
  }
 }
 function isCut(x,z,margin=0){
  if(x<-57-margin||x>149+margin||z<-89-margin||z>47+margin)return false;
  const n=near(x,z);
  if(n.s>base.west+.32&&n.s<base.east-.28||n.branch&&n.s-offset<branchPortal-.30||n.d>width(n.s)*.5+margin)return false;
  if(n.branch)return n.s-offset>=branchPortal-.32&&n.s-offset<=total-.12;
  const a=sample(n.s);return heightAt(a.x,a.z)-floor(n.s)>.023;
 }
 function near(x,z){
  const a=base.near(x,z);
  if(!civicExit||x<30||x>111||z>47||z<-71)return a;
  const b=branchNear(x,z);
  return b.d-branchWidthAt(b.s)*.5<a.d-base.width(a.s)*.5?{...b,s:b.s+offset,branch:true}:a;
 }
 const sample=s=>s>=offset?branchSample(s-offset):base.sample(s),floor=s=>s>=offset?branchFloor(s-offset):base.floor(s),width=s=>s>=offset?branchWidthAt(s-offset):base.width(s);
 const allowed=(x,z,pad=0)=>{const a=near(x,z);return a.d<=width(a.s)*.5-pad;};
 const under=n=>n.s>=offset?n.s-offset<branchPortal+.6:base.under(n);
 function blockedWrong(x,z,dx,dz,radius){
  if(radius<.55||x<-60||x>153||z<-90||z>46)return false;
  const n=near(x,z);
  if(n.d>width(n.s)*.5-radius-.05)return false;
  if(n.branch)return n.s-offset>total-4&&(E2.dx*dx+E2.dz*dz)<-.0003;
  return n.s>base.total-4&&n.side>.30&&(E1.dx*dx+E1.dz*dz)<-.0003;
 }
 function transitions(x,z,layer,currentY,radius,from){
  if(x<-60||x>152||z<-93||z>47)return null;
  const n=near(x,z),dx=from?x-from[0]:0,dz=from?z-from[1]:0,veh=radius>=.55;
  const a=(x-E0.x)*E0.dx+(z-E0.z)*E0.dz,b=(x-E1.x)*E1.dx+(z-E1.z)*E1.dz,c=(x-E2.x)*E2.dx+(z-E2.z)*E2.dz;
  const da=E0.dx*dx+E0.dz*dz,db=E1.dx*dx+E1.dz*dz,dc=E2.dx*dx+E2.dz*dz;
  const cap=width(n.s)*.5-radius-.05,y=floor(n.s);
  if(layer==='parking'){
   if(n.d>cap)return null;
   const ground=heightAt(x,z);
   const exitA=!veh&&n.s<2.1&&a<=.36&&da<0;
   const exitB=!n.branch&&n.s>base.total-2.1&&b>=-.36&&db>0&&(!veh||n.side>-.30);
   const exitC=!!n.branch&&n.s-offset>total-2.1&&c>=-.36&&dc>0;
   if((exitA||exitB||exitC)&&Math.abs(ground-y)<.65)return {layer:'ground',y:ground,hit:null};
   if(veh&&((n.s<2.1&&a<-.45&&da<0)||(!n.branch&&n.s>base.total-2.1&&b>.45&&db>0&&n.side<=-.30)))return null;
   return {layer:'parking',y,hit:n};
  }
  // Keep the original legal lane alignment when acquiring the east ramp.
  // The added mouth width is steering clearance, not an earlier lane handover.
  const acquireCap=veh&&!n.branch&&n.s>base.total-5.2?Math.min(cap,3.10-radius-.05):cap;
  if(layer!=='ground'||n.d>acquireCap||Math.abs(currentY-y)>=.80)return null;
  const enterA=n.s<5.2&&a>=-.17&&da>.0003;
  const enterB=!n.branch&&n.s>base.total-5.2&&b<=.17&&db<-.0003&&(!veh||n.side<.30);
  const enterC=!veh&&!!n.branch&&n.s-offset>total-5.2&&c<=.17&&dc<-.0003;
  return enterA||enterB||enterC?{layer:'parking',y,hit:n}:null;
 }
 return {...base,sample,near,allowed,floor,width,transitions,cuts:cut,under,legs:{branch},offset,blockedWrong,civicExit,isCut,stations,branchStations,apertures};
})();

/* Sunken square on Rivas Centro's southwest frontage, traced by eye from the reference.
   No access beyond the visible courtyard is asserted. */
const mallCourtyard=(()=>{
 const o=[-32.39,-62.93],D0=[20.97,8.80],len=Math.hypot(...D0),ux=D0[0]/len,uz=D0[1]/len,vx=-uz,vz=ux;
 const U0=8.95,U1=20.15,V0=3.45,V1=14.05,stairWidth=2.38,n=16;
 const project=(x,z)=>{const a=x-o[0],b=z-o[1];return [a*ux+b*uz,a*vx+b*vz];};
 const point=(u,v)=>[o[0]+u*ux+v*vx,o[1]+u*uz+v*vz];
 const outline=[point(U0,V0),point(U1,V0),point(U1,V1),point(U0,V1)];
 const stairStart=V1,stairEnd=V0+2.55,topY=heightAt(...point(U0+stairWidth/2,V1))+.025,lowY=topY-2.64;
 function contains(x,z,pad=0){const [u,v]=project(x,z);return u>U0-pad&&u<U1+pad&&v>V0-pad&&v<V1+pad;}
 function stair(u,v){return u>=U0+.04&&u<=U0+stairWidth+.07&&v>=stairEnd&&v<=stairStart;}
 function level(u,v){if(!stair(u,v))return lowY;const s=Math.max(0,Math.min(n,Math.floor((stairStart-v)/(stairStart-stairEnd)*n)+1));return topY-(topY-lowY)*s/n;}
 function navigation(x,z,layer,currentY,radius){
  if(x<-38||x>-8||z<-62||z>-36)return null;
  const [u,v]=project(x,z);
  if(layer==='mallPatio'){
   if(radius>=.55)return null;
   if(v>V1-.075&&v<V1+.6&&u>=U0+.14&&u<=U0+stairWidth-.05&&Math.abs(currentY-heightAt(x,z))<.45)return {layer:'ground',y:heightAt(x,z)};
   if(u<U0+.095||u>U1-.095||v<V0+.095||v>V1-.075)return null;
   const y=level(u,v);
   if(Math.abs(y-currentY)<.44)return {layer:'mallPatio',y};
   return null;
  }
  if(layer!=='ground'||radius>=.55||v>V1+.05||v<V1-.67||u<U0+.12||u>U0+stairWidth-.05)return null;
  const y=level(u,Math.min(v,V1));return Math.abs(y-currentY)<.47?{layer:'mallPatio',y}:null;
 }
 return {o,ux,uz,vx,vz,U0,U1,V0,V1,stairWidth,stairStart,stairEnd,n,topY,lowY,outline,project,point,contains,level,navigation};
})();

const junction=D.interchange;
const mixR=(a,b,f)=>a+(b-a)*f;
const clampN=(n,a,b)=>Math.max(a,Math.min(b,n));
const smoothN=(x)=>{const a=clampN(x,0,1);return a*a*(3-2*a);};
const forwardYaw=(dx,dz)=>Math.atan2(-dx,-dz);
function makeRoute(data,id,bridge=false){
 const r={...data,id,bridge};
 r.dist=[0];for(let i=1;i<r.q.length;i++)r.dist.push(r.dist[i-1]+Math.hypot(r.q[i][0]-r.q[i-1][0],r.q[i][1]-r.q[i-1][1]));
 r.total=r.dist.at(-1);
 const [p0,p1]=bridge?r.span:r.cover;
 const index=([x,z])=>r.q.findIndex(t=>t[0]===x&&t[1]===z);
 r.start=r.dist[index(p0)];r.end=r.dist[index(p1)];
 if(!bridge){r.approach0=0;r.approach1=r.total;}
 else {r.approach0=0;r.approach1=r.total;}
 r.nodes=r.q.map(q=>heightAt(...q));
 if(r.grade){
  const A=r.nodes[0]+.07,B=r.nodes.at(-1)+.07;
  const parse=v=>typeof v==='number'?v:(v.startsWith('start')?A:B)+(Number(v.slice(v.startsWith('start')?5:3))||0);
  r.profile=r.grade.map(([k,v])=>[k===2?r.total:k===1?r.start:k===-1?r.end:k<0?r.end+(1+k)*(r.total-r.end):k*r.start,parse(v)]);
  r.profile.forEach((v,i)=>{
   const a=r.profile[Math.max(0,i-1)],b=r.profile[Math.min(i+1,r.profile.length-1)];
   // A conservative monotone tangent avoids peaks at seams.
   const m=(b[1]-a[1])/(b[0]-a[0]);
   const u=i>0?(v[1]-a[1])/(v[0]-a[0]):m,n=i<r.profile.length-1?(b[1]-v[1])/(b[0]-v[0]):m;
   v.push(Math.sign(u)!==Math.sign(n)?0:Math.sign(m)*Math.min(Math.abs(m),2*Math.abs(u),2*Math.abs(n),.105));
  });
 }

 return r;
}
const tunnelRoutes=junction.routes.map((r,i)=>makeRoute(r,'tunnel'+i));
// Actual ring-road crossings of the two lower carriageways. The old cover endpoints
// are retained exclusively as grade control points, never as the roof footprint.
const espiralRing=(D.oeste?.round||[]).flatMap(([id,q,n])=>q.slice(1).map((b,i)=>({id,a:q[i],b,h:n*1.63+.45})));
function espiralRingHeight(x,z){
 if(x<-252||x>-173||z<12||z>74)return null;
 let best=99;
 for(const {a,b,h} of espiralRing){
  const dx=b[0]-a[0],dz=b[1]-a[1],t=clampN(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz),0,1);
  const d=Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);
  if(d<h-.12)best=Math.min(best,d);
 }
 return best<99?heightAt(x,z)+.17:null;
}
for(const r of tunnelRoutes){
 const cover=[];
 for(let i=1;i<r.q.length;i++){
  const a=r.q[i-1],b=r.q[i],dx=b[0]-a[0],dz=b[1]-a[1],L=r.dist[i]-r.dist[i-1];
  for(const {a:c,b:e,h} of espiralRing){
   const gx=e[0]-c[0],gz=e[1]-c[1],M=Math.hypot(gx,gz),det=dx*gz-dz*gx;
   if(Math.abs(det)<.01)continue;
   const f=((c[0]-a[0])*gz-(c[1]-a[1])*gx)/det,k=((c[0]-a[0])*dz-(c[1]-a[1])*dx)/det;
   if(f<-.00001||f>1.00001||k<-.00001||k>1.00001)continue;
   const at=r.dist[i-1]+f*L,w=(h+.24)/Math.max(.63,Math.abs(det)/(L*M));
   cover.push([at-w,at+w]);
  }
 }
 r.coverage=cover;
 r.isCovered=d=>cover.some(([a,b])=>d>=a&&d<=b);
}
const overpass=makeRoute(junction.overA3,'bridge',true);
const routeById=Object.fromEntries([...tunnelRoutes,overpass].map(r=>[r.id,r]));
function planAt(r,d){
 d=clampN(d,0,r.total);let i=0;
 while(i+2<r.dist.length&&r.dist[i+1]<d)i++;
 const a=r.q[i],b=r.q[i+1],l=r.dist[i+1]-r.dist[i],f=(d-r.dist[i])/l;
 return {x:mixR(a[0],b[0],f),z:mixR(a[1],b[1],f),dx:(b[0]-a[0])/l,dz:(b[1]-a[1])/l,i,f};
}
// Lower the tunnel profile only where the actual overhead soil sits too low.
// The same continuous profile drives the vehicle and its rendered road.
function resolveTunnelClearance(r){
 const s0=Math.max(0,r.start-14),s1=Math.min(r.total,r.end+14),caps=[];
 for(let d=s0;d<s1+.7;d+=1.8){
  const c=planAt(r,d),fade=smoothN(Math.min((d-s0)/14,(s1-d)/14)),
        a=[-.48,-.25,0,.25,.48].map(n=>heightAt(c.x-c.dz*r.width*n,c.z+c.dx*r.width*n));
  const below=Math.min(...a)-4.96;
  caps.push([d,below,fade]);
 }
 // A rounded minorant avoids a sudden dip at a DEM pixel while preserving minimum clearance.
 return caps.map(([d,c,f],i)=>{
  let floor=c;
  for(let j=Math.max(0,i-18);j<Math.min(caps.length,i+19);j++){
   const [u,h,amount]=caps[j];if(amount<.92)continue;
   const delta=Math.abs(u-d);const slope=.10*delta;
   floor=Math.min(floor,h+slope);
  }
  return [d,floor,f];
 });
}
for(const r of tunnelRoutes)r.caps=resolveTunnelClearance(r);
function atRoute(r,d,side=0){
 if(r.entry17Deck)return entry17.at(r,d,side);
 if(r.puebloDeck)return puebloLevels.at(r,d,side);
 if(r.futuraDeck)return futuraViaduct.at(r,d,side);
 if(r.metroDeck)return metroBridges.at(r,d,side);
 if(r.outerDeck)return outerBridges.at(r,d,side);
 d=clampN(d,0,r.total);
 const c=planAt(r,d),A=planAt(r,d-.67),B=planAt(r,d+.67),len=Math.hypot(B.x-A.x,B.z-A.z)||1;
 const dx=(B.x-A.x)/len,dz=(B.z-A.z)/len;
 let y=mixR(r.nodes[c.i],r.nodes[c.i+1],c.f);
 const x=c.x-dz*side,z=c.z+dx*side;
 if(r.bridge){
  // The bridge is a continuous cross section independent of the lower carriageways.
  // Anchor the profile before and after the abutments, not to the deck-centre pixels of the MDT.
  const west=r.nodes[0]+.10,east=r.nodes.at(-1)+.10,deckW=-14.84,deckE=-14.02;
  const gz=heightAt(x,z),gC=heightAt(c.x,c.z);
  const smoothEdge=clampN(Math.min(d,r.total-d)/4,0,1);
  if(d<r.start)y=mixR(west,deckW,smoothN(d/r.start));
  else if(d<=r.end)y=mixR(deckW,deckE,(d-r.start)/(r.end-r.start));
  else y=mixR(deckE,east,smoothN((d-r.end)/(r.total-r.end)));
  y+=.06+clampN((gz-gC)*(1-smoothEdge),-.55,.55);
  // The curved approaches are pavement on embankment, not structural span.
  // Match their actual grade continuously so no bare terrain overlays the carriageway.
  if(d<r.start-1.6||d>r.end+1.6)y=Math.max(y,gz+.112);
 }else{
  if(r.profile){
   let i=0;while(i+2<r.profile.length&&r.profile[i+1][0]<d)i++;
   const [a,A,m]=r.profile[i],[b,B,n]=r.profile[i+1],w=b-a,k=clampN((d-a)/w,0,1);
   y=mixR(A,B,k*k*(3-2*k))+(k*k*k-2*k*k+k)*w*m+(k*k*k-k*k)*w*n;
   const caps=r.caps;
   if(caps?.length&&d>=caps[0][0]&&d<caps.at(-1)[0]){
    const i=Math.min(caps.length-2,Math.floor((d-caps[0][0])/1.8)),[s,h,f]=caps[i],[e,j,k]=caps[i+1],u=clampN((d-s)/(e-s),0,1);
    const cap=mixR(h,j,u),blend=mixR(f,k,u);
    y=mixR(y,Math.min(y,cap),blend);
   }
   if(r.roadCurve){
    const C=r.roadCurve,k=Math.min(C.ys.length-2,Math.floor(d/C.step));
    y=mixR(C.ys[k],C.ys[k+1],clampN(d/C.step-k,0,1));
   }
   // Last metres meet the existing road tangent instead of ending in a sharp kink.
   const endDist=Math.min(d,r.total-d);
   if(r.roadCurve&&endDist<7){
    const fromGround=heightAt(c.x,c.z)+.070;
    y+=clampN(fromGround-y,-.25,.25)*(1-smoothN(endDist/7));
   }
   const t=1-clampN(endDist/6,0,1);
   y+=clampN((heightAt(x,z)-heightAt(c.x,c.z))*t,-.35,.35);
  }else{
   const k=smoothN(Math.min((d-r.approach0)/(r.start-r.approach0),(r.approach1-d)/(r.approach1-r.end)));
   y=mixR(heightAt(x,z),y,k*.85)-5.35*k+.065;
  }
 }
 return {x,y,z,dx,dz,covered:!r.bridge&&r.isCovered(d)};
}
// Grade-limit the complete lane rather than changing road height at individual terrain pixels.
// Slope and ground seam are both sampled in the tests.
for(const r of tunnelRoutes){
 const n=Math.ceil(r.total/.75),step=r.total/n,ys=Array.from({length:n+1},(_,i)=>atRoute(r,i*step).y),slope=.148;
 for(let i=1;i<=n;i++)ys[i]=Math.min(ys[i],ys[i-1]+slope*step);
 for(let i=n-1;i>=0;i--)ys[i]=Math.min(ys[i],ys[i+1]+slope*step);
 r.roadCurve={ys,step};
}
function nearestRoute(r,x,z){
 let best=null,dd=Infinity;
 for(let i=0;i<r.q.length-1;i++){
  const [a,b]=r.q[i],[u,v]=r.q[i+1],dx=u-a,dz=v-b,len=r.dist[i+1]-r.dist[i];
  const f=clampN(((x-a)*dx+(z-b)*dz)/(len*len),0,1), px=a+dx*f,pz=b+dz*f,d2=(x-px)**2+(z-pz)**2;
  if(d2<dd){dd=d2;best={s:r.dist[i]+f*len,side:((z-pz)*dx-(x-px)*dz)/len,dist:Math.sqrt(d2),r};}
 }
 return best;
}
// One common cross-section definition drives both visible mesh and the terrain cut.
function tunnelStations(r){
 return [...new Set([0,r.approach0,r.approach1,r.start,r.end,...r.coverage.flat(),...r.dist,...Array.from({length:Math.ceil(r.total/.95)},(_,i)=>i*.95),r.total])].sort((a,b)=>a-b);
}
const tunnelCutPolys=[];
for(const r of tunnelRoutes){
 const path=tunnelStations(r);
 for(const [a,b] of [[r.approach0,r.approach1]]){
  const q=path.filter(d=>d>=a&&d<=b);
  if(q.length<2)continue;
  const xy=(d,w)=>{const p=atRoute(r,d,w);return [p.x,p.z];};
  // Flat end caps, rather than spherical clearings out on the avenue.
  tunnelCutPolys.push([...q.map(d=>xy(d,-r.width*.5)),...q.reverse().map(d=>xy(d,r.width*.5))]);
 }
}
const sharedEast=tunnelRoutes.length>1 ? Array.from({length:49},(_,i)=>{
 const f=i/48,n=tunnelRoutes[0],s=tunnelRoutes[1],dn=mixR(n.start,n.approach0,f),ds=mixR(s.end,s.approach1,f);
 const a=atRoute(n,dn,-n.width*.5),b=atRoute(s,ds,-s.width*.5);
 return {a,b,m:[(a.x+b.x)*.5,(a.z+b.z)*.5],dn,ds};
}):[];
if(sharedEast.length){
 const xy=p=>[p.x,p.z];
 tunnelCutPolys.push([...sharedEast.map(o=>xy(o.a)),...sharedEast.slice().reverse().map(o=>xy(o.b))]);
}
const cutBounds=tunnelCutPolys.map(q=>[Math.min(...q.map(p=>p[0])),Math.min(...q.map(p=>p[1])),Math.max(...q.map(p=>p[0])),Math.max(...q.map(p=>p[1]))]);
function outsideCut(x,z){
 for(let k=0;k<tunnelCutPolys.length;k++){
  const [a,b,c,d]=cutBounds[k];if(x<a||x>c||z<b||z>d)continue;
  const q=tunnelCutPolys[k];let hit=false;
  for(let i=0,j=q.length-1;i<q.length;j=i++){const [u,v]=q[i],[w,n]=q[j];if((v>z)!=(n>z)&&x<(w-u)*(z-v)/(n-v)+u)hit=!hit;}
  if(hit)return true;
 }
 return false;
}
function navigation(x,z,layer,currentY,radius=.0,from=null){
 if(x<left+radius||x>right-radius||z<top+radius||z>bottom-radius)return null;
 if(radius>=.55&&noCarStair(x,z,.45))return null;
 const patio=mallCourtyard.navigation(x,z,layer,currentY,radius);if(patio)return patio;
 if(layer==='mallPatio'||(layer==='ground'&&mallCourtyard.contains(x,z,radius>=.55?.17:0)))return null;
 const pk=parking.transitions(x,z,layer,currentY,radius,from);
 if(pk)return pk;
 if(layer==='parking')return null;
 if(layer==='ground'&&from&&parking.blockedWrong(x,z,x-from[0],z-from[1],radius))return null;
 const mp=puebloMetroSite.nav(x,z,layer,currentY,radius,from);if(mp)return mp;
 if(layer.startsWith(puebloMetroSite.id)||puebloMetroSite.blocked(x,z,radius))return null;
 if(radius<.55){
  const step=clarinSteps.at(x,z);
  if(step!==null&&layer==='ground')return Math.abs(step-currentY)<.42?{layer:'ground',y:step,hit:null}:null;
  const level=bellaBridge?.navigation(x,z,layer,currentY,radius)||coreFootLevel(x,z,layer,currentY,radius);if(level)return level;
  if(layer.startsWith('hall')||layer==='piruliWalk'||layer==='bellaWalk')return null;
 }
 const e17=entry17.entry(x,z,layer,currentY,radius,from);if(e17)return e17;if(layer.startsWith('entry17'))return null;
 const fv=futuraViaduct.entry(x,z,layer,currentY,radius,from);if(fv)return fv;if(layer===futuraViaduct.id)return null;
 const mb=metroBridges.entry(x,z,layer,currentY,radius,from);if(mb)return mb;if(layer.startsWith('metroBridge'))return null;
 const p19=puebloLevels.entry(x,z,layer,currentY,radius,from);if(p19)return p19;if(layer===puebloLevels.id||(layer==='ground'&&puebloLevels.ownsGround(x,z)))return null;
 const exterior=outerBridges.entry(x,z,layer,currentY,radius,from);if(exterior)return exterior;if(layer.startsWith('outerBridge'))return null;
 if(layer!=='ground'){
  const r=routeById[layer],hit=nearestRoute(r,x,z);
  if(hit.dist>r.width*.5-radius-.05)return null;
  const y=atRoute(r,hit.s,hit.side).y;
  const front=planAt(r,0),rear=planAt(r,r.total),dx=from?x-from[0]:0,dz=from?z-from[1]:0;
  const ahead=front.dx*dx+front.dz*dz,back=rear.dx*dx+rear.dz*dz;
  const atExit=(hit.s<=r.approach0+.83&&ahead<=.0003)||(hit.s>=r.approach1-.83&&back>=-.0003);
  if(layer==='bridge'&&hit.s>r.total-.82&&back>=-.0003){
   const next=tunnelRoutes[1],n=nearestRoute(next,x,z);
   if(n.s<3&&n.dist<=next.width*.5-radius-.05&&Math.abs(atRoute(next,n.s,n.side).y-currentY)<.77)
    return {layer:next.id,y:atRoute(next,n.s,n.side).y,hit:n};
  }
  if(atExit&&Math.abs(y-heightAt(x,z))<.77)return {layer:'ground',y:heightAt(x,z),hit};
  return {layer,y,hit};
 }
 // Pick an elevated or sunken road only at its grade-matched open approaches.
 if(x<-100&&x>-435&&z>-15&&z<310)for(const r of [...tunnelRoutes,overpass]){
  const hit=nearestRoute(r,x,z);
  if(hit.dist>r.width*.5-radius-.08)continue;
  const join=9.0;
  const front=planAt(r,0),rear=planAt(r,r.total),dx=from?x-from[0]:0,dz=from?z-from[1]:0;
  const ahead=front.dx*dx+front.dz*dz,back=rear.dx*dx+rear.dz*dz;
  const a=(x-front.x)*front.dx+(z-front.z)*front.dz,b=(x-rear.x)*rear.dx+(z-rear.z)*rear.dz;
  const onMouth=((hit.s<=r.approach0+join&&a>=-.57&&(!from||ahead>.0003))||
     (hit.s>=r.approach1-join&&b<=.57&&(!from||back<-.0003)))&&(hit.s<r.start-1.6||hit.s>r.end+1.6);
  if(!onMouth)continue;
  const y=atRoute(r,hit.s,hit.side).y;
  if(Math.abs(y-currentY)<1.12)return {layer:r.id,y,hit};
 }
 if(outsideCut(x,z)){const y=espiralRingHeight(x,z);if(y!==null&&Math.abs(currentY-y)<.92)return {layer:'ground',y,hit:null};return null;}
 if(!clear(x,z)||zigurat.blocked(x,z))return null;
 const h=espiralRingHeight(x,z)??(radius<.55?southLandmarks?.walkingY?.(x,z):null)??(heightAt(x,z)+curbGrid.rise(x,z));
 if(Math.abs(h-currentY)>1.30)return null;
 return {layer:'ground',y:h,hit:null};
}

/* Four verified OSM street overpasses of the exposed L9B. Heights are IGN-based
   estimates along physical chords. Standalone: place after terrain and levels.
   Hook atRoute + navigation as noted by integrator; do not lower highway grade. */
const metroBridges=(()=>{
 const defs=[
  ['32683603','César Manrique',[419.09,32.44],[445.56,8.97],7.56,9.28,8,1.35],
  ['32683598','José Saramago',[680.48,389.07],[706.69,365.8],9.81,11.56,8,1.12],
  ['90056352','Francisco de Quevedo',[1510.33,1025.61],[1529.76,988.64],-5.01,-3.66,8,1.06],
  ['445310068','Juan Gris',[2177.97,2144.31],[2204.93,2132.33],-28.53,-25.52,8,1.32]
 ];
 const list=defs.map(([osm,name,A,B,ga,gb,baseWidth,sideW],i)=>{
  const length=Math.hypot(B[0]-A[0],B[1]-A[1]),dx=(B[0]-A[0])/length,dz=(B[1]-A[1])/length,ramp=8.35,
   p=(a)=>[A[0]+a*dx,A[1]+a*dz],
   r=makeRoute({q:[p(-ramp),A,B,p(length+ramp)],span:[A,B],width:baseWidth+sideW*2},'metroBridge'+i,true);
  Object.assign(r,{osm,name,ga,gb,baseWidth,sideW,dx,dz,metroDeck:true,clearanceLift:[.58,0,0,.49][i],approach0:0,approach1:r.total});
  routeById[r.id]=r;return r;
 });
 function at(r,d,side=0){
  d=clampN(d,0,r.total);
  const a=planAt(r,d),x=a.x-a.dz*side,z=a.z+a.dx*side,T=r.end-r.start;
  const g=heightAt(x,z)+.065;
  const s=d-r.start;
  const f=clampN(s/T,0,1),deck=.115+mixR(r.ga,r.gb,f)+r.clearanceLift*Math.sin(Math.PI*f)**2;
  let y=deck;
  if(s<0)y=Math.max(g,mixR(g,deck,smoothN((d/r.start))));
  else if(d>r.end)y=Math.max(g,mixR(deck,g,smoothN((d-r.end)/(r.total-r.end))));
  if(Math.abs(side)>r.baseWidth*.5)y+=.084*smoothN(Math.min(d,r.total-d)/4);
  return {...a,x,z,y,side,covered:false};
 }
 function entry(x,z,layer,currentY,radius,from){
  const is=typeof layer==='string'&&layer.startsWith('metroBridge');
  if(layer!=='ground'&&!is)return null;
  for(const r of is?[routeById[layer]]:list){
   if(!r)continue;
   const hit=nearestRoute(r,x,z),p=at(r,hit.s,hit.side);
   const fromAlong=from?((x-from[0])*r.dx+(z-from[1])*r.dz):0;
   const pastStart=((x-r.q[0][0])*r.dx+(z-r.q[0][1])*r.dz)<-.11;
   const pastEnd=((x-r.q.at(-1)[0])*r.dx+(z-r.q.at(-1)[1])*r.dz)>.11;
   const laneW=radius>=.55?r.baseWidth:r.width;
   if(is&&(pastStart||pastEnd)){
    const ground=heightAt(x,z)+(typeof curbGrid==='undefined'?0:curbGrid.rise(x,z));
    return Math.abs(ground-currentY)<1.17?{layer:'ground',y:ground,hit:null}:null;
   }
   if(hit.dist>laneW*.50-radius-.07||pastStart||pastEnd)continue;
   if(is)return {layer:r.id,y:p.y,hit};
   const onEnd=(hit.s<r.start+3.1&&(!from||fromAlong>.0))||
    (hit.s>r.end-3.1&&(!from||fromAlong<.0));
   if(onEnd&&Math.abs(p.y-currentY)<1.1)return {layer:r.id,y:p.y,hit};
  }
  return null;
 }
 function quad(arr,a,b,c,d){arr.push(...a,...b,...c,...a,...c,...d);}
 const asphaltDeck=mat(0x535965).clone(), walkwayDeck=mat(0xbeb9ad).clone();
 function joinShader(m,joints){
  m.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec2 worldRoad;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nworldRoad=position.xz;');
   shader.fragmentShader='varying vec2 worldRoad;\nfloat rdHash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }\n'+shader.fragmentShader
    .replace('#include <color_fragment>',`#include <color_fragment>
    float dn=1.-smoothstep(.2,.8,max(length(dFdx(worldRoad))*16.,length(dFdy(worldRoad))*16.));
    float n=mix(rdHash(floor(worldRoad*26.)),rdHash(floor(worldRoad*115.)),.33)-.5;
    diffuseColor.rgb*=1.+dn*n*.35;
    ${joints?'vec2 e=abs(fract(worldRoad/vec2(.255,.151))-.5);diffuseColor.rgb*=1.-dn*.24*smoothstep(.417,.492,max(e.x,e.y));':''}
    `);
  };
  m.customProgramCacheKey=()=> 'rivas-deck-29-'+Number(joints);
 }
 joinShader(asphaltDeck,false);joinShader(walkwayDeck,true);
 for(const r of list){
  const geo={asphalt:[],side:[],fascia:[],strip:[],rail:[]};
  const xyz=(d,s,v=0)=>{const a=at(r,d,s);return [a.x,a.y+v,a.z];};
  const W=r.baseWidth*.5,E=r.width*.5,N=Math.ceil(r.total/.94);
  for(let i=0;i<N;i++){
   const a=i*r.total/N,b=(i+1)*r.total/N,mid=(a+b)*.5;
   quad(geo.asphalt,xyz(a,-W),xyz(b,-W),xyz(b,W),xyz(a,W));
   for(const side of [-1,1]){
    quad(geo.side,xyz(a,side*W,.081),xyz(b,side*W,.081),xyz(b,side*E),xyz(a,side*E));
    if(mid>=r.start-.4&&mid<=r.end+.4){
     quad(geo.fascia,xyz(a,side*E,-.29),xyz(b,side*E,-.29),xyz(b,side*E),xyz(a,side*E));
     quad(geo.rail,xyz(a,side*(E-.07),.13),xyz(b,side*(E-.07),.13),xyz(b,side*(E-.07),.45),xyz(a,side*(E-.07),.45));
    }
    const k=side*(W-.27);
    quad(geo.strip,xyz(a,k-.052,.021),xyz(b,k-.052,.021),xyz(b,k+.052,.021),xyz(a,k+.052,.021));
   }
   if(i%5<3)quad(geo.strip,xyz(a,-.048,.021),xyz(b,-.048,.021),xyz(b,.048,.021),xyz(a,.048,.021));
  }
  for(const [k,c] of Object.entries({asphalt:0x555859,side:0xa8aaa3,fascia:0x8c938f,strip:0xc9c9b8,rail:0x838d86})){
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(geo[k],3));g.computeVertexNormals();
   const m=new T.Mesh(g,k==='asphalt'?asphaltDeck:k==='side'?walkwayDeck:mat(c));m.receiveShadow=true;m.castShadow=k==='fascia';scene.add(m);
  }
  // Existing verge rail texturing must not project on top of the elevated slab.
  const g=new T.BoxGeometry(.061,.55,.06),m=mat(0x697771);
  for(const k of [-1,1])for(let s=r.start;s<=r.end;s+=2.72){
   const [x,y,z]=xyz(s,k*(E-.105),.62),o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;scene.add(o);
  }
 }
 return {
  list,at,entry,
  hasPaint(q){return q.length===2&&list.some(r=>{
   const a=r.q[1],b=r.q[2],near=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<.13;
   return near(q[0],a)&&near(q[1],b)||near(q[1],a)&&near(q[0],b);
  });}
 };
})();

/* M-823 / Cristo de Rivas. The two road decks follow OSM w31512036 and w31512013.
   Municipal 2024 reopening plan: existing M-823 → new west/east roundabouts →
   Enlace M-50 → Av. de la Democracia / Paseo de las Provincias. Phase published in
   May 2025 is used; unbuilt links are not rendered. Heights are IGN-based fits
   with separate lower paths, not a survey of the structures. */
const outerBridges=(()=>{
 const ref=new Map(EXPANSION.r.map((r,i)=>[EXPANSION.rTags[i]?.[0],r])), colliders=[],list=[];
 const way=id=>ref.get(id)?.[0];
 const norm=(a,b)=>{const x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z)||1;return {x:x/l,z:z/l,l};};
 const trim=(q,L)=>{const r=[q[0]];let left=L;for(let i=1;i<q.length;i++){const a=q[i-1],b=q[i],v=norm(a,b);if(left<=v.l){r.push([a[0]+left*v.x,a[1]+left*v.z]);return r;}r.push(b);left-=v.l;}return r;};
 function build(i,id,prevId,nextId,enterM,leaveM){
  const [A,B]=way(id),before=way(prevId),after=way(nextId),p=projected(before[0],A)<.1?before:before.slice().reverse(),q=projected(after[0],B)<.1?after:after.slice().reverse();
  const head=trim(p,enterM).reverse(),tail=trim(q,leaveM),chain=[...head,A===head.at(-1)?null:A,B,...tail.slice(1)].filter(Boolean);
  // q records share equal node coordinates but not object identity.
  const real=chain.filter((v,k)=>!k||projected(v,chain[k-1])>.015);
  const r=makeRoute({q:real,span:[A,B],width:i===0?10.24:9.88},'outerBridge'+i,true);
  Object.assign(r,{outerDeck:true,osm:id,adjacent:[prevId,nextId],baseWidth:i===0?8.50:8.30,name:i===0?'M-823 · paso sobre la M-50':'M-823 · puente oeste'});
  routeById[r.id]=r;list.push(r);
  const f=(t,y)=>[t,y];
  const ground=s=>{const p=planAt(r,s);return heightAt(p.x,p.z)+.052;};
  const H0=ground(0),H1=ground(r.total),T=r.end-r.start;
  // The actual lower M-50 lanes cross 37.08m and 62.98m into the east deck;
  // the existing operational link passes under it at 85.91m. Use three finite
  // clearance controls, not the old sinusoidal hump or an invented junction.
  const deck0=i===0?61.12:51.33,deck1=i===0?64.41:51.68;
  r.knots=i===0?[
   f(0,H0),f(r.start*.52,Math.max(ground(r.start*.52),59.47)),f(r.start,deck0),
   f(r.start+37.08,62.24),f(r.start+62.98,63.31),f(r.start+85.91,64.23),f(r.end,deck1),
   f(r.end+(r.total-r.end)*.43,Math.max(ground(r.end+(r.total-r.end)*.43),62.79)),f(r.total,H1)
  ]:[f(0,H0),f(r.start*.64,Math.max(ground(r.start*.64),50.86)),f(r.start,deck0),f(r.end,deck1),f(r.end+(r.total-r.end)*.45,Math.max(ground(r.end+(r.total-r.end)*.45),51.53)),f(r.total,H1)];
  r.knots=r.knots.map((v,k,a)=>{
   const m=(x,y)=>(y[1]-x[1])/Math.max(.001,y[0]-x[0]), l=k>0?m(a[k-1],v):0,rr=k+1<a.length?m(v,a[k+1]):0;
   return [...v,k===0||k===a.length-1?0:l*rr<=0?0:clampN(2*l*rr/(l+rr),-.075,.075)];
  });
  return r;
 }
 const shape=build(0,'31512036','1302890023','1302928893',77,79);
 build(1,'31512013','1302928894','1050793401',61,59);
 function center(r,d){
  const s=clampN(d,0,r.total),k=r.knots;let i=1;while(i+1<k.length&&k[i][0]<s)i++;
  const [a,y,m]=k[i-1],[b,z,n]=k[i],L=b-a,u=(s-a)/L,v=u*u,w=v*u;
  return (2*w-3*v+1)*y+(w-2*v+u)*m*L+(-2*w+3*v)*z+(w-v)*n*L;
 }
 function at(r,d,v=0){
  const s=clampN(d,0,r.total),p=planAt(r,s),p0=planAt(r,s-.60),p1=planAt(r,s+.60),u=norm([p0.x,p0.z],[p1.x,p1.z]);
  const x=p.x-u.z*v,z=p.z+u.x*v, ground=heightAt(x,z)+.043;
  const join=smoothN(Math.min(s,r.total-s)/8);
  const h=center(r,s)-.0105*Math.abs(v),y=mixR(ground,(s<r.start||s>r.end)?Math.max(ground,h):h,join)+(Math.abs(v)>r.baseWidth*.5?.075*join:0);
  return {...p,x,z,dx:u.x,dz:u.z,y,side:v,covered:false};
 }
 function entry(x,z,layer,currentY,radius,from){
  const is=typeof layer==='string'&&layer.startsWith('outerBridge');
  if(layer!=='ground'&&!is)return null;
  if(x<-128||x>759||z<-3650||z>-3405)return null;
  for(const r of is?[routeById[layer]]:list){
   if(!r)continue;
   const hit=nearestRoute(r,x,z),p=at(r,hit.s,hit.side),f=planAt(r,0),b=planAt(r,r.total);
   const p0=(x-f.x)*f.dx+(z-f.z)*f.dz,p1=(x-b.x)*b.dx+(z-b.z)*b.dz;
   const old=from||[x,z],vel=(x-old[0])*p.dx+(z-old[1])*p.dz;
   const outside=p0<-.075||p1>.075,wide=(radius>=.55?r.baseWidth:r.width)*.5;
   if(is&&outside){
    const y=heightAt(x,z)+curbGrid.rise(x,z);
    if(Math.abs(y-currentY)<.90)return {layer:'ground',y,hit:null};
    continue;
   }
   if(outside||hit.dist>wide-radius-.065)continue;
   if(is)return {layer:r.id,y:p.y,hit};
   if((hit.s<4.2&&vel>=-.01||hit.s>r.total-4.2&&vel<=.01)&&Math.abs(currentY-p.y)<.58)return {layer:r.id,y:p.y,hit};
  }
  return null;
 }
 const highSpeed=[
  [[-165.99,-3364.18],[-112.13,-3433.87],[-47.98,-3511.08],[22.56,-3591.54],[88.08,-3663.34],[272.41,-3847.86]],
  [[-163.29,-3358.95],[-105.93,-3436.10],[-47.96,-3502.02],[25.78,-3588.81],[97.98,-3665.47],[276.54,-3844.86]]
 ];
 const mats={ballast:0x848078,trackhead:0x989d99,tracktie:0x79756a,asphalt:0x454954,shoulder:0x777a72,concrete:0x96948a,steel:0x697a80,paint:0xe6e1d1,earth:0x9b8b6a};
 const g=Object.fromEntries(Object.keys(mats).map(k=>[k,[]]));
 const add=(k,p,q,r,s)=>g[k].push(...p,...q,...r,...p,...r,...s);
 const members=[];
 function beam(a,b,w,d){
  const p=new T.Vector3(...a),q=new T.Vector3(...b),v=q.clone().sub(p),L=v.length();
  members.push({p:p.lerp(q,.5),q:new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()),s:new T.Vector3(w,L,d)});
 }
 function vert(r,s,v=0,h=0){const p=at(r,s,v);return [p.x,p.y+h,p.z];}
 function distSeg(p,a,b){const u=norm(a,b),t=clampN((p[0]-a[0])*u.x+(p[1]-a[1])*u.z,0,u.l);return Math.hypot(p[0]-a[0]-t*u.x,p[1]-a[1]-t*u.z);}
 function deck(r){
  const N=Math.ceil(r.total/.88), W=r.baseWidth*.5,E=r.width*.5;
  const strip=(k,a,b,x,y,h=0)=>add(k,vert(r,a,x,h),vert(r,b,x,h),vert(r,b,y,h),vert(r,a,y,h));
  const wall=(k,a,b,x,h,v)=>add(k,vert(r,a,x,h),vert(r,b,x,h),vert(r,b,x,v),vert(r,a,x,v));
  for(let i=0;i<N;i++){
   const a=i*r.total/N,b=(i+1)*r.total/N,mid=(a+b)*.50;
   strip('asphalt',a,b,-W,W,.028);
   const physical=a>=r.start-.30&&b<=r.end+.30;
   if(physical)strip('concrete',a,b,-E,E,-.59);
   if(mid%8.2<3.75)strip('paint',a,b,-.058,.058,.053);
   for(const side of [-1,1]){
    strip('paint',a,b,side*(W-.19)-.054,side*(W-.19)+.054,.051);
    strip('shoulder',a,b,side*W,side*E,.031);
    if(physical)wall('concrete',a,b,side*E,-.58,.116);
    if(mid>r.start-16&&mid<r.end+16)wall('steel',a,b,side*(E-.105),.555,.72);
    if(physical)wall('steel',a,b,side*(E-.075),.81,.867);
    // Downsloped shoulder sides meet existing relief and do not fill under the bridge.
    if(!physical){
     const x=vert(r,a,side*E,.026),z=vert(r,b,side*E,.026);
     const da=.98+Math.min(3,Math.max(0,x[1]-heightAt(x[0],x[2]))*.72),db=.98+Math.min(3,Math.max(0,z[1]-heightAt(z[0],z[2]))*.72);
     const p=vert(r,a,side*(E+da)),q=vert(r,b,side*(E+db));p[1]=heightAt(p[0],p[2])-.035;q[1]=heightAt(q[0],q[2])-.035;
     add('earth',x,z,q,p);
    }
   }
  }
  for(const side of [-1,1])for(let s=Math.max(2,r.start-15);s<=Math.min(r.total-2,r.end+15);s+=2.79)
   beam(vert(r,s,side*(E-.14),.089),vert(r,s,side*(E-.14),s>=r.start&&s<=r.end?.88:.73),.061,.066);
  // Pillar locations are selected in the medians and never within any lower live roadway.
  const lower=EXPANSION.r.filter(([q,w,c],i)=>!(r.osm===EXPANSION.rTags[i]?.[0]||r.adjacent.includes(EXPANSION.rTags[i]?.[0]))&&
   ['motorway','motorway_link','secondary','unclassified','primary'].includes(c)&&
   q.some(p=>projected(p,r.q[Math.floor(r.q.length*.5)])<510));
  let supports=0;
  function support(s){
   const p=at(r,s),base=heightAt(p.x,p.z)-.13;
   if(p.y-base<1.6||r!==shape&&highSpeed.some(q=>q.slice(1).some((b,j)=>distSeg([p.x,p.z],q[j],b)<2.78))||lower.some(([q,w])=>q.slice(1).some((b,j)=>distSeg([p.x,p.z],q[j],b)<w*.5+1.24)))return false;
   const m=new T.Mesh(new T.BoxGeometry(1.43,p.y-.60-base,1.30),mat(0x9f9e96));m.position.set(p.x,(p.y-.60+base)/2,p.z);m.rotation.y=-Math.atan2(p.dz,p.dx);
   m.castShadow=true;m.receiveShadow=true;scene.add(m);
   const head=new T.Mesh(new T.BoxGeometry(1.63,.37,4.70),mat(0x9d9b91));head.position.set(p.x,p.y-.68,p.z);head.rotation.y=m.rotation.y;head.castShadow=true;head.receiveShadow=true;scene.add(head);
   colliders.push([[-.72,-.65],[.72,-.65],[.72,.65],[-.72,.65]].map(([u,v])=>[p.x+p.dx*u-p.dz*v,p.z+p.dz*u+p.dx*v]));
   supports++;return true;
  }
  for(const f of [.15,.48,.72,.92])for(const x of [0,-1.7,1.7,-3.4,3.4,-5.7,5.7]){
   if(support(r.start+f*(r.end-r.start)+x))break;
  }
  return supports;
 }
 // ADIF high-speed line passes beneath the western span, separate from Metro L9.
 // The exposed cutting was already in the IGN terrain; these are the two exact mapped rails.
 const surveyedRail=highSpeed.map(q=>makeRoute({q,span:[q[0],q.at(-1)]},'',true));
 function railPoint(r,s,v,y){
  const p=planAt(r,s),x=p.x-p.dz*v,z=p.z+p.dx*v;
  return [x,heightAt(p.x,p.z)+y,z];
 }
 function railwaySurface(r,k,s,t,v,w,y){
  add(k,railPoint(r,s,v,y),railPoint(r,t,v,y),railPoint(r,t,w,y),railPoint(r,s,w,y));
 }
 for(const r of surveyedRail){
  const n=Math.ceil(r.total/1.6);
  for(let i=0;i<n;i++){
   const a=i*r.total/n,b=(i+1)*r.total/n;
   railwaySurface(r,'ballast',a,b,-1.92,1.92,.055);
   for(const v of [-.7175,.7175])railwaySurface(r,'trackhead',a,b,v-.029,v+.029,.19);
  }
  for(let u=.5;u<r.total-.20;u+=.72)railwaySurface(r,'tracktie',u-.08,u+.08,-1.19,1.19,.115);
  // Light contact wire, below the bridge soffit and exact rail profile unchanged by motorway.
  for(let u=0;u<r.total;u+=12.0)beam(railPoint(r,u,0,4.85),railPoint(r,Math.min(r.total,u+12),0,4.85),.032,.032);
 }
 const mm=surveyedRail[0];
 for(let u=24;u<mm.total;u+=44){
  const a=railPoint(mm,u,-6.0,.03),b=railPoint(mm,u,-6.0,5.55);
  if(distSeg([a[0],a[2]],way('31512013')[0],way('31512013')[1])<10.5)continue;
  beam(a,b,.13,.13);beam(b,railPoint(mm,u,2.4,5.56),.087,.082);
 }
 const supports=list.map(deck);
 // The marked cityward continuation already exists at its precise centerlines,
 // and stays at grade; do not make a diagonal route through the old dismantled alignment.
 const cityIds=['1154052268','1315518736','1302889442','1302889444','883788435','1302896190','1302890596'];
 for(const [id,side] of [['1302889442',1],['1302889444',1]]){
  const q=way(id),continuous=makeRoute({q,span:[q[0],q.at(-1)]},'',true);
  const xyz=(s,v,h)=>{const p=planAt(continuous,s),x=p.x-p.dz*v,z=p.z+p.dx*v;return [x,heightAt(x,z)+h,z];};
  for(let s=12;s<continuous.total-14;s+=3.05){
   const a=xyz(s,side*4.86,.69),b=xyz(s+3.05,side*4.86,.69);
   beam(a,b,.136,.11);beam(xyz(s,side*4.86,.036),a,.058,.069);
  }
 }
 // Near the historic ermita (NOT the M-50): exact northern M-823 approach into
 // the Paseo de las Provincias / Democracia roundabout indicated by Policía Local.
 const hermitaRural=way('674704572').slice(0,20).reverse();
 const hermitaOpen=way('113217555').slice().reverse();
 const hermitaFork=way('1079840278').slice().reverse();
 const hermitaFeeder=way('113217547');
 const ring=way('32682519'),ringIn=ring.findIndex(p=>projected(p,hermitaFeeder.at(-1))<.035);
 const exit=way('32682376'),ringOut=ring.findIndex(p=>projected(p,exit[0])<.035);
 const province=way('113217564'),directed=[...hermitaRural,...hermitaOpen.slice(1),...hermitaFork.slice(1),...hermitaFeeder.slice(1),...ring.slice(ringIn+1,ringOut+1),...exit.slice(1),...province.slice(1)];
 const cristoVector=norm(hermitaRural[4],hermitaRural[5]),crP=hermitaRural[4];
 const cristoStart=[crP[0]-cristoVector.z*1.52,crP[1]+cristoVector.x*1.52];
 const cristoLook=[cristoStart[0]+cristoVector.x*16,cristoStart[1]+cristoVector.z*16];
 const cristoYaw=forwardYaw(cristoVector.x,cristoVector.z);
 // Smooth wide road ribbons through the long mapped bends, keeping the divided
 // approaches and roundabout lane exits at their actual positions. Ground navigation remains legal.
 const cristoOmit=new Set(['113217555','1079840278','113217547']);
 const groundWays=[['674704572',hermitaRural,7.36,false],['113217555',hermitaOpen,7.36,false],['1079840278',hermitaFork,7.12,false],['113217547',hermitaFeeder,5.75,true]];
 for(const [id,q,w,one] of groundWays){
  const rr=makeRoute({q,span:[q[0],q.at(-1)]},'',true);
  const mark=(s,v,h)=>{
   const p=planAt(rr,s),a=planAt(rr,s-.94),b=planAt(rr,s+.94),u=norm([a.x,a.z],[b.x,b.z]),x=p.x-u.z*v,z=p.z+u.x*v;
   return [x,heightAt(x,z)+h,z];
  };
  const strip=(k,a,b,x,y,h)=>add(k,mark(a,x,h),mark(b,x,h),mark(b,y,h),mark(a,y,h));
  const N=Math.ceil(rr.total/.79);
  for(let i=0;i<N;i++){
   const a=rr.total*i/N,b=rr.total*(i+1)/N,m=(a+b)*.50,W=w*.50;
   // For tie-ins inside a junction do not paint across either neighboring lane.
   for(let j=0;j<8;j++)strip('asphalt',a,b,-W+2*W*j/8,-W+2*W*(j+1)/8,.045);
   for(const side of [-1,1]){
    strip('shoulder',a,b,side*W,side*(W+.40),.048);
    if(m>3&&m<rr.total-3)strip('paint',a,b,side*(W-.15)-.046,side*(W-.15)+.045,.060);
   }
   if(!one&&m>5&&m<rr.total-5&&m%7.25<3.12)strip('paint',a,b,-.058,.058,.063);
  }
 }
 for(const [key,a] of Object.entries(g)){
  if(!a.length)continue;
  const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(a,3));geom.computeVertexNormals();
  const m=new T.Mesh(geom,new T.MeshStandardMaterial({color:mats[key],side:T.DoubleSide,roughness:.89}));m.receiveShadow=true;m.castShadow=key==='concrete';m.name='M-823: '+key;scene.add(m);
 }
 const mesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),mat(mats.steel),members.length),matrix=new T.Matrix4();
 members.forEach((v,i)=>mesh.setMatrixAt(i,matrix.compose(v.p,v.q,v.s)));mesh.castShadow=true;scene.add(mesh);
 const bounds=[-117,758,-3640,-3403];
 function mask(x,z,id){
  if(id==='674704572'&&x>=2373&&x<2535&&z>=-2912&&z<-2865){return hermitaRural.slice(1).some((b,j)=>distSeg([x,z],hermitaRural[j],b)<3.80);}
  if(x<bounds[0]||x>bounds[1]||z<bounds[2]||z>bounds[3])return false;
  return list.some(r=>{if(id&&!r.adjacent.includes(id)&&id!==r.osm)return false;const p=nearestRoute(r,x,z);return p.s>.42&&p.s<r.total-.42&&p.dist<r.baseWidth*.5-.02;});
 }
 return {shape,list,entry,at,colliders,mask,highSpeed,cristoStart,cristoLook,cristoYaw,cristoRoute:directed,cityStart:[1045.15,-3478.00],cityEnd:[1456.33,-3266.46],omit:(p,id)=>cristoOmit.has(id)||list.some(r=>r.osm===id),stats:{name:'M-823 · Cristo de Rivas',osm:shape.osm,spanM:shape.end-shape.start,deck0:at(shape,shape.start).y,deck1:at(shape,shape.end).y,supports:supports.reduce((a,b)=>a+b,0),cityIds,decks:list.map((r,i)=>({id:r.id,osm:r.osm,spanM:r.end-r.start,supports:supports[i]}))}};
})();

/* Avenida de Aurelio Álvarez, the elevated Futura crossing (not Calle de Juan Gris).
   Axis: two OSM tagged deck ways w173026569 and w173026571. Width and access lanes modelled against the
   Ayuntamiento report of 31 Aug 2011 and Rivas al Día 103 p.34 photographs.
   Approximate IGN-based elevations; horizontal span only, not a 230 m aerial slab.
   Rail is in Futura's existing covered section HERE; never replace the station's
   roof, rails, animation or tunnel portal, and keep pedestrian and road levels separate. */
const futuraViaduct=(()=>{
 const north=[[1917.84,1563.68],[1956.15,1546.54]],
       south=[[1924.02,1576.02],[1961.21,1559.29]],
       mm=(a,b)=>a.map((v,i)=>(v+b[i])*.5), A=mm(north[0],south[0]),B=mm(north[1],south[1]),
       L=Math.hypot(B[0]-A[0],B[1]-A[1]),dx=(B[0]-A[0])/L,dz=(B[1]-A[1])/L,
       wx=-dz,wz=dx;
 const start=-34.5,end=L+16.0;
 const vMin=-14.70,vMax=13.73; // includes the mapped outer pavement beyond the 25m nominal work width
 const P=(u,v)=>[A[0]+u*dx+v*wx,A[1]+u*dz+v*wz];
 const UV=(x,z)=>{const a=x-A[0],b=z-A[1];return [a*dx+b*dz,a*wx+b*wz];};
 const r=makeRoute({q:[P(start,0),A,B,P(end,0)],span:[A,B],width:vMax-vMin},'metroBridgeFutura',true);
 r.futuraDeck=true;routeById[r.id]=r;
 const profile=[[start,heightAt(...P(start,0))+.073],[-18,-18.04],[0,-16.80],[17,-15.71],[26,-15.15],[L,-14.26],[end,heightAt(...P(end,0))+.073]];
 const roof=([u,y],i)=>{
  const left=profile[Math.max(0,i-1)],right=profile[Math.min(profile.length-1,i+1)];
  return [u,y,(right[1]-left[1])/(right[0]-left[0])];
 };
 const knots=profile.map(roof);
 // Lane center interpolation is from the exact endpoints, not symmetric guesses.
 const nOff=north.map(p=>UV(...p)[1]),sOff=south.map(p=>UV(...p)[1]);
 const center=(side,u)=>{const a=side<0?nOff:sOff;return mixR(a[0],a[1],clampN(u/L,0,1));};
 const laneW=6.62,nL=u=>center(-1,u)-laneW*.5,nR=u=>center(-1,u)+laneW*.5,sL=u=>center(1,u)-laneW*.5,sR=u=>center(1,u)+laneW*.5;
 const bikeEdge=11.28;
 // Present mapped public access near the original 25m intervention.
 const paths=[
  [[1916.30,1557.82],[1948.04,1542.60]], // north sidewalk w1081001147
  [[1925.61,1579.32],[1961.68,1563.53]], // south sidewalk w1324336989
  [[1925.97,1581.29],[1962.64,1565.01]]  // green two-way cycleway w1120408844
 ];
 const pathOffsets=paths.map(q=>q.map(p=>UV(...p)));
 const lanePath=(i,u)=>{const [a,b]=pathOffsets[i];return mixR(a[1],b[1],clampN((u-a[0])/(b[0]-a[0]),0,1));};
 const northEdge=u=>lanePath(0,u)-.94;
 function h0(u){
  const u2=clampN(u,start,end);
  let i=1;while(i+1<knots.length&&knots[i][0]<u2)i++;
  const [a,y,m]=knots[i-1],[b,z,n]=knots[i],len=b-a,f=(u2-a)/len,f2=f*f,f3=f2*f;
  return (2*f3-3*f2+1)*y+(f3-2*f2+f)*m*len+(-2*f3+3*f2)*z+(f3-f2)*n*len;
 }
 const raised=(u,v)=>v<nL(u)||v> sR(u)||v>nR(u)&&v<sL(u);
 function height(u,v){
  const y=h0(u)-(Math.abs(v)*.0077),k=smoothN(Math.min(u-start,end-u)/7);
  const xz=P(u,v),ground=heightAt(...xz)+.073;
  const approach=u<0||u>L;
  const surface=approach?Math.max(y,ground):y;
  return mixR(ground,surface,k)+(raised(u,v)?.145*k:0);
 }
 function at(route,d,side=0){const u=clampN(d+start,start,end),[x,z]=P(u,side);return {x,z,dx,dz,y:height(u,side),side,covered:false};}
 function entry(x,z,layer,currentY,radius,from){
  const own=layer===r.id;
  if(!own&&layer!=='ground')return null;
  if(x<1870||x>2030||z<1510||z>1620)return null;
  const [u,v]=UV(x,z), outside=u<start-.08||u>end+.08;
  if(own&&outside){
   const y=heightAt(x,z)+(typeof curbGrid==='undefined'?0:curbGrid.rise(x,z));
   return Math.abs(y-currentY)<1.07?{layer:'ground',y,hit:null}:null;
  }
  if(outside||v<northEdge(u)+radius+.08||v>vMax-radius-.08)return null;
  if(radius>=.55&&!((v>nL(u)+radius+.035&&v<nR(u)-radius-.035)||(v>sL(u)+radius+.035&&v<sR(u)-radius-.035)))return null;
  const y=height(u,v),onEnd=(u<=start+9.5||u>=end-9.5);
  // Only from either end. A player already below mid-span cannot snap to the roadway.
  if(!own&&(!onEnd||Math.abs(y-currentY)>1.00))return null;
  return {layer:r.id,y,hit:{s:u-start,side:v,r,dist:Math.abs(v)}};
 }
 function omit(q){
  if(q.length!==2)return false;
  const near=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<.15;
  return [north,south,...paths].some(([a,b])=>(near(q[0],a)&&near(q[1],b))||(near(q[1],a)&&near(q[0],b)));
 }
 const g={};const quad=(k,a,b,c,d)=>(g[k]??=[]).push(...a,...b,...c,...a,...c,...d);
 const xyz=(u,v,y=0)=>{const [x,z]=P(u,v);return [x,height(u,v)+y,z];};
 const datum=(u,v,y)=>{const [x,z]=P(u,v);return [x,y,z];};
 const fn=x=>typeof x==='function'?x:()=>x;
 function strip(k,a,b,x0,x1,y=0){
  const v=fn(x0),w=fn(x1);quad(k,xyz(a,v(a),y),xyz(b,v(b),y),xyz(b,w(b),y),xyz(a,w(a),y));
 }
 function curb(k,a,b,x){
  const v=fn(x),p=v(a),q=v(b),m=.060,kR=p<0?-1:1;
  quad(k,xyz(a,p+.01*kR,.046),xyz(b,q+.01*kR,.046),xyz(b,q-.013*kR,-.085),xyz(a,p-.013*kR,-.085));
  strip(k,a,b,u=>v(u)-m,u=>v(u)+m,.085);
 }
 const N=Math.ceil((end-start)/.84);
 for(let i=0;i<N;i++){
  const a=mixR(start,end,i/N),b=mixR(start,end,(i+1)/N),m=(a+b)/2;
  for(const [x0,x1] of [[nL,nR],[sL,sR]])strip('road',a,b,x0,x1,.026);
  strip('green',a,b,nR,sL,.03);
  strip('grey',a,b,northEdge,nL,.034);
  strip('grey',a,b,sR,bikeEdge,.034);
  strip('bike',a,b,bikeEdge,vMax,.032);
  const mask=smoothN(Math.min(m-start,end-m)/3);
  if(mask>.25){
   for(const c of [nL,nR,sL,sR])curb('coping',a,b,c);
   strip('paint',a,b,u=>nL(u)+.13,u=>nL(u)+.215,.053);
   strip('paint',a,b,u=>sR(u)-.205,u=>sR(u)-.12,.053);
   if((m-start)%6.4<3.12)for(const k of [-1,1])strip('paint',a,b,u=>center(k,u)-.060,u=>center(k,u)+.060,.057);
   if((m-start)%4.8<2.1)strip('paint',a,b,(bikeEdge+vMax)*.5-.034,(bikeEdge+vMax)*.5+.034,.055);
  }
  if(a<0||b>L)continue;
  for(const side of [northEdge,()=>vMax]){
   const x=side(a),z=side(b);
   quad('face',xyz(a,x,-.74),xyz(b,z,-.74),xyz(b,z,.10),xyz(a,x,.10));
   quad('face',xyz(a,x-.08,-.66),xyz(b,z-.08,-.66),xyz(b,z-.08,-.43),xyz(a,x-.08,-.43));
  }
  quad('underside',xyz(a,northEdge(a),-.745),xyz(b,northEdge(b),-.745),xyz(b,vMax,-.745),xyz(a,vMax,-.745));
 }
 // Long and low railings, with one support per abutment rather than invented track piers.
 function beam(k,a,b,r=.04,d=.04){
  const p=new T.Vector3(...a),q=new T.Vector3(...b),dir=q.clone().sub(p),len=dir.length();
  if(len<.007)return;
  inst.push([k,p.clone().lerp(q,.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize()),new T.Vector3(r,len,d)]);
 }
 const inst=[];
 for(const side of [u=>northEdge(u)+.14,()=>vMax-.12]){
  for(let u=-8;u<L+5;u+=2.46)beam('rail',xyz(u,side(u),.15),xyz(u,side(u),1.14),.068,.064);
  for(const h of [.46,.73,1.11])for(let u=-8;u<L+5;u+=2.46){const b=Math.min(L+5,u+2.46);beam('rail',xyz(u,side(u),h),xyz(b,side(b),h),h===1.11?.060:.042,.046);}
 }
 // The concrete ends are set back onto existing banks instead of blocking the rail trench.
 for(const u of [1.26,L-1.10]){
  const lo=heightAt(...P(u,0))-.23;
  quad('face',datum(u,northEdge(u)+.15,lo),datum(u,vMax-.15,lo),xyz(u,vMax-.15,-.68),xyz(u,northEdge(u)+.15,-.68));
 }
 // Paired simple municipality luminaires and low vegetation, deliberately not tall trees.
 for(const u of [-25.5,2.4,29.3,52.7]){
  const x=(nR(u)+sL(u))*.5;
  beam('lamp',xyz(u,x,.15),xyz(u,x,7.50),.119,.129);
  for(const side of [-1,1]){
   beam('lamp',xyz(u,x,7.45),xyz(u,x+side*1.55,7.65),.058,.064);
   beam('lamp',xyz(u,x+side*1.53,7.65),xyz(u,x+side*2.00,7.65),.114,.315);
  }
 }
 for(let u=-26;u<L+8;u+=1.88){
  const x=.84*Math.sin(u*2.417),w=.22+.12*Math.sin(u*3.4)**2;
  beam('shrub',xyz(u,x,.08),xyz(u,x+.05,.26+.19*Math.cos(u*2.31)**2),w,w*1.28);
 }
 // White compact bike direction arrows and recognizable side-on bicycle glyphs.
 function paintLine(u,v,x,y,w=.066){
  const L=Math.hypot(x-u,y-v),nx=-(y-v)/L*w,nz=(x-u)/L*w;
  quad('paint',xyz(u+nx,v+nz,.067),xyz(x+nx,y+nz,.067),xyz(x-nx,y-nz,.067),xyz(u-nx,v-nz,.067));
 }
 for(const s of [-25,5,28,47])for(const side of [-1,1]){
  const v=(bikeEdge+vMax)*.5+side*.52,dir=side;
  paintLine(s,v,s+dir*.84,v,.05);
  paintLine(s+dir*.53,v-.137,s+dir*.88,v,.044);paintLine(s+dir*.53,v+.137,s+dir*.88,v,.044);
  const c=s-dir*1.36;
  for(const u of [-.26,.26])for(let i=0;i<14;i++){
   const a=i/14*Math.PI*2,b=(i+1)/14*Math.PI*2;paintLine(c+u+.165*Math.cos(a),v+.112*Math.sin(a),c+u+.165*Math.cos(b),v+.112*Math.sin(b),.020);
  }
  paintLine(c-.26,v,c-.08,v-.13,.027);paintLine(c-.08,v-.13,c+.07,v+.008,.026);
  paintLine(c+.07,v+.008,c-.26,v,.026);paintLine(c+.07,v+.008,c+.24,v-.115,.026);
  paintLine(c+.24,v-.115,c+.271,v,.026);paintLine(c+.20,v-.13,c+.31,v-.13,.024);
 }
 const colors={road:0x454954,green:0x677852,grey:0xbab9ad,bike:0x517644,coping:0xc2bdb1,paint:0xe4e5d7,face:0x858780,underside:0x6a6d66,rail:0x76877c,lamp:0x848e88,shrub:0x597447};
 const paver=new T.MeshStandardMaterial({color:colors.grey,roughness:.92,side:T.DoubleSide});
 paver.onBeforeCompile=s=>{
  s.vertexShader='varying vec2 FV;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nFV=vec2(dot(position.xz,vec2(.9124,-.4093)),dot(position.xz,vec2(.4093,.9124)));');
  s.fragmentShader='varying vec2 FV;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nvec2 p=FV/vec2(.265,.185); p.x+=.5*mod(floor(p.y),2.); vec2 db=abs(fract(p)-.5); diffuseColor.rgb*=1.-(1.-smoothstep(.10,.55,max(length(dFdx(p)),length(dFdy(p)))))*.24*smoothstep(.419,.492,max(db.x,db.y));');
 };
 paver.customProgramCacheKey=()=> 'futura-pavers';
 for(const [key,arr] of Object.entries(g)){
  const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(arr,3));geom.computeVertexNormals();
  const o=new T.Mesh(geom,key==='grey'?paver:new T.MeshStandardMaterial({color:colors[key],roughness:.94,side:T.DoubleSide}));
  o.name='Aurelio Álvarez: '+key;o.castShadow=key==='face'||key==='underside';o.receiveShadow=true;scene.add(o);
 }
 for(const key of ['rail','lamp','shrub']){
  const rows=inst.filter(r=>r[0]===key),mat0=new T.MeshStandardMaterial({color:colors[key],roughness:.89}),og=key==='shrub'?new T.IcosahedronGeometry(.70,1):new T.BoxGeometry(1,1,1),mesh=new T.InstancedMesh(og,mat0,rows.length),matrix=new T.Matrix4();
  rows.forEach(([,p,q,s],i)=>mesh.setMatrixAt(i,matrix.compose(p,q,s)));mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);
 }
 function audit(){
  const examples=[],planes=[...[-1,1].map(side=>({key:'two car lanes '+side,n:2,a:side,radius:.69})),{key:'north walkway',path:0,radius:.32},{key:'south walkway',path:1,radius:.32},{key:'two-way cycle path',path:2,radius:.32}];
  for(const sample of planes)for(let k=0;k<(sample.n||1);k++){
   const y0=[],checks=[];
   for(const u of [start+.5,start+8,0,8,17,26,L-2,L+8,end-1]){
    const v=sample.a?center(sample.a,u)+(k===0?-1.56:1.56):lanePath(sample.path,u);
    const [x,z]=P(u,v),y=height(u,v),s=navigation(x,z,r.id,y,sample.radius,P(u-.2,v));
    checks.push(!!s&&s.layer===r.id&&Math.abs(s.y-y)<.02);y0.push(y);
   }
   examples.push({name:sample.key+(sample.n?':'+k:''),checks,y0});
  }
  const lower=[];
  for(const u of [9,15,20,24,28])for(const v of [-10.2,0,10.2]){
   const [x,z]=P(u,v),y=heightAt(x,z),answer=navigation(x,z,'ground',y,.32,P(u-.25,v));
   lower.push({u,v,level:answer?.layer||null,switched:answer?.layer===r.id,gap:height(u,v)-y});
  }
  return {examples,lower,span:L,widthAtCentre:vMax-northEdge(L/2),north,south,paths};
 }
 return {id:r.id,r,at,entry,omit,audit,point:P,level:height,visit:P(-21,9),look:P(18,3)};
})();

/* A-3 PK19, Rivas Este. OSM 30111327 at layer -1 between the exact two ramp mouths.
   Heights are estimated for the game from local IGN MDT05 and the existing terrain datum.
   The motorways and slip roads remain at ground/upper level. This is not a road viaduct. */
const puebloLevels=(()=>{
 const mouthW=[2298.01,3255.98],mouthE=[2335.25,3219.77];
 const q=[[2265.94,3285.05],[2271.03,3280.97],[2275.46,3277.32],[2282.63,3270.85],[2290.01,3263.75],mouthW,mouthE,
 [2340.77,3213.89],[2346.60,3206.72],[2349.78,3201.74],[2352.29,3194.87],[2353.48,3189.18],[2353.73,3183.58]];
 const roadW=7.20, spanW=10.60, mid={id:'puebloPk19',bounds:[2251,3167,2367,3300],osm:'30111327'};
 const r=makeRoute({q,cover:[mouthW,mouthE],width:spanW},mid.id);
 r.puebloDeck=true;Object.assign(r,mid);routeById[r.id]=r;
 const ground0=heightAt(...q[0])+.035,ground1=heightAt(...q.at(-1))+.035;
 // A floor estimate of 534.0–534.2 m allows the 25 m terrain/upper roads to stay undisturbed.
 const L=534.08-H.origin,E=534.18-H.origin;
 const floorAt=s=>s<r.start?mixR(ground0,L,smoothN(s/r.start)):s>r.end?
   mixR(E,ground1,smoothN((s-r.end)/(r.total-r.end))):mixR(L,E,(s-r.start)/(r.end-r.start));
 const covered=s=>s>=r.start&&s<=r.end;
 function at(_,s,side=0){s=clampN(s,0,r.total);const p=planAt(r,s),a=planAt(r,s-.42),b=planAt(r,s+.42);
  const d=Math.hypot(b.x-a.x,b.z-a.z)||1,dx=(b.x-a.x)/d,dz=(b.z-a.z)/d;
  return {...p,x:p.x-dz*side,z:p.z+dx*side,dx,dz,y:floorAt(s)+.05*clampN((Math.abs(side)-roadW*.5)/.52,0,1),side,covered:covered(s)};
 }
 const inBox=(x,z)=>x>2251&&x<2367&&z>3167&&z<3300;
 const ends=[planAt(r,0),planAt(r,r.total)];
 function entry(x,z,layer,currentY,radius,from){
  const on=layer===r.id;
  if((layer!=='ground'&&!on)||!inBox(x,z))return null;
  const hs=nearestRoute(r,x,z),d=at(r,hs.s,hs.side),[a,b]=ends;
  const aw=(x-a.x)*a.dx+(z-a.z)*a.dz,be=(x-b.x)*b.dx+(z-b.z)*b.dz;
  if(on&&(aw<-.07||be>.07)){
   const y=heightAt(x,z)+curbGrid.rise(x,z);
   return Math.abs(y-currentY)<.90?{layer:'ground',y,hit:null}:null;
  }
  if(hs.dist>(radius>=.55?roadW:spanW)*.5-radius-.035||aw<-.07||be>.07)return null;
  if(on)return {layer:r.id,y:d.y,hit:hs};
  const u=from?(x-from[0])*d.dx+(z-from[1])*d.dz:0;
  if((hs.s<=3.35&&u>0||hs.s>=r.total-3.35&&u<0)&&Math.abs(currentY-d.y)<.8)return {layer:r.id,y:d.y,hit:hs};
  return null;
 }
 function ownsGround(x,z){
  if(!inBox(x,z))return false;
  const m=nearestRoute(r,x,z);
  return m.s>.12&&m.s<r.total-.12&&!covered(m.s)&&m.dist<spanW*.5-.035;
 }
 // Cut only the open approaches; motorway/connector lanes over the span remain intact.
 const points=[...r.dist], cut=points.slice(1).flatMap((b,i)=>{
  const a=points[i];if(covered((a+b)*.5))return [];
  const c=planAt(r,a),d=planAt(r,b);
  return [[c.x,c.z,d.x,d.z]];
 });
 const glsl=varName=>'if('+varName+'.x>2251.&&'+varName+'.x<2367.&&'+varName+'.y>3167.&&'+varName+'.y<3300.){'+cut.map(([a,b,c,d],i)=>{
  const m=v=>v.toFixed(5);
  return `vec2 pa${i}=vec2(${m(a)},${m(b)}),pb${i}=vec2(${m(c)},${m(d)}),pv${i}=pb${i}-pa${i};float pu${i}=dot(${varName}-pa${i},pv${i})/dot(pv${i},pv${i}); if(pu${i}>-.025&&pu${i}<1.025&&length(${varName}-pa${i}-pu${i}*pv${i})<${(spanW*.5-.025).toFixed(3)}) discard;`;
 }).join('')+'}';
 const palette={asphalt:0x555b64,wall:0x9b9b93,roof:0x71726e,walk:0xb8b3a5,line:0xd9d8c6,light:0xdac6a0};
 const verts=Object.fromEntries(Object.keys(palette).map(k=>[k,[]]));
 const vv=(s,v,y)=>{
  const p=at(r,s,v);return [p.x,p.y+y,p.z];
 };
 const flat=(k,a,b,c,d,y)=>quad(k,vv(a,c,y),vv(b,c,y),vv(b,d,y),vv(a,d,y));
 const quad=(k,a,b,c,d)=>verts[k].push(...a,...b,...c,...a,...c,...d);
 const lip=(s,v)=>{
  const p=at(r,s,v);return [p.x,heightAt(p.x,p.z)+.065,p.z];
 };
 const underTop=(s,v)=>{
  const p=at(r,s,v),roof=Math.max(p.y+3.90,heightAt(p.x,p.z)-.39);
  return [p.x,roof,p.z];
 };
 let clearance=Infinity;
 const stations=[...new Set([...r.dist,...Array.from({length:Math.ceil(r.total/.75)},(_,i)=>i*.75),r.total])].sort((a,b)=>a-b);
 for(let i=1;i<stations.length;i++){
  const a=stations[i-1],b=stations[i],s=(a+b)*.5,under=covered(s);
  flat('asphalt',a,b,-roadW*.5,roadW*.5,.030);
  if(s%8<3.8)flat('line',a,b,-.058,.058,.045);
  for(const sign of [-1,1]){
   const w=sign*spanW*.5,v=sign*roadW*.5;
   flat('walk',a,b,v,w,.053);
   const p=under?underTop(a,w):lip(a,w),z=under?underTop(b,w):lip(b,w);
   quad('wall',vv(a,w,.031),vv(b,w,.031),z,p);
   flat('line',a,b,sign*(roadW*.5-.18),sign*(roadW*.5-.24),.049);
   if(under&&s%9<.80)quad('light',underTop(a,w-sign*.20),underTop(b,w-sign*.20),underTop(b,w-sign*.54),underTop(a,w-sign*.54));
  }
  if(under){
   for(const v of [-spanW*.5,0,spanW*.5])clearance=Math.min(clearance,underTop(s,v)[1]-at(r,s,v).y);
   quad('roof',underTop(a,-spanW*.5),underTop(b,-spanW*.5),underTop(b,spanW*.5),underTop(a,spanW*.5));
  }
 }
 for(const [k,c] of Object.entries(palette)){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts[k],3));g.computeVertexNormals();
  const material=new T.MeshStandardMaterial({color:c,side:T.DoubleSide,roughness:.93,emissive:k==='light'?0xb59e69:0x000000,emissiveIntensity:k==='light'?.85:0});
  const m=new T.Mesh(g,material);m.name='PK19 '+k;m.receiveShadow=true;m.castShadow=k==='wall'||k==='roof';scene.add(m);
 }
 return {id:r.id,r,at,entry,ownsGround,glsl,audit:{osm:r.osm,actualSpanM:Math.round((r.end-r.start)*100)/100,modeledClearanceM:Math.round(clearance*100)/100,totalApproachesM:Math.round(r.total*100)/100,mouthW,mouthE}};
})();

/* PK17 A3 / Rivas Futura. Plan OSM 33720273 & 35626034 incl linked ways. PNOA visible structure; deck elevations estimated using IGN MDT05 running below bridge. Distinct from Av. Aurelio Álvarez deck over metro. */
const entry17=(()=>{
 const mm=new Map((D.motorways||[]).map(([id,q,n])=>[String(id),{q,n}]));
 const specs=[{id:'entry17ToValencia',bridge:'33720273',pre:'33720274',post:'30111404',portalTop:[551.28,551.35],label:'Rivas → A-3 Valencia'},{id:'entry17FromMadrid',bridge:'35626034',pre:'319535388',post:'35626057',portalTop:[551.25,551.50],label:'A-3 desde Madrid → Rivas'}];
 const roads=[],ids=new Set(),geom={deck:[],face:[],guard:[],paint:[]};
 for(const t of specs){
  const before=mm.get(t.pre)?.q,span=mm.get(t.bridge)?.q,after=mm.get(t.post)?.q;
  if(!before||!span||!after||span.length!==2)continue;
  const [a,b]=span,q=[before.at(-2),a,b,after[1]];
  if(projected(before.at(-1),a)>.03||projected(b,after[0])>.03)continue;
  const r=makeRoute({q,span,width:8.48},t.id,true);
  r.entry17Deck=true;r.osm=t.bridge;r.label=t.label;
  const y0=heightAt(...q[0])+.10,y3=heightAt(...q[3])+.10;
  r.profile17=[[0,y0],[r.start,t.portalTop[0]-H.origin],[r.end,t.portalTop[1]-H.origin],[r.total,y3]];
  roads.push(r);routeById[r.id]=r;ids.add(t.bridge);
 }
 const at=(r,s,side=0)=>{
  s=clampN(s,0,r.total);const p=planAt(r,s),p0=planAt(r,s-.5),p1=planAt(r,s+.5);
  const L=Math.hypot(p1.x-p0.x,p1.z-p0.z)||1,dx=(p1.x-p0.x)/L,dz=(p1.z-p0.z)/L,x=p.x-dz*side,z=p.z+dx*side;
  const rows=r.profile17,i=s<r.start?0:s>r.end?2:1,[a,h]=rows[i],[b,k]=rows[i+1];let y=mixR(h,k,(s-a)/(b-a));
  if(i!==1){const f=s<r.start?s/r.start:(r.total-s)/(r.total-r.end);y=Math.max(y,heightAt(x,z)+.108);y=mixR(heightAt(x,z)+.101,y,smoothN(f*2.7));}
  return {...p,x,z,dx,dz,y,side,covered:false};
 };
 function entry(x,z,layer,currentY,radius,from){
  if(x<848||x>1055||z<1930||z>2054||radius<.55)return null;
  if(layer!=='ground'&&!layer.startsWith('entry17'))return null;
  for(const r of roads){
   const on=layer===r.id;if(!on&&layer!=='ground')continue;
   const o=nearestRoute(r,x,z),p=at(r,o.s,o.side),a=planAt(r,0),b=planAt(r,r.total);
   const v0=(x-a.x)*a.dx+(z-a.z)*a.dz,v1=(x-b.x)*b.dx+(z-b.z)*b.dz,moving=from?(x-from[0])*p.dx+(z-from[1])*p.dz:0;
   if(on&&(v0<-.07||v1>.07)){const ground=heightAt(x,z)+curbGrid.rise(x,z);if(Math.abs(ground-currentY)<1.02&&Math.abs(o.side)<r.width*.5+.25)return {layer:'ground',y:ground,hit:null};return null;}
   if(v0<-.045||v1>.045||o.dist>r.width*.5-radius-.085)continue;
   if(on)return {layer:r.id,y:p.y,hit:o};
   if((o.s<3.65&&moving>.001||o.s>r.total-3.65&&moving<-.001)&&Math.abs(currentY-p.y)<.38)return {layer:r.id,y:p.y,hit:o};
  }
  return null;
 }
 function point(r,u,v,h=0){const p=at(r,u,v);return [p.x,p.y+h,p.z];}
 function quad(key,a,b,c,d){geom[key].push(...a,...b,...c,...a,...c,...d);}
 for(const r of roads){
  const h=r.width*.5,n=Math.ceil(r.total/.84),step=r.total/n,P=(a,b,c)=>point(r,a,b,c);
  for(let i=0;i<n;i++){
   const a=step*i,b=step*(i+1),mid=(a+b)*.5;
   const surface=(k,l,u,y)=>quad(k,P(a,l,y),P(b,l,y),P(b,u,y),P(a,u,y));
   const wall=(k,v,l,u)=>quad(k,P(a,v,l),P(b,v,l),P(b,v,u),P(a,v,u));
   surface('deck',-h,h,.020);if(mid%8.5<3.65)surface('paint',-.067,.067,.039);
   for(const v of [-h,h]){const inner=v*.911;surface('paint',inner-.058,inner+.058,.039);if(mid>=r.start-7&&mid<=r.end+7){wall('face',v,-.58,.075);wall('guard',v*.977,.635,.77);}}
   if(mid>=r.start&&mid<=r.end)surface('face',-h,h,-.58);
  }
  const pos=new T.InstancedMesh(new T.BoxGeometry(.077,.71,.077),mat(0x697176),(Math.floor((r.end-r.start+14)/2.80)+1)*2),o=new T.Object3D();
  let ix=0;for(let s=r.start-7;s<=r.end+7;s+=2.80)for(const v of [-h*.977,h*.977]){o.position.set(...P(s,v,.39));o.updateMatrix();pos.setMatrixAt(ix++,o.matrix);}
  pos.count=ix;pos.name='PK17 · guardarraíles laterales';scene.add(pos);
 }
 for(const [k,c] of Object.entries({deck:0x555962,face:0x94948d,guard:0x737b81,paint:0xe1e0cf})){
  if(!geom[k].length)continue;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(geom[k],3));g.computeVertexNormals();
  const m=mat(c).clone();m.side=T.DoubleSide;const mesh=new T.Mesh(g,m);mesh.name='PK17 · '+k;mesh.castShadow=k==='face';mesh.receiveShadow=true;scene.add(mesh);
 }
 function approach(osm,dist,lateral,title){
  const points=mm.get(osm)?.q;if(!points)return null;let left=dist;
  for(let i=1;i<points.length;i++){const [x,z]=points[i-1],[u,v]=points[i],L=Math.hypot(u-x,v-z);if(left>L){left-=L;continue;}const dx=(u-x)/L,dz=(v-z)/L;return {point:[x+dx*left-dz*lateral,z+dz*left+dx*lateral],yaw:forwardYaw(dx,dz),osm,title};}
  return null;
 }
 const starts=[approach('246343621',92,3.48,'PK 17 · Llegada desde Madrid'),approach('246343646',102,3.48,'PK 17 · Llegada desde Valencia')].filter(Boolean);
 const joins={
  fromMadrid:['246343621','30111414','319535388','35626034','35626057','852051278','30111424'],
  fromValencia:['246343646','35626938','449139078','480076355','35625718','852051278','30111424'],
  toMadrid:['30111421','32683770','459806964','30111428','480076353','480076352','112412722','246343603'],
  toValencia:['30111421','32683770','459806964','33720274','33720273','30111404','480076354','246343598','246343628']
 };
 function omit(q,osm){if(osm!==undefined)return ids.has(String(osm));
  return q?.length===2&&roads.some(r=>r.q[1].join(',')===q[0].join(',')&&r.q[2].join(',')===q[1].join(',')||r.q[2].join(',')===q[0].join(',')&&r.q[1].join(',')===q[1].join(','));}
 return {roads,starts,entry,at,omit,joins,center:[942,2006],stats:roads.map(r=>({osm:r.osm,spanM:r.end-r.start,lanes:2,height:[r.profile17[1][1]+H.origin,r.profile17[2][1]+H.origin]}))};
})();

/* Screened roadside barriers: no guard rail inside a travel lane or across a merge. */
const railAudit={shifted:0,skipped:0,kept:0,generated:0,points:[]};
const corridorRows=[];
function addCorridors(q,half,type,id){
 for(let i=1;i<q.length;i++){
  const a=q[i-1],b=q[i],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
  if(l<.10)continue;
  corridorRows.push({a,b,dx:dx/l,dz:dz/l,l,half,type,id,x0:Math.min(a[0],b[0])-half-5,x1:Math.max(a[0],b[0])+half+5,z0:Math.min(a[1],b[1])-half-5,z1:Math.max(a[1],b[1])+half+5});
 }
}
for(const [id,q,n,isRamp] of D.motorways||[])addCorridors(q,n*1.74+(isRamp?.79:1.75),'motor',id);
for(const [g,arr] of Object.entries(D.oeste??{}))if(g!=='westTie')for(const [id,q,n] of arr)addCorridors(q,n*1.63+.58,'ramp',id);
function nearCorridors(x,z,m=0){
 let out=[];
 for(const a of corridorRows){
  if(x<a.x0||x>a.x1||z<a.z0||z>a.z1)continue;
  const u=(x-a.a[0])*a.dx+(z-a.a[1])*a.dz;
  if(u<-.31||u>a.l+.31)continue;
  const v=(z-a.a[1])*a.dx-(x-a.a[0])*a.dz;
  if(Math.abs(v)<a.half+m)out.push([a,u,v]);
 }
 return out;
}
function railSegment(A,B){
 const tests=(a,b)=>Array.from({length:7},(_,i)=>[mixR(a[0],b[0],i/6),mixR(a[1],b[1],i/6)]);
 const pts=tests(A,B),all=pts.flatMap(([x,z])=>nearCorridors(x,z,.22));
 if(!all.length)return [A,B];
 const middle=pts[3],source=nearCorridors(...middle,.22)[0]??all.sort((a,b)=>Math.abs(a[2])-Math.abs(b[2]))[0];
 const [a,u,v]=source,side=Math.sign(v)||1;
 for(const k of [.52,.75,.98,1.26]){
  const off=(a.half+k-Math.abs(v))*side;
  if(Math.abs(off)>3.10)continue;
  const move=p=>[p[0]-a.dz*off,p[1]+a.dx*off],U=move(A),V=move(B);
  if(tests(U,V).every(([x,z])=>!nearCorridors(x,z,.26).length)){railAudit.shifted++;return [U,V];}
 }
 railAudit.skipped++;return null;
}
function auditRail(A,B,generated=false){
 railAudit[generated?'generated':'kept']++;for(let i=0;i<5;i++)railAudit.points.push([mixR(A[0],B[0],i*.25),mixR(A[1],B[1],i*.25)]);
}

const orthoImg=new Image();let orthoReady=false;
orthoImg.onload=()=>{orthoReady=true;document.querySelector('#ortho').disabled=false;};
orthoImg.src=ORTHO;
const [left,top,right,bottom]=D.bounds;
const controls={night:{value:0}};
const walk=new Set(['footway','path','pedestrian','steps','cycleway','track']);
const atlas=document.createElement('canvas'), as=Math.min(4096,renderer.capabilities.maxTextureSize);atlas.width=atlas.height=as;
const ag=atlas.getContext('2d'), tw=(H.cols-1)*H.step, th=(H.rows-1)*H.step;
ag.scale(as/tw,as/th);ag.translate(-H.x0,-H.z0);
ag.fillStyle='#9a8d70';ag.fillRect(H.x0,H.z0,tw,th);
ag.lineJoin='round';ag.lineCap='round';
function atlasTrace(q){ag.beginPath();q.forEach(([x,z],i)=>i?ag.lineTo(x,z):ag.moveTo(x,z));}
function areaPaint(q,c){ag.fillStyle=c;atlasTrace(q);ag.closePath();ag.fill();}
function linePaint(q,w,c){ag.lineWidth=w;ag.strokeStyle=c;atlasTrace(q);ag.stroke();}
/* Broad classification of IGN aerial image, with OSM context for hardscape and streets. */
function paintUrbanCover(){
 const d=URBAN_COVER, data=atob(d.values),p=document.createElement('canvas');
 p.width=d.width;p.height=d.height;const g=p.getContext('2d'),im=g.createImageData(d.width,d.height);
 const palette=[[131,121,99,0],[94,112,72,255],[128,126,87,255],[157,137,110,255],[117,117,112,255],[171,164,151,255],[168,136,119,255]];
 for(let i=0;i<d.width*d.height;i++){
  const c=(data.charCodeAt(i>>1)>>(4*(i&1)))&15,[r,g,b,a]=palette[c]||palette[0];
  const n=(((i*214013+2531011)>>>16)&7)-3;
  im.data[i*4]=r+n;im.data[i*4+1]=g+n;im.data[i*4+2]=b+n;im.data[i*4+3]=a;
 }
 g.putImageData(im,0,0);ag.save();ag.imageSmoothingEnabled=true;
 ag.drawImage(p,d.x-d.step*.5,d.z-d.step*.5,d.width*d.step,d.height*d.step);ag.restore();
 return {samples:d.width*d.height,step:d.step,palette:palette.length};
}
const urbanCover=paintUrbanCover();

for(const q of D.p)areaPaint(q,'rgba(96,129,75,.38)');
if(D.coreSurvey){
 const {rect,size,ground,pitches,pools}=D.coreSurvey,[x0,z0,x1,z1]=rect,[w,h]=size;
 const textureMap=document.createElement('canvas');textureMap.width=w;textureMap.height=h;
 const ctx=textureMap.getContext('2d'),img=ctx.createImageData(w,h),bytes=atob(ground);
 const classes=[[0,0,0,0],[100,130,73,230],[71,96,59,236],[141,137,94,203],[182,177,159,212],[130,131,117,185],[172,146,111,200],[89,125,133,224]];
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const n=j*w+i,[r,g,b,a]=classes[bytes.charCodeAt(n)],k=n*4;
  const edge=Math.min(1,Math.min(i,j,w-1-i,h-1-j)/35);
  img.data[k]=r;img.data[k+1]=g;img.data[k+2]=b;img.data[k+3]=a*edge;
 }
 ctx.putImageData(img,0,0);ag.drawImage(textureMap,x0,z0,x1-x0,z1-z0);
 for(const [q,kind,surface] of pitches){
  const grass=surface==='grass'||kind==='soccer'||kind==='american_football';
  const base=grass?'#51774e':kind==='tennis'?'#63838a':'#938877';
  areaPaint(q,base);
 }
 for(const q of pools){areaPaint(q,'#80aab0');linePaint([...q,q[0]],.60,'#d7d1bc');}
}
if(D.bella?.ground){
 const {origin:[x,z],size:[w,h],classes}=D.bella.ground,p=document.createElement('canvas');p.width=w;p.height=h;
 const ctx=p.getContext('2d'),img=ctx.createImageData(w,h),code=atob(classes);
 const colors=[[0,0,0,0],[138,146,101,220],[167,149,116,230],[187,176,145,220],[111,135,77,230],[91,117,65,215],[147,130,94,218]];
 for(let i=0;i<code.length;i++)img.data.set(colors[code.charCodeAt(i)],i*4);
 ctx.putImageData(img,0,0);ag.save();ag.imageSmoothingEnabled=true;ag.drawImage(p,x,z,w*2,h*2);ag.restore();
}
areaPaint(D.s,'#bdb8ab');
if(D.civicPolys){
 for(const [k,q] of Object.entries(D.civicPolys))areaPaint(q,{north:'#c6c1af',west:'#c0bba9',garden:'#698650',back:'#b4b1a3'}[k]);
}
for(const [x,z,L,W] of D.coreDetails.beds){
 const u=[Math.cos(.38),Math.sin(.38)],v=[-u[1],u[0]];
 const q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*u[0]*L*.5+b*v[0]*W*.5,z+a*u[1]*L*.5+b*v[1]*W*.5]);
 areaPaint(q,'#7f8460');
}
areaPaint(D.coreDetails.hallPark,'#96968e');
if(D.eco){
 areaPaint(D.eco.park,'#ae986f');linePaint(D.eco.walk,2.52,'#d7c6a9');linePaint(D.eco.push,2.82,'#b27d5c');
 areaPaint(D.eco.lagoon,'#83896b');
}
if(D.b.some(b=>b[2]==='metro'))areaPaint([[-39,-1328],[-22,-1332],[-12,-1324],[-14,-1301],[-29,-1293],[-38,-1300],[-46,-1318]],'#aeaaa0');
areaPaint([[-19,-57],[-10,-53],[-8,-47],[-5,-38],[-13,-42],[-21,-51]],'#b8ad96');
if(D.h2o){
 areaPaint([[1855,1463.4],[1881.7,1448.5],[1902.4,1445.6],[1915.3,1475.3],[1927.6,1486.5],[1940.7,1540.7],[1907.1,1553.9],[1896.3,1546],[1889.7,1531.3],[1876,1502.8],[1864.5,1491.6]],'#bcb8ac');
 areaPaint([[1801,1491.5],[1851.8,1470.7],[1872.8,1514.6],[1893.6,1553],[1877.7,1566.4],[1829.6,1581.9],[1802.3,1579.6]],'#727675');
 areaPaint([[1918.5,1472.8],[1995.5,1440.7],[2001,1520.3],[1944.2,1539.2]],'#727675');
}
const westKey=q=>[q.length,...[q[0],q.at(-1)].map(p=>p.join(',')).sort()].join('|');
const westSurface=new Set(Object.values(D.oeste??{}).flat().map(([id,q])=>westKey(q)));
const gradeSig=q=>westSurface.has(westKey(q));
const driving=D.r.filter(a=>!walk.has(a[2])&&!gradeSig(a[0])&&!metroBridges.hasPaint(a[0])&&!futuraViaduct.omit(a[0])&&!entry17.omit(a[0]));
for(const [q,w] of driving)linePaint(q,w+.42,'#888578');
for(const [q,w,type] of D.r)if(walk.has(type)&&!futuraViaduct.omit(q))linePaint(q,w,'#b8ab95');
for(const [q,w] of driving)linePaint(q,w,'#535965');
for(const [q,w,type] of driving){
 if(w<6.5||!['primary','secondary','tertiary','residential'].includes(type))continue;
 for(let i=1;i<q.length;i++){
  const [x,z]=q[i-1],[u,v]=q[i],l=Math.hypot(u-x,v-z);
  for(let d=5;d+2.2<l-5;d+=8)linePaint([[x+(u-x)*d/l,z+(v-z)*d/l],[x+(u-x)*(d+2.2)/l,z+(v-z)*(d+2.2)/l]],.25,'#c5bda9');
 }
}
for(const [id,q,lanes,link] of D.motorways||[]){
 if(entry17.omit(q,id))continue;
 const w=lanes*3.48+(link?1.52:3.88);
 linePaint(q,w+.19,'#797a76');linePaint(q,w,'#4e545e');
}
const roadSurvey=D.coreRoadSurvey, roadExtent=roadSurvey?.extent??[0,0,1,1];
const roadRect=new T.Vector4(roadExtent[0],roadExtent[1],roadExtent[2]-roadExtent[0],roadExtent[3]-roadExtent[1]);
const roadCanvas=document.createElement('canvas'),roadDensity=touch?2048:3072;
roadCanvas.width=roadCanvas.height=Math.min(roadDensity,renderer.capabilities.maxTextureSize);
const rCtx=roadCanvas.getContext('2d',{alpha:true});
rCtx.scale(roadCanvas.width/roadRect.z,roadCanvas.height/roadRect.w);
rCtx.translate(-roadRect.x,-roadRect.y);
rCtx.lineJoin='round';rCtx.lineCap='round';
function roadPath(q){rCtx.beginPath();for(let i=0;i<q.length;i++){const [x,z]=q[i];if(i)rCtx.lineTo(x,z);else rCtx.moveTo(x,z);}}
function roadStroke(q,w,c){roadPath(q);rCtx.lineWidth=w;rCtx.strokeStyle=c;rCtx.stroke();}
for(const [q,surface] of roadSurvey?.parking||[]){
 roadPath(q);rCtx.closePath();rCtx.fillStyle=surface==='gravel'?'#9c8c76':surface==='paving_stones'?'#a6a296':'#707476';rCtx.fill();
}
const zBins=new Map(), jointKey=(x,z)=>Math.floor(x/11)+':'+Math.floor(z/11);
for(const [q] of roadSurvey?.roads||[]){
 for(const [x,z] of [q[0],q.at(-1)]){
  const k=jointKey(x,z);if(!zBins.has(k))zBins.set(k,[]);zBins.get(k).push([x,z]);
 }
}
for(const [q,w,c] of roadSurvey?.roads||[]){
 if(gradeSig(q)||metroBridges.hasPaint(q)||futuraViaduct.omit(q)||entry17.omit(q))continue;
 const border=c==='living_street'?'#a6a18b':'#9e9d8d';
 roadStroke(q,w+.64,border);
}
for(const [q,w,c,oneway,count,surface] of roadSurvey?.roads||[]){
 if(gradeSig(q)||metroBridges.hasPaint(q)||futuraViaduct.omit(q)||entry17.omit(q))continue;
 const base=surface==='paving_stones'?'#928e80':surface==='concrete'?'#7b807f':surface==='gravel'?'#a18c70':
 c==='service'?'#686c70':c.endsWith('_link')?'#5c6166':c==='living_street'?'#777671':'#565c63';
 roadStroke(q,w,base);
}
function surfaceRoute(q){
 const sections=[];let total=0;
 for(let i=1;i<q.length;i++){const a=q[i-1],b=q[i],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<.05)continue;
  sections.push({a,dx:dx/l,dz:dz/l,l,start:total});total+=l;}
 function sample(s,v=0){
  const e=sections.find(e=>e.start+e.l>=s)||sections.at(-1); if(!e)return null;
  const u=Math.max(0,Math.min(e.l,s-e.start));return [e.a[0]+u*e.dx+v*e.dz,e.a[1]+u*e.dz-v*e.dx];
 }
 return {total,sample};
}
for(const [q,w,c,oneway,count,surface,circle] of roadSurvey?.roads||[]){
 if(gradeSig(q)||metroBridges.hasPaint(q)||futuraViaduct.omit(q)||entry17.omit(q))continue;
 if(w<6.45||c==='service'||(count===1&&oneway))continue;
 const {total,sample}=surfaceRoute(q);
 if(total<8)continue;
 const joins=p=>{
  const [x,z]=p;let r=0;
  for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
   const k=jointKey(x+u*11,z+v*11);for(const [a,b] of zBins.get(k)||[])if(Math.hypot(a-x,b-z)<1.9)r++;
  }return r;
 };
 const inset0=joins(q[0])>2?6.0:1.55, inset1=joins(q.at(-1))>2?6.0:1.55;
 const lanes=count>=2?Math.min(4,count):(!oneway&&!circle&&w>=7.0?2:0);
 if(!lanes)continue;
 for(let j=1;j<lanes;j++){
  const side=w*(j/lanes-.50);
  for(let s=inset0;s+2.6<total-inset1;s+=7.0){
   const points=[sample(s,side),sample(s+1.30,side),sample(s+2.60,side)];
   if(points.every(Boolean))roadStroke(points,.155,c==='primary'?'#e4dfc9':'#d7d4be');
  }
 }
}
const roadDetail=new T.CanvasTexture(roadCanvas);roadDetail.colorSpace=T.SRGBColorSpace;
roadDetail.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
const texture=new T.CanvasTexture(atlas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
const groundMaterial=new T.MeshStandardMaterial({map:texture,color:0xffffff,roughness:.96});
const rampBox=[-366,-15,274,188];
const cutCanvas=document.createElement('canvas');cutCanvas.width=2048;cutCanvas.height=1536;
const cutCtx=cutCanvas.getContext('2d');cutCtx.fillStyle='#000';cutCtx.fillRect(0,0,cutCanvas.width,cutCanvas.height);cutCtx.fillStyle='#fff';
for(const q of tunnelCutPolys){
 cutCtx.beginPath();q.forEach(([x,z],i)=>{const X=(x-rampBox[0])/rampBox[2]*cutCanvas.width,Z=(z-rampBox[1])/rampBox[3]*cutCanvas.height;i?cutCtx.lineTo(X,Z):cutCtx.moveTo(X,Z);});cutCtx.closePath();cutCtx.fill();
}
const rampMask=new T.CanvasTexture(cutCanvas);rampMask.generateMipmaps=false;rampMask.minFilter=T.LinearFilter;
function clipTunnelMaterial(material){
 if(material.userData.tunnelCut)return;material.userData.tunnelCut=true;
 const old=material.onBeforeCompile;
 material.onBeforeCompile=shader=>{
  old.call(material,shader);
  shader.uniforms.rampMask={value:rampMask};shader.uniforms.rampBox={value:new T.Vector4(...rampBox)};
  shader.vertexShader='varying vec3 cutXYZ;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncutXYZ=position;');
  shader.fragmentShader='varying vec3 cutXYZ; uniform vec4 rampBox; uniform sampler2D rampMask;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
  vec2 cu=(cutXYZ.xz-rampBox.xy)/rampBox.zw;
  if(cu.x>=0.&&cu.x<=1.&&cu.y>=0.&&cu.y<=1.&&texture2D(rampMask,vec2(cu.x,1.-cu.y)).r>.50) discard;`);
 };
 material.customProgramCacheKey=()=> 'rivas-tunnel-clip:'+old.toString();
}
const clarinCutBox=new T.Vector4(-471,-691,21,25);
const clarinMaskCanvas=document.createElement('canvas');clarinMaskCanvas.width=clarinMaskCanvas.height=512;
const clarinCtx=clarinMaskCanvas.getContext('2d');clarinCtx.fillStyle='#000';clarinCtx.fillRect(0,0,512,512);clarinCtx.fillStyle='#fff';
for(const q of clarinSteps.polys){
 clarinCtx.beginPath();q.forEach(([x,z],i)=>{
  const a=(x-clarinCutBox.x)*512/clarinCutBox.z,b=(z-clarinCutBox.y)*512/clarinCutBox.w;
  if(i)clarinCtx.lineTo(a,b);else clarinCtx.moveTo(a,b);
 });clarinCtx.closePath();clarinCtx.fill();
}
const clarinMask=new T.CanvasTexture(clarinMaskCanvas);clarinMask.generateMipmaps=false;clarinMask.minFilter=T.LinearFilter;
const parkingCutBox=new T.Vector4(-60,-93,215,141);
const parkingCutDoc=document.createElement('canvas');parkingCutDoc.width=1536;parkingCutDoc.height=640;
const kg=parkingCutDoc.getContext('2d');kg.fillStyle='#000';kg.fillRect(0,0,parkingCutDoc.width,parkingCutDoc.height);kg.fillStyle='#fff';
for(const q of parking.apertures){
 kg.beginPath();q.forEach(([x,z],i)=>{const a=(x-parkingCutBox.x)*parkingCutDoc.width/parkingCutBox.z,b=(z-parkingCutBox.y)*parkingCutDoc.height/parkingCutBox.w;i?kg.lineTo(a,b):kg.moveTo(a,b);});kg.closePath();kg.fill();
}
const parkingMask=new T.CanvasTexture(parkingCutDoc);parkingMask.generateMipmaps=false;parkingMask.minFilter=T.LinearFilter;
const lakeOutline=D.h2o?.lake||[];
const lakeExtent=new T.Vector4(1618,1837,118,256);
const lakeClip=document.createElement('canvas');lakeClip.width=192;lakeClip.height=416;
const lg=lakeClip.getContext('2d');lg.fillStyle='#000';lg.fillRect(0,0,lakeClip.width,lakeClip.height);
lg.fillStyle='#fff';lg.beginPath();lakeOutline.forEach(([x,z],i)=>{
 const px=(x-lakeExtent.x)/lakeExtent.z*lakeClip.width,pz=(z-lakeExtent.y)/lakeExtent.w*lakeClip.height;
 if(i)lg.lineTo(px,pz);else lg.moveTo(px,pz);
});lg.closePath();lg.fill();
const lakeMask=new T.CanvasTexture(lakeClip);lakeMask.generateMipmaps=false;lakeMask.minFilter=T.LinearFilter;
groundMaterial.onBeforeCompile=shader=>{
 shader.uniforms.clarinMask={value:clarinMask};shader.uniforms.clarinCutBox={value:clarinCutBox};
 shader.uniforms.parkingMask={value:parkingMask};shader.uniforms.parkingBox={value:parkingCutBox};
 shader.uniforms.uNight=controls.night;shader.uniforms.lakeMask={value:lakeMask};shader.uniforms.lakeBox={value:lakeExtent};shader.uniforms.roadDetail={value:roadDetail};shader.uniforms.roadBox={value:roadRect};
 shader.vertexShader='varying vec3 wP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwP=position;');
 shader.fragmentShader='varying vec3 wP; uniform float uNight; uniform sampler2D lakeMask; uniform vec4 lakeBox; uniform sampler2D roadDetail; uniform vec4 roadBox; uniform vec4 parkingBox; uniform sampler2D parkingMask; uniform sampler2D clarinMask; uniform vec4 clarinCutBox;\nfloat cutR(vec2 p,vec2 a,vec2 b){vec2 d=b-a;float k=dot(p-a,d)/dot(d,d);return length(p-a-clamp(k,0.,1.)*d);}\nfloat gHash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}\n'+shader.fragmentShader
 .replace('#include <map_fragment>',`#include <map_fragment>
 vec2 pos=wP.xz;
 vec2 stairUv=(pos-clarinCutBox.xy)/clarinCutBox.zw;
 if(all(greaterThanEqual(stairUv,vec2(0.)))&&all(lessThanEqual(stairUv,vec2(1.)))&&texture2D(clarinMask,vec2(stairUv.x,1.-stairUv.y)).r>.5)discard;
 vec2 patio=pos-vec2(${mallCourtyard.o[0]},${mallCourtyard.o[1]});
 vec2 pH=vec2(dot(patio,vec2(${mallCourtyard.ux.toFixed(7)},${mallCourtyard.uz.toFixed(7)})),dot(patio,vec2(${mallCourtyard.vx.toFixed(7)},${mallCourtyard.vz.toFixed(7)})));
 if(pH.x>${mallCourtyard.U0.toFixed(3)}&&pH.x<${mallCourtyard.U1.toFixed(3)}&&pH.y>${mallCourtyard.V0.toFixed(3)}&&pH.y<${mallCourtyard.V1.toFixed(3)})discard;
 vec2 lUv=(pos-lakeBox.xy)/lakeBox.zw;
 if(lUv.x>=0.&&lUv.x<=1.&&lUv.y>=0.&&lUv.y<=1.&&texture2D(lakeMask,vec2(lUv.x,1.-lUv.y)).r>.50)discard;
 vec2 parkUv=(pos-parkingBox.xy)/parkingBox.zw;
 if(parkUv.x>=0.&&parkUv.x<=1.&&parkUv.y>=0.&&parkUv.y<=1.&&texture2D(parkingMask,vec2(parkUv.x,1.-parkUv.y)).r>.50)discard;
 vec2 roadUv=(pos-roadBox.xy)/roadBox.zw;
 if(roadUv.x>=0.&&roadUv.x<=1.&&roadUv.y>=0.&&roadUv.y<=1.){
  vec4 rd=texture2D(roadDetail,vec2(roadUv.x,1.-roadUv.y));
  vec2 edge=min(roadUv,1.-roadUv);
  diffuseColor.rgb=mix(diffuseColor.rgb,rd.rgb,rd.a*smoothstep(.001,.030,min(edge.x,edge.y)));
 }
 vec3 c=diffuseColor.rgb;
 float asphalt=step(c.r,c.b);
 float paving=smoothstep(.012,.065,c.r-c.g)*(1.-smoothstep(.15,.26,c.g-c.b));
 float n=mix(gHash(floor(pos*26.)),gHash(floor(pos*115.)),.33);
 float dn=1.-smoothstep(.2,.8,max(length(dFdx(pos))*16.,length(dFdy(pos))*16.));
 vec2 tile=pos/vec2(.65,.46);tile.x+=mod(floor(tile.y),2.)*.5;
 vec2 f=abs(fract(tile)-.5);
 float grout=smoothstep(.444,.49,max(f.x,f.y))*(1.-smoothstep(.18,.60,max(length(dFdx(tile)),length(dFdy(tile)))));
 diffuseColor.rgb*=1.+dn*(n-.5)*(.16+.19*asphalt)-.24*paving*grout;
 diffuseColor.rgb*=1.+paving*(gHash(floor(tile))-.5)*.09*dn;
 `)
 .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 float glow=0.;
 if(uNight>.01){${(D.street?.lamp||[]).map(([x,z])=>`glow+=.20*pow(max(0.,1.-length(wP.xz-vec2(${x.toFixed(2)},${z.toFixed(2)}))/9.5),1.6);`).join('')}}
 totalEmissiveRadiance+=vec3(1.,.69,.35)*min(.32,glow)*uNight;
 `);
};
clipTunnelMaterial(groundMaterial);
// Keep the coarse IGN grid outside the work area. Subdivide only near the retaining walls
// and the flyover approaches, so the rendered mesh and collision use the same height profile.
let terrainTiles=0,gradeTiles=0;
for(let row=0;row<H.rows-1;row+=48)for(let col=0;col<H.cols-1;col+=48){
 const nx=Math.min(48,H.cols-1-col),nz=Math.min(48,H.rows-1-row),ww=nx*H.step,hh=nz*H.step,x0=H.x0+col*H.step,z0=H.z0+row*H.step;
 const patch=breaks.some(e=>x0<e.right&&x0+ww>e.left&&z0<e.bottom&&z0+hh>e.top);
 const sports=sportGrades.some(e=>x0<e.right&&x0+ww>e.left&&z0<e.bottom&&z0+hh>e.top);
 const fine=patch||x0<1748&&x0+ww>1676&&z0<45&&z0+hh>-33?5:sports?3:1,nx2=nx*fine,nz2=nz*fine,dx=H.step/fine;
 if(patch)gradeTiles++;
 const g=new T.PlaneGeometry(ww,hh,nx2,nz2);g.rotateX(-Math.PI/2);g.translate(x0+ww/2,0,z0+hh/2);
 const positions=g.attributes.position,uv=g.attributes.uv,normals=g.attributes.normal;
 for(let j=0;j<=nz2;j++)for(let i=0;i<=nx2;i++){
  const k=j*(nx2+1)+i,x=x0+i*dx,z=z0+j*dx;
  positions.setY(k,heightAt(x,z));
  uv.setXY(k,(x-H.x0)/tw,1-(z-H.z0)/th);
  const a=heightAt(x+dx,z)-heightAt(x-dx,z),b=heightAt(x,z+dx)-heightAt(x,z-dx),m=Math.hypot(a,2*dx,b);
  normals.setXYZ(k,-a/m,2*dx/m,-b/m);
 }
 g.computeBoundingSphere();const mesh=new T.Mesh(g,groundMaterial);mesh.name="CORE TERRAIN";mesh.receiveShadow=true;scene.add(mesh);terrainTiles++;
}
// Match highway verge and road surfaces to the orthographic centerlines, even under the A-3 flyover.
const mwayA=[],mwayB=[],mwayM=[],highwayPaint={hiddenMerge:0,tested:0,depth:0};
const highwayQuad=(a,p,q,r,s)=>a.push(...p,...q,...r,...p,...r,...s);
const mainNodes=new Map();
for(const [id,q,n,isRamp] of D.motorways||[])if(!isRamp){
 for(const [a,adj] of [[q[0],q[1]],[q.at(-1),q.at(-2)]]){
  const k=a.join(','),v=mainNodes.get(k)||[];
  v.push([id,n,adj[0]-a[0],adj[1]-a[1]]);mainNodes.set(k,v);
 }
}
for(const [id,q,n,isRamp] of D.motorways||[]){
 if(entry17.omit(q,id))continue;
 const {total,sample}=surfaceRoute(q),half=n*1.74+(isRamp?.76:1.75);if(total<.64)continue;
 function tie(p,q){
  const a=mainNodes.get(p.join(','))||[],dx=q[0]-p[0],dz=q[1]-p[1],L=Math.hypot(dx,dz)||1;
  const h=a.find(([k,m,x,z])=>k!==id&&(x*dx+z*dz)/(Math.hypot(x,z)*L)<-.64);
  return h?(n+h[1])*.87+1.75:half;
 }
 const west=isRamp?half:tie(q[0],q[1]),east=isRamp?half:tie(q.at(-1),q.at(-2));
 const radius=d=>d<18?mixR(west,half,smoothN(d/18)):d>total-18?mixR(east,half,smoothN((total-d)/18)):half;
 const pt=(s,l,dy)=>{const [x,z]=sample(s,l);return [x,heightAt(x,z)+dy,z];};
 const strip=(a,s,e,lo,hi,lo1,hi1,dy)=>highwayQuad(a,pt(s,lo,dy),pt(e,lo1,dy),pt(e,hi1,dy),pt(s,hi,dy));
 const competing=(p,d,margin)=>{
  const a=sample(Math.max(0,d-.45)),b=sample(Math.min(total,d+.45)),dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz)||1;
  return nearCorridors(...p,margin).some(([C,u,v])=>C.id!==id&&
   (C.type==='motor'||id==='246343687'||id==='246343613') &&
   (Math.abs((C.dx*dx+C.dz*dz)/len)<.9994||Math.abs(v)<C.half-.75));
 };
 // Paint the edge of the union, not the inner edges of overlapping ramps.
 function isCovered(s,e,side,at,w){
  highwayPaint.tested++;
  const ss=(s+e)*.5,v=at+side*.21,p=sample(ss,v);
  const a=sample(s,v),b=sample(e,v);
  if(competing(p,ss,w)||competing(a,s,w)||competing(b,e,w)){highwayPaint.hiddenMerge++;return true;}
  return false;
 }
 for(let i=0,d=0;d<total;i++,d=i*1.45){
  const end=Math.min(total,d+1.45),w=radius(d),h=radius(end),steps=Math.ceil(Math.max(w,h)*2/1.53);
  const dy=.093+Number(id)%11*.00125;
  for(let j=0;j<steps;j++)strip(mwayA,d,end,mixR(-w,w,j/steps),mixR(-w,w,(j+1)/steps),mixR(-h,h,j/steps),mixR(-h,h,(j+1)/steps),dy);
  for(const side of [-1,1]){
   const s=side*(w-.27),t=side*(h-.27);
   if(!isCovered(d,end,side,s,-.18)){
    strip(mwayM,d,end,s-.073,s+.073,t-.073,t+.073,dy+.021);
    strip(mwayB,d,end,side*w-.15,side*w+.15,side*h-.15,side*h+.15,dy-.015);
   }
  }
  for(let j=1;j<n;j++){
   const off=(j-n/2)*3.48;
   if(d%9<3.8&&(!isRamp||!competing(sample((d+end)/2,off),(d+end)/2,-.18)))strip(mwayM,d,end,off-.071,off+.071,off-.071,off+.071,dy+.027);
  }
 }
}
const expandedTerrainTiles=addExpandedTerrain(T,scene,heightAt,expHeight.core,D.bounds);
function terrainSurface(a,color){
 if(!a.length)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.computeVertexNormals();
 const l=new T.Mesh(g,mat(color));l.receiveShadow=true;scene.add(l);
}
terrainSurface(mwayA,0x535960);terrainSurface(mwayB,0x8e8d85);terrainSurface(mwayM,0xd1d0be);

/* Four-level Covibar bars: eligibility is cartographic, not a survey of openings. */
const covibarLineal=(()=>{
 const pilot=new Set(('666041760 666043956 666046428 666046429 666198014 666198857 666198866 666198886 666201937 666201938 666201939 666201940 666201941 666202369 666202376 666204371 666204373 666204374 666204375 666204376 666205253 666205254 666205255 666205921 666205934 666205935 669296953 669296954 669296955 669296956 669296957 669298540 669298542 669298546').split(' '));
 const area=q=>Math.abs(q.reduce((sum,[x,z],i)=>{
  const [u,v]=q[(i+1)%q.length];return sum+x*v-z*u;
 },0))*.5;
 const ids=new Map(),excluded=[];
 const group=[0xb17a63,0xad755d,0xb47d65,0xa9735d,0xbc866b];
 const personalHues=[0xbe8a6c,0xaf7963,0xb68468];
 for(const [q,height,kind,id,profile,floors] of D.b){
  if(!pilot.has(id))continue;
  const L=Math.max(...q.map((p,i)=>projected(p,q[(i+1)%q.length]))),a=area(q);
  const x=q.reduce((s,p)=>s+p[0],0)/q.length,z=q.reduce((s,p)=>s+p[1],0)/q.length;
  const record={id,a:+a.toFixed(2),L:+L.toFixed(2),x,z,height,floors,corners:q.length};
  // Keep the 0/3-level annexes, short end pieces and irregular wings as they are.
  if(profile!=='apartments'||kind||floors!==4||height!==12.9||a<350||a>385||L<33||L>35.6
    ||(D.coreFacade?.[id]?.[0]||4)!==4||D.roofTiers?.[id]){excluded.push(record);continue;}
  const palette=x<0||z>-458?personalHues:group;
  ids.set(id,{...record,color:palette[Number(id.slice(-3))%palette.length],sills:0});
 }
 return {ids,excluded};
})();

const profiles=['house','apartments','shed','institution','shops','canopy','hall','culture','mall','mcd'];
const palettes=[
 [0xbe8069,0xc3a17d,0xc5ac91,0xd1c2a7,0xb9988d,0xc5b6a4],
 [0xb4775e,0xb8886e,0xac6651,0xc7ad92,0xb7947e,0xd0c3aa],
 [0x9ca5a5,0xa7a29b,0x939fa5,0xb2b1a6,0xc1b6a1],
 [0xbb8069,0xc7b5a2,0xa6a6a2,0xc29d79],
 [0xc0ad99,0xa48174,0xbab9af],
 [0xc2bdb0,0xaba7a0,0x8c989b],
 [0xa76c57],[0xad6d57],[0xa45244],[0x77766b]
];
let rows=[],roofs=[];
const sections=new Map(), extras=new Map(), blocks=[], featured={};
const sectionName=([q])=>Math.floor(q[0][0]/365)+':'+Math.floor(q[0][1]/365);
const roofsMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.89,side:T.DoubleSide});
const wallsMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.87,side:T.DoubleSide});
const rectGLSL=`
float band(float x,float a,float b,float aa){return smoothstep(a-aa,a+aa,x)*(1.-smoothstep(b-aa,b+aa,x));}
float rr(vec2 p,vec4 rect,float aa){return band(p.x,rect.x,rect.z,aa)*band(p.y,rect.y,rect.w,aa);}
float randF(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
`;
wallsMaterial.onBeforeCompile=shader=>{
 shader.uniforms.uNight=controls.night;
 shader.vertexShader='attribute vec4 coordsF,infoF; varying vec4 pF,iF;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npF=coordsF;iF=infoF;');
 shader.fragmentShader='varying vec4 pF,iF;uniform float uNight;\n'+rectGLSL+shader.fragmentShader
 .replace('#include <color_fragment>',`#include <color_fragment>
 float x=pF.x,y=pF.y,L=pF.z,H=pF.w,Z=iF.x,floors=iF.y,seed=iF.z,front=iF.w;
 front=floor(front+.5);
 float fam=floor(front*.5);front=mod(front,2.);
 bool cov=fam==3.;
 bool covMid=fam==4.;
 bool covLine=fam==5.;
 float pitch=cov?2.54:covMid?2.8:covLine?3.7:Z<.5?mix(2.42,3.10,step(1.5,fam)):Z<1.5?mix(2.51,3.06,step(1.5,fam)):Z<2.5?6.6:Z<3.5?3.4:Z<4.5?4.6:Z<5.5?2.2:Z<6.5?3.:Z<7.5?2.9:4.7;
 float cols=max(1.,floor(L/pitch+.30));
 float xf=x/max(.01,L)*cols, yf=max(0.,y/max(.01,H-.27)*floors);
 vec2 f=fract(vec2(xf,yf));vec2 bay=floor(vec2(xf,yf));
 float aa=clamp(max(fwidth(xf),fwidth(yf))*.7,.008,.23);
 float micro=1.-smoothstep(.10,.30,max(fwidth(x),fwidth(y))*8.);
 float n=randF(floor(vec2(x,y)*29.)+seed);
 float brick=0.,coat=.91+n*.18*micro, glass=0.,frame=0.,door=0.,sill=0., panel=0.;
 if((Z<1.5&&fam!=1.)||Z>5.5){
  vec2 b=vec2(x/.27,y/.074);b.x+=mod(floor(b.y),2.)*.5;
  float mortar=smoothstep(.44,.49,max(abs(fract(b.x)-.5),abs(fract(b.y)-.5)));
  brick=(randF(floor(b)+seed)*.15-mortar*.14)*micro;
 }
 if(Z<.5){
  float asym=randF(vec2(seed,bay.x));
  glass=rr(f,vec4(.22+asym*.10,.33,.74+asym*.06,.82),aa);
  frame=rr(f,vec4(.17+asym*.10,.29,.80+asym*.06,.86),aa);
  sill=rr(f,vec4(.13,.25,.85,.30),aa);
  door=front*float(bay.y<.5)*band(x,L*.49-.61,L*.49+.61,.03)*band(y,0.,2.15,.045);
  panel=.22*band(y,.05,.6,.04);
  if(fam==1.){
   frame=max(frame,.27*band(f.x,.14,.87,aa)*band(f.y,.25,.89,aa));
   panel+=.12*band(f.y,.85,1.,aa)*step(.3,y);
  }else if(fam==2.){
   glass*=1.-.43*band(f.y,.62,.80,aa)*step(.45,randF(vec2(bay.x,seed)));
   panel+=.13*band(f.x,.015,.11,aa);
  }
 }else if(covLine){
  // The repeated brick piers and paired openings follow each local facade.
  float show=step(3.35,L), frontBay=step(10.,L);
  float inset=mix(.25,.19,frontBay);
  vec4 glazed=vec4(inset,.30,.80,.79);
  frame=show*rr(f,glazed+vec4(-.045,-.065,.047,.048),aa);
  glass=show*rr(f,glazed,aa);
  float shutter=step(.73,randF(vec2(seed,bay.x+bay.y*.23)));
  glass*=1.-.56*shutter*band(f.y,.56,.78,aa);
  sill=show*.74*rr(f,vec4(.13,.21,.87,.27),aa);
  panel=.16*band(f.y,.04,.12,aa)+.22*band(y,.05,.79,.07)
       +.18*band(y,H-.46,H-.13,.055)+.09*band(f.x,.06,.12,aa);
  door=0.;
 }else if(covMid){
  // Naranjo pilot: exposed brick and a narrow metallic frame; no survey
  // of individual openings, attic footprint, access or refurbishment.
  float show=step(2.35,L);
  glass=show*rr(f,vec4(.23,.35,.77,.78),aa);
  frame=show*rr(f,vec4(.18,.31,.82,.82),aa);
  sill=show*.65*rr(f,vec4(.16,.27,.84,.32),aa);
  panel=.12*band(f.y,.89,.98,aa)+.12*band(y,.22,.52,.06);
 }else if(cov){
  // The repeated tower pattern is drawn in each original edge's local
  // coordinates: orientation follows the mapped polygon, not world north.
  float endFace=step(7.7,L);
  float inset=mix(.25,.19,endFace);
  float bayOn=step(3.75,L);
  glass=bayOn*rr(f,vec4(inset,.36,1.-inset,.78),aa);
  frame=bayOn*rr(f,vec4(inset-.045,.32,1.-inset+.045,.81),aa);
  sill=bayOn*rr(f,vec4(inset-.079,.277,1.-inset+.079,.328),aa);
  float shutter=step(.57,randF(vec2(seed,bay.x+bay.y*1.7)));
  glass*=1.-.52*shutter*band(f.y,.60,.78,aa);
  panel=.20*band(f.y,.025,.113,aa)*step(.18,y)
       +.18*band(y,.33,.79,.055)
       +.22*band(y,H-.57,H-.20,.045);
  door=0.; // no entrance location assumed from a footprint
 }else if(Z<1.5){
  float variant=step(.49,randF(vec2(seed,bay.x)));
  glass=rr(f,mix(vec4(.17,.28,.81,.82),vec4(.22,.15,.78,.85),variant),aa);
  frame=rr(f,vec4(.13,.12,.87,.88),aa);
  sill=rr(f,vec4(.11,.14,.89,.24),aa);
  panel=.17*band(f.y,.89,.98,aa);
  if(fam==1.)panel+=.17*band(f.x,.014,.105,aa);
  if(fam==2.)sill=max(sill,.62*rr(f,vec4(.07,.12,.92,.19),aa));
  door=front*float(bay.y<.5)*band(x,L*.51-.86,L*.51+.86,.028)*band(y,0.,2.45,.04);
 }else if(Z<2.5){
  float bayOn=step(.49,randF(vec2(seed,bay.x)));
  glass=front*rr(f,vec4(.11,.66,.89,.81),aa)*bayOn;
  door=front*float(bay.y<.5)*rr(f,vec4(.13,.012,.88,.57),aa)*bayOn;
  panel=.075*band(fract(x*.95),.02,.08,.034)+.21*band(y,.04,mix(.58,1.3,step(.5,fam)),.08);
  coat*=.96+.08*cos((fam==1.?y:x)*22.)*micro;
  float rollup=band(fract(y*8.6),.06,.22,.11)*door*micro;
  panel+=.10*rollup;
 }else if(Z<4.5){
  float shop=step(3.5,Z);
  glass=rr(f,mix(vec4(.13,.25,.87,.80),vec4(.07,.10,.93,.73),shop),aa);
  frame=rr(f,vec4(.06,.09,.94,.87),aa);
  door=front*band(x,L*.45-1.08,L*.45+1.08,.04)*band(y,0.,2.42,.06);
  panel=(.16+.2*shop)*band(f.y,.76,.96,aa);
 }else if(Z<5.5){panel=.28;}
 else if(Z<6.5){
  glass=rr(f,vec4(.041,.35,.96,.77),aa);
  frame=rr(f,vec4(.018,.28,.983,.82),aa);
  panel=.44*band(f.y,.015,.25,aa);
  door=front*band(x,L*.51-1.5,L*.51+1.5,.04)*band(y,.02,2.95,.06);
  glass*=1.-.27*band(fract(y*7.),.42,.70,.11)*micro;
 }else if(Z<7.5){
  glass=rr(f,vec4(.043,.09,.96,.94),aa)*(.36+.64*front);
  frame=rr(f,vec4(.01,.05,.99,.97),aa);
  panel=.44*band(f.y,.01,.06,aa);
 }else if(Z>8.5){
  glass=rr(f,vec4(.025,.16,.97,.72),aa)*(.32+.68*front);
  frame=rr(f,vec4(.01,.115,.99,.76),aa);
  panel=.25*band(y,2.95,H-.12,.06);
 }else{
  glass=front*rr(f,vec4(.045,.15,.95,.60),aa);
  frame=front*rr(f,vec4(.02,.11,.98,.65),aa);
  door=front*band(x,L*.5-2.45,L*.5+2.45,.04)*band(y,0.,2.92,.1);
  panel=.20*band(y,.0,1.05,.04)+.26*band(y,H-.64,H-.13,.06);
 }
 float margin=band(y,.12,H-.36,.09)*band(x,.18,L-.18,.1)*step(1.34,L);
 glass*=margin;frame*=margin;door*=step(2.4,L);sill*=margin;
 float gr=randF(bay+vec2(seed*1.9,seed*.37));
 float muntin=band(fract(f.x*2.),.018,.046,aa*.9)+band(f.y,.55,.57,aa);
 vec3 g=vec3(.113,.184,.198)*(1.+.38*gr)+vec3(.033,.055,.060)*smoothstep(.24,.85,f.y);
 g*=1.-min(.3,muntin*.25);
 g+=vec3(.02,.021,.011)*step(.7,gr);
 vec3 base=diffuseColor.rgb*(coat+brick);
 base=mix(base,base*.42,panel+frame*.15);
 base=mix(base,vec3(.38,.39,.36),sill*.67);
 base=mix(base,g,glass*.92);
 base=mix(base,Z>1.5&&Z<2.5?vec3(.24,.257,.26):vec3(.084,.12,.13),door*.92);
 base=mix(base,base*.65,band(y,-1.,.23,.12)*.62);
 base=mix(base,base*.58,band(y,H-.27,H+.02,.05)*.58);
 diffuseColor.rgb=max(vec3(.001),base);
 float room=(glass+door*.28)*smoothstep(.58,.93,gr)*(.58+.42*step(3.5,Z));
 `).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 totalEmissiveRadiance+=vec3(.74,.406,.139)*uNight*room;`);
};
const rgba=(hex,v=1)=>new T.Color(hex).multiplyScalar(v);
const hashF=(x)=>{const a=Math.sin(x*97.21+51.381)*43758.56;return a-Math.floor(a);};
function projected(a,b){const x=b[0]-a[0],z=b[1]-a[1];return Math.hypot(x,z);}
function datumOf(q){const x=q.map(p=>p[0]),z=q.map(p=>p[1]);const l=Math.min(...x),r=Math.max(...x),t=Math.min(...z),b=Math.max(...z);return {l,r,t,b,cy:heightAt((l+r)*.5,(t+b)*.5)};}
function recordBox(color,x,y,z,w,h,d,angle=0){
 const boxes=extras.get(color)||[];boxes.push([x,y,z,w,h,d,angle]);extras.set(color,boxes);
}
const plazaLook=[0,0];
function localPt(e,u,v=0){return [e.a[0]+e.dx*u+e.nx*v,e.a[1]+e.dz*u+e.nz*v];}
function edgeBox(c,e,u,h,v,w,hh,d){
 const [x,z]=localPt(e,u,v);recordBox(c,x,h,z,w,hh,d,-Math.atan2(e.dz,e.dx));
}
function wallTri(a,b,c,nn,C,k){for(const [x,y,z,u,base] of [a,b,c])rows.push(x,y,z,nn[0],0,nn[1],C.r,C.g,C.b,u,y-base,k.L,k.h,k.style,k.floors,k.seed,k.front);}
function canopyLegs(e,k){
 const n=Math.max(2,Math.floor(e.L/5));
 for(let j=0;j<n;j++){
  const u=e.L*(j+.26)/n,[x,z]=localPt(e,u,-.25),low=heightAt(x,z)-.1,high=k.cy+k.h-.33;
  if(high>low+.22)edgeBox(0x909a98,e,u,(low+high)*.5,-.25,.25,high-low,.25);
 }
}
// First Covibar tower family. The reference gives an eligibility signature,
 // not replacement geometry. New candidates must match every test within the
 // pilot cluster; a wider rollout requires separately verified references.
const covibarFamily=(()=>{
 const start=performance.now(),signature=q=>{
  const lengths=q.map((a,i)=>projected(a,q[(i+1)%q.length])).sort((a,b)=>a-b);
  const area=Math.abs(q.reduce((sum,[x,z],i)=>{const [u,v]=q[(i+1)%q.length];return sum+x*v-z*u;},0))/2;
  const perimeter=lengths.reduce((a,b)=>a+b,0);
  return {lengths:lengths.map(x=>x/perimeter),area,perimeter};
 };
 const master=D.b.find(b=>b[3]==='465777450');
 const results=[],ids=new Set(),base=master&&signature(master[0]);
 if(!base)return {ids,results,elapsed:performance.now()-start};
 for(const [q,height,kind,id,profile,floors] of D.b){
  if(profile!=='apartments'||kind||D.roofTiers?.[id]||D.coreFacade?.[id])continue;
  const dl=Math.hypot((Math.min(...q.map(p=>p[0]))+Math.max(...q.map(p=>p[0])))/2+144.77,
    (Math.min(...q.map(p=>p[1]))+Math.max(...q.map(p=>p[1])))/2+731.62);
  if(dl>88)continue;
  if(floors!==10){results.push({id,floors,reason:'other-height'});continue;}
  const t=signature(q);
  const delta=t.lengths.length===base.lengths.length?t.lengths.reduce((a,b,i)=>a+Math.abs(b-base.lengths[i]),0):null;
  const same=delta!==null&&delta<.12&&Math.abs(t.area/base.area-1)<.06&&Math.abs(t.perimeter/base.perimeter-1)<.05&&height===master[1];
  results.push({id,floors,delta,area:t.area,perimeter:t.perimeter,reason:same?'family':'other-outline'});
  if(same)ids.add(id);
 }
 return {ids,results,elapsed:performance.now()-start};
})();
const naranjoPilot=new Set(['668837467','668838841']), naranjoAudit=[];
const drawnBuildings=D.b.flatMap(row=>{
 const [poly,h,k,id,profile,floors]=row, tier=D.roofTiers?.[id];
 return tier?tier.map(([q,f])=>[q,h,k,id,profile,floors,row[6],f,poly]):[row];
});
for(let idx=0;idx<drawnBuildings.length;idx++){
 const rec=drawnBuildings[idx],key=sectionName(rec);
 let target=sections.get(key);if(!target){target={walls:[],roofs:[]};sections.set(key,target);}
 rows=target.walls;roofs=target.roofs;
 const [q,oldH,kind,id,profile,sourceLevels,roofShape,cadOverride,refQ]=rec, aerialDatum=D.coreFacade?.[id],cadFloors=cadOverride||aerialDatum?.[0]||0;
 const h=cadFloors?cadFloors*(profile==='house'?2.78:2.99)+.47:oldH;
 const style=Math.max(0,profiles.indexOf(profile==='house'&&cadFloors>2?'apartments':profile)),seed=Number(id)%10007;
 if(id==='669085033'||id==='669292048'||id==='669085034')continue;
 if(['669085032','669292047','669292050','669292064'].includes(id))continue;
 if(['669292049','669292051','669292052','669292053','669292054'].includes(id))continue;
 if(['669292055','669292056','669292057','669292058','669292059','669292060'].includes(id))continue;
 if(/^669089(?:584|598|600|602|604|606|607|608|609|610)$/.test(id))continue;
 if(['170349647','100391878','100391870','1074630664','365355704','9192029'].includes(id))continue;
 if(['266311886','665712995','665713005','665714719','665714720','671056171'].includes(id))continue;
 if(kind==='metro'||kind==='h2o'||kind==='futura'||kind==='yelmo'||kind==='hall'||kind==='mall'||id==='658268332'||id==='658268328'||id==='1347995818')continue;
 if(kind==='culture'){
  const k=datumOf(q), edges=q.map((a,i)=>{const b=q[(i+1)%q.length],L=projected(a,b),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;return {a,b,L,dx,dz,nx:dz,nz:-dx,i};});
  featured.culture={...k,h,edges,q,e:edges[6],u:edges[6].L*.49};
  blocks.push({q,l:k.l,r:k.r,t:k.t,b:k.b,kind:'culture'});
  continue;
 }
 const k=datumOf(q);if(refQ)k.cy=datumOf(refQ).cy;k.h=h;k.style=style;k.floors=Math.max(1,Math.min(14,cadFloors||sourceLevels||Math.round(h/(style===2?4.8:3.0))));
 k.seed=seed*.1;
 const dir=Math.sign(q.reduce((tot,[x,z],i)=>{const [u,v]=q[(i+1)%q.length];return tot+x*v-z*u;},0))||1;
 const edges=q.map((a,i)=>{const b=q[(i+1)%q.length],L=projected(a,b),dx=(b[0]-a[0])/(L||1),dz=(b[1]-a[1])/(L||1);return {a,b,L,dx,dz,nx:dz*dir,nz:-dx*dir,i};});
 const longest=[...edges].sort((a,b)=>b.L-a.L)[0];
 const preferred={hall:1,culture:4,mall:3,mcd:2}[kind], frontEdge=preferred!=null?edges[preferred]:longest;
 let foot=k.cy;
 for(const [x,z] of q)foot=Math.min(foot,heightAt(x,z));
 for(let x=k.l;x<=k.r+3;x+=4)for(let z=k.t;z<=k.b+3;z+=4)foot=Math.min(foot,heightAt(x,z));
 foot-=.60;
 const colors=palettes[style],roofTint=aerialDatum?.[1],inCore=!!aerialDatum;
 const warm=roofTint!==null&&roofTint!==undefined&&((roofTint>>16)&255)-((roofTint>>8)&255)>10;
 const rType=hashF(seed+79),fam=inCore?(style<=1?(warm?2:rType>.50?1:0):style===2?(rType>.48?1:0):0):0;
 const shade=Math.floor(hashF(seed)*colors.length);
 const plausible=style===0?[[0xbf906f,0xb08a6b,0xb98875],[0xd0c2ae,0xcac0aa,0xd7c9ae],[0xb37f68,0xb88366,0xbd9070]]:
 style===1?[[0xb58a74,0xb88776,0xa77b68],[0xcbc4b8,0xc3b7a4,0xbdbcab],[0xb17158,0xb67e62,0xa97d65]]:
 style===2?[[0xa2a7a5,0xa9aea9,0x939fa1],[0x9ca5a5,0xa1adab,0xa8aaa3]]:null;
 const cov=covibarFamily.ids.has(id),lineal=covibarLineal.ids.get(id);
 const naranjo=naranjoPilot.has(id)&&!refQ&&!cadFloors&&profile==='apartments'&&sourceLevels===6&&h===19.1;
 if(naranjo)naranjoAudit.push({id,q,h,corners:q.length,floors:k.floors,base:k.cy});
 const wallColor=lineal?lineal.color:naranjo?(id==='668837467'?0xae745f:0xa9715b):cov?0xaf6b50:inCore&&plausible?plausible[fam][shade%3]:colors[shade];
 const topY=k.cy+h, roofHue=style<=1?(hashF(seed+86)<.55?0x946854:0x8b8580):style===2?0xa9a5a0:0xa9a29a;
 const rc=rgba(aerialDatum?.[1]??roofHue,.90+hashF(seed+88)*.19);
 const pitched=style===0&&roofShape!=='flat'&&!refQ&&q.length===4&&aerialDatum?.[2]&&edges.every(e=>e.L>=3);
 if(pitched){
  const k=edges.reduce((w,e)=>e.L>w.L?e:w,edges[0]).i,Q=[q[k],q[(k+1)%4],q[(k+2)%4],q[(k+3)%4]];
  const mid=(a,b,t)=>[mixR(a[0],b[0],t),mixR(a[1],b[1],t)];
  const rib0=mid(mid(Q[0],Q[3],.5),mid(Q[1],Q[2],.5),.18),rib1=mid(mid(Q[0],Q[3],.5),mid(Q[1],Q[2],.5),.82);
  const height=Math.min(1.65,edges[(k+1)%4].L*.18);
  const pv=(q,y)=>[q[0],y,q[1]];
  for(const tri of [[pv(Q[0],topY),pv(Q[1],topY),pv(rib1,topY+height)],[pv(Q[0],topY),pv(rib1,topY+height),pv(rib0,topY+height)],[pv(Q[2],topY),pv(Q[3],topY),pv(rib0,topY+height)],[pv(Q[2],topY),pv(rib0,topY+height),pv(rib1,topY+height)],[pv(Q[0],topY),pv(Q[3],topY),pv(rib0,topY+height)],[pv(Q[1],topY),pv(Q[2],topY),pv(rib1,topY+height)]]){
   const [a,b,c]=tri;if((b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0])>0)tri.reverse();
   for(const p of tri)roofs.push(...p,rc.r,rc.g,rc.b);
  }
 }else for(const ia of T.ShapeUtils.triangulateShape(q.map(([x,z])=>new T.Vector2(x,z)),[])){
  const [a,b,c]=ia.map(i=>q[i]);
  if((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])>0)ia.reverse();
  for(const id of ia){const [x,z]=q[id];roofs.push(x,topY,z,rc.r,rc.g,rc.b);}
 }
 for(const e of edges){
  if(e.L<.055)continue;
  const front=Number(e===frontEdge), c=rgba(wallColor,.94+hashF(seed+e.i*3)*.10);
  const edgeTop=topY;
  const yb=style===5?edgeTop-.29:foot;
  const a=[e.a[0],yb,e.a[1],0,k.cy], b=[e.b[0],yb,e.b[1],e.L,k.cy];
  const d=[e.a[0],edgeTop,e.a[1],0,k.cy], f=[e.b[0],edgeTop,e.b[1],e.L,k.cy];
  const cfg={...k,L:e.L,front:front+(lineal?5:naranjo?4:cov?3:fam)*2,h:edgeTop-k.cy,floors:k.floors};
  if(dir>0){wallTri(a,f,b,[e.nx,e.nz],c,cfg);wallTri(a,d,f,[e.nx,e.nz],c,cfg);}
  else{wallTri(a,b,f,[e.nx,e.nz],c,cfg);wallTri(a,f,d,[e.nx,e.nz],c,cfg);}
  if(style===5&&e.L>3)canopyLegs(e,k);
  if(cov&&e.L>3.75){
   for(const y of [k.cy+1.00,edgeTop-.24])edgeBox(0x935e48,e,e.L*.5,y,.022,e.L-.048,.12,.074);
  }
  // Shallow lintels/sills only on clear street-facing spans. If an edge
  // is a medianera, keep the mapped wall but do not project geometry into it.
  if(lineal&&e.L>9.6){
   const columns=Math.max(1,Math.floor(e.L/3.7+.30)), bay=e.L/columns;
   const near=D.b.filter(([other,_,kind,otherId])=>otherId!==id&&other.some(([x,z])=>x>k.l-8&&x<k.r+8&&z>k.t-8&&z<k.b+8));
   for(let j=0;j<columns;j++){
    const u=(j+.5)*bay;
    if([u-bay*.35,u,u+bay*.35].some(t=>near.some(([q])=>inside(...localPt(e,t,.42),q))))continue;
    for(let i=1;i<k.floors;i++){
     const y=k.cy+(i+.235)*(h-.27)/k.floors;
     edgeBox(0x9a8f84,e,u,y,.075,bay*.71,.095,.15);
     lineal.sills++;
    }
   }
  }
  if(!lineal&&!cov&&!naranjo&&style===1&&k.floors>1&&front&&e.L>7&&hashF(seed+4)<.60){
   const count=Math.max(2,Math.floor(e.L/2.75+.3)), step=e.L/count;
   for(let floor=1;floor<k.floors;floor++)for(let j=0;j<count;j++){
    if(hashF(seed+8+j*4)<.36)continue;
    const u=(j+.5)*step, yy=k.cy+(h-.27)/k.floors*(floor+.145);
    const w=Math.min(step*.77,2.5);
    edgeBox(0xb1a89b,e,u,yy,.46,w,.15,.95);
    edgeBox(0x4f5354,e,u,yy+.88,.91,w,.064,.06);
    for(let n=0;n<5;n++)edgeBox(0x4f5354,e,u+((n/4)-.5)*w,yy+.47,.91,.032,.8,.037);
   }
  }
 }
 if(style!==5)blocks.push({q,l:k.l,r:k.r,t:k.t,b:k.b});
 if(kind&&['hall','mall','mcd'].includes(kind))featured[kind]={e:frontEdge,edges,...k};

}
function vertexMesh(src,stride,attrs,m){
 const data=new T.InterleavedBuffer(new Float32Array(src),stride),g=new T.BufferGeometry();
 for(const [name,n,index] of attrs)g.setAttribute(name,new T.InterleavedBufferAttribute(data,n,index));
 if(!g.getAttribute('normal'))g.computeVertexNormals();
 const mesh=new T.Mesh(g,m);mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);return mesh;
}
for(const {walls,roofs} of sections.values()){
 if(walls.length)vertexMesh(walls,17,[['position',3,0],['normal',3,3],['color',3,6],['coordsF',4,9],['infoF',4,13]],wallsMaterial);
 if(roofs.length)vertexMesh(roofs,6,[['position',3,0],['color',3,3]],roofsMaterial);
}

function sign(text,e,u,y,v,w,h,fg,bg=null){
 const c=document.createElement('canvas');c.width=1024;c.height=192;
 const g=c.getContext('2d');if(bg){g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);}
 g.textAlign='center';g.textBaseline='middle';g.font='800 79px system-ui';g.fillStyle=fg;g.fillText(text,512,96,984);
 mural(c,e,u,y,v,w,h);
}
function mural(c,e,u,y,v,w,h){
 const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:tx,transparent:true,alphaTest:.1,depthWrite:true,roughness:.65,side:T.DoubleSide}));
 const [x,z]=localPt(e,u,v);m.position.set(x,y,z);
 m.rotation.y=Math.atan2(e.nx,e.nz);
 scene.add(m);
}
function addClock(e,u,y,v){
 const c=document.createElement('canvas');c.width=c.height=256;
 const g=c.getContext('2d');g.translate(128,128);
 g.beginPath();g.arc(0,0,115,0,Math.PI*2);g.fillStyle='#24282b';g.fill();
 g.beginPath();g.arc(0,0,101,0,Math.PI*2);g.fillStyle='#e7e4dc';g.fill();
 for(let i=0;i<12;i++){const a=i*Math.PI/6;g.beginPath();g.moveTo(Math.sin(a)*86,-Math.cos(a)*86);g.lineTo(Math.sin(a)*96,-Math.cos(a)*96);g.lineWidth=i%3===0?5:3;g.strokeStyle='#363838';g.stroke();}
 g.lineCap='round';for(const [a,len,w] of [[-.94,49,10],[.94,71,7]]){g.beginPath();g.moveTo(0,0);g.lineTo(Math.sin(a)*len,-Math.cos(a)*len);g.lineWidth=w;g.stroke();}
 mural(c,e,u,y,v,1.22,1.22);
}
const boxLight=0xc6beb0,brickC=0xa36652;
// Ayuntamiento de Rivas: administrative annex vs. old Alcaldía.
// Explicitly modelled from the supplied façade references and IGN PNOA (0.2 m).
// This is an exterior art pass; shared deck trajectories and terrain sampling are left intact.
const aytoRefinement=(()=>{
 const q=D.b.find(b=>b[3]==='266311885')?.[0];
 if(!q||q.length<15)return null;
 const colors={terra:0xb26b52,terraB:0x9f583f,terracap:0xa46550,band:0x815e52,rail:0x747e7b,gl:0x4c6a73,
  frame:0x9eaca8,concrete:0xb5b7ad,pale:0xc2c3b9,blueWall:0x8e9da1,baseBlue:0x57767b,bottom:0x65818a,roof:0xa4a296,
  slab:0x777e7a,shadow:0x434d4f,railGlass:0x547c80,roofSolar:0x273b4d};
 const highBase=-2.30,H=8.68,lowY=1.56,corner=[-55.45,51.94];
 const tall=[...q.slice(0,10),corner,q[13],q[14]];
 const bridge=D.coreDetails.hallBridge, dx=bridge[1][0]-bridge[0][0], dz=bridge[1][1]-bridge[0][1], Len=Math.hypot(dx,dz);
 const side=([x,z])=>((x-bridge[0][0])*dz-(z-bridge[0][1])*dx)/Len;
 // Limit the low wing to the west of the existing pedestrian bridge: the OSM
 // envelope also includes its recessed undercroft, not just solid walls.
 const raw=[q[12],q[13],corner,q[9],q[10],q[11]],stone=[];
 for(let i=0;i<raw.length;i++){
  const a=raw[i], b=raw[(i+1)%raw.length], sa=side(a)-1.78,sb=side(b)-1.78;
  if(sa>=0)stone.push(a);
  if((sa>=0)!=(sb>=0)){const t=sa/(sa-sb);stone.push([mixR(a[0],b[0],t),mixR(a[1],b[1],t)]);}
 }
 function edge(a,b,normal=1){
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
  return {a,b,L,dx,dz,nx:dz*normal,nz:-dx*normal};
 }
 function es(poly){
  const sign=Math.sign(poly.reduce((s,[x,z],i)=>{const [u,v]=poly[(i+1)%poly.length];return s+x*v-z*u;},0))||1;
  return poly.map((p,i)=>({...edge(p,poly[(i+1)%poly.length],sign),i}));
 }
 const xyz=(p,y)=>[p[0],y,p[1]];
 function plate(poly,y,c){
  const tri=T.ShapeUtils.triangulateShape(poly.map(([x,z])=>new T.Vector2(x,z)),[]);
  const list=tri.flatMap(t=>t.flatMap(i=>xyz(poly[i],y)));
  return customGeometry(list,mat(c));
 }
 function customGeometry(list,m){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(list,3));g.computeVertexNormals();
  const mesh=new T.Mesh(g,m);mesh.receiveShadow=mesh.castShadow=true;scene.add(mesh);return mesh;
 }
 function skin(e,n,y0,y1,c,depth=.115,a=.0,b=e.L){
  if(b-a>.013&&y1-y0>.013)edgeBox(c,e,(a+b)*.5,(y0+y1)*.5,n,b-a,y1-y0,depth);
 }
 const panelYs=[[2.56,4.14],[5.60,7.36]];
 const bluePanels=[0x4e6971,0x597781,0x567078,0x637b7e,0x506770];
 function lightGlazing(e,a,b,y0,y1,nameColor=bluePanels){
  const N=Math.max(2,Math.floor((b-a)/1.69)),w=(b-a)/N;
  skin(e,.02,y0,y1,colors.shadow,.16,a,b);
  for(let i=0;i<N;i++){
   const k=a+i*w, col=nameColor[i%nameColor.length];
   skin(e,.125,y0+.054,y1-.061,col,.070,k+.075,k+w-.054);
   edgeBox(0x9aa9a5,e,k,y0+(y1-y0)/2,.183,.059,y1-y0,.068);
   if(y1-y0>.84)skin(e,.187,y0+(y1-y0)*.39,y0+(y1-y0)*.39+.049,colors.frame,.050,k,k+w);
  }
  edgeBox(colors.frame,e,b,(y0+y1)/2,.183,.059,y1-y0,.068);
 }
 const panelColors=[0xa25039,0xa8583c,0xaf5b41,0xa5553c,0xb26246,0xab553d,0xa75138];
 let panelTiles=0, ventSlots=0, referenceBands=0;
 function tileBand(e,start,end,y0,y1,salt){
  const n=Math.max(2,Math.round((y1-y0)/.226)),h=(y1-y0)/n,w=1.28;
  for(let j=0;j<n;j++){
   const off=(j%3)*w*.36;
   for(let x=start-off,k=0;x<end;x+=w,k++){
    const a=Math.max(start,x)+.008,b=Math.min(end,x+w)-.008;
    skin(e,.142,y0+j*h+.008,y0+(j+1)*h-.008,panelColors[Math.floor(hashF(k*7.7+j*19.1+salt)*panelColors.length)],.057,a,b);
    if(b-a>.013)panelTiles++;
   }
  }
 }
 function louvres(e,a,b,y0,y1,visibleRows){
  lightGlazing(e,a,b,y0,y1);
  const N=visibleRows||Math.max(3,Math.round((y1-y0)/.245));
  for(let j=0;j<N;j++){
   const y=y0+(y1-y0)*(j+.47)/N;
   skin(e,.325,y,y+.068,0x964e38,.265,a-.035,b+.025);
   skin(e,.471,y+.05,y+.067,0xb37056,.031,a-.02,b+.01);
  }
  for(let u=a+.39;u<b;u+=2.76)
   edgeBox(0x596668,e,u,(y0+y1)/2,.239,.038,y1-y0,.066);
  if(visibleRows)referenceBands++;
 }
 function ventStrip(e,a,b,y){
  const w=.074;
  skin(e,.173,y-.037,y+.211,0x99533a,.022,a,b);
  for(let u=a+.031;u<b-.04;u+=w){
   skin(e,.197,y,y+.172,0x603329,.017,u,u+.026);
   ventSlots++;
  }
 }
 function ornament(e,u,y,n,w,h,format){
  const c=document.createElement('canvas');c.width=1024;c.height=340;
  const g=c.getContext('2d');g.textBaseline='top';
  const fg=format==='terracotta'?'#3e2d25':'#333e41';
  g.fillStyle=format==='terracotta'?'#e7d8c3':'#a35c48';
  if(format!=='terracotta'){g.beginPath();g.moveTo(20,46);g.lineTo(170,69);g.lineTo(92,313);g.closePath();g.fill();}
  g.fillStyle=format==='terracotta'?'#efe0cc':'#ece9da';
  const X=format==='terracotta'?79:95,Y=111;
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4,b=a+.26;
   g.beginPath();g.moveTo(X+13*Math.cos(a+.12),Y+13*Math.sin(a+.12));g.lineTo(X+42*Math.cos(a),Y+42*Math.sin(a));
   g.lineTo(X+43*Math.cos(b),Y+43*Math.sin(b));g.closePath();g.fill();
  }
  g.beginPath();g.arc(X,Y,16,0,Math.PI*2);g.fill();
  g.fillStyle=fg;g.font='800 79px system-ui';g.fillText('RIVAS VACIAMADRID',174,60,824);
  g.font='550 64px system-ui';g.fillText('Ayuntamiento',175,146,810);
  g.fillText('Servicios Administrativos',175,215,810);
  mural(c,e,u,y,n,w,h);
 }
 const front=es(tall);
 plate(tall,H-.11,colors.roof);
 for(const e of front){
  const n=e.i,local=Math.min(highBase,heightAt(...e.a),heightAt(...e.b),heightAt(...localPt(e,e.L*.5)))-.25;
  const courtyard=[0,1,2,3,4,5].includes(n),rear=[6,7,8,9,10].includes(n),lowCoarse=Math.min(-2.9,local);
  if(!courtyard&&!rear){skin(e,-.044,lowCoarse,1.58,colors.shadow);}
  else if(courtyard&&e.L>3)lightGlazing(e,.09,e.L-.10,lowCoarse,1.55);
  else if(rear&&e.L>2.6){
   if(n===9){
    const u=e.L*.29651, half=1.79;
    if(u-half>.35)lightGlazing(e,.11,u-half,lowCoarse,1.42,[0x485c5d,0x637b79,0x4b6162]);
    if(u+half<e.L-.35)lightGlazing(e,u+half,e.L-.10,lowCoarse,1.42,[0x485c5d,0x637b79,0x4b6162]);
   }else lightGlazing(e,.11,e.L-.10,lowCoarse,1.42,[0x485c5d,0x637b79,0x4b6162]);
   // Rear walk crosses beneath the overhang, no fake wall at its endpoint.
  }
  for(const [a,b] of [[1.50,2.52],[4.12,5.61],[7.34,H-.055]])skin(e,.033,a,b,n%4?colors.terra:colors.terraB,.19);
  for(const [a,b] of [[1.57,2.44],[4.19,5.53],[7.41,H-.10]])
   tileBand(e,.038,e.L-.039,a,b,n*7.1+a);
  if([1,2,8,9,10,11,12].includes(n)&&e.L>7){
   ventStrip(e,e.L*.15,e.L*.59,4.35);
   if(n===11||n===1)ventStrip(e,e.L*.67,e.L*.90,4.35);
  }
  for(const [a,b] of panelYs){
   if(e.L>10){
    const cuts=n===1?[[.12,e.L*.89],[e.L*.92,e.L-.09]]:
     n===8||n===9?[[.10,e.L*.62],[e.L*.665,e.L-.10]]:[[.12,e.L-.12]];
    for(const [l,h] of cuts)louvres(e,l,h,a,b,n===11||n===12?6:0);
   }else if(e.L>2.2&&[0,2,3,5,7,8,10,11,12].includes(n))louvres(e,.16,e.L-.16,a,b);
   else skin(e,.054,a,b,colors.terra,.13);
  }
  skin(e,.068,H-.10,H+.13,colors.terracap,.28);
  skin(e,-.51,H+.11,H+.43,colors.pale,.13);
  if(courtyard&&e.L>7)for(let k=.47;k<e.L-.35;k+=5.92){
   const [x,z]=localPt(e,k,.63),b=Math.min(heightAt(x,z),highBase)-.10;
   const g=new T.CylinderGeometry(.153,.166,1.59-b,12),o=new T.Mesh(g,mat(0xb9bdb2));
   o.position.set(x,(1.59+b)*.5,z);o.castShadow=o.receiveShadow=true;scene.add(o);
  }
 }
 ornament(front[1],front[1].L*.65,2.02,.246,6.70,1.45,'terracotta');
 // Reflected blue glazing is still readable in the shaded lower facade.
 // Subtle emissive bias only on panes; one mesh per shade, no injected lights.
 const lower=new Map();
 function lowerQuad(col,e,a,b,y0,y1,n){
  if(!lower.has(col))lower.set(col,[]);
  const A=xyz(localPt(e,a,n),y0),B=xyz(localPt(e,b,n),y0),
   C=xyz(localPt(e,b,n),y1),D=xyz(localPt(e,a,n),y1);
  lower.get(col).push(...A,...B,...C,...A,...C,...D);
 }
 for(const i of [1,2,4,5]){
  const e=front[i];if(e.L<3.0)continue;
  const lo=Math.min(-2.81,heightAt(...e.a)-.12,heightAt(...e.b)-.12);
  const K=Math.max(2,Math.round(e.L/1.82));
  for(let k=0;k<K;k++){
   const a=k*e.L/K+.055,b=(k+1)*e.L/K-.055;
   const palette=[0x4e696b,0x58808d,0x607a7d,0x4c6066,0x658383];
   lowerQuad(palette[(i+k)%5],e,a,b,lo+.14,-.96,.237);
   lowerQuad(palette[(i+k+1)%5],e,a,b,-.90,1.43,.237);
   lowerQuad(0x9ca8a1,e,a-.031,a+.016,lo+.02,1.49,.249);
   lowerQuad(0x94a29d,e,a,b,-.946,-.89,.250);
   lowerQuad(0x879697,e,a,b,.42,.465,.250);
  }
 }
 for(const [col,verts] of lower){
  const m=new T.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.42,roughness:.52,metalness:.1,side:T.DoubleSide});
  const o=customGeometry(verts,m);o.castShadow=false;
 }
 // Broad blue-grey low wing; masonry/drip line above a ribbed teal translucent ribbon.
 plate(stone,lowY,0xaaa18d);
 const low=es(stone);
 for(const e of low){
  const lo=Math.min(heightAt(...localPt(e,e.L*.5)),heightAt(...e.a),heightAt(...e.b))-1.4;
  skin(e,-.025,lo,lowY,colors.blueWall,.17);
  skin(e,.095,lo+.014,lowY-1.10,colors.baseBlue,.080);
  for(let u=.16;u<e.L-.13;u+=.227)skin(e,.152,lo+.06,lowY-1.16,0x67848a,.038,u,u+.024);
  for(let y=lowY-1.02;y<lowY-.18;y+=.353)
   skin(e,.069,y,y+.024,0x7d8e91,.036,.03,e.L-.027);
  skin(e,.086,lowY-.089,lowY+.035,0xb6b8ad,.18);
 }
 const nameFace=low.filter(e=>e.L>6&&e.nz>.36).sort((a,b)=>a.L*.18+localPt(a,a.L/2)[1]-(b.L*.18+localPt(b,b.L/2)[1])).at(-1)||low[4];
 // Courses on the masonry carrying the municipal wordmark, set back from the text.
 const stoneColors=[0xa2ada9,0xadb8b1,0x9ca9a8,0xaab5b1,0xa5afa9,0xb2b9b1];
 let stoneTiles=0;
 for(let j=0;j<4;j++){
  const y=lowY-2.37+j*.575,offset=(j%2)*.49;
  for(let u=-offset,k=0;u<nameFace.L;u+=1.02,k++){
   const a=Math.max(.07,u)+.011,b=Math.min(nameFace.L-.07,u+1.02)-.011;
   skin(nameFace,.179,y+.008,y+.567,stoneColors[Math.floor(hashF(k*3.23+j*7.9)*stoneColors.length)],.046,a,b);
   if(b-a>.013)stoneTiles++;
  }
 }
 ornament(nameFace,nameFace.L*.33,lowY-.72,.225,Math.min(nameFace.L*.80,8.15),1.48,'stone');
 // Low wing to the right of the south entry, whose mural is a six-colour geometric design.
 const muralE=edge([-42.34,61.78],[-21.45,70.15],-1),mY=.23,mW=muralE.L;
 skin(muralE,-.20,-2.62,mY,0x668285,.31);
 skin(muralE,-.07,mY-1.22,mY+.08,0x3e4c4e,.22);
 skin(muralE,-.18,mY+.055,mY+.32,0xc0baaa,1.82);
 const muralCanvas=document.createElement('canvas');muralCanvas.width=1024;muralCanvas.height=144;
 const ctx=muralCanvas.getContext('2d');
 const pal=[['#d6c686','#b9ac77','#e0d39d'],['#cfb987','#ba8f71','#d9af91'],['#bd8da1','#b07e95','#aa929f'],['#8d8ba5','#aa91aa','#7e86a2'],['#6f9fae','#70aeb8','#7091a8']];
 for(let i=0;i<5;i++){
  const x=106+i*203,o=70,R=70;
  const points=Array.from({length:6},(_,j)=>[x+R*Math.cos(Math.PI*j/3),o+R*Math.sin(Math.PI*j/3)]);
  for(let j=0;j<3;j++){
   ctx.beginPath();ctx.moveTo(x,o);
   for(let v=0;v<=2;v++)ctx.lineTo(...points[(2*j+v)%6]);
   ctx.closePath();ctx.fillStyle=pal[i][j];ctx.fill();
  }
 }
 mural(muralCanvas,muralE,mW*.52,mY-.56,.077,mW*.90,1.22);
 // Narrow visual trench beside the low west wing: geometry traces the real path,
 // preserving the existing hallSouth gameplay deck. A low stone cap keeps it legible.
 const trench=edge([-84.55,63.72],[-70.75,31.12]), trenchN=trench.L;
 const trenchSurface=[],count=Math.ceil(trenchN/.38);
 function trenchVertex(u,v){
  const q=localPt(trench,u,v);return xyz(q,heightAt(...q)+.037);
 }
 for(let i=0;i<count;i++)for(let j=0;j<6;j++){
  const a=trenchN*i/count,b=trenchN*(i+1)/count,v=(j/6-.5)*2.32,w=((j+1)/6-.5)*2.32;
  const A=trenchVertex(a,v),B=trenchVertex(a,w),C=trenchVertex(b,w),D=trenchVertex(b,v);
  // terrain-conforming finish; no new collider, no change to walking level.
  trenchSurface.push(...A,...C,...B,...A,...D,...C);
 }
 const trenchFinish=customGeometry(trenchSurface,new T.MeshStandardMaterial({color:0x758482,roughness:.95,side:T.DoubleSide}));
 trenchFinish.castShadow=false;trenchFinish.name='Pavimento de la rampa de Servicios';
 for(let i=0;i<19;i++){
  const u=(i+.5)*trenchN/19,w=trenchN/19+.026;
  for(const s of [-1,1]){
   const h=heightAt(...localPt(trench,u,s*1.38));
   edgeBox(0xc0c0b4,trench,u,h+.135,s*1.29,w,.33,.23);
   if(s===-1&&i>1)edgeBox(0x8b9591,trench,u,h+.52,s*1.28,w,.042,.044);
  }
 }
 // The translucent public fronts of the existing hallFront bridge; same width and slope.
 const frontDeck=coreDecks.find(d=>d.id==='hallFront');
 const deckEdge=edge(frontDeck.a,frontDeck.b);
 const glassM=new T.MeshStandardMaterial({color:0x699895,transparent:true,opacity:.35,roughness:.36,side:T.DoubleSide,depthWrite:false});
 const glassVerts=[];
 for(const n of [-2.64,2.64])for(let i=0;i<18;i++){
  const u=deckEdge.L*i/18,f=deckEdge.L*(i+1)/18,y=mixR(frontDeck.ya,frontDeck.yb,i/18),yy=mixR(frontDeck.ya,frontDeck.yb,(i+1)/18);
  const a=xyz(localPt(deckEdge,u,n),y+.14),b=xyz(localPt(deckEdge,f,n),yy+.14),c=xyz(localPt(deckEdge,f,n),yy+.82),d=xyz(localPt(deckEdge,u,n),y+.82);
  glassVerts.push(...a,...b,...c,...a,...c,...d);
  edgeBox(0x849b98,deckEdge,u,y+.51,n,.052,.85,.063);
 }
 const barrier=customGeometry(glassVerts,glassM);barrier.castShadow=false;barrier.renderOrder=2;
 // Keep the solar rows around the rooftop plant instead of colouring the whole roof.
 function arrayAt(e,u,n,xx,zz){
  const p=localPt(e,u,n),angle=-Math.atan2(e.dz,e.dx);
  recordBox(colors.roofSolar,p[0],H+.132,p[1],xx,.095,zz,angle);
  const cols=Math.floor(xx/.94);
  for(let k=0;k<=cols;k++)edgeBox(0x657584,e,u+(k/cols-.5)*xx,H+.188,n,.017,.024,zz);
  edgeBox(0x627381,e,u,H+.191,n,xx,.026,.046);
 }
 const f=front[1];
 for(const n of [-1.83,-4.71])for(const u of [3.61,10.67,17.74])arrayAt(f,u,n,6.64,2.42);
 for(const n of [-18.81,-21.69])for(const u of [4.11,11.44,18.79])arrayAt(f,u,n,6.82,2.46);
 for(const u of [1.32,3.54,5.81])for(const n of [-7.5,-11.1,-14.5])arrayAt(f,u,n,1.9,2.95);
 for(const [u,n,w,h,d] of [[f.L*.56,-10.65,7,1.30,5.12],[f.L*.74,-10.93,2.37,1.45,3.5],[f.L*.53,-15,6.90,.73,1.8]]){
  const [x,z]=localPt(f,u,n);recordBox(0x9ca5a3,x,H+h*.5,z,w,h,d,-Math.atan2(f.dz,f.dx));
  recordBox(0xc0b8a8,x,H+h+.045,z,w,.089,d,-Math.atan2(f.dz,f.dx));
 }
 // Long concrete benches and bicycle loops outside the administrative glass.
 const court=edge([-31.70,8.82],[-16.12,15.64]);
 for(const [u,n] of [[3.31,.0],[9.52,.38],[14.12,-.41]]){
  const y=heightAt(...localPt(court,u,n));
  edgeBox(0xaaaead,court,u,y+.427,n,3.10,.22,.555);
  for(const k of [-1.22,1.22])edgeBox(0x8f9692,court,u+k,y+.26,n,.30,.43,.48);
 }
 const bike=edge([-33.4,16.9],[-29.07,18.68]);
 for(let i=0;i<7;i++){
  const u=.31+i*.62,[x,z]=localPt(bike,u,.22),y=heightAt(x,z);
  for(const k of [-.21,.21])edgeBox(0x939c98,bike,u+k,y+.27,.22,.045,.58,.051);
  edgeBox(0xa6aeaa,bike,u,y+.56,.22,.45,.045,.056);
 }
 return {annex:'266311885',clockBuilding:'658268332',mainWall:true,lowSiac:true,frontDeck:frontDeck.width,westSlit:trenchN,trenchTriangles:trenchSurface.length/9,facadeArt:{panelTiles,ventSlots,referenceBands,stoneTiles}};
})();

const municipal=(()=>{
 const around=D.coreDetails;
 const old=D.b.find(b=>b[3]==='658268332'),annex=D.b.find(b=>b[2]==='hall'),mall=D.b.find(b=>b[2]==='mall');
 if(!old||!annex||!mall)return null;
 const colors={terra:0xa25a42,terraLight:0xb97962,stone:0xc9c3aa,limestone:0xc7c8bb,soffit:0x777e77,glass:0x5c767a,shadowGlass:0x384a51,rail:0x687977,silver:0xb1b5b0,darkMetal:0x555d60,intermediate:0x8d9596};
 const brickTextures=(()=>{
  const c=document.createElement('canvas');c.width=512;c.height=256;
  const g=c.getContext('2d');g.fillStyle='#695b50';g.fillRect(0,0,512,256);
  for(let y=0;y<8;y++)for(let x=-1;x<8;x++){
   const h=Math.floor(hashF(y*13+x+16)*24),xx=x*64+(y%2?32:0);
   g.fillStyle=`rgb(${154+h},${92+h},${68+h})`;g.fillRect(xx+1,y*32+1,62,30);
   for(let i=0;i<36;i++){g.fillStyle=hashF(i+x*y+.5)>.5?'#94817229':'#2d1f1a26';g.fillRect(xx+3+hashF(i*.527+x)*58,y*32+3+hashF(i+y*.918)*25,2+i%3,1);}
  }
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return tex;
 })();
 function brick(e,u,y,n,w,h){
  const copy=brickTextures.clone();copy.repeat.set(w/2.06,h/.69);copy.needsUpdate=true;
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:copy,roughness:.92,color:0xe9ddd2}));
  const [x,z]=localPt(e,u,n);m.position.set(x,y,z);m.rotation.y=Math.atan2(e.nx,e.nz);
  m.receiveShadow=true;scene.add(m);
 }
 const roll=(q)=>Math.sign(q.reduce((s,[x,z],i)=>{const [u,v]=q[(i+1)%q.length];return s+x*v-z*u;},0));
 function E(a,b,normal=1){const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);
  return {a,b,L,dx:dx/L,dz:dz/L,nx:dz/L*normal,nz:-dx/L*normal};}
 const edges=q=>q.map((p,i)=>E(p,q[(i+1)%q.length],roll(q)));
 const P=(p,y)=>[p[0],y,p[1]];
 function from(arr,c){if(!arr.length)return null;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(arr,3));g.computeVertexNormals();const obj=new T.Mesh(g,mat(c));obj.castShadow=true;obj.receiveShadow=true;scene.add(obj);return obj;}
 function fill(q,y,c){const a=[],tri=T.ShapeUtils.triangulateShape(q.map(([x,z])=>new T.Vector2(x,z)),[]);
  for(const u of tri)for(const i of u){a.push(...P(q[i],typeof y==='function'?y(q[i]):y));}return from(a,c);}
 function rail(e,lo,hi,y,n,c=colors.rail){
  edgeBox(c,e,(lo+hi)/2,y+.92,n,hi-lo,.069,.061);
  edgeBox(c,e,(lo+hi)/2,y+.13,n,hi-lo,.037,.045);
  for(let u=lo+.08;u<=hi;u+=.247)edgeBox(c,e,u,y+.51,n,.037,.84,.042);
 }
 function podium(q,top,c){
  fill(q,top,c);
  for(const e of edges(q)){
   const mid=localPt(e,e.L*.5),g=heightAt(...mid)-.16,y=(top+g)*.5;
   if(top>g)edgeBox(c,e,e.L*.5,y,0,e.L,top-g,.15);
  }
 }
 function wall(e,u,y,n,w,h,c){edgeBox(c,e,u,y,n,w,h,.14);}
 function window(e,u,y,n,w,h,panes=3,c=colors.glass){
  wall(e,u,y,n-.038,w+.14,h+.14,colors.silver);
  edgeBox(c,e,u,y,n+.043,w,h,.09);
  for(let j=1;j<panes;j++)edgeBox(colors.rail,e,u+w*(j/panes-.5),y,n+.102,.045,h,.066);
  edgeBox(0x9ea9a7,e,u,y-h*.20,n+.11,w,.049,.044);
 }
 function shell(q,base,roof,wallC,roofC,portal=null){
  const es=edges(q);fill(q,roof,roofC);
  for(const e of es){
   const under=Math.min(base-.20,heightAt(...localPt(e,e.L*.5))-.31);
   if(portal&&e.i===undefined&&es.indexOf(e)===portal.index){
    const U=e.L*portal.u,low=Math.max(.10,U-2.0),hi=Math.min(e.L-.10,U+2.0),lintel=1.22;
    wall(e,low*.5,(roof+under)*.5,-.06,low+.02,roof-under,wallC);
    wall(e,(hi+e.L)*.5,(roof+under)*.5,-.06,e.L-hi+.02,roof-under,wallC);
    wall(e,(low+hi)*.5,(roof+lintel)*.5,-.06,hi-low+.03,roof-lintel,wallC);
    brick(e,low*.5,(roof+under)*.5,.018,Math.max(.09,low-.03),roof-under-.03);
    brick(e,(hi+e.L)*.5,(roof+under)*.5,.018,Math.max(.09,e.L-hi-.03),roof-under-.03);
    brick(e,(low+hi)*.5,(roof+lintel)*.5,.018,hi-low-.02,roof-lintel-.03);
   }else wall(e,e.L*.5,(roof+under)*.5,-.06,e.L,roof-under,wallC);
   edgeBox(roofC,e,e.L*.5,roof-.08,.09,e.L,.16,.29);
  }
  return es;
 }
 function narrowGable(q,y,rise){
  const unit=(a,b,t)=>[mixR(a[0],b[0],t),mixR(a[1],b[1],t)];
  const p=unit(q[0],q[3],.50),r=unit(q[1],q[2],.50);
  const a=P(q[0],y),b=P(q[1],y),c=P(q[2],y),d=P(q[3],y),j=P(p,y+rise),k=P(r,y+rise);
  from([...a,...b,...k,...a,...k,...j],0xa1674e);
  from([...c,...d,...j,...c,...j,...k],0x945b46);
  from([...a,...j,...d,...b,...c,...k],0x974f3d);
  const e=E(p,r);edgeBox(0x87523f,e,e.L*.5,y+rise+.02,0,e.L,.09,.19);
 }
 function keepCollision(q,kind){const xx=q.map(p=>p[0]),zz=q.map(p=>p[1]);blocks.push({q,l:Math.min(...xx),r:Math.max(...xx),t:Math.min(...zz),b:Math.max(...zz),kind});}
 function label(text,e,u,y,n,w,h,bg=null,fg='#323630'){sign(text,e,u,y,n,w,h,fg,bg);}
 // West: 2006 administrative annex. It is not the clock-tower building.
 const a=annex[0], b0=-2.30,wallT=b0+10.98;
 keepCollision(a,'hall');
 // The stair, separate front plinth and the street-level south connection all remain distinct.
 for(const d of coreDecks){
  const e=E(d.a,d.b), N=d.steps||Math.max(3,Math.ceil(e.L/1.32));
  for(let i=0;i<N;i++){
   const k=i/N,j=(i+1)/N,u=e.L*(i+.50)/N;
   const f=d.steps?k:(i+.5)/N;
   const yy=mixR(d.ya,d.yb,f);
   if(d.steps){
    const base=heightAt(...localPt(e,u))-.11;
    const h=d.id==='hallNorth'?Math.max(.15,yy-base):.210;
    edgeBox(d.id==='hallNorth'?0xa4a69e:colors.stone,e,u,yy-h*.5,0,e.L/N+.062,h,d.width);
    if(d.id==='hallNorth'){
     edgeBox(0xddd4bd,e,u-e.L/N*.47,yy+.005,0,.057,.024,d.width+.035);
     if(i===0||i===N-1)for(let k=0;k<8;k++)edgeBox(0xa0824f,e,u,yy+.013,(k-3.5)*d.width/8,.120,.015,1.08);
     if(i%2===0)for(const v of [-5.98,-2.14,2.14,5.98])edgeBox(colors.rail,e,u,yy+.45,v,.051,.90,.056);
    }
   }else{
    const p0=e.L*k,p1=e.L*j,loY=mixR(d.ya,d.yb,k),hiY=mixR(d.ya,d.yb,j),w=d.width*.5;
    const a=localPt(e,p0,-w),b=localPt(e,p1,-w),c=localPt(e,p1,w),z=localPt(e,p0,w);
    from([...P(a,loY),...P(b,hiY),...P(c,hiY),...P(a,loY),...P(c,hiY),...P(z,loY)],colors.limestone);
    if(d.id==='hallSouth'||d.id==='piruliWalk'){
     for(const side of [-w,w]){
      const A=localPt(e,p0,side),B=localPt(e,p1,side);
      from([...P(A,loY),...P(B,hiY),...P(B,hiY-.37),...P(A,loY),...P(B,hiY-.37),...P(A,loY-.37)],colors.soffit);
      const points=[localPt(e,p0,side),localPt(e,p1,side)];
      const axis=new T.Vector3(points[1][0]-points[0][0],hiY-loY,points[1][1]-points[0][1]),[rx,rz]=localPt(e,u,side);
      const hand=new T.Mesh(new T.BoxGeometry(axis.length()+.018,.067,.068),mat(colors.rail));
      hand.position.set(rx,(loY+hiY)*.5+1.02,rz);hand.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),axis.normalize());scene.add(hand);
      edgeBox(colors.rail,e,u,yy+.13,side,e.L/N+.03,.045,.045);
      for(let j=1;j<=4;j++)edgeBox(colors.rail,e,p0+(p1-p0)*j/5,mixR(loY,hiY,j/5)+.52,side,.031,.89,.032);
      edgeBox(colors.rail,e,p0,loY+.52,side,.058,.98,.060);
     }
    }else if(i>2){
     const under=heightAt(...localPt(e,u))-.12,depth=yy-under;
     if(depth>.15)edgeBox(colors.stone,e,u,under+depth*.5,0,e.L/N+.08,depth,d.width-.07);
     if(i%2===0)for(const s of [-w,w])edgeBox(colors.rail,e,u,yy+.37,s,.054,.65,.063);
    }
   }
  }
  if(d.id==='hallNorth'){
   for(const v of [-5.98,-2.14,2.14,5.98])for(let i=0;i<8;i++){
    const u=e.L*(i+.50)/8;const delta=(d.yb-d.ya)/8;
    const xx=e.L/8,slant=Math.hypot(xx,delta);
    const [x,z]=localPt(e,u,v),geo=new T.BoxGeometry(slant+.03,.062,.060);
    const R=new T.Mesh(geo,mat(colors.rail));R.position.set(x,mixR(d.ya,d.yb,u/e.L)+.89,z);
    const target=new T.Vector3(e.dx,delta/xx,e.dz).normalize();R.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),target);R.castShadow=true;scene.add(R);
   }
   continue;
  }
  if(d.id==='hallSouth'&&!d.join){
   const [x,z]=localPt(e,e.L*.51),g=heightAt(x,z),top=mixR(d.ya,d.yb,.51)-.33;
   if(top>g+.15)recordBox(colors.stone,x,(top+g)/2,z,.49,top-g,.70,-Math.atan2(e.dz,e.dx));
   if(rearThreshold.index>=0){
    // Part of the mapped path is beneath the overhang. Its end is not the first outline hit.
    const u=e.L*rearThreshold.t+1.62,span=e.L-u+.30;
    for(const n of [-1,1]){
     edgeBox(0x696963,e,u+span*.5,d.yb+1.10,n*1.35,span,2.25,.17);
     edgeBox(0xa6a194,e,u+span*.5,d.yb+.18,n*1.30,span,.17,.12);
     for(const m of [.15,.54,.91])edgeBox(0xdcd0a5,e,u+span*m,d.yb+2.47,n*.82,1.30,.041,.067);
    }
    edgeBox(0x827f74,e,u+span*.5,d.yb+2.69,0,span,.24,2.87);
    const rear=E(localPt(e,e.L+.03,-1.34),localPt(e,e.L+.03,1.34));
    const k=rear.L*.5,y0=d.yb;
    window(rear,k,y0+1.22,0,2.45,2.44,2,0x354849);
    edgeBox(colors.limestone,rear,k,y0+2.56,.095,2.65,.22,.21);
    edgeBox(colors.rail,rear,k-.16,y0+1.10,.10,.26,.041,.048);
    edgeBox(colors.rail,rear,k+.16,y0+1.10,.10,.26,.041,.048);
   }
  }
 }
 // East: original Alcaldía's L, pale entrance core, colonnade, clock and open terrace.
 const o=old[0],Y=heightAt(31.37,16.9),oE=shell(o,Y-.19,Y+8.08,0xa57058,0x946753);
 keepCollision(o,'alcaldia');
 const main=E([31.16,16.21],[22.18,45.60],1);
 main.nx=-.96;main.nz=-.29;
 const L=main.L;
 // Shallow terracotta ridges follow the proportions in the civic reference.
 narrowGable([[29.98,20.28],[24.75,35.04],[33.74,38.52],[38.49,23.44]],Y+8.08,.96);
 narrowGable([[25.25,36.73],[22.40,45.52],[30.13,48.76],[33.08,39.95]],Y+8.08,.62);
 for(const [x,z] of D.civicRoof.hvac_hall){
  recordBox(0x969990,x,wallT+.43,z,1.23,.86,.88,-.39);
  recordBox(0x616e70,x,wallT+.886,z,1.04,.04,.62,-.39);
 }
 // Public front facing the square (photo reference: town hall from the west).
 // The clerestory is a slim ribbon above a tall continuous curtain wall, not
 // a second row of uniform floor-height windows.
 const glazing={panels:0,clerestory:0};
 for(let j=0;j<7;j++){
  const u=(j+.44)*L/7;
  edgeBox(colors.limestone,main,u,Y+1.24,1.37,.54,2.62,.52);
  if(j>0)window(main,u+.78,Y+1.02,.16,.79,1.79,1,0x405257);
 }
 brick(main,L*.54,Y+5.73,.18,L*.90,4.27);
 const longStart=L*.13,longEnd=L*.974,span=longEnd-longStart;
 edgeBox(0x5c6867,main,(longStart+longEnd)*.5,Y+4.25,.25,span,1.89,.112);
 const widths=[1.0,1.25,1.10,.77,1.24,1.02,1.17,.82,1.02,.86,1.13,1.02],sum=widths.reduce((a,b)=>a+b,0);
 const colorsPane=[0x577a86,0x4a6978,0x468396,0x496d75,0x578492,0x306d8a,0x527783,0x476d7e,0x58849a,0x5b8595,0x416b7a,0x507987];
 let tab=longStart;
 for(let j=0;j<widths.length;j++){
  const w=span*widths[j]/sum,u=tab+w*.5;
  edgeBox(colorsPane[j],main,u,Y+4.24,.317,w-.064,1.77,.056);
  if(j%4!==2)edgeBox(0xa6b2ac,main,u,Y+4.09+(j%3)*.10,.355,w,.047,.061);
  edgeBox(0xa5afa9,main,tab,Y+4.25,.36,.065,1.89,.064);
  glazing.panels++;tab+=w;
 }
 for(const v of [3.30,5.19])edgeBox(colors.frame||0xa1aca7,main,(longStart+longEnd)*.5,Y+v,.359,span+.06,.078,.073);
 for(let j=0;j<10;j++){
  const w=L*.74/10,u=L*.20+(j+.50)*w;
  edgeBox(j%3?0x718992:0x5a707a,main,u,Y+6.96,.29,w-.042,.31,.095);
  edgeBox(0x7d8178,main,u-w*.5,Y+6.96,.343,.039,.34,.06);
  glazing.clerestory++;
 }
 edgeBox(colors.limestone,main,L*.51,Y+2.94,1.02,L+.36,.69,2.67);
 edgeBox(colors.terra,main,L*.51,Y+7.62,.28,L+.35,.58,.62);
 const clockAt=[32.57,19.37],clockHeight=15.4;
 const frontNormal=[-.925,-.38], along=[.38,-.925], tx=clockAt[0]+frontNormal[0]*1.98,tz=clockAt[1]+frontNormal[1]*1.98;
 const tower=E([tx-along[0]*2.29,tz-along[1]*2.29],[tx+along[0]*2.29,tz+along[1]*2.29],1);
 const tc=tower.L*.5;
 edgeBox(colors.limestone,tower,tc,Y+clockHeight/2,-1.98,4.58,clockHeight,3.98);
 edgeBox(colors.soffit,tower,tc,Y+clockHeight+.10,-1.98,4.72,.16,4.15);
 addClock(tower,tc,Y+11.72,.10);
 const towerReturn=E(localPt(tower,0,-3.97),localPt(tower,0,.01));
 addClock(towerReturn,towerReturn.L*.50,Y+11.72,.075);
 edgeBox(0x525e60,tower,tc,Y+3.40,.33,1.86,.70,.70);
 edgeBox(colors.limestone,tower,tc,Y+2.98,.37,2.03,.15,.78);
 window(tower,tc,Y+4.18,.073,1.45,1.38,2,0x55787f);
 for(let i=0;i<3;i++){const u=tc+(i-1)*.52;edgeBox(0x8e928a,tower,u,Y+4.69,.67,.029,1.83,.036);edgeBox(i===1?0xcdb747:0xa4322d,tower,u+.14,Y+5.05,.68,.29,.54,.042);}
 label('RIVAS VACIAMADRID',main,L*.56,Y+3.02,2.39,L*.31,.31,null,'#323a36');
 label('Ayuntamiento  ·  Alcaldía',main,L*.56,Y+2.68,2.39,L*.26,.20,null,'#39423b');
 // Mall: grey industrial/metal skin, recessed dark glazing on its street fronts.
 const mq=mall[0], mE=edges(mq), M=heightAt(15,-43)-.15, mH=M+9.98;
 shell(mq,M-1.2,mH,0xa0a8a6,0xa6a59a);keepCollision(mq,'mall');
 const mainSides=new Set([1,2,3,4,6,7,8,9,10,12,13,14,18,19,20,36,37,38,39,40,41]);
 for(let i=0;i<mE.length;i++){
  const e=mE[i],L=e.L;if(L<3.8)continue;
  const u=L*.5;
  edgeBox(i%3===0?0xa6aaa6:0x979e9f,e,u,M+6.88,.17,L-.09,4.91,.24);
  edgeBox(0x676f6f,e,u,M+4.30,.30,L-.05,.36,.33);
  for(let n=1;n<Math.floor(L/2.1);n++){
   edgeBox(0x758080,e,n*2.1,M+6.96,.29,.028,4.62,.041);
  }
  if(mainSides.has(i)){
   const ground=heightAt(...localPt(e,u,.1));
   window(e,u,ground+1.83,.24,L*.95,3.0,Math.max(2,Math.round(L/1.75)),colors.shadowGlass);
   edgeBox(colors.darkMetal,e,u,ground+3.80,.97,L,.28,1.83);
  }
 }
 // Plaza access and Bambú remain on the south-west frontage.
 const oldB=mE[2], bu=oldB.L-3.85,[bx,bz]=localPt(oldB,bu,.14),by=heightAt(bx,bz)+.05;
 edgeBox(0x25292a,oldB,bu,by+1.55,.47,7.15,3.10,.36);
 edgeBox(0x3a4242,oldB,bu,by+1.24,.68,2.52,2.27,.065);
 label('BAMBÚ',oldB,bu,by+2.59,.70,5.08,.64,null,'#f3d9a3');
 label('B-27',oldB,bu+2.6,by+1.62,.707,.71,.25,null,'#d4d7cf');
 featured.bambu={e:{...oldB},u:bu,l:bx,r:bx,t:bz,b:bz,cy:by};
 const plazaE=mE[3],eu=plazaE.L-.025;
 const Ndoor=E([18.86,-116.75],[24.93,-114.43],1),Pdoor=E([9.84,-45.42],[15.51,-43.05],-1);
 function vestibule(e,u,base,w,north=false){
  const pale=0x9ca5a3,metal=0x485153,curb=0xb6b8ad,glass=0x547179;
  const z=.24,W=w;
  wall(e,u,base+1.57,z+.02,W+.34,3.18,metal);
  window(e,u,base+1.61,z+.13,W,2.88,4,glass);
  edgeBox(0x69787c,e,u,base+.073,z+.29,W+.37,.11,.93);
  edgeBox(pale,e,u,base+2.85,z+.29,W,.070,.078);
  edgeBox(0x3e4749,e,u,base+3.19,z+.27,W+.30,.247,.31);
  for(const k of [-.50,0,.50]){
   edgeBox(0x8c9795,e,u+k*W,base+1.60,z+.27,.064,2.88,.085);
   if(k!==0)edgeBox(metal,e,u+k*W,base+1.57,z+.03,.21,3.19,.67);
  }
  for(const f of [-.25,.25]){
   edgeBox(0xb9c7c2,e,u+W*f,base+1.39,z+.28,W*.48,.034,.033);
   edgeBox(pale,e,u+W*f,base+1.06,z+.29,.61,.039,.037);
  }
  edgeBox(curb,e,u,base-.035,z+.46,W+.58,.096,1.22);
  if(!north){
   edgeBox(0x525d61,e,u,base+3.70,1.18,W+2.8,.26,2.44);
   edgeBox(pale,e,u,base+3.78,2.26,W+2.76,.115,.087);
   label('Rivas Centro',e,u,base+3.49,2.42,W+.25,.40,null,'#f1ede0');
   // A narrow line of dark concrete marks the threshold; it isn't a car ramp.
   edgeBox(0x777d78,e,u,base+.042,1.05,W+.625,.080,.64);
  }
  const q=localPt(e,u,.83),pause=localPt(e,u,4.52);
  return {point:q,pause,yaw:Math.atan2(e.nx,e.nz)};
 }
 const pBase=heightAt(12.19,-42.85)+.02,pDoor=vestibule(Pdoor,Pdoor.L*.50,pBase,5.48);
 const nBase=heightAt(21.3,-118.92)+.03,nDoor=vestibule(Ndoor,Ndoor.L*.48,nBase,6.70,true);
 // North-west mast-and-stay canopy and its separate silver sign tower, on a higher grade.
 const canopy=[[-1.7,-131.7],[49.9,-106.7],[38.8,-84.4],[-14,-104.2]],northTop=heightAt(20,-115)+7.03;
 const capFace=E(canopy[0],canopy[1]),capSides=edges(canopy),nY=heightAt(20,-115)+.2;
 fill(canopy,northTop,0x565e5f);fill(canopy,northTop-.30,0x42494a);
 for(const e of capSides)edgeBox(colors.darkMetal,e,e.L*.5,northTop-.15,0,e.L,.35,.27);
 function stay(a,b,w,color){
  const A=new T.Vector3(...a),B=new T.Vector3(...b),dir=B.clone().sub(A);
  const x=new T.Mesh(new T.BoxGeometry(w,dir.length(),w),mat(color));x.position.copy(A.add(B).multiplyScalar(.50));
  x.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());scene.add(x);
 }
 for(let i=0;i<6;i++){
  const u=(i+.52)*capFace.L/6,[x,z]=localPt(capFace,u,-7.2),top=northTop+4.32;
  recordBox(0x596467,x,(top+northTop)*.5,z,.12,top-northTop,.14,-Math.atan2(capFace.dz,capFace.dx));
  for(const d of [-3.02,3.02]){
   const [x0,z0]=localPt(capFace,u+d,-.57);
   stay([x0,northTop+.10,z0],[x,top-.10,z],.029,0x646e6f);
  }
 }
 // The broad terrace includes structural columns, small kiosks and seating before the lobby.
 for(const u of [capFace.L*.26,capFace.L*.74]){
  const [x,z]=localPt(capFace,u,-2.62),y=heightAt(x,z);
  edgeBox(0x4f5657,capFace,u,(y+northTop-.27)*.5,-2.62,.31,northTop-y-.27,.32);
 }
 const kt=localPt(capFace,capFace.L*.22,.82),kg=heightAt(...kt);
 edgeBox(0x838981,capFace,capFace.L*.22,kg+1.39,.82,8.2,2.78,4.73);
 edgeBox(0xb0b8b8,capFace,capFace.L*.22,kg+2.74,.82,9.12,.34,5.34);
 window(capFace,capFace.L*.22,kg+1.45,3.18,7.26,1.70,5,0x5e7274);
 const tq=D.civicRoof.tower,te=edges(tq),Nt=northTop+5.25;
 shell(tq,nY,Nt,0x87979e,0x8c999d);keepCollision(tq,'mallSign');
 const photoName=document.createElement('canvas');photoName.width=1024;photoName.height=480;
 const pg=photoName.getContext('2d');pg.textAlign='center';pg.textBaseline='middle';
 pg.font='900 215px system-ui';pg.fillStyle='#f8f6ee';pg.fillText('Rivas',512,151,945);
 pg.font='460 166px system-ui';pg.fillText('centro',512,365,905);
 pg.beginPath();pg.moveTo(430,219);pg.lineTo(533,54);pg.lineTo(595,32);pg.lineTo(525,195);pg.closePath();
 const grad=pg.createLinearGradient(439,200,580,40);grad.addColorStop(0,'#e8862d');grad.addColorStop(1,'#e9bd57');pg.fillStyle=grad;pg.fill();
 for(const e of te){
  mural(photoName,e,e.L*.50,Nt-2.77,.018,e.L*.87,2.38);
  edgeBox(0x9ca5a6,e,e.L*.5,nY+.17,.075,e.L,.34,.19);
 }
 // Skylight rows and service modules are placed from the aerial image.
 for(const [x,z] of D.civicRoof.large_lights){
  recordBox(0x666d6a,x,mH+.13,z,2.48,.29,1.46,-.39);
  recordBox(0xa6b8bf,x,mH+.31,z,2.11,.07,1.03,-.39);
 }
 for(const [x,z] of D.civicRoof.small_lights)recordBox(0x95a3a4,x,mH+.17,z,1.80,.34,1.36,-.39);
 for(const [x,z] of D.civicRoof.hvac_mall){
  recordBox(0x888d85,x,mH+.50,z,2.24,1.0,1.71,-.39);
  recordBox(0x566367,x,mH+1.013,z,1.84,.045,1.29,-.39);
 }
 for(const [x,z] of D.civicRoof.solar){
  const angle=-.39;
  recordBox(0x303f43,x,mH+.20,z,5.25,.36,3.8,angle);
  const co=Math.cos(angle),si=Math.sin(angle);
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const xx=x+co*i*1.59+si*j*1.16,zz=z-si*i*1.59+co*j*1.16;
   recordBox((i+j)%2?0x42545b:0x3e4c56,xx,mH+.402,zz,1.49,.044,1.05,angle);
  }
 }
  const Eentry=mE[19],Eground=heightAt(112.94,-51.14);
 window(Eentry,Eentry.L*.54,Eground+2.34,.30,Math.min(11.9,Eentry.L*.79),4.45,7,0x4c6066);
 // The Fundición stair fans around the forecourt shown in the PNOA and the municipal photographs.
 const fundFront=[],fundTread=[],fundNose=[],fundWall=[],fundPave=[];
 for(let j=0;j<fundN;j++){
  const low=fundLow.map((p,i)=>fundMix(p,fundHigh[i],j/fundN)),high=fundLow.map((p,i)=>fundMix(p,fundHigh[i],(j+1)/fundN));
  const y=fundStart+(fundY-fundStart)*(j+1)/fundN,y0=fundStart+(fundY-fundStart)*j/fundN;
  for(let i=1;i<low.length;i++){
   const a=low[i-1],b=low[i],c=high[i],d=high[i-1];
   fundTread.push(...P(a,y),...P(b,y),...P(c,y),...P(a,y),...P(c,y),...P(d,y));
   fundFront.push(...P(a,y0),...P(b,y0),...P(b,y),...P(a,y0),...P(b,y),...P(a,y));
   const e=E(a,b);edgeBox(0xbab9ad,e,e.L*.5,y+.006,-.013,e.L,.036,.085);
  }
 }
 // World-aligned joints stay continuous across the triangulated forecourt.
 // Material and joint dimensions are interpretations, not a paving survey.
 function fundFinish(o,name,dx,dz,brickW,brickD,bevel,seed){
  if(!o)return;
  o.name='Fundición · '+name;o.material=o.material.clone();
  o.material.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec2 tileWorld;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntileWorld=position.xz;');
   shader.fragmentShader='varying vec2 tileWorld;\nfloat tileNoise(vec2 p){return fract(sin(dot(p,vec2(67.287,129.053)))*43758.5453); }\n'+shader.fragmentShader
    .replace('#include <color_fragment>',`#include <color_fragment>
      vec2 q=vec2(dot(tileWorld,vec2(${dx},${dz})),dot(tileWorld,vec2(${-dz},${dx})));
      vec2 tiled=q/vec2(${brickW},${brickD});tiled.x+=${seed===0?'mod(floor(tiled.y),2.)*.5':'0.'};
      vec2 cell=floor(tiled),edge=min(fract(tiled),1.-fract(tiled));
      vec2 fw=max(fwidth(tiled),vec2(.0001));
      float coverage=max(fw.x,fw.y);
      float joint=1.-min(smoothstep(${bevel},${bevel}+fw.x,edge.x),smoothstep(${bevel},${bevel}+fw.y,edge.y));
      float fade=1.-smoothstep(.19,.62,coverage);
      float grain=(tileNoise(floor(tileWorld*24.))-.5)*(1.-smoothstep(.12,.28,coverage));
      diffuseColor.rgb*=1.+fade*(.085*(tileNoise(cell+vec2(${seed}.0,1.))-.5)-.275*joint)+.10*grain;
     `);
  };
  o.material.customProgramCacheKey=()=> 'fund-pavement-'+name;
 }
 fundFinish(from(fundTread,0xaeaca2),'huellas de la escalinata',.953,.303,1.32,.37,.017,3);
 from(fundFront,0x737b77);
 fundFinish(from(fundLanding.tri.flat(2),0xb9b2a7),'encuentro con la acera',.953,.303,.56,.27,.030,0);
 const TT=T.ShapeUtils.triangulateShape(fundDeck.map(p=>new T.Vector2(...p)),[]);
 function apronTess(a,b,c,depth=0){
  if(depth<6&&Math.max(projected(a,b),projected(b,c),projected(c,a))>2.25){
   const ab=fundMix(a,b,.5),bc=fundMix(b,c,.5),ca=fundMix(c,a,.5);
   apronTess(a,ab,ca,depth+1);apronTess(ab,b,bc,depth+1);apronTess(ca,bc,c,depth+1);apronTess(ab,bc,ca,depth+1);
  }else for(const v of [a,b,c])fundPave.push(...P(v,fundDeckSurface(...v)));
 }
 for(const f of TT)apronTess(...f.map(i=>fundDeck[i]));
 fundFinish(from(fundPave,0xb1aaa0),'adoquín de la explanada',.953,.303,.56,.27,.030,0);
 const westWall=fundDeck.slice(0,7);
 for(let i=1;i<westWall.length;i++){
  const e=E(westWall[i-1],westWall[i]),[x,z]=localPt(e,e.L/2),base=heightAt(x,z)-.39;
  const peak=Math.max(fundY,heightAt(x,z)+.13);
  if(i<5)continue;
  edgeBox(0x5c6664,e,e.L*.5,(peak+base)/2,0,e.L+.02,peak-base,.27);
  edgeBox(0x969b8e,e,e.L*.5,peak+.08,0,e.L+.07,.14,.41);
  rail(e,.0,e.L,peak,0,0x8e9993);
 }
 for(const i of [1,2,3]){
  const a=fundLow[i],b=fundHigh[i];
  stay([...P(a,fundStart+.93)],[...P(b,fundY+.93)],.060,0x86958e);
  for(const t of [0,.45,.91]){
   const [x,z]=fundMix(a,b,t),y=mixR(fundStart,fundY,t);
   recordBox(0x83918b,x,y+.46,z,.059,.92,.061);
  }
 }
 // Roundabout opposite the stair. Its planted island is not the parking loop to the east.
 const rc=[18.60,-202.10],rr=13.62,roundQ=Array.from({length:48},(_,i)=>[rc[0]+rr*Math.cos(i*Math.PI/24),rc[1]+rr*Math.sin(i*Math.PI/24)]);
 fill(roundQ,p=>heightAt(...p)+.12,0x77865a);
 for(const e of edges(roundQ))edgeBox(0xb8b59f,e,e.L*.5,heightAt(...localPt(e,e.L*.5))+.09,0,e.L+.04,.20,.25);
 const walkQ=[[10.4,-206.0],[15.2,-210.8],[22.1,-210.5],[26.8,-205.6],[27.2,-200.7],[23.3,-197.2],[15.7,-197.0],[11.3,-198.8]];
 fill(walkQ,a=>heightAt(...a)+.140,0xb7b5a0);
 for(let i=0;i<33;i++){
  const a=i/33*2*Math.PI,r=rr-1.6-hashF(i+139)*2.9,x=rc[0]+r*Math.cos(a),z=rc[1]+r*Math.sin(a),s=.51+hashF(i+33)*.46;
  const bush=new T.Mesh(new T.IcosahedronGeometry(s,1),mat(i%3?0x566744:0x75814b));bush.position.set(x,heightAt(x,z)+.39,z);bush.scale.y=.57;bush.castShadow=true;scene.add(bush);
 }
 // North crossing street furniture, based on the municipal Fundición photo.
 function civicSignal(x,z,sign,angle){
  const y=heightAt(x,z),axis=[Math.cos(angle),Math.sin(angle)];
  const pole=new T.Mesh(new T.CylinderGeometry(.082,.122,5.01,12),mat(0x687777));
  pole.position.set(x,y+2.50,z);pole.castShadow=true;scene.add(pole);
  const pts=[];
  for(let i=0;i<=12;i++){
   const t=i/12,k=sign*2.39*t, rise=.75*Math.sin(t*Math.PI*.71);
   pts.push(new T.Vector3(x+axis[0]*k,y+4.66+rise,z+axis[1]*k));
  }
  const curve=new T.CatmullRomCurve3(pts),g=new T.TubeGeometry(curve,16,.061,7,false);
  const arm=new T.Mesh(g,mat(0x697778));arm.castShadow=true;scene.add(arm);
  const p=pts.at(-1),end=[p.x+axis[0]*.08*sign,p.z+axis[1]*.08*sign];
  const e=E([p.x-axis[0]*.20,p.z-axis[1]*.20],[end[0]+axis[0]*.20,end[1]+axis[1]*.20],sign);
  edgeBox(0x333e3e,e,e.L*.5,p.y-.16,0,.25,.72,.24);
  for(let j=0;j<3;j++){
   const Y=p.y+.067-j*.21;
   edgeBox(0x262b2b,e,e.L*.5,Y,.132,.163,.161,.040);
   edgeBox([0x71352f,0x77653c,0x426347][j],e,e.L*.5,Y,.161,.114,.104,.022);
  }
  edgeBox(0x778477,e,e.L*.5,y+1.12,-.07,.084,.151,.078);
 }
 civicSignal(39.15,-147.70,1,-.60);
 civicSignal(54.02,-156.54,-1,-.57);
 const fenceNorth=E([38.4,-152.1],[44.20,-148.40]);
 for(let u=.25;u<fenceNorth.L;u+=1.36){
  const [x,z]=localPt(fenceNorth,u),y0=heightAt(x,z);
  edgeBox(colors.rail,fenceNorth,u,y0+.39,0,.049,.79,.05);
  if(u+1.36<fenceNorth.L){
   edgeBox(colors.rail,fenceNorth,u+.67,y0+.72,0,1.35,.052,.054);
   edgeBox(colors.rail,fenceNorth,u+.67,y0+.19,0,1.35,.043,.045);
  }
 }
 const Bguide=[[-55.65,76.26],[22.0,-144.4]],Fguide=[[-9.65,9.36],[ -10.86,-31.0]];
 featured.hall={e:main,u:14,l:25,r:47,t:11,b:46,cy:Y};
 featured.mall={e:plazaE,u:plazaE.L*.81,l:-32,r:138,t:-127,b:-3,cy:M};
 return {alcaldiaArt:{clockFaces:2,flags:3,panels:glazing.panels,clerestory:glazing.clerestory},annex:a,alcaldia:o,mall:mq,doors:[pDoor,nDoor],abbey:clockAt,bridgeVisit:Bguide[0],mallVisit:Bguide[1],frontVisit:Fguide[0],mallPlazaVisit:Fguide[1],clock:clockAt};
})();

/* Exterior based on the public architect/muncipal file; no interior. */
const ecoSite=(()=>{
 const site=D.eco,rec=D.b.find(b=>b[3]==='658268328'),booth=D.b.find(b=>b[3]==='1347995818');
 if(!site||!rec)return null;
 const c={ochre:0xd9a819,mustard:0xcfa82a,gold:0xe9bb30,darkerGold:0xac821f,stone:0xb8b3a5,dark:0x172b33,steel:0x686f64,glass:0x547078,soil:0x897155,turf:0x7d8b54};
 const ps=(q,y)=>[q[0],y,q[1]];
 function edge(a,b,n=1){const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);return {a,b,L,dx:dx/L,dz:dz/L,nx:n*dz/L,nz:-n*dx/L};}
 function outline(q){const s=Math.sign(q.reduce((s,p,i)=>s+p[0]*q[(i+1)%q.length][1]-p[1]*q[(i+1)%q.length][0],0));return q.map((a,i)=>edge(a,q[(i+1)%q.length],s));}
 function skin(points,col,shadows=true){
  const g=new T.BufferGeometry(),a=[];for(let i=2;i<points.length;i++)a.push(...points[0],...points[i-1],...points[i]);
  g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.computeVertexNormals();
  const m=new T.Mesh(g,mat(col));m.castShadow=shadows;m.receiveShadow=true;scene.add(m);return m;
 }
 function fill(q,y,col){
  const g=new T.BufferGeometry(),a=[];
  for(const tuple of T.ShapeUtils.triangulateShape(q.map(([x,z])=>new T.Vector2(x,z)),[]))for(const i of tuple)a.push(...ps(q[i],typeof y==='function'?y(q[i]):y));
  g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.computeVertexNormals();
  const m=new T.Mesh(g,mat(col));m.receiveShadow=true;scene.add(m);
 }
 function collide(q){
  blocks.push({q,l:Math.min(...q.map(p=>p[0])),r:Math.max(...q.map(p=>p[0])),t:Math.min(...q.map(p=>p[1])),b:Math.max(...q.map(p=>p[1]))});
 }
 const beamGeo=new T.CylinderGeometry(.065,.065,1,7),yAxis=new T.Vector3(0,1,0),beams=[];
 function bar(a,b){beams.push([a,b]);}
 const Q=rec[0],F=outline(Q),Y=heightAt(-49,128),curb=Y+.08,H=Y+7.82;
 // North wall facing Calle del Electrodo: mustard panels over a low stone retaining base.
 const north=F[0];
 edgeBox(c.ochre,north,north.L*.5,Y+4.33,0,north.L,6.72,.24);
 edgeBox(c.stone,north,north.L*.5,Y+.43,.11,north.L,1.69,.31);
 for(let i=0;i<17;i++){
  const u=north.L*(.021+i*.058);
  edgeBox(i%3===0?0xc6a026:c.darkerGold,north,u,Y+4.45,.144,.026,6.29,.033);
  if(i%3===1&&i>1&&i<16){
   edgeBox(0x7f8266,north,u,Y+2.42,.172,1.10,1.22,.13);
   edgeBox(0x4d6366,north,u,Y+2.45,.266,.91,1.04,.045);
  }
  if(i%2===0)edgeBox(0xa6a491,north,u,Y+.71,.30,north.L*.049,.84,.16);
 }
 // Treat the visible park façade as a glass volume behind inclined yellow framing.
 const wings=[
  {a:[-95.60,101.95],b:[-37.8,99.67],c:[-37.15,112.30],d:[-94.55,113.60],bays:15},
  {a:[-37.80,99.67],b:[-13.90,98.78],c:[-12.72,130.3],d:[-37.28,131.02],bays:9}
 ];
 for(let k=0;k<wings.length;k++){
  const {a,b,c:C,d,bays}=wings[k],w=edge(d,C,-1);
  const x=(a,b,t)=>[mixR(a[0],b[0],t),mixR(a[1],b[1],t)];
  const roofY=H-.14*k,eave=Y+3.46;
  const cut=k?.71:.78,hiA=x(a,d,cut),hiB=x(b,C,cut);
  skin([ps(a,roofY),ps(b,roofY),ps(hiB,roofY-.16),ps(hiA,roofY-.16)],k?0xc2a75a:0xb6b4a1);
  const front=x(d,C,.5),gn=curb+1.50;
  for(let i=0;i<bays;i++){
   const j=i/bays,t=(i+1)/bays,xc=(i+.5)/bays;
   const p=x(d,C,j),q=x(d,C,t),hi=x(hiA,hiB,j),hj=x(hiA,hiB,t);
   const fabric=k?(i%4!==2):(i===1||i===5||i===10||i>=13);
   if(fabric)skin([ps(hi,roofY-.16),ps(hj,roofY-.16),ps(q,eave),ps(p,eave)],i%2===0?c.gold:c.mustard);
   else if(!k)skin([ps(hi,roofY-.16),ps(hj,roofY-.16),ps(q,eave+.38),ps(p,eave+.38)],i%2===0?0x293d41:0x344649);
   edgeBox(i%2?c.glass:0x46656c,w,w.L*xc,gn,.035,w.L/bays*.97,2.96,.14);
   const u=w.L*j;
   edgeBox(0xc5c1a8,w,u,gn,.145,.034,3.10,.070);
   bar(ps(hi,roofY-.15),ps(p,eave));bar(ps(p,eave),ps(x(d,C,xc),Y+.09));bar(ps(q,eave),ps(x(d,C,xc),Y+.09));
   if(k===0&&i%3===0)edgeBox(c.dark,w,w.L*xc,gn,.13,w.L/bays*.44,2.96,.06);
  }
  edgeBox(c.gold,w,w.L*.5,eave,.06,w.L,.10,.12);
  edgeBox(c.gold,w,w.L*.5,Y+.16,.15,w.L,.12,.19);
 }
 for(const i of [1,2,7,9,13]){
  const e=F[i],L=e.L,yy=i===1||i===13?5.8:3.3;
  edgeBox(i%2?c.gold:c.ochre,e,L*.5,Y+yy*.5,.02,L,yy,.13);
 }
 // Explicitly block the exterior envelope; no indoor access is modeled.
 collide(Q);
 // Adapt the small mapped station-side booth to a subdued utilities volume.
 if(booth){
  const p=booth[0],e=outline(p),B=heightAt(39.95,-130.61),h=2.70;
  fill(p,B+h,0x9a9b91);for(const q of e){edgeBox(0xb3b4a8,q,q.L*.5,B+h*.5,0,q.L,h,.17);
   edgeBox(0x8c9188,q,q.L*.5,B+h-.08,.09,q.L,.15,.25);}
  const x=e[2];edgeBox(0x777e76,x,x.L*.57,B+1.15,.10,1.02,2.22,.09);collide(p);
 }
 const pond=site.lagoon,pY=heightAt(-61,149)+.09;
 fill(pond,pY,0x57685e);collide(pond);
 const ring=outline(pond);
 for(const e of ring){
  if(e.L<.3)continue;
  const p=localPt(e,e.L*.5,.37),hi=heightAt(...p)+.12;
  edgeBox(0xa2977e,e,e.L*.5,Math.max(pY,hi)-.035,.13,e.L+.05,.14,.35);
  const m=Math.floor(e.L/1.65);
  for(let k=0;k<=m;k++){
   const u=e.L*k/Math.max(1,m), a=localPt(e,u,.48),y=heightAt(...a);
   edgeBox(c.darkerGold,e,u,y+.44,.48,.054,.88,.056);
  }
  edgeBox(c.mustard,e,e.L*.5,hi+.74,.48,e.L,.065,.060);
 }
 const Reed=new T.InstancedMesh(new T.ConeGeometry(.076,.94,4),mat(0xffffff),240),o=new T.Object3D();
 for(let i=0;i<240;i++){
  const a=hashF(i*2.7),b=hashF(i*5.7),x=-72+a*22,z=141+b*15;
  if(!inside(x,z,pond)){o.scale.setScalar(.0001);o.position.set(x,pY,z);}
  else{o.position.set(x,pY+.27,z);o.scale.set(1+.36*b,.79+.58*a,.96);}
  o.rotation.y=a*7;o.updateMatrix();Reed.setMatrixAt(i,o.matrix);Reed.setColorAt(i,new T.Color(i%3===0?0x879458:0x64774b));
 }
 Reed.castShadow=true;Reed.receiveShadow=true;scene.add(Reed);
 // Low playground details describe the public square rather than an invented building.
 const shelf=edge([-95,147],[-88.8,150.5]);
 edgeBox(0xc4a144,shelf,shelf.L*.51,heightAt(-92,148)+.31,.1,shelf.L,.18,1.92);
 edgeBox(0x567b91,shelf,shelf.L*.51,heightAt(-92,148)+.44,.62,shelf.L,.21,.17);
 edgeBox(0x567b91,shelf,shelf.L*.51,heightAt(-92,148)+.44,-.46,shelf.L,.21,.17);
 const M=new T.InstancedMesh(beamGeo,mat(c.gold),beams.length);
 beams.forEach(([a,b],i)=>{const f=new T.Vector3(...a),t=new T.Vector3(...b),dir=t.clone().sub(f);
  o.position.copy(f).addScaledVector(dir,.5);o.scale.set(1,dir.length(),1);o.quaternion.setFromUnitVectors(yAxis,dir.normalize());o.updateMatrix();M.setMatrixAt(i,o.matrix);
 });
 M.castShadow=true;M.receiveShadow=true;scene.add(M);
 return {preview:site.preview,lagoon:site.lagoon};
})();

// Rivas Centro façade and terrace detail, drawn from supplied 3D viewpoints.
// OSM outline preserved, no screenshots/textures embedded, no navigation changes.
const mallApple=(()=>{
 const q=D.b.find(b=>b[2]==='mall')?.[0];
 if(!q||q.length<43)return null;
 const roll=Math.sign(q.reduce((sum,[x,z],i)=>{const [a,b]=q[(i+1)%q.length];return sum+x*b-z*a;},0));
 const edge=(a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;return {a,b,L,dx,dz,nx:dz*roll,nz:-dx*roll};};
 const E=q.map((p,i)=>edge(p,q[(i+1)%q.length])),M=heightAt(15,-43)-.15,H=M+9.98;
 const c={red:0x874c46,red2:0x783c39,gray:0x898e90,blue:0x526d7c,westUpper:0x687d86,post:0xaeb4b1,
  dark:0x49575a,glass:0x4c676d,shadow:0x3e4544,paver:0xb4a38d,edge:0x9ca5a5};
 const panel=(e,a,b,lo,hi,color,n=.43,depth=.058)=>{if(b-a>.025&&hi-lo>.025)edgeBox(color,e,(a+b)*.5,M+(lo+hi)*.5,n,b-a,hi-lo,depth);};
 const branch=[2,3,4], step=[.0,.0,.13,.31,.52,.76,.96,1.00], sum=branch.reduce((t,i)=>t+E[i].L,0);
 const bounds=step.map(a=>a*sum);
 function cutPanels(e,a,b,l,h,col){
  panel(e,a,b,l,h,col);
  for(let u=Math.ceil((a+.18)/2.24)*2.24;u<b-.08;u+=2.24)panel(e,u,u+.012,l+.025,h-.025,col===c.red?0x743f3d:0x777e81,.464,.014);
 }
 let walked=0;
 for(const i of branch){
  const e=E[i],next=walked+e.L;
  for(let j=0;j<bounds.length-1;j++){
   const L=Math.max(walked,bounds[j])-walked,R=Math.min(next,bounds[j+1])-walked;
   if(R<=L)continue;
   const breaks=[9.92,9.92,9.38,8.48,7.23,6.12,4.76];
   cutPanels(e,L,R,4.43,breaks[j],c.red);
   cutPanels(e,L,R,breaks[j],9.92,c.gray);
  }
  panel(e,0,e.L,4.27,4.42,0x684d45,.405,.16);
  panel(e,0,e.L,9.88,10.03,c.edge,.45,.20);
  walked=next;
 }
 // West frontage faces the avenue; strong blue-grey cladding with the blank grey billboard
 // above the recess as visible in the reference. The shorter red strip wraps SW into the plaza.
 for(const i of [0,1]){
  const e=E[i],red=i===1?e.L-7.9:e.L;
  cutPanels(e,0,red,4.40,9.90,c.blue);
  cutPanels(e,red,e.L,4.40,9.90,c.red);
  panel(e,0,e.L,9.85,10.03,c.edge,.43,.20);
  panel(e,0,e.L,4.34,4.67,0x596668,.46,.12);
  for(let u=2.2,i=0;u<e.L-2.0;u+=3.02,i++){
   const [x,z]=localPt(e,u,.48),y=heightAt(x,z);
   edgeBox([0x4e8794,0xa97f57,0xa65252,0xc0ad68,0x52859b,0x874b5a][i%6],e,u,y+.345,.47,2.60,.52,.070);
  }
 }
 const west=E[0];
 panel(west,west.L*.15,west.L*.72,6.67,10.75,0x929998,.81,.56);
 panel(west,west.L*.15,west.L*.72,10.66,10.77,0xc0c4bd,1.0,.18);
 panel(west,west.L*.15,west.L*.72,6.55,6.73,c.dark,.79,.64);
 // Not photos: shop signs and neutral advert panels are composed from lettering and flat shapes.
 const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
 const branding=canvas(1536,256),g=branding.getContext('2d');g.textBaseline='middle';
 g.fillStyle='#eeeae2';g.font='800 180px system-ui';g.fillText('Rivas',14,130,635);
 const spacing=g.measureText('Rivas').width;
 g.font='400 170px system-ui';g.fillStyle='#d3d9d4';g.fillText('centro',spacing+17,132,885);
 g.fillStyle='#b9a675';g.beginPath();g.moveTo(270,78);g.lineTo(307,120);g.lineTo(333,66);g.lineTo(307,155);g.closePath();g.fill();
 const w=E[2];
 mural(branding,w,w.L*.632,M+7.74,.503,15.2,2.52);
 // A second span continues across the next panel only where the actual big sign width allows;
 // signs shared on perpendicular faces refer to the same corner approach.
 function alcampo(e,u,y,n,size=1){
  const board=canvas(768,176),p=board.getContext('2d');
  p.fillStyle='#aa3537';p.fillRect(0,0,768,176);p.strokeStyle='#d99278';p.lineWidth=10;p.strokeRect(7,7,754,162);
  p.fillStyle='#faf0df';p.font='800 85px system-ui';p.textBaseline='middle';p.fillText('Alcampo',33,80,559);
  p.font='680 33px system-ui';p.fillText('SUPERMERCADO',429,118,314);
  mural(board,e,u,y,n,5.08*size,1.17*size);
 }
 alcampo(w,3.8,M+8.94,.496);alcampo(E[1],E[1].L-3.68,M+8.89,.496);
 sign('TEDi',w,2.63,M+7.84,.499,1.86,.68,'#e0c369','#367281');
 sign('VIVAGYM',w,5.35,M+7.84,.499,2.78,.68,'#f1e7db','#a9564b');
 const brand=canvas(480,224),k=brand.getContext('2d');
 k.fillStyle='#b74040';k.beginPath();k.moveTo(190,193);k.lineTo(240,15);k.lineTo(290,193);k.lineTo(251,163);k.lineTo(227,163);k.closePath();k.fill();
 k.fillStyle='#ece8df';k.fillRect(223,125,34,13);mural(brand,w,.54,H+.65,.32,2.32,1.19);
 // Recessed terraces remain visually open: posts and shade blades only, no collision.
 function foot(e,u,v){const [x,z]=localPt(e,u,v);return {x,z,y:heightAt(x,z)};}
 function mast(e,u,height){const f=foot(e,u,2.28);edgeBox(c.post,e,u,f.y+height*.5,2.28,.127,height,.143);
  edgeBox(c.post,e,u,f.y+height-.08,1.36,.138,.119,2.02);
  edgeBox(c.dark,e,u,f.y+.08,2.28,.36,.15,.38);
  return f.y+height;
 }
 function rail(e,a,b,n,y){
  for(const off of [.42,.97])edgeBox(0x9ca7a4,e,(a+b)*.5,y+off,n,b-a,.046,.048);
  for(let u=a+.11;u<b;u+=1.46)edgeBox(0x8e9c98,e,u,y+.50,n,.045,.995,.053);
 }
 for(const i of [2,3,4]){
  const e=E[i];
  for(let u=2.0;u<e.L-1;u+=5.82){
   if(i===3&&u>e.L-6||i===4&&u<3.6||i===2&&u>e.L-7.4)continue; // existing pDoor and Bambú approaches stay open
   const y=mast(e,u,5.12);
   if(u+5.68<e.L-1)edgeBox(0xa6adab,e,u+2.86,y-.27,2.28,5.72,.092,.073);
  }
  const ends=i===3?[[1.2,e.L-8.6]]:i===4?[[4.2,e.L-1.10]]:[[1.25,e.L-10.0]];
  for(const [a,b] of ends){
   const f=foot(e,(a+b)*.5,2.08),w=b-a;
   edgeBox(c.paver,e,(a+b)*.5,f.y+.09,2.09,w,.17,2.51);
   // short pale rooflets rather than one opaque blanket; slope is visible at street level.
   for(let u=a+.7;u<b-1;u+=4.13){
    const zz=foot(e,u,2.1).y;
    edgeBox(i===2?0xa58669:0xaebabb,e,u+.63,zz+3.00,1.88,2.65,.15,2.89);
    edgeBox(c.post,e,u+.63,zz+2.98,3.31,2.67,.105,.115);
   }
   if(i===2)rail(e,a+.12,Math.min(b,a+5.7),3.12,f.y+.13);
  }
 }
 // Flat cover and paved roof edge remain untouched; the following raised parapets are inset.
 for(const i of [0,1,2,3,4,6,7,8,19,23,27,29,33,35,42]){
  const e=E[i];
  edgeBox(0xadb2ad,e,e.L*.5,H+.32,-.61,e.L,.62,.23);
  edgeBox(0xbfc4bf,e,e.L*.5,H+.642,-.61,e.L,.066,.31);
 }
 const roofEast=E[3],v=(u,n)=>localPt(roofEast,u,n);
 for(const [u,n] of [[5.3,-13.7],[10.8,-13.7],[16.4,-13.7],[21.5,-13.7],[5.3,-18.5],[10.8,-18.5],[16.4,-18.5],[21.5,-18.5]]){
  const [x,z]=v(u,n);
  recordBox(0x727d7b,x,H+.43,z,4.80,.78,1.27,-Math.atan2(roofEast.dz,roofEast.dx));
  recordBox(0x415558,x,H+.84,z,4.36,.085,1.04,-Math.atan2(roofEast.dz,roofEast.dx));
  for(let i=0;i<5;i++)edgeBox(0x949e9d,roofEast,u+(i-2)*.84,H+.89,n,.051,.035,1.05);
 }
 // The mapped attached west unit (w669596552) otherwise reads as a beige house.
 // Skin its existing footprint without moving walls or covering the pedestrian access.
 const unit=D.b.find(b=>b[3]==='669596552')?.[0];
 if(unit?.length){
  const rs=Math.sign(unit.reduce((sum,[x,z],i)=>{const [a,b]=unit[(i+1)%unit.length];return sum+x*b-z*a;},0));
  const uw=edge(unit[1],unit[2]);if(rs!==roll){uw.nx*=-1;uw.nz*=-1;}
  const uy=datumOf(unit).cy, cc=canvas(320,144), cg=cc.getContext('2d');
  cg.fillStyle='#809b9d';cg.fillRect(0,0,320,144);
  cg.fillStyle='#d2c0a2';cg.fillRect(7,8,306,126);
  cg.fillStyle='#a65f56';cg.fillRect(16,14,126,113);
  cg.fillStyle='#d3b88a';cg.fillRect(150,14,152,113);
  cg.fillStyle='#f0dbc1';
  for(let i=0;i<5;i++)cg.fillRect(169,31+i*15,106-i*7,4);
  edgeBox(0x543b3b,uw,uw.L*.5,uy+1.50,.125,uw.L,2.92,.17);
  edgeBox(0x637578,uw,uw.L*.5,uy+3.03,.22,uw.L,.30,.34);
  for(let i=0;i<6;i++){
   const u=(i+.5)*uw.L/6,[x,z]=localPt(uw,u,.22),y=heightAt(x,z);
   edgeBox(0x33474b,uw,u,uy+.91,.234,uw.L/6-.20,1.63,.080);
   edgeBox(0xa6afaa,uw,u-uw.L/12,uy+1.52,.244,.065,2.89,.20);
   mural(cc,uw,u,uy+2.42,.281,uw.L/6-.34,1.03);
   edgeBox([0x4e8794,0xa97f57,0xa65252][i%3],uw,u,y+.19,.284,uw.L/6-.10,.29,.12);
  }
 }
 return {plaza:'stepped red/grey',west:'blue-grey',photoRef:'IMG_2886 / IMG_2887',modelDoorsUnchanged:true};
})();

// Built to the PNOA plan, with elevations estimated from public photographs.
const localLorca=(()=>{
 if(!featured.culture)return null;
 const q=featured.culture.q,west=featured.culture.edges[6],side=featured.culture.edges[2];
 const base=heightAt(15.27,-12.1),threshold=base+.92;
 const stone=0xd0c8b7, warm=0xa59484, terra=0xa36b51, terraDark=0x87523b, red=0x985140, redPipe=0x923c31,
       frames=0xb3b6b0, paleMetal=0x767d7b, glass=0x485d69, shadedGlass=0x566268, soffit=0x464747;
 const manual=(a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);return {a,b,dx:dx/L,dz:dz/L,nx:dz/L,nz:-dx/L,L};};
 const main=[q[0],q[1],q[2],q[3]], outer=main.map((v,i)=>manual(v,main[(i+1)%4]));
 const [leftCorner,roofNE,rightCorner,roofSW]=main;
 const plan=(e,u,n)=>localPt(e,u,n);
 function skin(c,poly){
  const tri=T.ShapeUtils.triangulateShape(poly.map(([x,z])=>new T.Vector2(x,z)),[]);
  const list=[];
  for(const it of tri)for(const i of it){const [x,z,y]=poly[i];list.push(x,y,z);}
  return skinTriangles(c,list);
 }
 function skinTriangles(c,list){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(list,3));g.computeVertexNormals();
  const m=new T.Mesh(g,mat(c));m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;
 }
 const yY=(v,y)=>[v[0],v[1],y];
 function panel(e,u,width,y,height,offset,color,depth=.055){edgeBox(color,e,u,y,offset,width,height,depth);}
 // Hand-drawn repeat textures: no imagery from the public photograph is embedded.
 function tileCanvas(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;
  t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t;
 }
 const clay=tileCanvas(512,256,(g,w,h)=>{
  g.fillStyle='#857166';g.fillRect(0,0,w,h);
  for(let row=0;row<8;row++)for(let col=-1;col<8;col++){
   const x=col*64+(row%2)*32,y=row*32,n=Math.floor(hashF(row*19+col*13+2)*26);
   g.fillStyle=`rgb(${133+n},${63+n},${47+n})`;g.fillRect(x+1,y+1,62,29);
   g.fillStyle='#f7c0a23c';g.fillRect(x+2,y+2,59,1);
   g.fillStyle='#56332744';g.fillRect(x+2,y+28,59,1);
   for(let j=0;j<24;j++){
    const r=hashF(row*172+col*31+j*4.08);
    g.fillStyle=r>.49?'#efd1a938':'#3e2d262e';
    g.fillRect(x+3+r*56,y+3+hashF(j*.717+col*2.85+row)*24,1+j%4,1);
   }
  }
 });
 const mineral=tileCanvas(256,128,(g,w,h)=>{
  g.fillStyle='#c9bfb1';g.fillRect(0,0,w,h);
  for(let j=0;j<1800;j++){
   const r=hashF(j*4.875+11);g.fillStyle=r>.52?'#fff5de42':'#52453922';
   g.fillRect(r*w,hashF(j*2.361+23)*h,1+j%4,1+j%2);
  }
  for(let x=0;x<w;x+=64){g.fillStyle='#8c827342';g.fillRect(x,0,1.15,h);}
 });
 const glazing=tileCanvas(192,256,(g,w,h)=>{
  const grad=g.createLinearGradient(0,0,22,h);
  [[0,'#788c9a'],[.26,'#546a77'],[.56,'#424e53'],[.65,'#53605e'],[1,'#2d3634']].forEach(([a,b])=>grad.addColorStop(a,b));
  g.fillStyle=grad;g.fillRect(0,0,w,h);
  g.fillStyle='#b9ccce22';g.beginPath();g.moveTo(20,0);g.lineTo(56,0);g.lineTo(112,h);g.lineTo(91,h);g.closePath();g.fill();
  g.fillStyle='#d2c2a011';g.fillRect(0,h*.66,w,h*.36);
 });
 const finishCache=new Map();
 function finish(e,u,y,n,w,h,map,repeatX,repeatY,name,color=0xffffff,roughness=.91){
  const key=[map.id,repeatX,repeatY,color,roughness].join(':');
  let surface=finishCache.get(key);
  if(!surface){
   const tex=map.clone();tex.repeat.set(repeatX,repeatY);tex.needsUpdate=true;
   surface=new T.MeshStandardMaterial({map:tex,color,roughness,side:T.DoubleSide});
   finishCache.set(key,surface);
  }
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),surface);
  const [x,z]=plan(e,u,n);mesh.name='Lorca · '+name;mesh.position.set(x,y,z);mesh.rotation.y=Math.atan2(e.nx,e.nz);
  mesh.receiveShadow=true;scene.add(mesh);return mesh;
 }
 function window(e,u,width,y,height,offset,variant=0){
  panel(e,u,width+.13,y,height+.12,offset-.012,frames,.075);
  panel(e,u,width,y,height,offset+.027,variant?shadedGlass:glass,.043);
  panel(e,u,.039,y,height,offset+.057,paleMetal,.045);
  panel(e,u,width,.0+y-height*.1,.041,offset+.058,frames,.045);
 }
 function pole(e,u,offset,under,top,r,color){
  const [x,z]=plan(e,u,offset);const m=new T.Mesh(new T.CylinderGeometry(r,r,Math.max(.09,top-under),14),mat(color));
  m.position.set(x,(under+top)*.5,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);
 }
 // Main volume is a tiled ring, separate from the west entrance pavilion.
 for(let i=0;i<outer.length;i++){
  const e=outer[i],L=e.L,fc=threshold,bayCount=Math.round(L/2.75);
  const exitSide=i===2, westSide=i===3;
  const n=exitSide?-1.35:0;
  // Close the terrain-dependent foundation rather than letting this corner hover over the plaza.
  const skirt=[];
  for(let j=0;j<Math.ceil(L);j++){
   const k=Math.ceil(L),A=plan(e,L*j/k,n-.012),B=plan(e,L*(j+1)/k,n-.012);
   const v=[A[0],Math.min(fc-.10,heightAt(...A)-.22),A[1]],w=[B[0],Math.min(fc-.10,heightAt(...B)-.22),B[1]];
   skirt.push(...v,...w,B[0],fc+.10,B[1],...v,B[0],fc+.10,B[1],A[0],fc+.10,A[1]);
  }
  skinTriangles(i===2?warm:terraDark,skirt);
  panel(e,L*.50,L,fc+4.0,8.05,n-.11,terra,.24);
  finish(e,L*.50,fc+4.0,n+.016,L-.018,8.036,clay,L/1.94,8.036/.504,"ladrillo del volumen");
  panel(e,L*.5,L,fc+.18,.36,n+.02,warm,.12);
  for(const [dy,hh] of [[2.28,.17],[4.70,.22],[7.49,.20]])panel(e,L*.5,L,fc+dy,hh,n+.04,terraDark,.11);
  for(let k=0;k<bayCount;k++){
   const u=L*(k+.5)/bayCount,w=L/bayCount*.80;
   window(e,u,w,fc+6.53,1.26,n+.055,k%3===0);
   if(!exitSide)window(e,u,w*.95,fc+3.99,1.20,n+.062,k%3===2);
   if(!westSide||u>L*.64)window(e,u,w*.88,fc+1.23,1.35,n+.060,k%3===0);
  }
  if(exitSide){
   // Continuous south terrace: its shape comes from the aerial survey and photos.
   const u=L*.51,w=L*.97, deck=fc+2.72,cap=fc+6.52;
   panel(e,u,w,deck-.15,.42,1.14,stone,3.8);
   panel(e,u,w,cap,.29,1.14,0xa99c8b,4.0);
   panel(e,u,w,cap+.14,.22,1.14,stone,4.12);
   finish(e,u,cap+.13,3.206,w-.03,.21,mineral,w/3.32,1,'canto del porche lateral');
   for(let j=0;j<=10;j++){
    const u=L*(.055+.90*j/10);
    panel(e,u,.47,(fc+deck)*.5-0.18,deck-fc+.35,2.50,stone,.53);
    pole(e,u,2.50,deck+.04,cap-.10,.050,paleMetal);
    if(j<10)window(e,u+L*.045,L*.078,deck+1.34,2.14,-1.19,j%2);
   }
   // The reference shows an opaque pale concrete guard at the outer gallery edge.
   panel(e,u,w,deck+.405,.96,2.95,stone,.27);
   finish(e,u,deck+.405,3.09,w-.03,.94,mineral,w/3.32,1,'antepecho del porche lateral');
   panel(e,u,w,deck+.916,.079,2.95,0xb7aa9b,.33);
  }
 }
 // The broad white sign faces WEST (15.6 m), not the shorter south return.
 const cover=[[14.77,-22.16],[27.87,-21.95],[20.33,-4.91],[14.68,-5.08]];
 const capTop=threshold+5.62,capBottom=capTop-.98,wp=west.L*.50;
 skin(stone,cover.map(p=>yY(p,capTop)));
 skin(soffit,cover.map(p=>yY(p,capBottom)));
 for(let i=0;i<4;i++){
  const e=manual(cover[i],cover[(i+1)%4]);
  panel(e,e.L*.5,e.L,(capTop+capBottom)/2,capTop-capBottom,0,stone,.18);
  finish(e,e.L*.5,(capTop+capBottom)/2,.094,e.L-.012,capTop-capBottom-.016,mineral,e.L/3.32,1,'hormigón de marquesina');
 }
 // Painted steel posts rise visibly from the pale stone piers.
 for(let i=0;i<5;i++){
  const u=west.L*(.105+i*.198),l=-.91, y0=threshold-.13, y1=threshold+3.10;
  panel(west,u,.72,(y0+y1)/2,y1-y0,l,stone,.57);
  finish(west,u,(y0+y1)/2,l+.291,.71,y1-y0-.01,mineral,.72,2.4,'acabado de pilastra');
  pole(west,u,l,y1-.04,capBottom,.155,redPipe);
  panel(west,u,.73,y0+.10,.12,l+.001,0xb7afa4,.586);
 }
 for(let i=0;i<12;i++){
  const u=west.L*(.047+i*.082),v=-2.18;
  const width=west.L*.081,c=[0x9eaeb7,0x718189,0x879391,0xb8b8b2][i%4];
  panel(west,u,width,threshold+3.67,1.97,v,glass,.095);
  finish(west,u,threshold+3.67,v+.051,width,1.965,glazing,1,1,'vidrio alto',c,.38);
  panel(west,u,width,threshold+1.30,2.34,v,shadedGlass,.090);
  finish(west,u,threshold+1.30,v+.051,width,2.32,glazing,1,1,'vidrio de entrada',c,.42);
  if(i>=2&&i<=9){
   panel(west,u,width*.90,threshold+.257,.285,v+.056,0x3f4544,.022);
   panel(west,u,width*.92,threshold+2.107,.046,v+.056,frames,.027);
   if(i%2===0)panel(west,u+width*.21,.04,threshold+1.055,.33,v+.088,0xb4b3a5,.044);
  }
  panel(west,u,.05,threshold+2.43,4.53,v+.07,frames,.078);
 }
 panel(west,wp,west.L*.985,threshold+2.54,.065,-2.08,frames,.085);
 const returnS=manual([20.34,-5.32],[14.80,-5.28]), returnN=manual([14.92,-21.83],[27.60,-21.67]);
 [returnS,returnN].forEach(e=>{
  panel(e,e.L*.5,e.L*.98,threshold+2.36,4.6,-.49,glass,.09);
  finish(e,e.L*.5,threshold+3.46,-.440,e.L*.98,2.40,glazing,5,1,'retorno acristalado',0x88959c,.42);
  finish(e,e.L*.5,threshold+1.16,-.440,e.L*.98,2.18,glazing,5,1,'retorno acristalado bajo',0x727d7b,.43);
  panel(e,e.L*.5,e.L*.98,threshold+2.26,.058,-.406,frames,.055);
  for(let i=0;i<=5;i++)panel(e,e.L*(.04+i*.18),.058,threshold+2.36,4.60,-.41,frames,.09);
 });
 // Sign and stair landing extend across the entire facing side, not just the door.
 const nameEdge=manual(cover[3],cover[0]);
 sign('CENTRO CULTURAL FEDERICO GARCÍA LORCA',nameEdge,nameEdge.L*.50,capTop-.46,.105,nameEdge.L*.83,.71,'#332822');
 for(let i=0;i<5;i++){
  const size=.47+i*.31,y=threshold-i*.176-.12;
  panel(west,wp,west.L*1.03+i*.10,y,.243,.18+i*.22,stone,size);
 }
 const arrival=manual([21.3,-4.68],[14.5,-4.41]);
 for(let i=0;i<3;i++)panel(arrival,arrival.L/2,arrival.L+i*.17,threshold-.19-i*.18,.28,i*.28,stone,.53+i*.1);
 // Roof: four pitched terracotta wings around the recessed mechanical court.
 const edgeRoof=[[31.88,-34.13],[67.15,-19.05],[51.80,16.0],[15.86,2.20]];
 const well=[[30.74,-17.10],[59.54,-4.89],[53.86,5.79],[25.81,-6.56]];
 const ridge=well.map((p,i)=>[mixR(edgeRoof[i][0],p[0],.85),mixR(edgeRoof[i][1],p[1],.85)]);
 const roofY=threshold+8.05,ridgeY=roofY+1.45,wellY=roofY+.18;
 for(let i=0;i<4;i++){
  const j=(i+1)%4;
  skin(i%2?0xa66650:0xb2745d,[yY(edgeRoof[i],roofY),yY(edgeRoof[j],roofY),yY(ridge[j],ridgeY),yY(ridge[i],ridgeY)]);
  skin(0x966b59,[yY(ridge[i],ridgeY),yY(ridge[j],ridgeY),yY(well[j],wellY),yY(well[i],wellY)]);
  const e=manual(edgeRoof[i],edgeRoof[j]);panel(e,e.L*.5,e.L,roofY-.046,.115,0,terraDark,.36);
 }
 skin(0xa6a59c,well.map(p=>yY(p,wellY)));
 const roofS=manual(edgeRoof[2],edgeRoof[3]);
 for(let i=0;i<11;i++){
  const u=4.75+i*2.39,[x,z]=plan(roofS,u,-1.55);
  const solar=new T.Mesh(new T.BoxGeometry(2.12,.08,1.07),mat(0x303e48));
  solar.position.set(x,roofY+.29,z);solar.rotation.set(.19,-Math.atan2(roofS.dz,roofS.dx),0,'YXZ');
  solar.receiveShadow=true;scene.add(solar);
 }
 const roofGlass=[[39.87,-14.03],[46.14,-11.19],[41.81,-3.53],[36.30,-5.87]];
 const ridgeGlass=[[41.15,-11.96],[39.34,-5.32]];
 const glY=wellY+.05,pk=wellY+1.10;
 const gw=0x80999d;
 skin(gw,[yY(roofGlass[0],glY),yY(roofGlass[1],glY),yY(ridgeGlass[0],pk)]);
 skin(gw,[yY(roofGlass[1],glY),yY(roofGlass[2],glY),yY(ridgeGlass[1],pk),yY(ridgeGlass[0],pk)]);
 skin(0xa1b3b0,[yY(roofGlass[2],glY),yY(roofGlass[3],glY),yY(ridgeGlass[1],pk)]);
 skin(0x94a9a7,[yY(roofGlass[3],glY),yY(roofGlass[0],glY),yY(ridgeGlass[0],pk),yY(ridgeGlass[1],pk)]);
 for(const [x,z,w,d] of [[33.7,-13.6,2.2,2.3],[36.4,-13.25,1.45,1.7],[51.7,-7.5,1.44,2.2],[54.8,-7,1.8,2.3],[53.1,-3.65,2.1,1.65]]){
  recordBox(0xb9bdbb,x,wellY+.34,z,w,.73,d,.36);
 }
 return {source:'PNOA + OSM + portada Universidad Popular municipal 2024/25',threshold,west:[west.a,west.b],east:main[1],ring:edgeRoof,court:roofGlass};
})();

/* Calle Venus 3 · OSM w669085033, Catastro 3578611VK5637N.
   Only the photographed public elevation is interpreted in detail. */
const venusResidence=(()=>{
 const row=D.b.find(b=>b[3]==='669085033');if(!row)return null;
 const q=row[0], datum=datumOf(q),Y=datum.cy;
 const winding=(p)=>Math.sign(p.reduce((acc,[x,z],i)=>{const [a,b]=p[(i+1)%p.length];return acc+x*b-z*a;},0))||1;
 const edge=(a,b,dir=1)=>{const L=projected(a,b),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;return {a,b,L,dx,dz,nx:dz*dir,nz:-dx*dir};};
 const border=(p)=>p.map((a,i)=>edge(a,p[(i+1)%p.length],winding(p)));
 const front=edge(q.at(-1),q[0],winding(q)), L=front.L;
 const pt=(u,n)=>localPt(front,u,n), pane=0x465754, pink=0xb87872, pinkShade=0xa66460, ledge=0xd4c4a9,
    rail=0x747c72,sill=0xbeb4a3, roof=0x9c8981, recess=0x80504d;
 const surface=M=>{
  const material=mat(M).clone();material.roughness=.97;
  material.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 venusPosition;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvenusPosition=position;');
   s.fragmentShader='varying vec3 venusPosition;\nfloat venusHash(vec3 p){return fract(sin(dot(p,vec3(73.31,23.41,112.5)))*44837.89);}\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float fade=1.-smoothstep(.15,.80,max(length(dFdx(venusPosition))*24.,length(dFdy(venusPosition))*24.));
    float speck=venusHash(floor(venusPosition*29.))-.5;
    float coarse=sin(venusPosition.x*.7+venusPosition.z*.83)*sin(venusPosition.y*1.3);
    diffuseColor.rgb*=1.+speck*.21*fade+coarse*.021;
   `);
  };material.customProgramCacheKey=()=> 'venus-mineral-render';return material;
 };
 const salmonFace=surface(pink), shaded=surface(pinkShade);
 function mesh(points,material,name){
  if(points.length<9)return;
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.computeVertexNormals();
  const o=new T.Mesh(g,material);o.name='Venus 3 · '+name;o.receiveShadow=true;o.castShadow=true;scene.add(o);
 }
 function horizontal(p,h,c,label){
  const tri=T.ShapeUtils.triangulateShape(p.map(([x,z])=>new T.Vector2(x,z)),[]);
  mesh(tri.flatMap(v=>v.flatMap(i=>[p[i][0],Y+h,p[i][1]])),mat(c),label);
 }
 function walls(p,lo,hi,label,m=salmonFace){
  const xyz=[];
  for(const e of border(p)){
   const a=[e.a[0],Y+lo,e.a[1]],b=[e.b[0],Y+lo,e.b[1]],c=[e.b[0],Y+hi,e.b[1]],d=[e.a[0],Y+hi,e.a[1]];
   xyz.push(...a,...b,...c,...a,...c,...d);
  }mesh(xyz,m,label);
 }
 const shellLow=Math.min(...q.map(a=>heightAt(...a)-Y))-.29;
 const eave=6.97;
 walls(q,shellLow,eave,'volumen inferior');
 horizontal(q,eave,roof,'terraza de primera crujía');
 // Upper masses are kept inside the PNOA/OSM outline, set behind the rail.
 const mass=(a,b,depth)=>[pt(a,-1.69),pt(b,-1.69),pt(b,-depth),pt(a,-depth)];
 const main=mass(.058*L,.972*L,7.99);
 walls(main,eave,8.95,'servicios retranqueados',shaded);
 horizontal(main,8.95,roof,'cubierta plana');
 const masses=[mass(.362*L,.575*L,6.42),mass(.805*L,.95*L,6.84)];
 for(const [i,p] of masses.entries()){
  walls(p,8.95,11.92+i*.26,'casetón retranqueado');
  horizontal(p,11.92+i*.26,roof,'remate plano');
 }
 const box=(a,w,h,t,c,n=.046,d=.095)=>edgeBox(c,front,a,Y+h,n,w,t,d);
 box(.50*L,.998*L,6.93,.19,ledge,.018,.29);
 box(.50*L,.995*L,6.66,.111,ledge,.006,.15);
 box(.50*L,.991*L,.12,.17,pinkShade,.014,.11);
 // The long light railing and the three narrow clustered bays are visible
 // through the trees. One broader opening is only partially observable.
 for(const h of [7.23,7.50,7.75])box(.50*L,.97*L,h,.052,rail,.035,.057);
 for(let i=0;i<15;i++)box(L*(.024+i*.068),.035,7.39,.76,rail,.035,.042);
 const ends=[[.37,1.08],[.48,1.12],[.59,1.06],[.72,1.69]];
 for(const [i,[at,w]] of ends.entries()){
  const u=at*L,y=5.28,h=i===3?1.54:1.52;
  box(u,w+.11,y,h+.09,recess,.035,.093);
  box(u,w,y,h,pane,.093,.052);
  box(u,w+.106,y-h*.51,.074,sill,.11,.21);
  for(const x of [-.47,0,.47])box(u+x*w,.034,y,h+.018,sill,.138,.049);
  box(u,w,y+h*.478,.040,sill,.137,.057);
  for(const x of [-.33,-.18,.18,.33])if(i<2)box(u+x*w,.022,y,h-.05,rail,.160,.037);
 }
 // The low band is largely foliage-hidden in the reference; this is a
 // low-detail terracotta recess, deliberately not a guessed door count.
 box(.5*L,.92*L,2.50,.24,ledge,.012,.22);
 box(.5*L,.70*L,1.46,1.56,recess,.013,.081);
 for(const h of [.77,1.10,1.43])box(.50*L,.67*L,h,.044,rail,.091,.053);
 blocks.push({q,l:datum.l,r:datum.r,t:datum.t,b:datum.b,kind:'venus3'});
 return {id:'669085033',edge:front,front:pt(.55*L,.1),view:pt(.55*L,14),photoVisible:{clearNarrowBays:3,partialWiderBay:1},exactDimensions:false,untouchedFootprint:true};
})();

/* Calle Apolo 3, Pablo Iglesias, OSM w669292048. Only the north frontage is
   documented by the address-specific Catastro photo. No photo texture. */
const apoloResidential=(()=>{
 const row=D.b.find(b=>b[3]==='669292048');if(!row)return null;
 const q=row[0],k=datumOf(q),base=k.cy;
 const signed=q.reduce((n,[x,z],i)=>{const [a,b]=q[(i+1)%q.length];return n+x*b-z*a;},0),dir=Math.sign(signed)||1;
 const edges=q.map((a,i)=>{const b=q[(i+1)%q.length],L=projected(a,b),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;return {a,b,L,dx,dz,nx:dz*dir,nz:-dx*dir};});
 const e=edges[0],L=e.L, salmon=0xc0846d, salmonDark=0x9d6652, pier=0xc2927a, rail=0xbeb9a7, cream=0xcbbba1, shadow=0x483d38;
 const p=(u,n)=>localPt(e,u,n);
 function wall(a,b,low,high,n,col,depth=.115) {
  if(b-a>.025&&high-low>.025)edgeBox(col,e,(a+b)*.5,base+(high+low)*.5,n,b-a,high-low,depth);
 }
 function floor(q,y,col) {
  const pos=T.ShapeUtils.triangulateShape(q.map(([x,z])=>new T.Vector2(x,z)),[]).flatMap(f=>f.flatMap(i=>[q[i][0],y,q[i][1]]));
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();
  const m=new T.Mesh(g,new T.MeshStandardMaterial({color:col,side:T.DoubleSide,roughness:.92}));
  m.receiveShadow=true;m.castShadow=true;scene.add(m);
 }
 function ribbon(a,b,y,w=0.85,col=cream){wall(a,b,y-.07,y+.07,w*.23,col,w);}
 function railBand(a,b,h,n){
  for(const yy of [.17,.39,.61,.83])wall(a,b,h+yy,h+yy+.034,n,rail,.035);
  for(let u=a+.034;u<=b;u+=Math.min(1.42,(b-a)*.49))wall(u-.017,u+.017,h+.075,h+.86,n,rail,.047);
 }
 function windowAt(u,y,w,h,t,shutter=false){
  wall(u-w/2-.075,u+w/2+.075,y-h/2-.06,y+h/2+.06,t,shadow,.059);
  wall(u-w/2,u+w/2,y-h/2,y+h/2,t+.04,shutter?0xb7ad9b:0x536d78,.042);
  for(const x of [u-w/2,u+w/2]) wall(x-.023,x+.024,y-h/2,y+h/2,t+.071,cream,.048);
  wall(u-w/2-.10,u+w/2+.10,y-h/2-.065,y-h/2-.01,t+.11,cream,.24);
  if(shutter)for(let f=.17;f<h-.12;f+=.105)wall(u-w/2,u+w/2,y-h/2+f,y-h/2+f+.016,t+.068,0xa59c8b,.018);
  else wall(u-.022,u+.023,y-h/2,y+h/2,t+.075,rail,.034);
 }
 // Unseen sides retain a quiet schematic shell, inside the original footprint.
 const roof=base+7.86;
 for(let i=1;i<edges.length;i++){
  const ed=edges[i],low=Math.min(heightAt(...ed.a),heightAt(...ed.b),base)-.52;
  edgeBox(i%2?salmon:salmonDark,ed,ed.L*.5,(roof+low)*.5,-.05,ed.L,roof-low,.13);
 }
 floor(q,roof,0xb7a388);
 // First floor: alternating window treatments and pale lintel.
 const middle=[.102,.202,.298,.407,.505,.609,.707,.824,.933].map(t=>t*L);
 let at=0;
 for(const [j,u] of middle.entries()){
  const w=j>=7?1.44:j%3===0?1.03:.78;
  wall(at,u-w/2,2.52,5.08,-.061,salmon);
  wall(u-w/2,u+w/2,2.52,3.10,-.061,salmon);
  wall(u-w/2,u+w/2,4.52,5.08,-.061,salmon);
  windowAt(u,3.81,w-.08,1.42,-.22,j<7&&j%3!==1);
  if(j===1||j===3)for(let a=-.28;a<.33;a+=.125)wall(u+a,u+a+.024,3.16,4.48,-.115,rail,.033);
  at=u+w/2;
 }
 wall(at,L,2.52,5.08,-.061,salmon);
 ribbon(0,L,2.49,.95);ribbon(0,L,2.66,.94,0x776a5d);ribbon(0,L,5.10,1.04);
 // Recessed ground-level approach and terrace; no accessible interior added.
 wall(0,L,-.40,2.47,-.82,salmonDark,.19);
 wall(0,L,5.15,7.77,-.84,salmonDark,.19);
 const posts=[0,.225,.477,.729,1].map(t=>.16+t*(L-.32));
 for(const u of posts){
  wall(u-.128,u+.128,.18,2.51,.06,pier,.28);
  wall(u-.09,u+.09,5.16,7.78,.07,pier,.24);
 }
 for(let i=0;i<posts.length-1;i++){
  const a=posts[i]+.16,b=posts[i+1]-.16,u=(a+b)*.5;
  railBand(a,b,.30,.08);railBand(a,b,5.17,.25);
  wall(u-.56,u+.60,.33,2.23,-.69,0x904635,.11);
  windowAt(Math.min(b-.46,u+1.31),1.85,.85,.39,-.66,false);
  for(let s=a;s<b;s+=.11)wall(s,s+.043,7.71,7.743,-.36,0x807567,.83);
 }
 ribbon(0,L,7.83,.78);
 // Two stepped roof masses, estimated depth; clipped to the mapped outline.
 const topBlocks=[[.056,.29],[.37,.742]],tops=[];
 let upperOpenings=0;
 for(const [bi,[lo,hi]] of topBlocks.entries()){
  const A=lo*L,B=hi*L,back=-4.05,front=-.18,top=base+(bi?10.39:10.20);
  const corners=[p(A,front),p(B,front),p(B,back),p(A,back)];
  if(corners.some(([x,z])=>!fundInside(x,z,q)))continue;
  const depth=front-back;
  edgeBox(salmonDark,e,(A+B)*.5,top-.10,front-depth/2,B-A,.20,depth);
  edgeBox(salmon,e,A+.05,(top+roof)*.5,front-depth/2,.10,top-roof,depth);
  edgeBox(salmon,e,B-.05,(top+roof)*.5,front-depth/2,.10,top-roof,depth);
  edgeBox(salmonDark,e,(A+B)*.5,(top+roof)*.5,back,B-A,top-roof,.11);
  floor(corners,top+.011,0xb0987c);
  const count=bi?3:2,y=bi?9.12:9.02;let run=A;
  for(let i=0;i<count;i++){
   const u=A+(i+.50)*(B-A)/count,w=.80;
   wall(run,u-w/2,7.85,top-base,front,salmon);
   wall(u-w/2,u+w/2,7.85,y-.54,front,salmon);
   wall(u-w/2,u+w/2,y+.54,top-base,front,salmon);
   windowAt(u,y,w-.09,1.08,front-.10,i===0);
   run=u+w/2;upperOpenings++;
  }
  wall(run,B,7.85,top-base,front,salmon);
  tops.push(corners);
 }
 blocks.push({q,l:k.l,r:k.r,t:k.t,b:k.b,kind:'apoloResidential'});
 return {id:row[3],footprint:q,view:e,tops,materials:['revoco salmón','barandillas claras'],modelOpenings:middle.length,upperOpenings};
})();

/* Calle Minerva 1, Pablo Iglesias, OSM w669085034.
   Public-facing elevation interpreted from the address-specific Catastro photo. */
const minervaResidence=(()=>{
 const row=D.b.find(b=>b[3]==='669085034');if(!row)return null;
 const q=row[0], k=datumOf(q), base=k.cy;
 const signed=q.reduce((n,[x,z],i)=>{const [a,b]=q[(i+1)%q.length];return n+x*b-z*a;},0),dir=Math.sign(signed)||1;
 const edges=q.map((a,i)=>{const b=q[(i+1)%q.length],L=projected(a,b),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;return {a,b,L,dx,dz,nx:dz*dir,nz:-dx*dir};});
 const e=edges[2],L=e.L,p=(u,n)=>localPt(e,u,n);
 const render=0xb77c64, shade=0x9b624e, trim=0xc6b49b, rail=0xadaca0, soffit=0x726658, glass=0x47535a, roof=0x9b8172;
 const datum= Math.min(...q.map(a=>heightAt(...a)-base))-.40, deck=8.30;
 function span(ed,a,b,lo,hi,n,color,d=.12){if(b-a>.01&&hi-lo>.01)edgeBox(color,ed,(a+b)*.5,base+(lo+hi)*.5,n,b-a,hi-lo,d);}
 const bar=(a,b,lo,hi,n,c,d)=>span(e,a,b,lo,hi,n,c,d);
 function horizontal(poly,h,label,color){
  const pos=T.ShapeUtils.triangulateShape(poly.map(([x,z])=>new T.Vector2(x,z)),[]).flatMap(f=>f.flatMap(i=>[poly[i][0],base+h,poly[i][1]]));
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();
  const o=new T.Mesh(g,new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.93}));o.name='Minerva 1 · '+label;o.castShadow=true;o.receiveShadow=true;scene.add(o);
 }
 function windowAt(u,y,w,h,n,c=glass,door=false){
  const a=u-w/2,b=u+w/2,lo=y-h/2,hi=y+h/2;
  bar(a-.06,b+.06,lo-.05,hi+.06,n,soffit,.072);
  bar(a,b,lo,hi,n+.048,c,.055);
  for(const s of [a,b,u])bar(s-.025,s+.025,lo,hi,n+.077,trim,.04);
  for(const y of door?[lo,lo+h*.24,lo+h*.48,lo+h*.73,hi]:[lo,hi])bar(a,b,y-.024,y+.024,n+.083,trim,.037);
  bar(a-.105,b+.105,lo-.075,lo-.031,n+.102,trim,.185);
 }
 for(const [i,ed] of edges.entries())if(i!==2)span(ed,0,ed.L,datum,deck,-.061,render);
 horizontal(q,deck,'cubierta de galería',roof);
 bar(0,L,datum,2.77,-.80,shade,.16);
 bar(0,L,2.76,5.75,-.05,render,.14);
 bar(0,L,5.71,deck,-1.02,shade,.14);
 for(const u of [.16,.248*L,.527*L,.798*L,L-.18]){
  bar(u-.095,u+.095,5.69,deck,-.01,trim,.28);
 }
 for(const y of [2.67,2.83,5.70,5.86,8.16,8.30])bar(0,L,y-.045,y+.045,-.035,y===2.67?soffit:trim,.46);
 for(const y of [5.98,6.17,6.38,6.61])bar(.18,L-.18,y-.021,y+.021,-.08,rail,.044);
 for(let u=.35;u<L-.25;u+=.93)bar(u-.019,u+.019,5.87,6.64,-.082,rail,.044);
 for(let u=.19;u<L-.15;u+=.145)bar(u,u+.041,8.08,8.105,-.48,soffit,.93);
 // The near end in the picture shows an approach, a light framed glazed
 // door, an adjacent horizontal aperture and a shuttered first-floor bay.
 windowAt(1.38,1.56,1.03,1.92,-.684,0x765d51,true);
 windowAt(3.43,2.01,.71,.30,-.69,glass);
 for(const y of [.68,.87,1.07,1.26])bar(2.21,6.30,y-.019,y+.019,-.075,rail,.051);
 for(const u of [2.23,4.14,6.28])bar(u-.019,u+.02,.64,1.35,-.075,rail,.047);
 windowAt(1.55,4.09,.92,1.40,.028,0xa39a89);
 windowAt(4.5,4.04,.71,1.24,.028,glass);
 for(let y=3.56;y<4.64;y+=.095)bar(1.14,1.96,y,y+.013,.114,0x938573,.011);
 // Two visible flat roof masses, separated by the lower gallery. Distance,
 // span and depth are visual estimates, not measured elevations.
 const tiers=[[.014,.284,12.76,[.079,.217]],[.44,.707,11.58,[.482,.55,.614,.668]]];
 for(const [a,b,h,windows] of tiers){
  const first=a*L,end=b*L, f=-.16,d=-4.53;
  const poly=[p(first,f),p(end,f),p(end,d),p(first,d)];
  if(poly.some(([x,z])=>!fundInside(x,z,q)))continue;
  bar(first,end,deck,h,f,render,.19);bar(first,end,deck,h,d,shade,.17);
  for(const u of [first,end])bar(u-.064,u+.064,deck,h,(f+d)*.5,shade,f-d);
  horizontal(poly,h,'remate escalonado',roof);
  for(const u of windows)windowAt(u*L,deck+(h-deck)*.57,.79,1.07,f+.124);
 }
 blocks.push({q,l:k.l,r:k.r,t:k.t,b:k.b,kind:'minerva1'});
 return {id:row[3],front:e,levels:row[5],photoVisible:{nearUpperOpenings:2,farClearUpperOpenings:3,farPartialUpperOpenings:1,knownDoorCount:1},approximate:true};
})();

/* PI-01 phase 1. Four OSM footprints. Facade rhythm and separate rooftop
   volumes are original approximations of the Pablo Iglesias housing type.
   See the COAM project and the reference-backed Venus/Apolo peer models.
   No adjacent block is marked photo-verified or assigned a guessed frontage. */
const pabloPilotMass=(()=>{
 const defs={
  '669085032':{front:0,colors:[0xc08773,0xa96d5b,0xc0ad95],sections:[[.068,.235],[.338,.512],[.585,.798],[.835,.946]],n:8},
  '669292047':{front:5,colors:[0xbc8274,0xa66b60,0xb6a18b],sections:[[.061,.208],[.279,.445],[.510,.666],[.737,.944]],n:9},
  '669292050':{front:5,colors:[0xb47362,0x985442,0xb9a18b],sections:[[.073,.261],[.298,.469],[.569,.746],[.786,.943]],n:9},
  '669292064':{front:3,colors:[0xb88572,0xa86655,0xbda891],sections:[[.045,.233],[.303,.482],[.571,.726],[.783,.944]],n:8},
 };
 const triGroups=new Map(), reports=[];
 const cross=(q)=>Math.sign(q.reduce((m,p,i)=>{const a=q[(i+1)%q.length];return m+p[0]*a[1]-p[1]*a[0];},0))||1;
 function emit(col,a,b,c){
  if(!triGroups.has(col))triGroups.set(col,[]);
  triGroups.get(col).push(...a,...b,...c);
 }
 function flat(q,y,col) {
  const pos=i=>[q[i][0],y,q[i][1]];
  for(const [a,b,c] of T.ShapeUtils.triangulateShape(q.map(([x,z])=>new T.Vector2(x,z)),[]))emit(col,pos(a),pos(b),pos(c));
 }
 function makeEdge(a,b,normal){
  const L=projected(a,b),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
  return {a,b,L,dx,dz,nx:dz*normal,nz:-dx*normal};
 }
 function skins(q,bottom,top,col){
  const s=cross(q);
  for(let i=0;i<q.length;i++){
   const a=q[i],b=q[(i+1)%q.length],v=makeEdge(a,b,s);
   if(v.L<.014)continue;
   const la=typeof bottom==='function'?bottom(a):bottom,lb=typeof bottom==='function'?bottom(b):bottom;
   const A=[a[0],la,a[1]],B=[b[0],lb,b[1]],C=[b[0],top,b[1]],D=[a[0],top,a[1]];
   emit(col,A,B,C);emit(col,A,C,D);
  }
 }
 for(const [id,p] of Object.entries(defs)){
  const rec=D.b.find(b=>b[3]===id);if(!rec)continue;
  const [q]=rec, box=datumOf(q), base=box.cy, e=makeEdge(q[p.front],q[(p.front+1)%q.length],cross(q));
  const [wall,dark,roof]=p.colors, pale=0xcab79f,window=0x516871;
  const upper=base+7.86, levels=D.coreFacade?.[id]?.[0]||rec[5], total=Math.min(base+11.68,base+levels*2.85+.22);
  skins(q,a=>Math.min(base-.52,heightAt(...a)-.42),upper,wall);flat(q,upper,roof);
  const piece=(a,b,h0,h1,n,col,d=.09)=>{
   if(b-a>.018&&h1-h0>.018)edgeBox(col,e,(a+b)/2,base+(h0+h1)/2,n,b-a,h1-h0,d);
  };
  const last=e.L;
  for(const [y,n] of [[.35,.04],[2.52,.38],[5.06,.40],[7.76,.18]])piece(.05,last-.05,y-.06,y+.06,n,pale,.28);
  // Plaza-facing housing rhythm in this pass is family-level rather than a window survey.
  for(let j=0;j<p.n;j++){
   const x=(j+.50)*last/p.n,w=j%3===0?1.27:.92;
   piece(x-w/2-.039,x+w/2+.039,3.55,4.81,.062,dark,.076);
   piece(x-w/2+.04,x+w/2-.04,3.61,4.75,.113,j%3===1?0x9b9483:window,.051);
   piece(x-w/2-.075,x+w/2+.075,3.50,3.59,.138,pale,.108);
   piece(x-.023,x+.024,3.61,4.75,.158,pale,.047);
  }
  for(let j=0;j<4;j++){
   const a=.18+j*(last-.36)/4,b=.18+(j+1)*(last-.36)/4;
   if(j===0)piece(a-.05,a+.05,5.08,7.77,.16,pale,.20);
   piece(b-.06,b+.06,5.08,7.77,.16,pale,.20);
   piece(a+.063,b-.063,5.17,7.68,.089,dark,.073);
   for(const y of [5.26,5.51,5.78,6.01])piece(a+.05,b-.05,y,y+.027,.37,pale,.044);
   for(const f of [.19,.49,.79])piece(a+(b-a)*f-.015,a+(b-a)*f+.015,5.14,6.05,.37,pale,.044);
  }
  const modules=[];
  for(const [i,[lo,hi]] of p.sections.entries()){
   const A=last*lo,B=last*hi;
   let r=null;
   for(const inset of [1.01,1.63,2.38]){
    const rect=[localPt(e,A,-inset),localPt(e,B,-inset),localPt(e,B,-inset-4.1),localPt(e,A,-inset-4.1)];
    const all=rect.every((a,k)=>Array.from({length:7},(_,i)=>i/6).every(t=>{
     const b=rect[(k+1)%4],q0=[mixR(a[0],b[0],t),mixR(a[1],b[1],t)];
     return fundInside(q0[0],q0[1],q);
    }));
    if(all){r=rect;break;}
   }
   if(!r)continue;
   const top=total-(i%3===1?.44:.04);
   skins(r,upper-.028,top,wall);flat(r,top,roof);
   const v=makeEdge(r[0],r[1],cross(r));
   for(const u of [.31,.72]){
    const px=u*v.L;edgeBox(window,v,px,top-1.10,.062,Math.min(.86,v.L*.26),1.04,.061);
    edgeBox(pale,v,px,top-1.66,.102,Math.min(.99,v.L*.29),.088,.14);
   }
   modules.push({points:r,top});
  }
  blocks.push({q,l:box.l,r:box.r,t:box.t,b:box.b,kind:'pi01-'+id});
  reports.push({id,q,levels,modules,view:e,evidence:'initial typology; no individual window survey'});
 }
 for(const [col,vals] of triGroups){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vals,3));g.computeVertexNormals();
  const o=new T.Mesh(g,new T.MeshStandardMaterial({color:col,side:T.DoubleSide,roughness:.92}));
  o.name='Pablo Iglesias · volúmenes base';o.receiveShadow=true;o.castShadow=true;scene.add(o);
 }
 return reports;
})();

/* PI-02 · initial typology, not surveyed façades.
   COAM 1980 records low-rise cooperative design. Photo-backed neighboring
   exteriors justify the family of stepped tops/recessed galleries, not the
   count or exact location of any window on these five blocks. */
const pabloAdjacentMass=(()=>{
 const defs=[
  ['669292049',5,1,[.08,.32,.55,.77],0xb88370],
  ['669292051',1,5,[.08,.35,.64,.82],0xbe8870],
  ['669292052',4,0,[.11,.38,.61,.80],0xba8073],
  ['669292053',5,1,[.08,.31,.57,.79],0xba846f],
  ['669292054',1,5,[.13,.37,.60,.82],0xb4806e]
 ];
 const batches=new Map(),details=new Map(),reports=[];
 const finish={
  metal:[0xabaaa0,.70,.14], posts:[0xb9ad99,.88,.03],
  frame:[0xa59c88,.80,.08], stone:[0xb9ae9d,.97,.01],
  glazing:[0x657879,.38,.07], shutter:[0x9b8a73,.90,.02], lining:[0x8d7a69,.96,0],
  reveal:[0x694e43,.96,0]
 };
 function detail(role,e,u,h,v,w,hh,d){
  if(w<=0||hh<=0||d<=0)return;
  const [x,z]=localPt(e,u,v),set=details.get(role)||[];
  set.push([x,h,z,w,hh,d,-Math.atan2(e.dz,e.dx)]);details.set(role,set);
 }
 function trimRole(color){
  if(color===pale)return 'stone';if(color===wood)return 'shutter';if(color===glass)return 'glazing';return 'reveal';
 }
 function bakeFinish(){
  const o=new T.Object3D(),g=new T.BoxGeometry(1,1,1);
  for(const [role,vals] of details){
   const [color,roughness,metalness]=finish[role];
   const m=new T.MeshStandardMaterial({color,roughness,metalness});
   if(role==='glazing'||role==='shutter'||role==='metal'){
    m.onBeforeCompile=s=>{
     s.vertexShader='varying vec3 piFinish;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npiFinish=position;');
     const terms=role==='glazing'?[
      'float p=pow(clamp(piFinish.y+.53,0.,1.),1.75);',
      'vec3 reflected=mix(vec3(.30,.38,.36),vec3(.88,1.08,1.18),p);',
      'vec2 slope=vec2(piFinish.x*piFinish.y,piFinish.y*1.35+piFinish.x*.16);',
      'float broad=1.-smoothstep(.20,.49,abs(slope.y-.12));',
      'float mullionFade=smoothstep(.04,.40,abs(piFinish.x));',
      'diffuseColor.rgb*=reflected*(.75+mullionFade*.12+broad*.18);'
      ]:role==='shutter'?[
      'float f=fract((piFinish.y+.5)*16.);',
      'float piAA=1.-smoothstep(.065,.25,fwidth(piFinish.y)*16.);',
      'diffuseColor.rgb*=1.-.19*piAA*(1.-smoothstep(.07,.20,f));'
      ]:[
      'float edge=smoothstep(.30,.51,abs(piFinish.y));',
      'diffuseColor.rgb*=mix(1.,.84,edge);'
      ];
     s.fragmentShader='varying vec3 piFinish;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+terms.join('\n'));
    };m.customProgramCacheKey=()=>'pi02-detail-'+role;
   }
   const mesh=new T.InstancedMesh(g,m,vals.length);
   for(const [i,[x,y,z,w,h,d,yaw]] of vals.entries()){
    o.position.set(x,y,z);o.rotation.y=yaw;o.scale.set(w,h,d);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);
   }
   mesh.name='PI-02 · '+role;mesh.castShadow=role!=='glazing'&&role!=='shutter';mesh.receiveShadow=role!=='glazing';
   mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();scene.add(mesh);
  }
 }
 function wallFinish(color,base){
  const m=new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.96});
  const code=[
   'varying vec3 piMineral;',
   'float piHash(vec3 v){return fract(sin(dot(v,vec3(73.89,37.43,91.27)))*19743.872);}',
   'float piNoise(vec3 v){',
   '  vec3 q=floor(v), r=fract(v);r=r*r*(3.-2.*r);',
   '  return mix(mix(mix(piHash(q),piHash(q+vec3(1.,0.,0.)),r.x),mix(piHash(q+vec3(0.,1.,0.)),piHash(q+vec3(1.,1.,0.)),r.x),r.y),',
   '             mix(mix(piHash(q+vec3(0.,0.,1.)),piHash(q+vec3(1.,0.,1.)),r.x),mix(piHash(q+vec3(0.,1.,1.)),piHash(q+vec3(1.,1.,1.)),r.x),r.y),r.z);',
   '}'
  ].join('\n');
  m.onBeforeCompile=s=>{
   s.uniforms.piBase={value:base};
   s.vertexShader='varying vec3 piMineral;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npiMineral=position;');
   s.fragmentShader=code+'\nuniform float piBase;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    float piP=piNoise(piMineral*vec3(.74,1.15,.82));
    float piStreak=piNoise(piMineral*vec3(2.42,.25,2.38));
    float piWidth=max(length(dFdx(piMineral)),length(dFdy(piMineral)));
    float piFine=1.-smoothstep(.026,.12,piWidth);
    float piAggregate=(piHash(floor(piMineral*61.))-.5)*piFine;
    float piGrade=piMineral.y-piBase;
    float piBaseBand=(1.-smoothstep(.42,.54,piGrade));
    float piMuted=(1.-smoothstep(.36,1.75,piGrade))*smoothstep(.23,.72,piStreak);
    float piScale=.94+.15*piP+.074*piAggregate-.12*piBaseBand-.09*piMuted;
    diffuseColor.rgb*=piScale;
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.93,1.017,1.07),piBaseBand*.59+piMuted*.26);
   `);
  };m.customProgramCacheKey=()=>'pi02-mineral-render';return m;
 }
 const roof=0xa28879,pale=0xc6b7a3,dark=0x8c6255,shade=0x68544c,glass=0x536468,wood=0x8d7a69;
 const signed=p=>Math.sign(p.reduce((a,[x,z],i)=>{const [u,v]=p[(i+1)%p.length];return a+x*v-z*u;},0))||1;
 function edge(p,i){const a=p[i],b=p[(i+1)%p.length],L=projected(a,b),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L,s=signed(p);return {a,b,L,dx,dz,nx:dz*s,nz:-dx*s};}
 let baseForWall=0;
 function tri(col,...p){
  const mineral=col!==roof;
  const key=mineral?col+':'+baseForWall:col;
  if(!batches.has(key))batches.set(key,{col,mineral,base:baseForWall,pts:[]});
  batches.get(key).pts.push(...p.flat());
 }
 function quad(col,a,b,c,d){tri(col,a,b,c);tri(col,a,c,d);}
 function flat(p,y,col){
  for(const i of T.ShapeUtils.triangulateShape(p.map(a=>new T.Vector2(...a)),[])){
   const [a,b,c]=i.map(j=>p[j]);
   if((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])>0)i.reverse();
   tri(col,...i.map(j=>[p[j][0],y,p[j][1]]));
  }
 }
 function skin(e,h0,h1,c){
  const [x,z]=e.a,[u,v]=e.b;
  const pts=[[x,h0(e.a),z],[u,h0(e.b),v],[u,h1,v],[x,h1,z]];
  if(e.nx*(-e.dz)+e.nz*e.dx<0)pts.reverse();
  quad(c,...pts);
 }
 function inShape(p,q){return p.every((a,k)=>Array.from({length:11},(_,n)=>n/10).every(t=>{const b=p[(k+1)%p.length];return fundInside(mixR(a[0],b[0],t),mixR(a[1],b[1],t),q);}));}
 for(const [id,front,back,sections,color] of defs){
  const row=D.b.find(b=>b[3]===id);if(!row)continue;
  const [q]=row,k=datumOf(q),Y=k.cy,L=Number(D.coreFacade?.[id]?.[0]||row[5]);
  baseForWall=Y;
  const view=edge(q,front), rear=edge(q,back), a=view.L;
  const top=5.60+Math.min(4,L)*.61, nominal=L*2.85+.22;
  const split=[0,.265*a,.51*a,.755*a,a];
  const windows=(e,j,n,lowerOnly)=>{
   const u=(j+.52)*e.L/n,w=j%4===0?1.14:.84;
   for(const h of lowerOnly?[3.93]:[3.93,6.54]){
    detail('reveal',e,u,Y+h,.048,w+.16,1.32,.102);
    const panel=j%4===0?'shutter':'glazing';
    detail(panel,e,u,Y+h,.102,w-.078,1.15,.048);
    for(const l of [-1,1])detail('frame',e,u+l*(w*.5-.006),Y+h,.142,.043,1.22,.065);
    for(const k of [-.589,.589])detail('frame',e,u,Y+h+k,.142,w+.024,.045,.066);
    detail('frame',e,u,Y+h,.153,.029,1.168,.039);
    detail('stone',e,u,Y+h-.637,.138,w+.19,.075,.216);
    if(panel==='shutter')detail('frame',e,u,Y+h+.567,.166,w+.006,.085,.081);
   }
  };
  const pub=(x,n,h)=>{const [u,v]=localPt(view,x,n);return [u,Y+h,v];};
  const face=(c,A,B,C,D,nx,ny,nz)=>{
   const u=B.map((v,i)=>v-A[i]),v=C.map((v,i)=>v-A[i]);
   const d=(u[1]*v[2]-u[2]*v[1])*nx+(u[2]*v[0]-u[0]*v[2])*ny+(u[0]*v[1]-u[1]*v[0])*nz;
   if(d<0)quad(c,D,C,B,A);else quad(c,A,B,C,D);
  };
  const band=(x,u,lo,hi,n,c,d=.15,role=trimRole(c))=>detail(role,view,(x+u)/2,Y+(lo+hi)/2,n,u-x,hi-lo,d);
  for(let i=0;i<q.length;i++){
   const e=edge(q,i);
   if(i===front){
    skin(e,p=>Math.min(Y-.43,heightAt(...p)-.38),Y+5.25,color);
    // Geometry rather than a dark decal: the gallery has a ceiling,
    // a setback back wall and solid slab spanning to original shell.
    const inset=1.16, shoulder=Math.min(1.0,a*.065), end=a-shoulder;
    face(shade,pub(shoulder,-inset,5.25),pub(end,-inset,5.25),pub(end,-inset,top),pub(shoulder,-inset,top),view.nx,0,view.nz);
    face(shade,pub(shoulder,0,top),pub(end,0,top),pub(end,-inset,top),pub(shoulder,-inset,top),0,-1,0);
    face(color,pub(0,0,5.25),pub(shoulder,0,5.25),pub(shoulder,0,top),pub(0,0,top),view.nx,0,view.nz);
    face(color,pub(end,0,5.25),pub(a,0,5.25),pub(a,0,top),pub(end,0,top),view.nx,0,view.nz);
    for(const [x,s] of [[shoulder,1],[end,-1]])face(dark,pub(x,0,5.25),pub(x,-inset,5.25),pub(x,-inset,top),pub(x,0,top),s*view.dx,0,s*view.dz);
    for(const y of [2.67,5.25,top])band(.018,a-.018,y-.057,y+.057,.004,pale,.20);
    for(const x of [shoulder,...split.slice(1,-1),end])band(x-.072,x+.072,5.25,top,-.03,pale,.16,'posts');
    for(const y of [5.45,5.69,5.94,6.20])band(shoulder,end,y-.013,y+.013,-.03,pale,.037,'metal');
    for(let x=shoulder;x<end;x+=1.02)band(x-.018,x+.018,5.27,6.22,-.03,pale,.035,'metal');
    for(let x=shoulder+.07;x<end-.04;x+=.27)band(x,x+.05,top-.037,top-.013,-.57,wood,1.13,'lining');
    for(let j=0;j<8;j++)windows(e,j,8,true);
   }else{
    skin(e,p=>Math.min(Y-.43,heightAt(...p)-.38),Y+top,color);
    if(i===back){
     for(let j=0;j<8;j++)windows(rear,j,8,false);
     edgeBox(pale,e,e.L*.5,Y+2.71,0,e.L-.025,.12,.17);
     edgeBox(pale,e,e.L*.5,Y+5.28,0,e.L-.025,.12,.17);
    }
   }
  }
  flat(q,Y+top,roof);
  const modules=[];
  for(const [j,t] of sections.entries()){
   const lo=t*a,hi=Math.min(a*.97,(t+(j%2===0?.146:.12))*a);
   for(const n of [1.32,1.72,2.38]){
    const p=[localPt(view,lo,-n),localPt(view,hi,-n),localPt(view,hi,-n-4.2),localPt(view,lo,-n-4.2)];
    if(!inShape(p,q))continue;
    const h=Y+nominal-[.32,.82,.39,.61][j];
    p.forEach((v,i)=>skin(edge(p,i),()=>Y+top-.025,h,color));
    flat(p,h,roof);
    const e=edge(p,0);
    for(const t of [.29,.71]){
     const u=t*e.L;
     detail('reveal',e,u,h-1.11,.044,.74,.92,.090);
     detail('glazing',e,u,h-1.11,.084,.625,.81,.053);
     detail('frame',e,u,h-1.11,.119,.034,.84,.042);
     detail('stone',e,u,h-1.55,.097,.83,.08,.143);
    }
    modules.push({points:p,height:h});break;
   }
  }
  blocks.push({q,l:k.l,r:k.r,t:k.t,b:k.b,kind:'pi02-'+id});
  reports.push({id,q,view,rear,levels:L,modules,evidence:'cartographic footprint/level; typological massing and openings'});
 }
 bakeFinish();
 for(const {col:color,pts:p,mineral,base} of batches.values()){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();
  const o=new T.Mesh(g,mineral?wallFinish(color,base):new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.94}));o.name='Pablo Iglesias · PI-02';o.receiveShadow=true;o.castShadow=true;scene.add(o);
 }
 return reports;
})();

/* PI-03 · six cadastral/OSM footprints, preliminary Pablo Iglesias typology.
   Galleries and crown forms are a family-level interpretation, not surveyed
   elevations. See pruebas/PABLO-PI03.md; no addresses or doorways inferred. */
const pabloPi03Mass=(()=>{
 const defs=[
  ['669292055',1,5,0xc18975,[[.073,.226],[.304,.454],[.560,.749],[.808,.941]]],
  ['669292056',2,0,0xbc826e,[[.078,.255],[.348,.485],[.563,.713],[.803,.936]]],
  ['669292057',5,1,0xb47c6d,[[.106,.267],[.327,.478],[.605,.762],[.821,.949]]],
  ['669292058',2,0,0xbe8471,[[.067,.247],[.325,.473],[.548,.724],[.781,.928]]],
  ['669292059',1,5,0xbd8974,[[.105,.368],[.584,.859]]],
  ['669292060',5,1,0xb87766,[[.154,.395],[.615,.893]]],
 ];
 const chunks=new Map(),reports=[];
 const roof=0xa68c7f,base=0xa27062,plaster=0xc6b59e,steel=0x9d9f96;
 const recess=0x775347,lining=0x816c5c,glass=0x587079,blind=0xa3967d,dark=0x6a534b;
 const winding=p=>Math.sign(p.reduce((a,[x,z],i)=>{const [u,v]=p[(i+1)%p.length];return a+x*v-z*u;},0))||1;
 function edge(p,i){
  const a=p[i],b=p[(i+1)%p.length],L=projected(a,b),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L,s=winding(p);
  return {a,b,L,dx,dz,nx:dz*s,nz:-dx*s};
 }
 function emit(col,p){
  if(!chunks.has(col))chunks.set(col,[]);
  chunks.get(col).push(...p.flat());
 }
 function face(col,A,B,C,D,nx,ny,nz){
  const u=B.map((v,i)=>v-A[i]),v=C.map((v,i)=>v-A[i]);
  if((u[1]*v[2]-u[2]*v[1])*nx+(u[2]*v[0]-u[0]*v[2])*ny+(u[0]*v[1]-u[1]*v[0])*nz<0)emit(col,[D,C,B,D,B,A]);
  else emit(col,[A,B,C,A,C,D]);
 }
 function flat(p,y,col){
  const xy=p.map(a=>new T.Vector2(...a));
  for(const ids of T.ShapeUtils.triangulateShape(xy,[])){
   const [a,b,c]=ids.map(i=>p[i]);
   if((b[0]-a[0])*(c[1]-a[1])>(b[1]-a[1])*(c[0]-a[0]))ids.reverse();
   emit(col,ids.map(i=>[p[i][0],y,p[i][1]]));
  }
 }
 function wall(e,low,top,col){
  const [x,z]=e.a,[u,v]=e.b,[a,b]=typeof low==='function'?[low(e.a),low(e.b)]:[low,low];
  face(col,[x,a,z],[u,b,v],[u,top,v],[x,top,z],e.nx,0,e.nz);
 }
 function tier(q,e,a,b,inset,depth){
  const p=[localPt(e,a,-inset),localPt(e,b,-inset),localPt(e,b,-inset-depth),localPt(e,a,-inset-depth)];
  return p.every((v,i)=>Array.from({length:11},(_,n)=>n/10).every(t=>{
   const w=p[(i+1)%p.length];
   return fundInside(mixR(v[0],w[0],t),mixR(v[1],w[1],t),q);
  }))?p:null;
 }
 for(const [id,front,back,color,tiers] of defs){
  const row=D.b.find(b=>b[3]===id);if(!row)continue;
  const [q]=row,k=datumOf(q),Y=k.cy;
  const levels=Number(D.coreFacade?.[id]?.[0]||row[5]);
  if(!(levels>0))continue;
  const view=edge(q,front),rear=edge(q,back),L=view.L,short=L<22;
  const deck=Y+7.82,upper=Y+levels*2.88+.20,ledge=Y+5.23;
  const s=Math.min(.87,.037*L),t=L-s,depth=short?.88:1.04;
  const low=p=>Math.min(Y-.39,heightAt(...p)-.30);
  function piece(e,u,h,n,w,hh,d,c){if(w>.012&&hh>.012)edgeBox(c,e,u,h,n,w,hh,d);}
  const band=(a,b,h,hh,n,c,d)=>piece(view,(a+b)*.5,h,n,b-a,hh,d,c);
  const local=(u,n,y)=>{const [a,b]=localPt(view,u,n);return [a,y,b];};
  function opening(e,u,y,w,shutter=false){
   piece(e,u,y,.046,w+.08,1.08,.085,dark);
   piece(e,u,y,.095,w-.04,.98,.050,shutter?blind:glass);
   piece(e,u,y,.132,.029,1.05,.045,plaster);
   piece(e,u,y-.547,.131,w+.104,.062,.157,plaster);
   if(shutter)for(let f=-.36;f<.47;f+=.094)piece(e,u,y+f,.129,w-.06,.010,.025,lining);
  }
  for(let i=0;i<q.length;i++){
   const e=edge(q,i);if(e.L<.015)continue;
   if(i!==front){
    wall(e,low,deck,color);
    if(i===back){
     for(const h of [2.67,5.25])piece(e,e.L*.5,Y+h,0,e.L-.036,.087,.131,plaster);
     const rhythm=short?4:8;
     for(let j=0;j<rhythm;j++)for(const h of [3.81,6.45])
      opening(rear,(j+.51)*rear.L/rhythm,Y+h,j%3===0?1.04:.75,(j+(h>5?1:0))%4===0);
    }
    continue;
   }
   wall(e,low,ledge,color);
   face(recess,local(s,-depth,ledge),local(t,-depth,ledge),local(t,-depth,deck),local(s,-depth,deck),view.nx,0,view.nz);
   face(lining,local(s,0,deck),local(t,0,deck),local(t,-depth,deck),local(s,-depth,deck),0,-1,0);
   face(color,local(0,0,ledge),local(s,0,ledge),local(s,0,deck),local(0,0,deck),view.nx,0,view.nz);
   face(color,local(t,0,ledge),local(L,0,ledge),local(L,0,deck),local(t,0,deck),view.nx,0,view.nz);
   for(const [u,sign] of [[s,1],[t,-1]])face(base,local(u,0,ledge),local(u,-depth,ledge),local(u,-depth,deck),local(u,0,deck),view.dx*sign,0,view.dz*sign);
   for(const y of [Y+2.60,ledge,deck])band(.015,L-.015,y,.101,0,plaster,.18);
   const bays=short?2:4;
   for(let j=0;j<=bays;j++){
    const u=s+(t-s)*j/bays;
    band(u-.066,u+.066,(ledge+deck)*.5,deck-ledge,-.018,plaster,.172);
   }
   for(const y of [.18,.43,.70,.91])band(s,t,ledge+y,.029,-.03,steel,.037);
   for(let u=s;u<t-.08;u+=1.17)band(u-.019,u+.019,ledge+.49,.95,-.03,steel,.038);
   for(let u=s+.12;u<t-.10;u+=.34)band(u-.022,u+.022,deck-.036,.033,-depth*.51,lining,depth*.96);
   const n=short?4:8;
   for(let j=0;j<n;j++)opening(view,(j+.52)*L/n,Y+3.89,j%4===1?1.09:.83,(j+short)%4===1);
  }
  flat(q,deck,roof);
  const modules=[];
  for(const [i,[start,end]] of tiers.entries()){
   let p=null;
   for(const margin of [1.32,1.66,2.14]){
    p=tier(q,view,start*L,end*L,margin,short?3.73:4.08);
    if(p)break;
   }
   if(!p)continue;
   const h=upper-[.46,.83,.31,.69][i];
   p.forEach((v,j)=>wall(edge(p,j),deck-.025,h,color));
   flat(p,h,roof);
   const e=edge(p,0);
   for(const u of [.31,.71]){
    piece(e,u*e.L,h-1.10,.046,.74,.91,.085,dark);
    piece(e,u*e.L,h-1.10,.109,.62,.80,.058,glass);
    piece(e,u*e.L,h-1.51,.125,.79,.064,.136,plaster);
   }
   modules.push({points:p,height:h});
  }
  blocks.push({q,l:k.l,r:k.r,t:k.t,b:k.b,kind:'pi03-'+id});
  reports.push({id,q,view,rear,levels,modules,compact:short,evidence:'cartographic footprint/level; inferred elevations'});
 }
 for(const [color,p] of chunks){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();
  const o=new T.Mesh(g,new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.94}));o.name='Pablo Iglesias · PI-03';o.receiveShadow=true;o.castShadow=true;scene.add(o);
 }
 return reports;
})();

const metroExterior=(()=>{
 const b=D.b.find(b=>b[2]==='metro');if(!b)return null;
 const [q]=b,[cx,cz]=[-9.49,-1312.93],base=heightAt(cx,cz)+.10, radius=16.2;
 const normal=new T.Vector2(-.961,-.276), westTheta=Math.atan2(normal.y,normal.x);
 const colors={brick:0xbc8364,brickDark:0xab735e,glass:0x54666b,glassLight:0x657983,metal:0xaeb6b8,canopy:0xe5e5dd,soffit:0x687275};
 const s=(a,b,t)=>a+(b-a)*t;
 function point(angle,r,y){return [cx+Math.cos(angle)*r,y,cz+Math.sin(angle)*r];}
 function surf(hex,arr){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(arr,3));g.computeVertexNormals();const obj=new T.Mesh(g,mat(hex));obj.castShadow=true;obj.receiveShadow=true;scene.add(obj);return obj;}
 function ring(y0,y1,r,c0,c1=c0,entry=false){
  const aa=[],bb=[],N=84;for(let i=0;i<N;i++){
   const a=westTheta+(i-N/2)*Math.PI*2/N,b=westTheta+(i+1-N/2)*Math.PI*2/N;
   const core=(aa0)=>Math.abs(Math.atan2(Math.sin(aa0-westTheta),Math.cos(aa0-westTheta)))<.34;
   const part=(entry&&core((a+b)*.5)?bb:(i%4===0&&c1!==c0?bb:aa));
   const A=point(a,r,y0),B=point(b,r,y0),C=point(b,r,y1),J=point(a,r,y1);
   part.push(...A,...C,...B,...A,...J,...C);
  }
  if(aa.length)surf(c0,aa);if(bb.length)surf(entry?colors.glass:c1,bb);
 }
 const [l,r]=[Math.min(...q.map(a=>a[0])),Math.max(...q.map(a=>a[0]))],t=Math.min(...q.map(a=>a[1])),bZ=Math.max(...q.map(a=>a[1]));
 blocks.push({q,l,r,t,b:bZ,kind:'metro'});
 ring(base-.33,base+3.22,radius,colors.brick,colors.brickDark,true);
 ring(base+3.22,base+4.30,radius-.16,colors.glass,colors.glassLight);
 ring(base+3.10,base+3.26,radius+.07,colors.metal);
 for(let i=0;i<42;i++){
  const a=westTheta+i*Math.PI*2/42,[x,y,z]=point(a,radius-.08,base+3.76);
  recordBox(colors.metal,x,y,z,.076,1.08,.087,-a+Math.PI*.5);
 }
 const profile=[[0,base+4.23],[14.5,base+4.18],[16.4,base+4.28],[18.06,base+4.72],[17.71,base+4.97],[15.4,base+5.25],[9.2,base+5.63],[3.00,base+5.80],[0,base+5.84]].map(([r,y])=>new T.Vector2(r,y-base));
 const geom=new T.LatheGeometry(profile,84), dome=new T.Mesh(geom,mat(colors.canopy));dome.position.set(cx,base,cz);dome.castShadow=true;dome.receiveShadow=true;scene.add(dome);
 ring(base+4.61,base+4.74,17.92,colors.soffit);
 const tang=[normal.y,-normal.x],front=[cx+normal.x*radius,cz+normal.y*radius];
 const entrance={a:[front[0]-tang[0]*5.85,front[1]-tang[1]*5.85],b:[front[0]+tang[0]*5.85,front[1]+tang[1]*5.85],dx:tang[0],dz:tang[1],nx:normal.x,nz:normal.y,L:11.7};
 const u=entrance.L*.5;
 edgeBox(0x59636a,entrance,u,base+1.52,.045,10.05,3.02,.16);
 edgeBox(0x3e555d,entrance,u,base+1.40,.15,9.74,2.79,.084);
 for(let i=0;i<8;i++)edgeBox(colors.metal,entrance,u+(i/7-.5)*9.78,base+1.48,.21,.091,2.95,.095);
 edgeBox(colors.metal,entrance,u,base+1.48,.24,9.75,.046,.09);
 for(const a of [-1.22,-.95,.95,1.22])edgeBox(0xd8dcd5,entrance,u+a,base+1.17,.23,.082,.039,.127);
 edgeBox(0x1e3d6c,entrance,u,base+2.99,.23,7.23,.54,.10);
 sign('Rivas Urbanizaciones',entrance,u,base+3.00,.288,6.91,.54,'#f9f7ed');
 const M=document.createElement('canvas');M.width=M.height=256;
 const g=M.getContext('2d');g.fillStyle='#be2536';g.beginPath();g.moveTo(128,18);g.lineTo(239,128);g.lineTo(128,239);g.lineTo(17,128);g.closePath();g.fill();g.strokeStyle='#f8efd9';g.lineWidth=7;g.stroke();
 g.fillStyle='#26457d';g.fillRect(44,100,168,56);g.fillStyle='#fffef4';g.font='800 44px system-ui';g.textAlign='center';g.fillText('Metro',128,143);
 mural(M,entrance,u,base+4.14,.28,1.63,1.63);
 const [sx,sz]=[-35.8,-1318.2],sy=heightAt(sx,sz);
 recordBox(0x647778,sx,sy+2.46,sz,2.05,.16,4.35,-.28);
 for(const a of [-1.7,1.7])recordBox(0x667979,sx-.36,sy+1.26,sz+a,.10,2.47,.10,-.28);
 recordBox(0x929f98,sx-.34,sy+1.14,sz,.06,2.15,3.50,-.28);
 recordBox(0x526260,sx+.05,sy+.52,sz,.41,.105,2.52,-.28);
 return {x:cx,z:cz,loc:[-37,-1313.4],front:[...front],width:radius*2};
})();

/* Calle de las Acacias 120; public exterior. OSM W9192029 / amenity W1171245151.
   Municipal visual reference:
   https://sede-electronica.rivasciudad.es/wp-content/uploads/sites/6/2018/04/centro-de-salud-santa-monica.jpg */
function buildSantaMonica(THREE,scene,height){
 const q=[[1143.68,-543.1],[1141.24,-547.2],[1186.44,-575.34],[1188.04,-572.64],[1213.88,-528.99],[1168.58,-501.67]];
 const a=q[1],b=q[2],L=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
 const P=(u,v)=>[a[0]+u*dx-v*dz,a[1]+u*dz+v*dx], W=(u,v,y)=>{const [x,z]=P(u,v);return [x,y,z];};
 const Y=height(...P(25,-1.7)),roof=Y+5.25,fasciaBottom=roof-2.37, angle=-Math.atan2(dz,dx);
 const grp=new THREE.Group(), out=new Map(),inst=new Map();grp.name='Centro de Salud Santa Mónica · exterior';
 const tri=(c,...p)=>{if(!out.has(c))out.set(c,[]);out.get(c).push(...p.flat());};
 const quad=(c,p0,p1,p2,p3)=>{tri(c,p0,p1,p2);tri(c,p0,p2,p3);};
 const box=(c,u,v,y,w,h,d)=>{
  const o=new THREE.Object3D();o.position.set(...W(u,v,y));o.rotation.y=angle;o.scale.set(w,h,d);o.updateMatrix();
  if(!inst.has(c))inst.set(c,[]);inst.get(c).push(o.matrix.clone());
 };
 const hcol=0xb9b8ad,upper=0xaaa99e,soffit=0xd4d0c3, glass=0x344c50,metal=0xa7aaa5,dark=0x414749;
 for(let i=0;i<15;i++){
  const u0=L*i/15,u1=L*(i+1)/15;box(i%4===0?0xb7b6ac:hcol,(u0+u1)/2,-.11,(roof+fasciaBottom)*.5,u1-u0-.032,roof-fasciaBottom,.31);
 }
 quad(soffit,W(0,-.17,fasciaBottom),W(L,-.17,fasciaBottom),W(L,2.52,fasciaBottom),W(0,2.52,fasciaBottom));
 box(upper,L*.5,0,roof+.045,L+.032,.1,.23);
 const low=(u,v=2.45)=>height(...P(u,v))-.08;
 for(let i=0;i<12;i++){
  const u0=1.15+i*(L-2.3)/12,u1=1.15+(i+1)*(L-2.3)/12,u=(u0+u1)/2;
  const l=low(u),isDoor=i===4||i===5, window=i>=3&&i<=8;
  const c=isDoor?0x253938:window?glass:0x878a82;
  quad(c,W(u0,2.42,low(u0)),W(u1,2.42,low(u1)),W(u1,2.42,fasciaBottom-.14),W(u0,2.42,fasciaBottom-.14));
  box(dark,u0,2.34,(l+fasciaBottom)*.5,.105,Math.max(.35,fasciaBottom-l),.105);
  if(!isDoor&&(i===1||i===2||i===6||i===7||i===8||i===10)){
   for(let h=l+.47;h<fasciaBottom-.31;h+=.143)box(metal,u,2.28,h,u1-u0-.115,.056,.084);
  }
  if(isDoor){
   box(0x536161,u,2.33,(l+fasciaBottom)*.5,.075,Math.max(.65,fasciaBottom-l),.077);
   box(0x777e70,u,2.31,l+1.02,u1-u0-.14,.052,.09);
   box(0x989d90,u,2.63,l+.06,u1-u0-.11,.085,.58);
  }
  if(i%2===0)box(0xece7cc,u,1.14,fasciaBottom-.019,.115,.033,.115);
 }
 const pol=q.map(([x,z])=>new THREE.Vector2(x,z));
 for(const ids of THREE.ShapeUtils.triangulateShape(pol,[]))tri(0xb9b4a1,...ids.map(i=>[q[i][0],roof,q[i][1]]));
 for(let i=0;i<q.length;i++){
  if(i===1)continue;
  const A=q[i],B=q[(i+1)%q.length],n=Math.max(1,Math.ceil(Math.hypot(B[0]-A[0],B[1]-A[1])/4));
  for(let j=0;j<n;j++){
   const mix=t=>[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t],a=mix(j/n),b=mix((j+1)/n);
   quad(i===4?0xa2a298:0xaeada2,[a[0],height(...a)-.27,a[1]],[b[0],height(...b)-.27,b[1]],[b[0],roof,b[1]],[a[0],roof,a[1]]);
  }
 }
 for(const [u,v,w] of [[24.8,12.3,36.3],[27.9,25.9,46.6],[27.9,43.2,45.4]]){
  box(0x8c8d80,u,v,roof+.25,w,.48,2.09);box(0x505c5a,u,v,roof+.52,w-.32,.11,1.58);
  for(let t=-w*.5+.7;t<w*.5-.3;t+=1.46)box(0x929d95,u+t,v,roof+.59,.065,.09,1.73);
 }
 for(const [u,v] of [[7.5,35],[42,36],[44.5,39.6]])box(0xa6a598,u,v,roof+.32,1.78,.63,1.23);
 const floorColors=new Set([0xb3b0a5,0xb1aea2,0x537c95,0xd1bb61,0xe3e0cd]);
 const at=(u,v,d=.043)=>{const p=P(u,v);return [p[0],height(...p)+d,p[1]];};
 for(let i=0;i<24;i++)for(let j=0;j<6;j++){
  const u=L*i/24,U=L*(i+1)/24,v=-6.66+j*1.52,V=v+1.52;
  quad(i%3===0?0xb1aea2:0xb3b0a5,at(u,v),at(U,v),at(U,V),at(u,V));
 }
 // Representative accessible space visible in the municipal exterior photograph.
 for(let u=29.4;u<34.85;u+=.39){
  const U=Math.min(u+.39,34.85);
  quad(0x537c95,at(u,-9.6,.057),at(U,-9.6,.057),at(U,-7.22,.057),at(u,-7.22,.057));
 }
 for(let u=19.9;u<27.7;u+=1.17){
  quad(0xd1bb61,at(u,-9.41,.054),at(u+.1,-9.41,.054),at(u+.90,-7.22,.054),at(u+.80,-7.22,.054));
 }
 const marking=(a,b,w=.097)=>{const x=b[0]-a[0],z=b[1]-a[1],L=Math.hypot(x,z)||1,dx=-z/L*w*.5,dz=x/L*w*.5;
  quad(0xe3e0cd,at(a[0]+dx,a[1]+dz,.066),at(b[0]+dx,b[1]+dz,.066),at(b[0]-dx,b[1]-dz,.066),at(a[0]-dx,a[1]-dz,.066));};
 const symbol=[32.2,-8.51];
 for(let i=0;i<17;i++){const a=.06+5.25*i/17,b=.06+5.25*(i+1)/17;marking([symbol[0]+.43*Math.cos(a),symbol[1]+.43*Math.sin(a)],[symbol[0]+.43*Math.cos(b),symbol[1]+.43*Math.sin(b)]);}
 for(const [A,B] of [[[-.12,.62],[-.03,.22]],[[-.03,.22],[.41,.22]],[[.41,.22],[.58,-.16]],[[.58,-.16],[.73,-.12]],[[-.05,.44],[.26,.43]]])marking([symbol[0]+A[0],symbol[1]+A[1]],[symbol[0]+B[0],symbol[1]+B[1]]);
 for(let i=0;i<12;i++){
  const a=i/12*Math.PI*2,b=(i+1)/12*Math.PI*2;
  tri(0xe3e0cd,at(symbol[0]-.19,symbol[1]+.74,.067),at(symbol[0]-.19+.097*Math.cos(a),symbol[1]+.74+.097*Math.sin(a),.067),at(symbol[0]-.19+.097*Math.cos(b),symbol[1]+.74+.097*Math.sin(b),.067));
 }
 for(const [c,vertices] of out){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:c,side:THREE.DoubleSide,roughness:.92}));
  if(c===0xb3b0a5||c===0xb1aea2){
   m.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 tileP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntileP=position.xz;');
    shader.fragmentShader='varying vec2 tileP;\n'+shader.fragmentShader
     .replace('#include <color_fragment>',`#include <color_fragment>
      vec2 uv=mat2(${dx},${-dz},${dz},${dx})*tileP/vec2(.325,.38);
      vec2 f=abs(fract(uv)-.5);float aa=1.-smoothstep(.20,.64,max(length(dFdx(uv)),length(dFdy(uv))));
      diffuseColor.rgb*=1.-aa*.20*smoothstep(.454,.493,max(f.x,f.y));`);
   };m.customProgramCacheKey=()=> 'santa-monica-pavement-33';
  }
  m.receiveShadow=true;m.castShadow=!floorColors.has(c);grp.add(m);
 }
 const cube=new THREE.BoxGeometry(1,1,1);
 for(const [c,mats] of inst){const m=new THREE.InstancedMesh(cube,new THREE.MeshStandardMaterial({color:c,roughness:.81}),mats.length);mats.forEach((v,i)=>m.setMatrixAt(i,v));m.instanceMatrix.needsUpdate=true;m.castShadow=(c!==metal);m.receiveShadow=true;grp.add(m);}
 const canvas=document.createElement('canvas');canvas.width=1536;canvas.height=132;const g=canvas.getContext('2d');
 g.font='600 80px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';
 g.fillStyle='rgba(49,45,38,.68)';g.fillText('Centro de Salud  SANTA MÓNICA',769,70);
 g.fillStyle='#d5d0bc';g.strokeStyle='#7d796e';g.lineWidth=1.1;g.strokeText('Centro de Salud  SANTA MÓNICA',766,64);g.fillText('Centro de Salud  SANTA MÓNICA',766,64);
 const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;
 const m=new THREE.Mesh(new THREE.PlaneGeometry(34.0,2.2),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,alphaTest:.07}));
 m.position.set(...W(29.3,-.279,(roof+fasciaBottom)*.5));m.rotation.y=angle+Math.PI;grp.add(m);
 scene.add(grp);
 return {id:'9192029',amenity:'1171245151',footprint:q,entrance:P(22.7,-.85),visit:P(22.7,-6.15),streetLength:+L.toFixed(2),external:true,estimated:true};
}
const santaMonicaSite=buildSantaMonica(T,scene,heightAt);
blocks.push({...datumOf(santaMonicaSite.footprint),q:santaMonicaSite.footprint,kind:'santaMonica'});

const southLandmarks=(()=>{
 const hData=D.h2o,match=id=>D.b.find(b=>b[2]===id),mall=match('h2o'),metro=match('futura');
 if(!hData||!mall||!metro)return null;
 const edge=(a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);return {a,b,L,dx:dx/L,dz:dz/L,nx:dz/L,nz:-dx/L};};
 const worldL=(p,y)=>[p[0],y,p[1]];
 const normalQ=q=>Math.sign(q.reduce((s,[x,z],i)=>{const [u,v]=q[(i+1)%q.length];return s+x*v-z*u;},0));
 const faces=q=>q.map((p,i)=>{const e=edge(p,q[(i+1)%q.length]);if(normalQ(q)<0){e.nx*=-1;e.nz*=-1;}return e;});
 function pushQuad(arr,a,b,c,d){arr.push(...a,...b,...c,...a,...c,...d);}
 function draw(a,material){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.computeVertexNormals();
  const m=new T.Mesh(g,typeof material==='number'?mat(material):material);
  m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;
 }
 function flat(q,y,c){const a=[],tri=T.ShapeUtils.triangulateShape(q.map(([x,z])=>new T.Vector2(x,z)),[]);
  for(const u of tri)for(const i of u){a.push(...worldL(q[i],typeof y==='function'?y(q[i]):y));}
  return draw(a,c);
 }
 function collision(q,kind){const xx=q.map(p=>p[0]),zz=q.map(p=>p[1]);blocks.push({q,l:Math.min(...xx),r:Math.max(...xx),t:Math.min(...zz),b:Math.max(...zz),kind});}
 const metal=0x9ca9aa,silver=0xd6dcda,dark=0x4b5556,glass=0x5c8484,walk=0xb9ad99,stone=0xafafa6,blue=0x194677;
 const lakeY=-37.58;
 const waterTime={value:0},reflectionOn={value:0},reflectionMatrix={value:new T.Matrix4()};
 const reflection=new T.WebGLRenderTarget(touch?256:512,touch?160:320,{depthBuffer:true});
 const waterMat=new T.ShaderMaterial({
  uniforms:{time:waterTime,eye:{value:new T.Vector3()},night:controls.night,mirrored:{value:reflection.texture},matrixM:reflectionMatrix,useMirror:reflectionOn},
  side:T.DoubleSide,
  vertexShader:`varying vec3 w; varying vec4 refl;uniform mat4 matrixM;
  void main(){w=(modelMatrix*vec4(position,1.)).xyz;refl=matrixM*vec4(w,1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float time,night,useMirror;uniform vec3 eye;uniform sampler2D mirrored;varying vec3 w;varying vec4 refl;
  void main(){
   vec2 p=w.xz;
   float a=sin(dot(p,vec2(.91,.42))+time*1.72),b=sin(dot(p,vec2(-.52,1.33))+time*.79),c=sin(dot(p,vec2(2.6,.59))-time*2.7);
   vec3 norm=normalize(vec3(a*.070+c*.021,1.,b*.074-c*.023));
   vec3 V=normalize(eye-w);
   float f=.24+.69*pow(1.-clamp(dot(norm,V),0.,1.),3.);
   vec3 shallow=vec3(.11,.226,.221), sky=vec3(.29,.49,.59);
   shallow=mix(shallow,vec3(.013,.076,.091),night);
   sky=mix(sky,vec3(.022,.056,.112),night);
   vec2 uv=clamp(refl.xy/max(.01,refl.w)+norm.xz*.19,vec2(.002),vec2(.998));
   vec3 mirror=texture2D(mirrored,uv).rgb;
   sky=mix(sky,mirror,useMirror*.85);
   float sheen=pow(max(0.,dot(reflect(-normalize(vec3(-.57,.67,.40)),norm),V)),86.)*(1.-night);
   vec3 co=mix(shallow,sky,f)+vec3(.44,.34,.19)*sheen+(a+b)*.005;
   gl_FragColor=vec4(max(co,0.),1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`
 });
 const water=flat(hData.lake,lakeY,waterMat);water.castShadow=false;water.receiveShadow=false;
 collision(hData.lake,'lake');
 const mirrorCam=new T.PerspectiveCamera(),clip=new T.Plane(),cv=new T.Vector4(),qv=new T.Vector4(),refEye=new T.Vector3(),refDir=new T.Vector3(),refUp=new T.Vector3();
 const bias=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);
 let lastRef=-100;
 function renderWater(view,now){
  waterTime.value=now/1000;waterMat.uniforms.eye.value.copy(view.position);
  if(view.position.y<lakeY+.06||view.position.distanceToSquared(_lakeMid)>470*470||touch){reflectionOn.value=0;return;}
  if(now-lastRef<72)return;lastRef=now;
  view.updateMatrixWorld();view.getWorldDirection(refDir);
  refEye.set(view.position.x,2*lakeY-view.position.y,view.position.z);
  refDir.y*=-1;refUp.set(0,1,0).applyQuaternion(view.quaternion);refUp.y*=-1;refUp.multiplyScalar(-1);
  mirrorCam.position.copy(refEye);mirrorCam.up.copy(refUp);mirrorCam.lookAt(refEye.clone().add(refDir));
  mirrorCam.near=view.near;mirrorCam.far=view.far;mirrorCam.projectionMatrix.copy(view.projectionMatrix);mirrorCam.updateMatrixWorld();
  reflectionMatrix.value.copy(bias).multiply(mirrorCam.projectionMatrix).multiply(mirrorCam.matrixWorldInverse);
  clip.setFromNormalAndCoplanarPoint(new T.Vector3(0,1,0),new T.Vector3(0,lakeY,0)).applyMatrix4(mirrorCam.matrixWorldInverse);
  cv.set(clip.normal.x,clip.normal.y,clip.normal.z,clip.constant);
  const el=mirrorCam.projectionMatrix.elements;
  qv.set((Math.sign(cv.x)+el[8])/el[0],(Math.sign(cv.y)+el[9])/el[5],-1,(1+el[10])/el[14]);
  cv.multiplyScalar(2/cv.dot(qv));el[2]=cv.x;el[6]=cv.y;el[10]=cv.z+1-.004;el[14]=cv.w;
  const old=renderer.getRenderTarget(),prior=sky.position.clone();water.visible=false;sky.position.copy(mirrorCam.position);
  reflection.texture.colorSpace=T.LinearSRGBColorSpace;
  try {renderer.setRenderTarget(reflection);renderer.clear();renderer.render(scene,mirrorCam);reflectionOn.value=1;}
  finally{renderer.setRenderTarget(old);water.visible=true;sky.position.copy(prior);}
 }
 const _lakeMid=new T.Vector3(1670,lakeY,1952);
 flat(hData.pier,lakeY+.52,walk);
 for(const e of faces(hData.pier)){
  if(e.L<1.6)continue;
  edgeBox(0x70685a,e,e.L*.5,lakeY+.47,0,e.L,.19,.16);
  edgeBox(0xc5c8bf,e,e.L*.5,lakeY+1.50,0,e.L,.060,.058);
  for(let u=.15;u<e.L;u+=2.1)edgeBox(0xb3b6ae,e,u,lakeY+1.01,0,.045,.95,.046);
 }
 // The west-facing "sail" is on the lake side, following the actual facade polyline.
 const [q]=mall, mallBase=-37.18, boundary=faces(q);
 collision(q,'h2o');
 const sail=q.slice(6,16),lens=[0];
 for(let i=1;i<sail.length;i++)lens.push(lens[i-1]+projected(sail[i-1],sail[i]));
 const span=lens.at(-1),topAt=(t)=>mallBase+13.95+(Math.sin(t*Math.PI)*1.03)-(t>.65?(t-.65)*2:0);
 function S(t){const u=t*span;let j=0;while(j+2<lens.length&&lens[j+1]<u)j++;
  const e=edge(sail[j],sail[j+1]);e.nx*=-1;e.nz*=-1;
  return {x:mixR(e.a[0],e.b[0],(u-lens[j])/e.L),z:mixR(e.a[1],e.b[1],(u-lens[j])/e.L),nx:e.nx,nz:e.nz};
 }
 function sailPoint(t,v,pad=0){const e=S(t),g=Math.sin(v*Math.PI)*3.25+pad;
  return [e.x+e.nx*g,mixR(mallBase+1.04,topAt(t),v),e.z+e.nz*g];
 }
 const gx=[[],[],[],[],[]], ribs=[], sill=[], roof=[];
 const shades=[0x608181,0x577779,0x638989,0x729995,0x4f6c72];
 const N=48,J=8;
 for(let i=0;i<N;i++)for(let j=0;j<J;j++){
  const t=i/N,u=(i+1)/N,a=j/J,b=(j+1)/J;
  const color=Math.abs(Math.floor(Math.sin(i*12.98+j*71.74)*776.83))%5;
  pushQuad(gx[color],sailPoint(t,a),sailPoint(u,a),sailPoint(u,b),sailPoint(t,b));
  const du=.00125,dv=.0035;
  pushQuad(ribs,sailPoint(t,a,.08),sailPoint(t+du,a,.08),sailPoint(t+du,b,.08),sailPoint(t,b,.08));
  pushQuad(ribs,sailPoint(t,a,.083),sailPoint(u,a,.083),sailPoint(u,a+dv,.083),sailPoint(t,a+dv,.083));
 }
 for(let i=0;i<N;i++){
  const t=i/N,u=(i+1)/N;
  pushQuad(ribs,sailPoint(t,.954,.09),sailPoint(u,.954,.09),sailPoint(u,1.0,.09),sailPoint(t,1.0,.09));
  pushQuad(sill,sailPoint(t,0,.13),sailPoint(u,0,.13),sailPoint(u,.045,.133),sailPoint(t,.045,.133));
 }
 for(const t0 of [.026,.485,.922])for(let j=0;j<J;j++){
  const a=j/J,b=(j+1)/J;
  pushQuad(ribs,sailPoint(t0,a,.13),sailPoint(t0+.023,a,.13),sailPoint(t0+.023,b,.13),sailPoint(t0,b,.13));
 }
 gx.forEach((g,i)=>draw(g,new T.MeshStandardMaterial({color:shades[i],roughness:.36,metalness:.24,side:T.DoubleSide})));
 draw(ribs,silver);draw(sill,dark);
 const dims=t=>t[1], yRoof=([x,z])=>mallBase+13.35+2.55*Math.cos((z-2008)/178)+Math.sin((x-1775)/150)*1.1;
 flat(q,yRoof,metal);
 for(let i=0;i<boundary.length;i++){
  const e=boundary[i];if(i>=6&&i<15)continue;
  const yi=heightAt((e.a[0]+e.b[0])*.5,(e.a[1]+e.b[1])*.5)-.25;
  const L=e.L,y1=yRoof(e.a),y2=yRoof(e.b),a=[];
  pushQuad(a,worldL(e.a,Math.min(yi,mallBase)),worldL(e.b,Math.min(yi,mallBase)),worldL(e.b,y2),worldL(e.a,y1));
  draw(a,i%2?0xa9ada7:0x9fa8a7);
  for(let u=2.2;u<L;u+=4.5)edgeBox(0x969e9b,e,u,mallBase+7,.11,.050,10.6,.045);
 }
 const marqueS=S(.41),plate=sailPoint(.41,.78,1.1),badge=edge([plate[0]-1,plate[2]+8],[plate[0]+1,plate[2]-8]);badge.nx=marqueS.nx;badge.nz=marqueS.nz;
 sign('H2O',badge,badge.L*.50,plate[1],.11,9.85,2.88,'#f3fbf9');
 for(const [x,z] of hData.bldg){
  const near=boundary.map(e=>{const f=clampN(((x-e.a[0])*e.dx+(z-e.a[1])*e.dz)/e.L,0,1);return [e,projected([x,z],localPt(e,e.L*f)),f];}).sort((a,b)=>a[1]-b[1])[0];
  const [e,,t]=near,U=e.L*t,y=heightAt(x,z)+1.62;
  edgeBox(0x536666,e,U,y,.40,6.35,3.55,.14);
  edgeBox(0x838d89,e,U,y+1.98,1.32,7.2,.26,2.60);
  for(let i=-2;i<=2;i++)edgeBox(silver,e,U+i*1.18,y,.50,.083,3.38,.10);
 }
 for(let i=0;i<N;i++){
  const t=i/N,u=(i+1)/N, A=S(t),B=S(u), e=edge([A.x,A.z],[B.x,B.z]);e.nx=A.nx;e.nz=A.nz;
  edgeBox(0xaaa18d,e,e.L*.5,mallBase+.20,5.75,e.L+.32,.37,4.7);
  if(i%2===0){edgeBox(0xbec5ba,e,e.L*.50,mallBase+1.31,7.9,.05,.97,.057);edgeBox(0xbdc1b6,e,e.L*.50,mallBase+1.76,7.9,e.L+.32,.045,.049);}
 }
 const M=metro[0],mEdges=faces(M);
 collision(M,'futura');
 // Landínez+Rey / OSM w719397715 and IGN MDT: the form encloses two different exterior grades.
 // Building proportions follow the architects' exterior photos and SW elevation, not surveyed altimetry.
 const front=edge(M[4],M[0]);
 const [fx,fz]=hData.futuraDoor;
 const upper=heightAt(1941,1480)-.12, lower=heightAt(1889,1527)+.09;
 const portalDatum=heightAt(1883.69,1498.87)+.14;
 const top=upper+6.05, soffit=upper+2.90, darkBase=0x62615b;
 const cladding=[0xd6d9d8,0xe3e5e3,0xdcdfde], steel=0x7d8a8d, truss=0x374649;
 const G=[0x4f7075,0x597c81,0x51767d,0x63858b,0x6a8a8a];
 const roofInner=M.map(([x,z])=>[x+(1916-x)*.008,z+(1514-z)*.008]);
 flat(roofInner,top-.10,0x979e9a);
 function band(e,u0,u1,y0,y1,v,c){if(y1>y0&&u1>u0)edgeBox(c,e,(u0+u1)/2,(y0+y1)/2,v,u1-u0,y1-y0,.16);}
 function glassRun(e,a,b,floor,height,idx){
   const count=Math.ceil((b-a)/2.40);
   for(let j=0;j<count;j++){
    const u=a+(b-a)*j/count, v=a+(b-a)*(j+1)/count;
    band(e,u+.028,v-.028,floor+.19,height,.006,G[(j*3+idx)%G.length]);
    edgeBox(steel,e,u,(floor+.16+height)/2,.095,.051,height-floor-.16,.055);
    // Fine seams, lower reflection strip and visible upper structure rather than an opaque blue slab.
    band(e,u+.04,v-.04,floor+.25,floor+.38,.10,0x76908e);
    band(e,u+.036,v-.036,floor+1.86,floor+1.909,.10,0x6e8283);
   }
   band(e,a,b,floor+.02,floor+.19,.07,0x343d3d);
   band(e,a,b,height-.15,height,.12,0x566268);
 }
 for(let i=0;i<mEdges.length;i++){
   const e=mEdges[i],isWest=i===3,isSouth=i===1||i===2;
   // On the southwest side the tall aluminium screen drops to the lower level on its south half.
   const deep=isWest?[0,e.L*.53]:isSouth?[0,e.L]:null;
   const faceEntry=i===4||i===5;const floor=isWest||isSouth?lower:faceEntry?portalDatum:upper;
   const limit=deep?(isWest?deep[1]:e.L):0;
   if(deep)glassRun(e,deep[0],deep[1],floor,upper-2.23,i);
   if(i===4)glassRun(e,limit,e.L-2.67,floor,soffit-.12,i);else if(i===5)glassRun(e,2.67,e.L,floor,soffit-.12,i);else if(limit<e.L)glassRun(e,limit,e.L,floor,soffit-.12,i);
   band(e,0,e.L,Math.min(lower-1.6,floor-1.4),floor,.005,darkBase);
   if(i>=4){ // Concrete retaining front visible only where natural north grade cuts down.
    for(let w=.22;w<e.L;w+=3.18){
     const w2=Math.min(e.L,w+3.12);
     band(e,w,w2,Math.min(lower-1.2,floor-1.30),floor-.055,.093,(Math.floor(w*10)%2)?0x76736b:0x716e65);
     band(e,w,w2,floor-.31,floor-.25,.117,0x959184);
    }
   }
   for(let j=0;j<7;j++){
    const y=top-.18-j*.458;
    edgeBox(cladding[j%3],e,e.L*.5,y,.64,e.L+.23,.285,.28);
   }
   // On the entrance frontage the aluminum screen extends down to just over
   // the blue/magenta nameplate, closing the apparent gap above the glass portal.
   if(faceEntry)for(let j=7;j<18;j++){
    const y=top-.18-j*.458;
    if(y<portalDatum+3.53)break;
    edgeBox(cladding[j%3],e,e.L*.5,y,.64,e.L+.21,.285,.28);
   }
   if(deep)for(let j=7;j<18;j++){
    const y=top-.18-j*.458;
    if(y<upper-2.31)break;
    edgeBox(cladding[j%3],e,(deep[0]+deep[1])*.5,y,.64,deep[1]-deep[0],.285,.28);
   }
   for(let u=.46;u<e.L;u+=2.63){
    edgeBox(truss,e,u,(top+soffit)*.5,.51,.092,top-soffit,.18);
    if(deep&&u<deep[1])edgeBox(truss,e,u,(soffit+upper-2.41)*.5,.51,.092,soffit-upper+2.41,.18);
    edgeBox(0x69787b,e,u,soffit+.014,.32,.147,.10,1.30);
   }
   band(e,0,e.L,soffit-.095,soffit+.021,.44,0x39464a);
 }
 // Access façade is aimed normal to the mapped entrance, never tangent to the north façade.
 const fu=(fx-front.a[0])*front.dx+(fz-front.a[1])*front.dz;
 const base=portalDatum,w=5.24;
 for(let j=0;j<4;j++){
  const a=fu-w*.5+j*w*.25,b=fu-w*.5+(j+1)*w*.25;
  band(front,a+.035,b-.035,base+3.34,soffit-.15,-.04,0x53727a);
  if(soffit-.1>base+3.34)edgeBox(0x788589,front,a,((base+3.34)+(soffit-.1))*.5,.018,.060,soffit-.1-(base+3.34),.09);
 }

 edgeBox(0x253438,front,fu,base+1.54,-.74,w+.16,3.10,.19);
 edgeBox(0x6d7777,front,fu,base+.075,-.25,w,.14,.97);
 for(const a of [-1,1]){
  edgeBox(0x6f7a7c,front,fu+a*w*.49,base+1.46,-.25,.126,2.90,.84);
  for(const u of [.57,1.76])edgeBox(0x4a6970,front,fu+a*u,base+1.42,-.49,1.11,2.68,.083);
 }
 for(const u of [-2.57,-1.15,0,1.15,2.57])edgeBox(0x8a9a9c,front,fu+u,base+1.42,-.42,.066,2.70,.107);
 edgeBox(0x263839,front,fu,base+2.80,-.31,w+.10,.14,.72);
 edgeBox(0x205485,front,fu,base+3.03,.026,w+.04,.41,.11);
 edgeBox(0x9f2192,front,fu,base+3.272,.028,w+.04,.075,.113);
 sign('Rivas Futura',front,fu,base+3.034,.095,w-.21,.38,'#ffffff');
 const paved=0xa9a7a0, coping=0xbcbab1, riser=0x85857f, walks=[];
 // Tessellate draped plazas; single huge flat triangles would cut through the MDT.
 function draped(q,color){
  const pos=[];
  function tris(a,b,c,detail=0){
   if(detail<5&&Math.max(projected(a,b),projected(b,c),projected(c,a))>3.7){
    const mid=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2],ab=mid(a,b),bc=mid(b,c),ca=mid(c,a);
    tris(a,ab,ca,detail+1);tris(ab,b,bc,detail+1);tris(ca,bc,c,detail+1);tris(ab,bc,ca,detail+1);
   }else for(const p of [a,b,c])pos.push(...worldL(p,heightAt(...p)+.035));
  }
  for(const u of T.ShapeUtils.triangulateShape(q.map(([x,z])=>new T.Vector2(x,z)),[]))tris(...u.map(i=>q[i]));
  const m=draw(pos,new T.MeshStandardMaterial({color,roughness:.93,side:T.DoubleSide}));m.castShadow=false;
 }
 draped([[1864.2,1473.4],[1879.3,1468.2],[1894.9,1474.0],[1901.5,1484.5],[1887.35,1491.05],[1912.9,1550.2],[1904.3,1554.3],[1888.5,1548.9],[1871.5,1509.9],[1863.3,1491.0]],paved);
 draped([[1920.8,1476.7],[1930.9,1472.4],[1933.4,1478.2],[1952.6,1524.1],[1948.9,1537.8],[1944.8,1537.0]],0xa7a7a0);
 // Several sloped portal approach decks share original, unchanged terrain at their free ends.
 const decks=[];
 function deck(name,e,a,b,c,d,ya,yb,finish=paved){
  const pt=(u,v)=>localPt(e,u,v),h=u=>mixR(ya,yb,(u-a)/(b-a));
  const q=[pt(a,c),pt(b,c),pt(b,d),pt(a,d)], pos=[];
  pushQuad(pos,worldL(q[0],ya),worldL(q[1],yb),worldL(q[2],yb),worldL(q[3],ya));
  draw(pos,new T.MeshStandardMaterial({color:finish,roughness:.88,side:T.DoubleSide})).castShadow=false;
  for(let i=0;i<4;i++){
   const j=(i+1)%4,[p,k]=[q[i],q[j]], [A,B]=[i===0||i===3?ya:yb,j===0||j===3?ya:yb], side=[];
   pushQuad(side,worldL(p,Math.min(A-.06,heightAt(...p)-.10)),worldL(k,Math.min(B-.06,heightAt(...k)-.10)),worldL(k,B),worldL(p,A));
   draw(side,new T.MeshStandardMaterial({color:riser,roughness:.93,side:T.DoubleSide}));
  }
  walks.push({name,e,a,b,c,d,ya,yb});decks.push(q);
 }
 // Main outside stair aligned to mapped w664094087, with a folded concrete cheek and paired rails.
 const se=edge(hData.stationApproaches[1][1],hData.stationApproaches[1][0]);
 const foot=heightAt(...se.b)+.08, stairY=portalDatum-.015, stepN=Math.max(8,Math.min(28,Math.round((stairY-foot)/.16))), first=4.8, last=se.L-2.0, tread=(last-first)/stepN, ys=u=>mixR(stairY,foot,clampN((u-first)/(last-first),0,1));
 deck('stair upper landing',se,-.012,first,-4.35,4.35,stairY,stairY,coping);
 for(let j=0;j<stepN;j++){
  const u=first+j*tread, y=stairY-(j+1)*(stairY-foot)/stepN;
  edgeBox(j%2?0xb7b5ab:0xbdbab0,se,u+tread/2,y-.09,0,tread+.009,.18,8.7);
 }
 walks.push({name:'stairs',e:se,a:first,b:last,c:-4.35,d:4.35,ya:stairY,yb:foot});
 deck('stair foot',se,last,se.L+.65,-4.35,4.35,foot,foot);
 function slant(p,y,q,h,r,c){
  const a=new T.Vector3(p[0],y,p[1]),b=new T.Vector3(q[0],h,q[1]),v=b.clone().sub(a);
  const m=new T.Mesh(new T.CylinderGeometry(r,r,v.length(),6),mat(c));m.position.copy(a).lerp(b,.5);
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());m.castShadow=true;scene.add(m);
 }
 for(const v of [-4.18,-.045,4.18]){
  slant(localPt(se,first,v),stairY+.93,localPt(se,last,v),foot+.93,.033,0x868c8b);
  for(let u=first;u<=last+.2;u+=2.15)edgeBox(0x818787,se,u,ys(u)+.47,v,.044,.94,.045);
  if(Math.abs(v)>4){
   const pa=localPt(se,first,v),pb=localPt(se,last,v),side=[];
   pushQuad(side,worldL(pa,heightAt(...pa)-.09),worldL(pb,heightAt(...pb)-.09),worldL(pb,foot+.19),worldL(pa,stairY+.32));
   draw(side,new T.MeshStandardMaterial({color:riser,roughness:.93,side:T.DoubleSide}));
  }
 }
 // The main stair joins the open elevated forecourt. East-side incline reaches the car park;
 // access is exterior only. Do not add a collision blanket across the lower plaza.
 function walkLeg(name,a,b,y0,y1,c,d){const e=edge(a,b);deck(name,e,-.16,e.L+.16,c,d,y0,y1,coping);}
 const n0=[1886.22,1490.19],n1=[1903.15,1482.76],n2=[1907.8,1480.73],n3=[1921.89,1474.59],n4=[1918.12,1465.24];
 const near=[1882.10,1495.00];
 walkLeg('stairs continuation',se.a,near,stairY,portalDatum,-2.36,2.36);
 walkLeg('west landing',near,n0,portalDatum,portalDatum,-2.36,2.36);
 walkLeg('shared forecourt',n0,n1,portalDatum,portalDatum,-1.96,6.8);
 walkLeg('portal threshold landing',n1,n2,portalDatum,portalDatum,-1.98,7.2);
 walkLeg('east departure',n2,n3,portalDatum,heightAt(...n3)+.04,-1.6,2.65);
 walkLeg('east footway',n3,n4,heightAt(...n3)+.04,heightAt(...n4)+.04,-1.65,1.65);
 const west=[n0,[1882.99,1483.10],[1868.98,1469.30],[1865.02,1470.78],[1861.96,1472.08]];
 for(let j=1;j<west.length;j++){
  const a=west[j-1],b=west[j],aY=j===1?portalDatum:heightAt(...a)+.045;
  walkLeg('west footway',a,b,aY,heightAt(...b)+.045,-1.42,1.42);
 }
 const backApproach=edge(hData.stationApproaches[0][1],hData.stationApproaches[0][0]);
 const backLow=heightAt(...backApproach.b)+.043;
 for(let j=0;j<9;j++){
  const u=(j+.5)*backApproach.L/9;
  edgeBox(0xb1b1a7,backApproach,u,mixR(heightAt(...backApproach.a)+.21,backLow,j/8)-.09,0,backApproach.L/9+.008,.19,2.45);
 }
 // Mesh and navigation share the same exterior datum; cars and train have no new route.
 function walkingY(x,z){
  if(x<1858||x>1934||z<1458||z>1527)return null;
  let height=null;
  for(const d of walks){
   const dx=x-d.e.a[0],dz=z-d.e.a[1],u=dx*d.e.dx+dz*d.e.dz,v=dx*d.e.nx+dz*d.e.nz;
   if(u<d.a-.02||u>d.b+.02||v<d.c||v>d.d)continue;
   const y=d.name==='stairs'?ys(first+(Math.floor((u-first)/tread)+1)*tread):mixR(d.ya,d.yb,clampN((u-d.a)/(d.b-d.a),0,1));
   height=Math.max(height??-Infinity,y,heightAt(x,z));
  }
  return height;
 }
 // Blue Metro pylon, used as an approach landmark, with a geometrically drawn diamond.
 const pylon=edge([1873.80,1479.63],[1874.88,1479.16]), py=heightAt(1874.34,1479.4), pm=pylon.L*.5;
 edgeBox(0x13569d,pylon,pm,py+5.34,0,1.16,10.68,1.16);
 edgeBox(0xe4e5e0,pylon,pm,py+.84,0,1.19,.25,1.19);
 edgeBox(0x2d83bc,pylon,pm,py+9.34,0,1.19,.31,1.19);
 for(let j=1;j<=6;j++)edgeBox(0x266caf,pylon,pm,py+j*1.38,0,1.17,.028,1.17);
 const logo=document.createElement('canvas');logo.width=logo.height=128;
 const lc=logo.getContext('2d');lc.translate(64,64);lc.fillStyle='#bd2534';lc.rotate(Math.PI/4);lc.fillRect(-34,-34,68,68);lc.rotate(-Math.PI/4);
 lc.fillStyle='#fafdfb';lc.fillRect(-33,-12,66,24);lc.fillStyle='#1f4284';lc.font='bold 17px sans-serif';lc.textAlign='center';lc.textBaseline='middle';lc.fillText('Metro',0,1);
 mural(logo,pylon,pm,py+8.78,.602,1.15,1.15);
 const otherPylon={...pylon,nx:-pylon.nx,nz:-pylon.nz};
 mural(logo,otherPylon,pm,py+8.78,.602,1.15,1.15);
 const lift=hData.lift,L=faces(lift),ly=heightAt(lift[2][0],lift[2][1])+.11;
 collision(lift,'futuraLift');
 for(const e of L){
  glassRun(e,0,e.L,ly,ly+2.92,1);
  edgeBox(0x3d4d52,e,.08,ly+1.48,.13,.115,2.95,.145);
  edgeBox(0x7d9092,e,e.L*.5,ly+2.96,.14,e.L+.19,.13,.19);
 }
 flat(lift,ly+3.11,0x9ca5a3);
 return {renderWater,waterCenter:_lakeMid,visitH2O:[1628,1926.8],h2oLooking:[1741,1951],visitFutura:[1901.75,1479.10],futuraLooking:[1903.83,1484.2],visitFuturaLift:[1851.2,1468.7],futuraLiftLooking:[1857.2,1466.1],walkingY,
  futura:{upper,lower,top,soffit,portalDatum,door:[fx,fz],stairFoot:[...se.b,foot],stairTop:[...se.a,stairY],platforms:decks.length}};
})();

const metroSurfaceData=[{"openNorth":[[318.35,-259.7],[329.64,-223.99],[341.31,-192.81],[351.61,-168.69],[381.47,-101.72],[414.69,-27.46],[443.93,37.97],[462.01,78.41],[473.86,102.35],[494.66,141.67],[506.27,161.2],[520.24,182.27],[541.76,214.25],[566.34,245.76],[589.66,273.76],[605.59,291.36],[618.62,305.16],[640.51,327.14],[666.11,350.14],[739.22,415.65],[775.78,447.99],[796.83,466.96],[815.3,484.14],[891.03,557.14],[930.4,597.01],[967.54,635.1],[1017.99,688.33],[1047.34,716.84],[1062.25,730.7],[1076.76,743.41],[1105.25,767.16],[1137.93,791.39],[1164.87,809.87],[1195.85,828.81],[1243.36,855.3],[1286.74,878.63],[1501.98,997.13],[1532.11,1013.76],[1560.89,1031.82],[1580.91,1045.26],[1597.63,1057.6],[1621.75,1075.33],[1637.79,1087.82],[1651.74,1100.25],[1679.32,1124.39],[1696.16,1140.86],[1711.12,1156.33],[1736.66,1183.69],[1767.74,1223.21],[1785.18,1246.63],[1798.15,1265.37],[1813.6,1290.1],[1830.57,1319.44],[1848.55,1354.8],[1865.38,1392.02],[1882.85,1431.79]],"cover":[[1882.85,1431.79],[1918.39,1512.99],[1946.93,1576.9]],"openSouth":[[1946.93,1576.9],[2020.39,1742.31],[2103.39,1934.25],[2164.56,2074.57],[2182.66,2123.52],[2192.27,2150.0],[2199.51,2174.21],[2210.67,2213.02],[2218.48,2245.87],[2225.46,2280.97],[2231.22,2318.02],[2234.79,2341.86],[2238.73,2381.45],[2239.79,2409.68],[2240.13,2429.56],[2240.1,2465.87],[2239.0,2496.83],[2237.34,2520]],"osm":["200974879","200974880","35627928"]},{"openNorth":[[314.15,-258.28],[326.84,-222.93],[338.53,-191.7],[348.85,-167.5],[378.73,-100.5],[411.95,-26.23],[441.19,39.19],[459.3,79.68],[471.19,103.7],[492.05,143.13],[503.73,162.79],[517.75,183.93],[539.34,216.0],[564.0,247.64],[587.39,275.72],[603.38,293.39],[616.46,307.25],[638.44,329.31],[664.11,352.36],[737.22,417.88],[773.78,450.22],[794.8,469.16],[813.24,486.32],[888.92,559.28],[928.25,599.11],[965.38,637.18],[1015.86,690.44],[1045.27,719.01],[1060.24,732.92],[1074.81,745.69],[1103.39,769.52],[1136.18,793.82],[1163.23,812.38],[1194.33,831.38],[1241.92,857.93],[1285.29,881.26],[1500.53,999.75],[1530.58,1016.34],[1559.26,1034.33],[1579.18,1047.7],[1595.85,1060.02],[1619.94,1077.72],[1635.87,1090.12],[1649.75,1102.49],[1677.28,1126.6],[1694.03,1142.98],[1708.95,1158.4],[1734.38,1185.64],[1765.35,1225.04],[1782.74,1248.37],[1795.64,1267.01],[1811.03,1291.65],[1827.94,1320.86],[1845.85,1356.1],[1862.64,1393.25],[1880.1,1432.99]],"cover":[[1880.1,1432.99],[1914.27,1514.8],[1942.82,1578.72]],"openSouth":[[1942.82,1578.72],[2016.26,1744.11],[2099.26,1936.04],[2160.37,2076.21],[2178.85,2125.15],[2188.78,2151.82],[2195.21,2175.54],[2206.32,2214.17],[2214.08,2246.83],[2221.03,2281.75],[2226.78,2318.7],[2230.32,2342.41],[2234.24,2381.76],[2235.3,2409.8],[2235.64,2429.61],[2235.59,2465.79],[2234.5,2496.59],[2232.83,2520]],"osm":["445310080","445310076","445310077"]}];

/* Plan geometry: © OpenStreetMap contributors (ODbL), ways 445288558/35627928/445310077 and adjacent L9 ways. */
const puebloMetroData={"entrance":[2322.48,3015.03],"outline":[[2298.06,3022.94],[2274.3,2969.81],[2269.38,2972.09],[2284.27,3005.23],[2280.84,3006.72],[2293.8,3035.59],[2298.44,3033.51],[2305.04,3048.22],[2308.68,3046.6],[2300.93,3029.33],[2306.89,3026.62],[2314.57,3043.89],[2318.38,3042.36],[2313.26,3030.99],[2325.61,3025.25],[2324.13,3022.35],[2323.78,3019.63],[2323.33,3017.24],[2322.48,3015.03],[2321.06,3012.98],[2318.84,3010.37],[2317.21,3007.38],[2309.74,3010.65],[2303.59,2996.74],[2299.7,2998.44],[2284.74,2965.03],[2279.9,2967.42],[2304.7,3019.97]],"extension":[[[2236.27,2535.04],[2222.1,2657.81],[2218.06,2689.06],[2215.97,2716.79],[2215.56,2734.96],[2215.68,2753.26],[2216.77,2775.28],[2219.2,2795.18],[2222.39,2814.72],[2227.96,2838.88],[2233.31,2858.12],[2239.22,2876.65],[2254.29,2914.69],[2290.99,2997.07],[2303.49,3024.82],[2313.86,3049.78],[2324.92,3074.47],[2330.17,3086.82],[2351.41,3136.73],[2396.58,3220.93],[2436.86,3283.8],[2465.26,3326.71],[2501.66,3373.98],[2586.86,3475.06],[2684.42,3584.87],[2733.21,3634.32],[2771.07,3664.14],[2814.03,3693.96],[2848.98,3712.14],[2982.22,3773.95]],[[2231.79,2534.62],[2217.63,2657.26],[2213.59,2688.6],[2211.48,2716.58],[2211.06,2734.92],[2211.18,2753.38],[2212.29,2775.67],[2214.74,2795.81],[2217.97,2815.59],[2223.6,2839.99],[2228.99,2859.41],[2235.1,2875.99],[2250.71,2913.93],[2301.52,3025.92],[2311.53,3050.7],[2313.65,3055.79],[2322.18,3075.78],[2348.27,3138.26],[2393.56,3222.7],[2433.93,3285.7],[2462.41,3328.74],[2498.94,3376.17],[2584.21,3477.35],[2681.87,3587.26],[2730.87,3636.93],[2768.98,3666.95],[2812.21,3696.96],[2847.43,3715.27],[2980.67,3777.08]]],"sourceIds":[4427405181,445288558,35627928,35627930,27873358,445310077,445310074,445310071],"railBridge":[[2312.7,3050.24],[2323.55,3075.12]]};

/* Reference-driven open portion of TFM L9B. Both exact OSM rail axes, 1,445 mm gauge,
   two surface stretches and the covered Futura join distinguished. 6000-inspired
   trains stop at the two modeled Pueblo platforms; boardability is not simulated.
   Sources: © OpenStreetMap contributors; Comunidad de Madrid Prolongación línea 9;
   Metro Madrid report, strategic noise map fase IV. */
const metroSurface=(()=>{
 if(typeof metroSurfaceData==='undefined'||metroSurfaceData.length!==2)return null;
 const gauge=1.445, maps=metroSurfaceData.map((d,i)=>({...d,openSouth:d.openSouth.concat(puebloMetroData.extension[i])})), layers=[0,1];
 const routes=maps.map(d=>{
  const q=d.openNorth.concat(d.cover.slice(1),d.openSouth.slice(1));
  let rows=[],total=0;for(let i=1;i<q.length;i++){
   const a=q[i-1],b=q[i],vx=b[0]-a[0],vz=b[1]-a[1],L=Math.hypot(vx,vz);
   if(L<.01)continue;
   rows.push({a,b,s:total,L,nx:vz/L,nz:-vx/L,dx:vx/L,dz:vz/L});total+=L;
  }
  const cover0=rows[d.openNorth.length-1]?.s??total;
  const cover1=rows[d.openNorth.length+d.cover.length-2]?.s??total;
  const sampleXY=(s,extend=false)=>{
   const end=Math.max(0,Math.min(total-.000001,s));let a=0,b=rows.length-1;
   while(a<b){const m=(a+b+1)>>1;if(rows[m].s<=end)a=m;else b=m-1;}
   const q=rows[a],u=(extend?s:end)-q.s;
   return {x:q.a[0]+q.dx*u,z:q.a[1]+q.dz*u,nx:q.nx,nz:-q.dx,dx:q.dx,dz:q.dz};
  };
  const closest=(x,z)=>{
   let best=Infinity, arc=0;
   for(const r of rows){
    const t=clampN((x-r.a[0])*r.dx+(z-r.a[1])*r.dz,0,r.L),dx=x-r.a[0]-t*r.dx,dz=z-r.a[1]-t*r.dz;
    const d=dx*dx+dz*dz;if(d<best){best=d;arc=r.s+t;}
   }
   return arc;
  };
  const n=Math.ceil(total/2.5),step=total/n,grade=.054,launchCut=9;
  const groundAt=(s)=>{
   const a=sampleXY(s);
   return Math.max(...[-.88,0,.88].map(d=>heightAt(a.x+a.nx*d,a.z+a.nz*d)));
  };
  const A=groundAt(cover0-4.9),B=groundAt(cover1+4.9);
  const measured=Array.from({length:n+1},(_,i)=>{
   const d=i*step;
   // The DEM mixes the northern portal cap and Futura concourse with the
   // underground alignment. Interpolate the actual grade through that envelope.
   if(d>=cover0-4.9&&d<=cover1+4.9)return mixR(A,B,(d-cover0+4.9)/(cover1-cover0+9.8));
   return groundAt(Math.max(d,launchCut));
  });
  const robust=measured.map((v,i)=>{
   const a=measured.slice(Math.max(0,i-2),Math.min(n+1,i+3)).sort((a,b)=>a-b);
   return a[a.length>>1];
  });
  const filter=(src,rad,sigma)=>src.map((v,i)=>{
   let num=0,den=0;for(let j=-rad;j<=rad;j++){
    const k=Math.max(0,Math.min(n,i+j)),w=Math.exp(-.5*(j/sigma)**2);
    num+=src[k]*w;den+=w;
   }
   return num/den;
  });
  const soft=filter(robust,10,3.8);
  // A small positive, spatially smoothed ballast allowance prevents floating
  // or buried sleeper heads without turning DEM spikes into carriage hops.
  const pad=filter(robust.map((v,i)=>Math.max(0,Math.min(.57,v-soft[i]-.10))),8,3.1);
  const bound=soft.map((y,i)=>y+pad[i]+.043);
  for(let i=1;i<=n;i++)bound[i]=Math.max(bound[i],bound[i-1]-grade*step);
  for(let i=n-1;i>=0;i--)bound[i]=Math.max(bound[i],bound[i+1]-grade*step);
  const profile=filter(bound,5,1.9);
  const gradeAtKnot=profile.map((y,i)=>{
   const left=(y-profile[Math.max(0,i-1)])/step,right=(profile[Math.min(n,i+1)]-y)/step;
   if(i===0)return right;
   if(i===n)return left;
   return left*right<=0?0:2*left*right/(left+right);
  });
  function yAt(s){
   if(s<0)return profile[0]+s*gradeAtKnot[0];
   if(s>total)return profile[n]+(s-total)*gradeAtKnot[n];
   const i=Math.min(n-1,Math.floor(s/step)),u=s/step-i,u2=u*u,u3=u2*u;
   return (2*u3-3*u2+1)*profile[i]+(u3-2*u2+u)*step*gradeAtKnot[i]
    +(-2*u3+3*u2)*profile[i+1]+(u3-u2)*step*gradeAtKnot[i+1];
  }
  function at(s,u=0,extend=false){
   const q=sampleXY(s,extend),x=q.x+u*q.nx,z=q.z+u*q.nz;
   return {...q,x,z,y:Math.abs(u)<=1.44?yAt(s):heightAt(x,z)};
  }
  return {q,rows,total,cover0,cover1,at,yAt,closest,profileStep:step};});
 const colors={ballast:0x797871,ballast2:0x8c8a83,rail:0x7d8480,head:0xa0aaa5,rust:0x67605a,tie:0xa7a39a,post:0x777e78,wire:0x414844,liner:0x929087,portal:0xaaa79a};
 function V(p,h=0){return [p.x,p.y+h,p.z];}
 function quad(a,...v){a.push(...v[0],...v[1],...v[2],...v[0],...v[2],...v[3]);}
 function flatMesh(V,c,shadow=false){
  if(!V.length)return;
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(V,3));g.computeVertexNormals();
  const o=new T.Mesh(g,typeof c==='number'?mat(c):c);o.receiveShadow=true;o.castShadow=shadow;scene.add(o);
 }
 const ballastMat=new T.MeshStandardMaterial({color:colors.ballast,roughness:.98,side:T.DoubleSide});
 ballastMat.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 rockP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nrockP=position;');
  shader.fragmentShader='varying vec3 rockP;\nfloat rndRock(vec2 s){return fract(sin(dot(s,vec2(12.9898,78.233)))*43758.5453);}\n'+shader.fragmentShader
   .replace('#include <color_fragment>','#include <color_fragment>\nfloat aRock=rndRock(floor(rockP.xz*17.));float bRock=rndRock(floor(rockP.xz*38.));diffuseColor.rgb *= .78+.32*aRock+.17*bRock;');
 };
 const cube=new T.BoxGeometry(1,1,1);
 function record(all,c,a,b,w,h){
  const A=new T.Vector3(...a),B=new T.Vector3(...b),dir=B.clone().sub(A),L=dir.length();
  if(L<.009)return;
  const p=new T.Object3D();p.position.copy(A).lerp(B,.50);p.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),dir.normalize());p.scale.set(L,h,w);p.updateMatrix();
  if(!all.has(c))all.set(c,[]);all.get(c).push(p.matrix);
 }
 function flush(all,shadow=false){
  for(const [col,arr] of all){
   const o=new T.InstancedMesh(cube,mat(col),arr.length);for(let i=0;i<arr.length;i++)o.setMatrixAt(i,arr[i]);
   o.castShadow=shadow;o.receiveShadow=true;scene.add(o);
  }
  all.clear();
 }
 function topRail(a,b,x0,x1,h,col,rows){
  const points=[V(a(x0),h),V(b(x0),h),V(b(x1),h),V(a(x1),h)];
  quad(rows[col],...points);
 }
 function sideRail(a,b,x,h0,h1,col,rows){quad(rows[col],V(a(x),h0),V(b(x),h0),V(b(x),h1),V(a(x),h1));}
 const length=routes[0].cover0+routes[0].total-routes[0].cover1;
 for(const r of routes)for(const [begin,end] of [[0,r.cover0],[r.cover1,r.total]]){
  // Separate batches let the renderer cull sleepers and rails down the 3.3 km corridor.
  for(let mark=begin;mark<end-.1;mark+=138){
   const to=Math.min(end,mark+138),rail={ballast:[],sides:[],steel:[],cap:[],inner:[]},fixtures=new Map();
   const cuts=Array.from(new Set([mark,to,...r.rows.filter(p=>p.s>mark&&p.s<to).map(p=>p.s),
    ...Array.from({length:Math.ceil((to-mark)/1.30)},(_,i)=>mark+i*1.30)])).sort((a,b)=>a-b);
   for(let i=1;i<cuts.length;i++){
    const s=cuts[i-1],t=cuts[i],A=u=>r.at(s,u),B=u=>r.at(t,u);
    for(const [u,v] of [[-1.42,-.75],[-.75,0],[0,.75],[.75,1.42]])topRail(A,B,u,v,.061,'ballast',rail);
    for(const sign of [-1,1]){
     const x=sign*gauge/2;
     quad(rail.sides,V(A(sign*1.42),.061),V(B(sign*1.42),.061),V(B(sign*1.89),.007),V(A(sign*1.89),.007));
     for(const [u,v,y,col] of [[x-.056,x+.056,.130,'steel'],[x-.032,x+.032,.213,'cap']])topRail(A,B,u,v,y,col,rail);
     for(const d of [-.032,.032])sideRail(A,B,x+d,.134,.213,'inner',rail);
    }
   }
   for(let s=Math.ceil(mark/.70)*.70;s<to-.047;s+=.70){
    record(fixtures,colors.tie,V(r.at(s,-1.27),.113),V(r.at(s,1.27),.113),.231,.113);
   }
   flatMesh(rail.ballast,ballastMat);flatMesh(rail.sides,ballastMat);flatMesh(rail.steel,colors.rust);
   flatMesh(rail.cap,colors.head);flatMesh(rail.inner,colors.rail);flush(fixtures);
  }
 }
 // This is the actual open span, so attach contact wire only where both tracks are visible.
 const cat=new Map(),oa=routes[0],ob=routes[1],bridgeCentres=[[435.1,18.2],[695.1,376.1],[1520.1,1007.1],[2188.5,2139.6]];
 const gapToBridge=({x,z})=>Math.min(...bridgeCentres.map(([a,b])=>Math.hypot(x-a,z-b)));
 function wireHeight(q){return 4.92-1.10*(1-smoothN(gapToBridge(q)/19));}
 function interpolateSpan(s,startA,endA,startB,endB){return startB+(endB-startB)*(s-startA)/(endA-startA);}
 for(const [a0,a1,b0,b1] of [[0,oa.cover0,0,ob.cover0],[oa.cover1,oa.total,ob.cover1,ob.total]]){
  const len=a1-a0,P=Math.ceil(len/48);
  for(let i=0;i<=P;i++){
   const s=a0+(i+.16)*len/(P+.32), t=interpolateSpan(s,a0,a1,b0,b1);
   const a=oa.at(s),b=ob.at(t),g=Math.max(a.y,b.y),dx=b.x-a.x,dz=b.z-a.z,det=Math.hypot(dx,dz);
   if(det<1.6||det>8)continue;
   const A=[a.x-dx/det*3.06,0,a.z-dz/det*3.06],B=[b.x+dx/det*3.06,0,b.z+dz/det*3.06];
   const p=(v,y)=>[v[0],y,v[2]];
   if(gapToBridge(a)>10.0)for(const v of [A,B]){
    const h=heightAt(v[0],v[2]);
    record(cat,colors.post,p(v,h-.19),p(v,g+5.73),.144,.216);
    record(cat,colors.liner,p(v,h-.13),p(v,h+.19),.53,.54);
   }
   if(gapToBridge(a)>10.0)record(cat,colors.post,p(A,g+5.68),p(B,g+5.68),.139,.16);
   if(gapToBridge(a)>10.0)for(const x of [a,b])record(cat,colors.wire,[x.x,g+5.68,x.z],[x.x,x.y+wireHeight(x),x.z],.045,.055);
   const lo=Math.max(a0,s-24),hi=Math.min(a1,s+24);
   for(const [r,from,to] of [[oa,lo,hi],[ob,interpolateSpan(lo,a0,a1,b0,b1),interpolateSpan(hi,a0,a1,b0,b1)]]){
    const L=Math.ceil((to-from)/12);for(let k=0;k<L;k++){
     const v=r.at(mixR(from,to,k/L)),w=r.at(mixR(from,to,(k+1)/L));
     record(cat,colors.wire,V(v,wireHeight(v)),V(w,wireHeight(w)),.041,.039);
    }
   }
  }
  flush(cat);
 }
 // Short rectangular tunnel mouths at verified endpoints; never show rail on the
 // surface over Urbanizaciones or on top of the Futura station concourse.
 const mouths=new Map();
 for(const [s,t,dir] of [[0,0,1],[oa.cover0,ob.cover0,-1],[oa.cover1,ob.cover1,1]]){
  const a=oa.at(s),b=ob.at(t),x=(a.x+b.x)*.5,z=(a.z+b.z)*.5,y=Math.min(a.y,b.y),nx=(b.x-a.x)/Math.hypot(a.x-b.x,a.z-b.z),nz=(b.z-a.z)/Math.hypot(a.x-b.x,a.z-b.z);
  const gap=Math.hypot(a.x-b.x,a.z-b.z)*.5+2.10;
  const P=(u,h,slide=0)=>[x+u*nx+a.dx*slide,y+h,z+u*nz+a.dz*slide];
  for(const f of [-1,1]){
   record(mouths,colors.portal,P(f*gap,.00),P(f*gap,5.25),.73,.63);
   record(mouths,colors.liner,P(f*(gap+.47),1.22,-.20*dir),P(f*(gap+4.35),1.62,-.20*dir),.81,2.62);
  }
  record(mouths,colors.portal,P(-gap-.34,5.16),P(gap+.34,5.16),1.45,.57);
  record(mouths,colors.shadow||0x525850,P(-gap,4.87,-dir*.50),P(gap,4.87,-dir*.50),1.77,.16);
 }
 flush(mouths,true);
 const fleet=[];
 const spanRadius=9.27, bogie=5.52, wheelRail=.213, layover=68, clipMaterial=new Map();
 renderer.localClippingEnabled=true;
 function rendererMatFor(car,color){
  const k=car.id+':'+color;
  if(!clipMaterial.has(k)){
   const m=mat(color).clone();m.clippingPlanes=[car.userData.cut];m.clipShadows=true;clipMaterial.set(k,m);
  }
  return clipMaterial.get(k);
 }
 function carriage(cab=false,endCab=false){
  const meshes=new Map(), root=new T.Group();
  root.userData.cut=new T.Plane(new T.Vector3(0,1,0),1000);
  function box(col,x,y,z,w,h,d){
   const a=meshes.get(col)||[];a.push([x,y,z,w,h,d]);meshes.set(col,a);
  }
  box(0xe4e5e0,0,1.90,0,2.776,2.45,17.92);
  box(0x346789,0,.98,0,2.793,.90,17.97);
  box(0xb7bfbb,0,3.124,0,2.48,.23,17.59);
  box(0x26373e,0,.49,0,2.44,.32,17.73);
  box(0x6a7470,0,3.30,-3.05,1.52,.17,3.2);
  box(0x6a7470,0,3.30,3.34,1.52,.17,3.2);
  for(const side of [-1,1])for(let i=0;i<4;i++){
   const z=-6.66+i*4.44;
   box(0x95a3a4,side*1.401,1.86,z,.031,1.98,1.46);
   box(0x3e5964,side*1.424,2.17,z,.022,1.13,1.15);
   box(0xd0d5ce,side*1.443,1.90,z,.019,1.90,.036);
   if(i<3)box(0x304955,side*1.400,2.18,z+2.22,.034,1.02,2.12);
   box(0x9ca7a9,side*1.424,1.04,z,.030,.053,1.40);
   box(0x354752,side*1.20,.53,z,.35,.48,1.63);
  }
  for(const [front,sign] of [[cab,1],[endCab,-1]]){
   const z=8.99*sign;
   box(front?0x477895:0x2d3e43,0,1.86,z,front?2.51:1.55,front?2.15:1.75,.155);
   if(front){
    box(0x20333e,0,2.435,z+sign*.09,2.16,.879,.088);
    box(0x9c5e74,0,2.965,z+sign*.11,.69,.19,.093);
    for(const k of [-.82,.82])box(0xf0f0d7,k,1.126,z+sign*.10,.33,.198,.090);
   }
   box(0x3e4947,0,.60,z+sign*.17,1.08,.24,.31);
  }
  for(const [c,arr] of meshes){
   const m=new T.InstancedMesh(cube,rendererMatFor(root,c),arr.length),o=new T.Object3D();
   for(let i=0;i<arr.length;i++){const [x,y,z,w,h,d]=arr[i];o.position.set(x,y,z);o.scale.set(w,h,d);o.updateMatrix();m.setMatrixAt(i,o.matrix);}
   m.castShadow=true;m.receiveShadow=true;root.add(m);
  }
  for(const x of [-gauge/2,gauge/2])for(const z of [-6.46,-4.58,4.61,6.45]){
   const w=new T.Mesh(new T.CylinderGeometry(.343,.343,.142,12),rendererMatFor(root,0x303738));
   w.rotation.z=Math.PI/2;w.position.set(x,.343,z);root.add(w);
  }
  scene.add(root);return root;
 }
 for(const i of layers){
  const r=routes[i], pos=i?r.cover1-45:241;
  const dir=i?-1:1;
  // Pueblo's modeled platforms run from u=-60 to +55 about this origin.
  // Stop the center carriage at u=0, so both cabs stay within the platforms.
  const puebloArc=r.closest(2288.10,2997.07);
  fleet.push({r,dir,pos,cars:[carriage(true),carriage(false),carriage(false,true)],
   stopArc:puebloArc+dir*18.50,dwell:0,served:false,speed:pos<r.cover0?19.5:12.5});

 }
 function visibleSpan(r,s){
  if(s< -spanRadius||s>r.total+spanRadius)return null;
  if(s<=r.cover0+spanRadius)return [0,r.cover0];
  if(s>=r.cover1-spanRadius)return [r.cover1,r.total];
  return null;
 }
 function pose(r,s,dir){
  const A=r.at(s-dir*bogie,0,true),B=r.at(s+dir*bogie,0,true);
  const vx=B.x-A.x,vz=B.z-A.z,vy=B.y-A.y;
  return {x:(A.x+B.x)*.5,y:(A.y+B.y)*.5+wheelRail,z:(A.z+B.z)*.5,
   yaw:Math.atan2(vx,vz),pitch:-Math.atan2(vy,Math.max(.001,Math.hypot(vx,vz)))};
 }
 function stepArc(r,s,dir,movement){
  s+=dir*movement;
  const loop=r.total+2*layover;
  if(s>r.total+layover)s-=loop;
  if(s< -layover)s+=loop;
  return s; // all cars are hidden at both sides of any wrap, including the tail
 }
 function showCar(car,r,s,dir){
  const limits=visibleSpan(r,s);
  car.visible=limits!==null;
  if(!limits)return null;
  const [lo,hi]=limits,cut=car.userData.cut;
  let n=0,e=0;
  if(s<lo+spanRadius){n=1;e=lo;}
  else if(s>hi-spanRadius){n=-1;e=hi;}
  if(n){
   const P=r.at(e);
   cut.normal.set(P.dx*n,0,P.dz*n);cut.constant=-(P.x*cut.normal.x+P.z*cut.normal.z);
  }else cut.setComponents(0,1,0,1000);
  const P=pose(r,s,dir);
  car.position.set(P.x,P.y,P.z);
  car.rotation.set(0,P.yaw,0);
  car.rotateX(P.pitch);
  return P;
 }
 function update(dt,viewer){
  dt=Math.max(0,Math.min(.075,dt||0));
  let near=false;
  for(const f of fleet){
   const r=f.r,nearStop=Math.min(Math.abs(f.pos-r.cover0),Math.abs(f.pos-r.cover1));
   const cruise=mixR(12.5,19.5,smoothN(Math.min(1,nearStop/85)));
   const remaining=(f.stopArc-f.pos)*f.dir;
   if(f.dwell>0){
    f.dwell=Math.max(0,f.dwell-dt);
   }else if(dt>0){
    const braking=1.12, accel=.95, approach=!f.served&&remaining>=0;
    const target=approach?Math.min(cruise,Math.max(0,Math.sqrt(2*.94*remaining)-.04)):cruise;
    const next=f.speed+clampN(target-f.speed,-braking*dt,accel*dt);
    const ds=(f.speed+next)*dt*.5;
    f.speed=next;
    if(approach&&(ds>=remaining||(remaining<.002&&next<.05))){
     f.pos=f.stopArc;f.speed=0;f.dwell=11;f.served=true;
    }else{
     const old=f.pos;
     f.pos=stepArc(r,f.pos,f.dir,ds);
     if((f.pos-old)*f.dir<0)f.served=false;
    }
   }
   for(let i=0;i<f.cars.length;i++){
    const P=showCar(f.cars[i],r,f.pos-f.dir*i*18.50,f.dir);
    if(P&&(!viewer||Math.hypot(P.x-viewer.x,P.z-viewer.z)<1120))near=true;
   }
  }
  return near;
 }
 function audit(){
  return routes.map((r,i)=>{
   let worstGrade=0,worstAngle=0,worstStep=0,last=null;const dir=i?-1:1,delta=.65;
   for(let s=0;s+delta<r.total;s+=delta){
    if(!visibleSpan(r,s)){last=null;continue;}
    const v=pose(r,s,dir),a=r.at(s);
    worstGrade=Math.max(worstGrade,Math.abs((r.at(s+delta).y-a.y)/delta));
    if(last){
     worstStep=Math.max(worstStep,Math.abs(v.y-last.y));
     worstAngle=Math.max(worstAngle,Math.abs(v.pitch-last.pitch));
    }
    last=v;
   }
   const before=dir>0?r.total+layover-.02:-layover+.02,after=stepArc(r,before,dir,.64);
   const wrapsHidden=[before,after].every(s=>[0,1,2].every(k=>!visibleSpan(r,s-dir*k*18.50)));
   return {worstGrade,worstAngle,worstStep,wrapsHidden,portalClips:4};
  });
 }
 update(0);
 return {update,audit,sampleAt:(i,x,z)=>{const a=routes[i],s=a.closest(x,z);return {...a.at(s),arcM:s};},paths:maps.map(x=>[x.openNorth,x.openSouth]),data:maps,
  stat:()=>({trackPairs:2,exposedMeters:Math.round(length),coveredFuturaMeters:Math.round(routes[0].cover1-routes[0].cover0),
   gaugeMM:gauge*1000,trains:fleet.map(f=>({arcM:f.pos,speedMS:f.speed,dwellSeconds:f.dwell,stopArcM:f.stopArc,visible:f.cars.filter(c=>c.visible).length,position:f.cars[0].position.toArray()}))})};
})();

// Polideportivo exterior. Geometry from OSM 28344769 / PNOA, hand-modelled from
// municipal equipment photo and stadium photo (reference only; no imported images):
// Latest stand reference: https://www.rivasciudad.es/wp-content/uploads/2026/08/photo_2026-08-06_11-02-04.jpg
// https://www.rivasciudad.es/equipamiento/polideportivo-cerro-del-telegrafo/
// https://www.rivasciudad.es/noticias/deporte/2024/02/09/el-polideportivo-del-cerro-del-telegrafo-tiene-otra-luz/862600221869/
const cerroSports = (()=>{
 const ids=['665712995','665713005','665714719','665714720','671056171'];
 const polys=Object.fromEntries(D.b.filter(r=>ids.includes(r[3])).map(r=>[r[3],r[0]]));
 if(ids.some(id=>!polys[id]))return null;
 const colors={sand:0xb6a184,plaster:0xe9e5d8,brick:0x9e6654,brick2:0xb87a64,metal:0x3f4b47,deck:0xadada5,
               white:0xe9e9d8,glass:0x54747f,dark:0x29312a,blue:0x507c9f,track:0xa94a32,grass:0x476d44};
 const areas=new Map();
 function tri(c,a,b,d){
  if(!areas.has(c))areas.set(c,[]);
  areas.get(c).push(...a,...b,...d);
 }
 function quad(c,a,b,d,e){tri(c,a,b,d);tri(c,a,d,e);}
 function interp(a,b,t){return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];}
 function edges(q){
  const dir=Math.sign(q.reduce((s,[x,z],i)=>{const [u,v]=q[(i+1)%q.length];return s+x*v-z*u;},0))||1;
  return q.map((a,i)=>{const b=q[(i+1)%q.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;return {a,b,L,dx,dz,nx:dz*dir,nz:-dx*dir};});
 }
 function link(c,a,b,w,h=w){
  const av=new T.Vector3(...a),bv=new T.Vector3(...b),v=bv.clone().sub(av),L=v.length();
  if(L<.01)return;
  const obj=new T.Object3D();
  obj.position.copy(av).lerp(bv,.5);obj.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),v.normalize());
  obj.scale.set(L,h,w);obj.updateMatrix();
  if(!links.has(c))links.set(c,[]);links.get(c).push(obj.matrix);
 }
 const links=new Map();
 const world=([x,z],dy)=>[x,heightAt(x,z)+dy,z];
 const flat=([x,z],y)=>[x,y,z];
 const rect=(q,u,v)=>interp(interp(q[0],q[1],u),interp(q[3],q[2],u),v);
 function paved(q,c,lift=.12){
  const n=Math.max(2,Math.ceil(Math.hypot(q[1][0]-q[0][0],q[1][1]-q[0][1])/4));
  const m=Math.max(2,Math.ceil(Math.hypot(q[3][0]-q[0][0],q[3][1]-q[0][1])/4));
  for(let i=0;i<n;i++)for(let j=0;j<m;j++)quad(c,...[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([u,v])=>world(rect(q,u/n,v/m),lift)));
 }
 function stripe(a,b,w,c=colors.white,lift=.145){
  const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);if(L<.03)return;
  const n=Math.ceil(L/3),nx=-dz/L*w*.5,nz=dx/L*w*.5;
  for(let i=0;i<n;i++){
   const p=interp(a,b,i/n),q=interp(a,b,(i+1)/n);
   quad(c,...[[p[0]+nx,p[1]+nz],[q[0]+nx,q[1]+nz],[q[0]-nx,q[1]-nz],[p[0]-nx,p[1]-nz]].map(k=>world(k,lift)));
  }
 }
 function wall(c,e,top){
  quad(c,world(e.a,-.08),world(e.b,-.08),flat(e.b,top),flat(e.a,top));
 }
 function collision(q){
  const d=datumOf(q);blocks.push({q,l:d.l,r:d.r,t:d.t,b:d.b,kind:'sports'});
 }
 function hall(q,skate){
  const es=edges(q), y=datumOf(q).cy, e=es[1],top=y+(skate?5.90:8.2);
  for(const k of es){
   wall(skate?colors.sand:colors.brick,k,top);
   edgeBox(skate?colors.deck:colors.brick2,k,k.L/2,top-.43,.02,k.L,.68,.22);
   if(k===e||k===es[2]){
    for(let i=0;i<Math.floor(k.L/3);i++){
     const u=(i+.65)*k.L/Math.floor(k.L/3);
     edgeBox(colors.glass,k,u,top-1.6,.08,1.96,.79,.090);
     edgeBox(colors.deck,k,u,top-2.02,.13,2.06,.08,.08);
    }
   }
  }
  const ridgeA=interp(q[0],q[1],.5),ridgeB=interp(q[3],q[2],.5);
  const rise=skate?2.45:1.55, roof=skate?0xc1c5bd:0xa57665;
  quad(roof,flat(q[0],top),flat(ridgeA,top+rise),flat(ridgeB,top+rise),flat(q[3],top));
  quad(roof,flat(ridgeA,top+rise),flat(q[1],top),flat(q[2],top),flat(ridgeB,top+rise));
  for(const [k,r] of [[es[0],ridgeA],[es[2],ridgeB]])tri(skate?colors.sand:colors.brick,flat(k.a,top),flat(k.b,top),flat(r,top+rise));
  for(let i=1;i<34;i++){
   const f=i/34, r=interp(ridgeA,ridgeB,f);
   link(skate?0xa9aea8:0x986857,flat(interp(q[0],q[3],f),top+.025),flat(r,top+rise+.025),.055,.046);
   link(skate?0xa9aea8:0x986857,flat(interp(q[1],q[2],f),top+.025),flat(r,top+rise+.025),.055,.046);
  }
  const entrance=skate?es[2]:es[1],u=entrance.L*.58;
  const gz=heightAt(...localPt(entrance,u));
  edgeBox(colors.dark,entrance,u,gz+1.34,.075,4.42,2.62,.12);
  for(const du of [-2.2,-1.08,0,1.08,2.2])edgeBox(colors.deck,entrance,u+du,gz+1.36,.18,.06,2.64,.09);
  for(const du of [-1.57,-.53,.53,1.57])edgeBox(colors.glass,entrance,u+du,gz+1.37,.14,.95,2.5,.07);
  sign(skate?'CENTRO DE PATINAJE':'PABELLÓN CUBIERTO',entrance,u,gz+3.46,.17,Math.min(14,entrance.L*.6),.74,'#f1eadc');
  collision(q);
 }
 hall(polys['665712995'],false);hall(polys['665713005'],true);

 // Main west portal, approximate photo proportions centred on OSM entrance n2081150951.
 const a=[62.8,-238.8],b=[62.8,-217.0],mid=interp(a,b,.5);
 const entrance={a,b,L:21.8,dx:0,dz:1,nx:-1,nz:0};
 const y=heightAt(...mid),high=y+4.0, gate=8.6;
 edgeBox(colors.plaster,entrance,entrance.L/2,high,0,entrance.L+.22,.22,4.15);
 for(const u of [.07,entrance.L-.07]){
  const l=heightAt(...localPt(entrance,u));
  edgeBox(colors.plaster,entrance,u,(high+l)/2,0,.26,high-l,4.07);
 }
 for(const u of [3.4,18.1]){
  const low=heightAt(...localPt(entrance,u,-.8));
  edgeBox(colors.sand,entrance,u,low+1.08,-.80,6.1,2.16,.41);
  for(let j=0;j<7;j++)edgeBox(0x9e8d70,entrance,u,low+.25+.28*j,-.58,6.05,.022,.028);
 }
 for(const u of [7.05,13.55,19.5]){
  const low=heightAt(...localPt(entrance,u,0));
  edgeBox(colors.metal,entrance,u,(high+low)*.5,0,.14,high-low,.14);
 }
 sign('POLIDEPORTIVO',entrance,18.1,y+1.65,-.55,4.82,.38,'#342c23');
 sign('CERRO DEL TELÉGRAFO',entrance,18.1,y+1.22,-.55,5.08,.42,'#342c23');
 for(const u of [2.4,5.4,8.4,11.4,14.4,17.4,20.4]){
  const z=heightAt(...localPt(entrance,u,3.8));
  edgeBox(colors.metal,entrance,u,z+.44,3.8,.096,.88,.096);
 }

 const tennis=[
  [[114.57,-198.32],[128.06,-211.31],[154.02,-184.21],[140.54,-171.48]],
  [[128.06,-211.31],[141.44,-224.20],[167.48,-196.13],[154.02,-184.21]],
  [[141.44,-224.20],[154.65,-236.82],[181.08,-208.08],[167.48,-196.13]],
  [[154.65,-236.82],[168.95,-249.92],[195.36,-220.89],[181.08,-208.08]],
  [[168.95,-249.92],[182.99,-262.65],[209.40,-233.62],[195.36,-220.89]]
 ];
 const mux=[
  [[169.89,-325.09],[147.85,-304.87],[178.03,-272.96],[200.47,-293.18]],
  [[142.68,-299.92],[122.03,-279.70],[151.02,-247.00],[173.07,-267.01]]
 ];
 function court(q,ten){
  paved(q,ten?0x687d8b:0x66869a);
  const uv=(a,b)=>rect(q,a,b);
  const inset=(u0,u1,v0,v1)=>[uv(u0,v0),uv(u1,v0),uv(u1,v1),uv(u0,v1)];
  if(ten)paved(inset(.145,.855,.173,.827),colors.blue,.133);
  const sk=(a,b,w=.08)=>stripe(uv(...a),uv(...b),w);
  const a=ten?.20:.09,b=1-a,c=ten?.18:.10,d=1-c;
  for(const [p,r] of [[[a,c],[b,c]],[[a,d],[b,d]],[[a,c],[a,d]],[[b,c],[b,d]]])sk(p,r);
  if(ten){
   for(const u of [.28,.72])sk([u,c],[u,d]);
   for(const v of [.33,.67])sk([.28,v],[.72,v]);
   sk([.5,.33],[.5,.67]);
   const u=uv(.16,.5),v=uv(.84,.5);
   link(colors.white,world(u,1.04),world(v,1.04),.038,.052);
   const  n=28;
   for(let i=0;i<=n;i++){const p=interp(u,v,i/n);link(0x333f48,world(p,.17),world(p,.98),.009);}
  }else{
   sk([.09,.5],[.91,.5],.115);
   const o=uv(.5,.5),rr=1.82;for(let i=0;i<24;i++){
    const pt=t=>[o[0]+rr*Math.cos(t),o[1]+rr*Math.sin(t)];
    stripe(pt(i*Math.PI/12),pt((i+1)*Math.PI/12),.10);
   }
   for(const t of [.09,.91]){
    const p=uv(.50,t),u=uv(.45,t),v=uv(.55,t);
    link(colors.white,world(u,2.65),world(v,2.65),.058);
    link(colors.metal,world(p,.14),world(p,2.7),.08);
   }
  }
  for(const e of edges(q)){
   const n=Math.ceil(e.L/3.5);
   for(let i=0;i<n;i++){
    const u=localPt(e,(i+.02)*e.L/n,0),v=localPt(e,(i+1)*e.L/n,0);
    for(const dy of [.22,2.75])link(colors.metal,world(u,dy),world(v,dy),.028);
    link(colors.metal,world(u,.12),world(u,2.80),.058);
    // Sparse wires visually suggest mesh without transparent surfaces or shimmer.
    if(!performanceMode)for(let j=1;j<=7;j++){
     const x=interp(u,v,j/8);link(0x677675,world(x,.22),world(x,2.75),.013);
    }
   }
  }
 }
 tennis.forEach(q=>court(q,true));mux.forEach(q=>court(q,false));

 const field=[[350.36,-399.77],[403.29,-431.75],[456.08,-344.67],[403.15,-312.70]];
 const field2=[[197.75,-340.03],[265.71,-355.45],[288.95,-253.38],[220.99,-237.96]];
 function football(q){
  for(let v=0;v<12;v++){
   const a=v/12,b=(v+1)/12;
   paved([rect(q,0,a),rect(q,1,a),rect(q,1,b),rect(q,0,b)],v%2===0?0x4c7148:0x54784b,.122);
  }
  const sk=(a,b)=>stripe(rect(q,...a),rect(q,...b),.134);
  const lines=[[[.025,.018],[.975,.018]],[[.025,.982],[.975,.982]],[[.025,.018],[.025,.982]],[[.975,.018],[.975,.982]],[[.025,.50],[.975,.50]]];
  for(const t of [.018,.982]){
   const d=t<.5?1:-1;
   for(const [u,v] of [[.19,.166],[.35,.055]]){
    lines.push([[u,t],[u,t+d*v]],[[1-u,t],[1-u,t+d*v]],[[u,t+d*v],[1-u,t+d*v]]);
   }
   const a=rect(q,.438,t),b=rect(q,.562,t),c=rect(q,.438,t-.017*d),e=rect(q,.562,t-.017*d);
   for(const p of [a,b])link(colors.white,world(p,.12),world(p,2.55),.09);
   link(colors.white,world(a,2.55),world(b,2.55),.09);
   link(0x9ba78e,world(c,1.92),world(e,1.92),.045);
   for(let i=0;i<=20;i++){const p=interp(a,b,i/20),r=interp(c,e,i/20);link(0xa6af98,world(p,2.50),world(r,.12),.016);}
  }
  for(const [a,b] of lines)sk(a,b);
  const [x,z]=rect(q,.5,.5);const pt=t=>[x+9.15*Math.sin(t),z+9.15*Math.cos(t)];
  for(let i=0;i<40;i++)stripe(pt(i*Math.PI/20),pt((i+1)*Math.PI/20),.13);
 }
 football(field);football(field2);
 // The municipal stadium has eight lanes and 400 m on the first measured lane.
 // The mapped terrace extends approx. 177 x 94 m in the field axes; fit the oval
 // to that envelope without stretching the independent football field or road.
 const edge=edges(field),baseCenter=rect(field,.5,.5),u=[edge[0].dx,edge[0].dz],v=[edge[1].dx,edge[1].dz];
 const shift=-1.60,center=[baseCenter[0]+u[0]*shift,baseCenter[1]+u[1]*shift];
 const straight=86.6,half=straight*.5,laneW=1.22,lanes=8,meas=(400-2*straight)/(2*Math.PI),innerR=meas-.30,outerR=innerR+lanes*laneW;
 function ring(rad){
  const p=[];
  for(const d of [1,-1])for(let i=0;i<=52;i++){
   const a=d===1?i*Math.PI/52:(i+52)*Math.PI/52;
   const x=rad*Math.cos(a),z=d*half+rad*Math.sin(a);
   p.push([center[0]+x*u[0]+z*v[0],center[1]+x*u[1]+z*v[1]]);
  }
  return p;
 }
 const inner=ring(innerR),outer=ring(outerR);
 for(let i=0;i<outer.length;i++){
  const j=(i+1)%outer.length;
  for(let k=0;k<lanes;k++){
   const f=k/lanes,g=(k+1)/lanes;
   const C=k%2?0xa76657:colors.track;
   quad(C,...[interp(inner[i],outer[i],f),interp(inner[j],outer[j],f),
    interp(inner[j],outer[j],g),interp(inner[i],outer[i],g)].map(p=>world(p,.126)));
  }
 }
 for(let k=0;k<=lanes;k++){
  const rr=ring(innerR+.018+laneW*k);
  for(let i=0;i<rr.length;i++)stripe(rr[i],rr[(i+1)%rr.length],.077,0xe9d7bb,.154);
 }
 // The finish crosses the full lane bank of the straight, not the inner football pitch.
 const at=(a,b)=>[center[0]+a*u[0]+b*v[0],center[1]+a*u[1]+b*v[1]];
 stripe(at(-innerR,-half+14.2),at(-outerR,-half+14.2),.118,0xf5ebd6,.158);
 for(let j=0;j<lanes;j++){
  const a=-innerR-laneW*(j+.22),b=a-laneW*.56;
  for(const p of [-half+16.1,-half+16.7])stripe(at(a,p),at(b,p),.065,0xe7d9bb,.156);
 }
 function stadiumStand(){
  const a=[334.31,-381.48],b=[381.75,-302.75],L=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L,k={a,b,L,dx,dz,nx:dz,nz:-dx};
  const Pt=(u,v)=>localPt(k,u,v),p=(u,v,y)=>flat(Pt(u,v),y);
  const Y=heightAt(...Pt(L*.50,5.4)),front=1.95,rear=-9.2,lo=-.22,roof=Y+7.82;
  const concrete=0xc4c3ba,tread=0x9ca5af,seat=0x426e9c,wood=0x674936,red=0x72332f;
  const box=(c,u,y,v,w,h,d)=>edgeBox(c,k,u,y,v,w,h,d);
  const railing=(u0,u1,v,y,c=red)=>{
   box(c,(u0+u1)/2,y+.91,v,u1-u0,.058,.068);box(c,(u0+u1)/2,y+.13,v,u1-u0,.049,.043);
   for(let u=u0;u<u1;u+=1.75)box(c,u,y+.48,v,.062,.97,.058);
  };
  function plane(c,u0,u1,v0,v1,y0,y1){
   quad(c,p(u0,v0,y0),p(u1,v0,y0),p(u1,v1,y1),p(u0,v1,y1));
  }
  plane(0xb7bdbe,lo,L+.22,rear,front,roof-.55,roof+.12);
  plane(wood,lo,L+.22,rear,front,roof-.72,roof-.052);
  box(0xe4e4df,L/2,roof+.015,front,L+.44,.255,.20);box(0x9da5a9,L/2,roof-.63,rear,L+.44,.24,.20);
  const bays=14,span=L/bays;
  for(let i=0;i<=bays;i++){
   const u=Math.min(L-.39,Math.max(.39,span*i)),columnTop=roof-.59,lower=Y+3.26;
   box(0xb6b8b7,u,(columnTop+lower)/2,-8.23,.43,columnTop-lower,.44);
   link(0x4e3b32,p(u,rear,roof-.72),p(u,front,roof-.05),.185,.27);
   if(i<bays){
    const U=u+.34,w=span-.81;
    for(const v of [-7.40,-4.82,-2.16]){const y=roof-.58+(v-rear)*.060;box(0x523b32,U+w*.5,y-.23,v,w,.19,.15);}
    const S=roof-.18;plane(0x607382,U,U+w,-7.95,-6.12,S+.61,S+.18);
    link(0xc0c6c5,p(U,-7.95,S+.62),p(U+w,-7.95,S+.62),.041);
    link(0x777e81,p(U,-7.95,roof-.45),p(U,-7.95,S+.60),.044);
    link(0x777e81,p(U+w,-7.95,roof-.45),p(U+w,-7.95,S+.60),.044);
   }
  }
  box(concrete,L/2,Y+.91,-3.48,L,1.88,10.48);box(0xcfcfc6,L/2,Y+1.83,1.66,L,.45,.43);
  box(0xa6a7a4,L/2,Y+3.0,-8.33,L,.54,.30);
  for(let u=2.2;u<L-2;u+=4.68){box(0x746e64,u,Y+.52,1.79,1.10,.66,.095);box(0x604341,u+.82,Y+.73,1.79,.69,1.18,.098);}
  railing(.55,L-.55,2.4,Y+.02);railing(.55,L-.55,1.73,Y+2.03);
  const rows=6,run=1.23,rise=.285,bottom=Y+1.86,gaps=[1.05,L*.24,L*.48,L*.72,L-1.05];
  for(let row=0;row<rows;row++){
   const v=.65-row*run,y=bottom+row*rise;
   box(row%2?0xa9adb0:tread,L*.5,(Y+1.77+y)*.5,v,L,Math.max(.18,y-(Y+1.77)),run+.02);
   box(0xc0c2c0,L*.5,y+.016,v+.55,L,.041,.14);
   for(let U=2.15;U<L-1.35;U+=.62){
    if(gaps.some(g=>Math.abs(g-U)<.83))continue;
    box(row%2?0x5279a5:seat,U,y+.27,v-.16,.48,.105,.38);box(row%2?0x4d729e:0x3e658f,U,y+.43,v-.34,.48,.30,.080);
   }
   for(const g of gaps)box(0xbcc0bf,g,y+.10,v+.31,1.29,.115,.39);
  }
  for(const sgn of [1,-1]){
   const u=sgn===1?.71:L-.71;
   for(let j=0;j<10;j++){const y=Y+j*.18,v=3.12-j*.296;box(0xb7b8b0,u,(Y-.02+y)*.5,v,1.42,Math.max(.14,y-Y+.08),.31);}
   link(red,p(u+.66,3.35,Y+.84),p(u+.66,.16,Y+2.67),.056);
  }
  const dug=(u)=>{
   const y=heightAt(...Pt(u,20.05))+.06,w=7.65,v=20;
   box(0x294e89,u,y+.12,v,w,.23,1.69);
   for(let i=0;i<7;i++){const s=u+(i-3)*.95;box(0x4490c3,s,y+.44,v+.05,.72,.12,.43);box(0x4182b3,s,y+.68,v-.18,.72,.43,.09);}
   const arc=[[v-.87,.19],[v-.87,1.23],[v-.61,1.61],[v-.13,1.79],[v+.39,1.82],[v+.77,1.67]];
   for(let i=0;i<arc.length-1;i++){
    const [v0,h0]=arc[i],[v1,h1]=arc[i+1];plane(i%2?0xa4b8c5:0xb6cbd3,u-w/2,u+w/2,v0,v1,y+h0,y+h1);
    for(let j=0;j<=7;j++){const s=u-w/2+w*j/7;link(0x38414d,p(s,v0,y+h0),p(s,v1,y+h1),.072);}
   }
  };
  dug(L*.32);dug(L*.64);
  sign('ESTADIO DE ATLETISMO CIUDAD DE RIVAS',k,L*.57,roof+.51,front+.18,27,.56,'#24314a');
  return {mainRows:rows,sideRows:0,mainLength:+L.toFixed(2),covered:true,blueSeats:true,blueDugouts:2,estimated:true};
 }
 function lowerPitchShelter(q){
  const k=edges(q).sort((a,b)=>b.L-a.L)[0],y=heightAt(...localPt(k,k.L/2));
  edgeBox(0xb5b8b4,k,k.L*.5,y+2.84,-1.37,k.L,.17,3.05);
  for(let u=.48;u<k.L;u+=4.94)edgeBox(0x7d8781,k,u,y+1.32,-2.40,.15,2.64,.18);
  for(let i=0;i<2;i++)edgeBox(0x8e979e,k,k.L*.5,y+.19+i*.29,-1.7-i*.59,k.L-.6,.27,.54);
 }
 const stadStand=stadiumStand();
 lowerPitchShelter(polys['671056171']);
 // Long pale paddel canopy on the avenue side as mapped by OSM 665714709.
 const pq=[[478.87,-340.85],[492.13,-348.67],[424.80,-464.23],[410.14,-455.0]];
 const pe=edges(pq)[1], pad=datumOf(pq).cy+5.30;
 paved(pq,0x557992);
 edgeBox(0xd5d5c9,pe,pe.L*.5,pad,-7.62,pe.L,.26,15.6);
 for(let j=0;j<21;j++){
  const u=j*pe.L/20;
  for(const v of [-.25,-14.5]){
   const low=heightAt(...localPt(pe,u,v));edgeBox(0x646c62,pe,u,(pad+low)*.5,v,.14,Math.max(.5,pad-low),.17);
  }
  edgeBox(0xb9bdb1,pe,u,pad-.18,-7.4,.15,.13,14.5);
 }
 const gym=polys['665714720'],gg=datumOf(gym), gymTop=gg.cy+3.95;
 for(const e of edges(gym))wall(0xa5aaa0,e,gymTop);
 for(const [a,b,c] of T.ShapeUtils.triangulateShape(gym.map(([x,z])=>new T.Vector2(x,z)),[]))tri(0xb5b7ad,...[gym[a],gym[b],gym[c]].map(p=>flat(p,gymTop)));
 collision(gym);
 for(const [x,z] of [[346,-416],[423,-451],[486,-343],[391,-298],[196,-342],[277,-247]]){
  const y=heightAt(x,z);
  for(const d of [-.38,.38])link(0x656960,[x+d,y,z],[x+d*.63,y+15,z],.085);
  for(let i=0;i<10;i++)link(0x696b61,[x-.35,y+i*1.5,z],[x+.34,y+(i+.95)*1.5,z],.051);
  recordBox(0x5d665f,x,y+14.9,z,1.95,.16,.13);
  for(const a of [-.67,0,.67])recordBox(0xe4dfc8,x+a,y+15.0,z-.13,.31,.31,.24);
 }
 for(const [c,vertices] of areas){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.computeVertexNormals();
  const m=new T.Mesh(g,mat(c));m.receiveShadow=true;m.castShadow=[colors.brick,colors.sand,0xa57665,0xc1c5bd,0xa5aaa0,0xb5b7ad].includes(c);scene.add(m);
 }
 for(const [c, arr] of links){
  const m=new T.InstancedMesh(new T.BoxGeometry(1,1,1),mat(c),arr.length);arr.forEach((v,i)=>m.setMatrixAt(i,v));
  m.receiveShadow=true;scene.add(m);
 }
 return {entrance:[56,-227.5],tennis:tennis.length,courts:mux.length,pitches:2,canopies:4,stands:stadStand,track:{meters:Math.round(2*straight+2*Math.PI*(innerR+.30)),lanes,footprint:[outerR*2,straight+outerR*2]}};
})();

// Auditorio Pilar Bardem, public exterior. OSM w266311886 + PNOA plan;
// white fly tower, terracotta secondary volumes and steel work drawn from reference photos.
const pilarBardem=(()=>{
 const q=D.b.find(r=>r[3]==='266311886')?.[0];
 if(!q||q.length<13)return null;
 const datum=datumOf(q),Y=datum.cy;
 const C={plane:0xeee8d8,planeShade:0xe6e1d3,pale:0xd9d3c7,seam:0xc9c3b4,cap:0xd2cfc0,
  clay:0xb76e51,darkClay:0xa46048,roof:0x8c8173,rail:0x544e49,dark:0x413b39,
  trim:0x9b9690,black:0x303b40,red:0x7d263c};
 const edge=(a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;return {a,b,L,dx,dz,nx:dz,nz:-dx};};
 const east=edge(q[0],q[1]),south=edge(q[0],q.at(-1)), at=(u,v)=>[q[0][0]+east.dx*u+south.dx*v,q[0][1]+east.dz*u+south.dz*v];
 const edges=poly=>poly.map((a,i)=>edge(a,poly[(i+1)%poly.length]));
 const quad=(u,v,a,b)=>[at(u,v),at(a,v),at(a,b),at(u,b)];
 function slab(poly,h,c){
  const tri=T.ShapeUtils.triangulateShape(poly.map(([x,z])=>new T.Vector2(x,z)),[]);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(tri.flatMap(v=>v.flatMap(i=>[poly[i][0],Y+h,poly[i][1]])),3));
  g.computeVertexNormals();const m=new T.Mesh(g,mat(c));m.castShadow=true;m.receiveShadow=true;scene.add(m);
 }
 function shell(poly,bot,top,c,roof,trim=null){
  for(const e of edges(poly)){
   const base=bot===null?Math.min(heightAt(...e.a),heightAt(...e.b),Y)-Y-.35:bot;
   edgeBox(c,e,e.L/2,Y+(top+base)/2,-.08,e.L+.02,top-base,.17);
   if(trim)edgeBox(trim,e,e.L/2,Y+top-.14,.03,e.L,.26,.26);
  }
  slab(poly,top,roof);
 }
 // Continuous street-level cream pedestal wraps the chamfered eastern part.
 shell(q,null,5.08,C.pale,C.cap);
 for(const e of edges(q))if(e.L>3)for(let y=.46;y<5.05;y+=.57)edgeBox(C.seam,e,e.L/2,Y+y,.018,e.L,.016,.034);
 // The higher volume fronts the roundabout and remains off the adjacent school footprint.
 const tower=quad(.04,.04,17.92,16.10);
 const wings=[quad(17.92,.93,35.35,15.10),quad(1.12,16.10,25.22,29.03)];
 for(let j=0;j<wings.length;j++){
  const p=wings[j],top=j?10.95:11.85;shell(p,5.06,top,j?C.darkClay:C.clay,C.roof,C.roof);
  for(const e of edges(p))for(let y=5.28;y<top;y+=.17)
   edgeBox(y%1<.15?0xb37c63:0xab7359,e,e.L/2,Y+y,.014,e.L,.014,.032);
 }
 shell(tower,null,20.45,C.plane,C.cap,0xa9a69a);
 const side=edges(tower), north=side[0],west=side[3];
 for(const k of [north,west]){
  for(const h of [6.8,11.27,15.80])edgeBox(C.seam,k,k.L*.5,Y+h,.018,k.L,.015,.029);
 }
 // White vertical buttresses and occasional low slots are characteristic of the cream plinth.
 for(const k of [north,west])for(const u of [k===north?6.6:k.L-6.1]){
  edgeBox(C.planeShade,k,u,Y+2.55,.61,1.53,5.1,1.30);
  for(let h=.49;h<5;h+=.57)edgeBox(C.seam,k,u,Y+h,1.27,1.52,.012,.028);
 }
 for(const [k,u,w,h] of [[north,12.7,2.38,2.61],[west,8.0,2.56,2.78]]){
  edgeBox(C.dark,k,u,Y+h*.5,.034,w,h,.067);
  edgeBox(C.trim,k,u,Y+h+.06,.067,w+.17,.12,.099);
  edgeBox(0x756963,k,u,Y+h*.53,.082,.021,h,.072);
 }
 // Shape closely follows the three raised, wraparound corner platforms and ladder cages.
 const metal=(k,u,y,v,w,h,d)=>edgeBox(C.rail,k,u,Y+y,v,w,h,d);
 function platform(k,a,b,y){
  metal(k,(a+b)*.5,y,1.06,b-a,.24,2.12);
  for(const h of [.31,.59,.87,1.15])metal(k,(a+b)*.5,y+h,2.10,b-a,.036,.048);
  for(let i=0;i<5;i++){
   const u=a+(b-a)*i/4;metal(k,u,y+.618,2.10,.049,1.21,.059);
  }
  for(const u of [a,b]){
   for(const h of [.31,.59,.87,1.15])metal(k,u,y+h,1.05,.040,.035,2.14);
   metal(k,u,y-.173,.36,.19,.28,.69);
  }
 }
 for(const y of [10.33,15.32,17.76]){
  platform(north,-2.10,3.8,y);
  platform(west,west.L-3.75,west.L,y);
  edgeBox(0xc0ad9e,west,west.L-1.37,Y+y+1.09,.046,1.02,2.12,.091);
  edgeBox(C.rail,west,west.L-1.54,Y+y+1.04,.101,.22,.034,.052);
 }
 // Ladder frames, safety cages, pipes, rooftop steel rail and aerials.
 for(const [k,u] of [[north,3.16],[west,west.L-3.11]]){
  for(const d of [-.29,.29])for(const v of [.175,.64])metal(k,u+d,17.12,v,.045,7.77,.062);
  for(let i=0;i<24;i++){
   const h=13.24+.32*i;
   metal(k,u,h,.18,.61,.039,.037);
   if(i%3===0){metal(k,u,h,.64,.59,.036,.037);
    for(const d of [-.30,.30])metal(k,u+d,h,.42,.04,.038,.47);}
  }
 }
 for(const [k,u] of [[north,4.14],[west,west.L-3.0]]){
  metal(k,u,7.94,.09,.102,15.48,.10);
  for(let i=0;i<15;i++)edgeBox(C.trim,k,u,Y+.63+i,.145,.16,.046,.066);
 }
 for(const k of side){
  for(const h of [.28,.58])metal(k,k.L/2,20.45+h,-.15,k.L-.30,.040,.044);
  for(let i=0;i<9;i++)metal(k,.16+(k.L-.32)*i/8,20.74,-.15,.048,.64,.047);
 }
 for(const [u,v,h] of [[1.50,1.61,4.72],[2.61,1.77,3.75],[.56,2.82,3.98]]){
  const [x,z]=at(u,v);
  recordBox(C.trim,x,Y+20.4+h/2,z,.085,h,.084);
  recordBox(C.trim,x,Y+20.40+h*.78,z,1.19,.045,.045,-.22);
  for(let i=0;i<6;i++)recordBox(C.trim,x+(i-2.5)*.177,Y+20.40+h*.78,z,.026,.032,.42,-.22);
 }
 const c=document.createElement('canvas');c.width=1024;c.height=272;
 const ctx=c.getContext('2d');ctx.fillStyle='#28323b';ctx.textBaseline='middle';
 ctx.font='800 115px system-ui';ctx.fillText('Pilar Bardem',8,116,785);
 ctx.font='800 51px system-ui';ctx.fillText('AUDITORIO MUNICIPAL',15,210,775);
 ctx.fillStyle='#8c2c45';ctx.strokeStyle='#4a253a';ctx.lineWidth=7;
 for(const poly of [[[802,75],[896,37],[876,120],[804,225]],[[876,120],[912,69],[989,125],[804,225]],[[989,125],[1008,159],[1018,233],[804,225]]]){
  ctx.beginPath();poly.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();ctx.stroke();
 }
 mural(c,north,10.96,Y+15.35,.04,11.94,3.17);
 // The public ticket-office frontage is on the other side of the block from
 // the fly-tower lettering. The April municipal photo shows one serving
 // window (two intercom apertures), two glazed bays and three visible
 // cylindrical columns; exact width/height is not implied by the photograph.
 const arc=[...q.slice(2,6),q[7],q[8]];
 const radiusOut=.79;
 const curved=arc.slice(1).map((b,i)=>edge(arc[i],b));
 const arcOuter=arc.map((p,i)=>{
  const a=curved[Math.max(0,i-1)],b=curved[Math.min(curved.length-1,i)],d=Math.max(.6,1+a.nx*b.nx+a.nz*b.nz);
  return [p[0]+radiusOut*(a.nx+b.nx)/d,p[1]+radiusOut*(a.nz+b.nz)/d];
 });
 const arcBack=arc.map((p,i)=>{const a=curved[Math.min(curved.length-1,i)];return [p[0]-a.nx*2.35,p[1]-a.nz*2.35];});
 const brickBand=[...arcOuter,...arcBack.slice().reverse()];
 const brickFin=4.78,brickTop=10.54;
 shell(brickBand,brickFin,brickTop,0xae735b,0x94877c);
 slab(brickBand,brickFin,0xd3c9b8);
 for(let i=0;i<arcOuter.length-1;i++){
  const k=edge(arcOuter[i],arcOuter[i+1]);
  edgeBox(0x5b483c,k,k.L/2,Y+brickFin+.026,.016,k.L+.013,.062,.086);
  for(let n=0,y=brickFin+.088;y<brickTop-.050;y+=.184,n++){
   edgeBox(n%5===0?0xa16853:0xa96e57,k,k.L/2,Y+y,.018,k.L,.009,.014);
  }
 }
 const posts=[localPt(curved[0],.28,.66),localPt(curved[2],curved[2].L-.33,.66),localPt(curved[4],curved[4].L-.32,.66)];
 for(const [x,z] of posts){
  const down=heightAt(x,z)+.013,up=Y+brickFin+.015;
  if(up-down<.6)continue;
  const col=new T.Mesh(new T.CylinderGeometry(.206,.220,up-down,16),mat(0xb9b5aa));
  col.name='Pilar Bardem · pilar de acceso';col.position.set(x,(down+up)*.5,z);col.receiveShadow=true;col.castShadow=true;scene.add(col);
  const base=new T.Mesh(new T.CylinderGeometry(.244,.246,.105,16),mat(0x9d9586));
  base.position.set(x,down+.036,z);base.receiveShadow=true;scene.add(base);
 }
 const glass=0x465b63,frame=0x555e61,shine=0xa7bab8;
 function entrance(k,u,w){
  const [x,z]=localPt(k,u,.18),y=heightAt(x,z)+.045;
  edgeBox(frame,k,u,y+1.56,.100,w,3.10,.18);
  edgeBox(glass,k,u,y+1.16,.201,w-.14,2.19,.051);
  edgeBox(0x58717d,k,u,y+2.67,.202,w-.14,.78,.052);
  for(const a of [-1,0,1])edgeBox(shine,k,u+a*(w*.5-.045),y+1.54,.235,.047,3.01,.060);
  edgeBox(0x9ca6a2,k,u,y+2.28,.238,w-.035,.055,.059);
  edgeBox(0x84958f,k,u,y+.086,.239,w-.035,.065,.059);
  for(const a of [-1,1])edgeBox(0xc0c0af,k,u+a*.10,y+1.03,.257,.038,.31,.043);
  edgeBox(0x464a45,k,u,y+3.51,.19,.19,.15,.25);
  return [x,z];
 }
 const glazedBays=[entrance(curved[3],curved[3].L*.61,2.08),entrance(curved[1],curved[1].L*.60,1.56)];
 const ticket=edge(q[8],q[9]),u=ticket.L*.26,[tx,tz]=localPt(ticket,u,.11),g=heightAt(tx,tz);
 edgeBox(0xb9b7ac,ticket,u,g+1.23,.098,2.08,1.07,.19);
 edgeBox(0x4c6069,ticket,u,g+1.24,.210,1.97,.94,.055);
 edgeBox(0xb1b5b0,ticket,u,g+.745,.221,2.03,.060,.094);
 for(const a of [-1,1]){
  const o=u+a*.43,[x,z]=localPt(ticket,o,.250);
  const m=new T.Mesh(new T.TorusGeometry(.081,.022,10,20),mat(0x303c40));
  m.name='Pilar Bardem · intercomunicador';m.position.set(x,g+1.23,z);m.rotation.y=Math.atan2(ticket.nx,ticket.nz);scene.add(m);
  edgeBox(0x777e78,ticket,o,g+.742,.270,.35,.038,.20);
 }
 edgeBox(0xa34f24,ticket,u,g+1.99,.209,1.36,.45,.048);
 sign('TAQUILLAS',ticket,u,g+1.99,.244,1.19,.36,'#fff6df');
 const canopyMat=new T.MeshStandardMaterial({color:0xb8c3b4,opacity:.66,transparent:true,side:T.DoubleSide,roughness:.43,depthWrite:false});
 const glassRoof=new T.Mesh(new T.BoxGeometry(2.42,.041,1.03),canopyMat),cover=localPt(ticket,u,.61);
 glassRoof.name='Pilar Bardem · marquesina de taquilla';glassRoof.position.set(cover[0],g+2.27,cover[1]);
 glassRoof.rotation.y=-Math.atan2(ticket.dz,ticket.dx);scene.add(glassRoof);
 edgeBox(0x73766d,ticket,u,g+2.258,1.128,2.43,.035,.038);
 for(const v of [-1,1])edgeBox(0x73766d,ticket,u+v*1.193,g+2.255,.61,.039,.037,1.03);
 blocks.push({q,l:datum.l,r:datum.r,t:datum.t,b:datum.b,kind:'pilarBardem'});
 return {id:'266311886', view:[133,-51], focus:[151,-28], tower:20.45,ledges:3,taquilla:{position:[tx,tz],intercoms:2,columns:posts.length,glazedBays,measured:false}};
})();

/* Reference-driven street details, not copied photo textures. */
const signedStores=(()=>{
 const done={};
 for(const [id,title,look,wood] of [['1074630676','Tiendanimal',[1714,2268],true]]){
  const row=D.b.find(b=>b[3]===id);if(!row)continue;
  const [q,h]=row,sum=q.reduce((r,[x,z],i)=>{const [a,b]=q[(i+1)%q.length];return r+x*b-z*a;},0),dir=Math.sign(sum)||1;
  const es=q.map((a,i)=>{const b=q[(i+1)%q.length],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);return {a,L,dx:dx/L,dz:dz/L,nx:dz/L*dir,nz:-dx/L*dir};});
  const score=e=>{const [x,z]=localPt(e,e.L*.5),dist=Math.max(2,Math.hypot(look[0]-x,look[1]-z));return e.L*.16+10*((look[0]-x)*e.nx+(look[1]-z)*e.nz)/dist;};
  const e=es.filter(a=>a.L>5).sort((a,b)=>score(b)-score(a))[0];
  const u=e.L*.50,[x,z]=localPt(e,u,.30),y=heightAt(x,z),W=wood?Math.min(e.L*.77,21.9):Math.min(e.L*.89,9.3),edge=wood?.46:.30;
  edgeBox(wood?0xa58661:0x495257,e,u,y+(wood?2.16:2.86),.196,W,wood?4.3:5.7,.32);
  if(wood)for(let i=0;i<34;i++){
   const k=u+W*(i+.50)/34-W/2;
   edgeBox(i%7===0?0x9b805f:i%3===0?0xb19068:0xad936d,e,k,y+2.18,.380,W/34-.026,4.23,.036);
  }
  for(const [v,w] of (wood?[[-W*.202,W*.43],[W*.218,W*.38]]:[[0,W-.20]])){
   edgeBox(0x546a6e,e,u+v,y+(wood?1.00:2.16),edge,w,wood?1.87:4.15,.095);
   for(let j=0;j<=4;j++)edgeBox(0x414a4c,e,u+v+w*(j/4-.5),y+(wood?1.00:2.16),edge+.057,.058,wood?1.93:4.21,.059);
   edgeBox(0x5c6769,e,u+v,y+(wood?1.94:2.73),edge+.055,w+.050,.087,.089);
  }
  edgeBox(0x454c4c,e,u,y+(wood?4.22:5.69),.65,W+.37,.19,1.30);
  sign(title,e,u,y+(wood?2.99:4.79),edge+.091,W*.9,wood?.89:.89,wood?'#86df43':'#f28852');
  done[id]={name:title,look:localPt(e,u,Math.min(17,W)),front:[x,z]};
 }
 return done;
})();

/* Los Artos / Mercadona César Manrique. Geometry uses the existing OSM outline,
   not a second store shell. The public façade reference is the listing photo
   (LoopNet 37764302 and Idealista cadastral 4174402VK5647S). */
const losArtosFacade=(()=>{
 const row=D.b.find(b=>b[3]==='456140257');if(!row)return null;
 const q=row[0];
 const dir=Math.sign(q.reduce((sum,[x,z],i)=>{const [a,b]=q[(i+1)%q.length];return sum+x*b-z*a;},0))||1;
 const facade=(a,b)=>{const L=projected(a,b),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;return {a,b,L,dx,dz,nx:dz*dir,nz:-dx*dir};};
 const e=facade(q[0],q[1]),side=facade(q[11],q[0]); // Frontage along the mapped service apron.
 const frontage=(e,u,n)=>{const [x,z]=localPt(e,u,n);return heightAt(x,z);};
 const clad=0xc8beaa,joint=0xa79d89,metal=0x5f615b,pier=0xa89b80,charcoal=0x464d4b;
 const ground=frontage(e,15,.20);
 const split=[{u:7.15,w:8.30,h:4.28,label:'LOS ARTOS'},{u:17.95,w:10.35,h:3.72,label:'MERCADONA'}];
 // Beige slab grid around the two separate photographed commercial openings.
 const low=ground-.22,upper=ground+6.05,span=28.65;
 edgeBox(clad,e,span/2,(upper+low)*.5,.075,span,upper-low,.21);
 for(let u=.2;u<span;u+=2.41){edgeBox(joint,e,u,(upper+low)*.5,.188,.021,upper-low,.024);}
 for(let y=low+.73;y<upper-.15;y+=.73)edgeBox(joint,e,span/2,y,.190,span,.012,.026);
 const returnGround=frontage(side,side.L*.5,.15);
 edgeBox(clad,side,side.L/2,returnGround+2.94,.085,side.L,6.17,.23);
 for(let y=returnGround+.52;y<returnGround+5.82;y+=.73)edgeBox(joint,side,side.L/2,y,.212,side.L,.012,.022);
 // Independently framed envelope; door panes are modelled, not a counted real pane survey.
 for(const [i,d] of split.entries()){
  const y=frontage(e,d.u,.22),w=d.w,h=d.h,n=.24;
  edgeBox(charcoal,e,d.u,y+h/2,n,w,h,.20);
  for(let k=0;k<6;k++){
   const off=d.u+w*((k+.5)/6-.5);
   edgeBox([0x4c6666,0x405655,0x506365][k%3],e,off,y+h*.47,n+.11,w/6-.063,h*.89,.047);
   edgeBox(metal,e,off-w/12,y+h*.48,n+.137,.036,h*.97,.044);
   edgeBox(0x82a1a0,e,off,y+h*.80,n+.138,w/6-.061,h*.15,.021);
  }
  edgeBox(metal,e,d.u,y+h*.627,n+.17,w,.074,.051);
  edgeBox(metal,e,d.u,y+.08,n+.169,w,.083,.101);
  for(const a of [-1,1]){
   edgeBox(pier,e,d.u+a*(w*.5+.057),y+h*.5,n+.067,.19,h+.14,.29);
   const v=d.u+a*.19;edgeBox(0xc0c0af,e,v,y+1.00,n+.177,.044,.40,.047);
  }
  const header=y+h+.32,back=i?0xe9e9d8:0xbdb6a2;
  edgeBox(back,e,d.u,header,n+.035,w+.20,.66,.29);
  sign(d.label,e,d.u,header,n+.190,w*.93,.64,i?'#006a36':'#353f3c');
  if(i){
   // Inner line of double glazing, shown dark behind the front door frames.
   edgeBox(0x344c47,e,d.u,y+1.24,n+.167,3.55,2.38,.016);
   for(const a of [-1,0,1])edgeBox(0xa6b1a3,e,d.u+a*1.72,y+1.23,n+.181,.032,2.38,.016);
   edgeBox(0xc0c2ae,e,d.u,y+2.42,n+.182,3.49,.051,.035);
  }
 }
 // Visual terrace trim above the glazed openings; occupies only the existing front façade.
 edgeBox(0xb9b09b,e,span/2,upper-.089,.202,span,.19,.33);
 edgeBox(0xa6a59a,e,span/2,upper-.239,.198,span,.058,.15);
 return {osmFootprint:'w456140257',osmStore:'n4524192288',street:'César Manrique 2',
  model:'frente exterior aproximado',observedOpenings:2,shop:localPt(e,split[1].u,.35),
  front:localPt(e,13.4,.2),view:localPt(e,11.8,14),bodyUnchanged:true};
})();

// Reference-driven commercial architecture (no photo textures).
// Decathlon: official address/store page and PNOA / OSM w170349647, main door n near [1583.42,2273.42].
// Leroy + Mediamarkt/Conforama: parquerivasfutura.com/el-parque/ public tenant plan;
// Sediasa: Sediasa + Ayuntamiento public exterior photos; w1074630664 is building, not site w978781920.
// Nike: official Nike Factory Store Madrid H2O exterior photo; polygon w365355704.
const rivasCommercial=(()=>{
 const defs={
  '170349647':{kind:'decathlon',name:'Decathlon Rivas',h:10.35},
  '100391878':{kind:'leroy',name:'Leroy Merlin',h:9.55},
  '100391870':{kind:'park',name:'Parque Comercial Rivas Futura',h:8.95},
  '1074630664':{kind:'factory',name:'Sediasa',h:11.05},
  '365355704':{kind:'nike',name:'Nike Factory Store',h:6.18},
 };
 const done={};
 const material={
  decathlon:[0x929e9d,0xaab4b1,0x657472],leroy:[0x909a96,0xa8afaa,0x666d64],
  park:[0x939d9c,0xaeb4ad,0x687473],factory:[0xc0c6c1,0xd3d5ca,0x869390],nike:[0x3c474b,0x626e71,0x424e53]
 };
 const v=(p,y)=>[p[0],y,p[1]];
 function surface(q,y,tone){
  const tri=T.ShapeUtils.triangulateShape(q.map(([x,z])=>new T.Vector2(x,z)),[]);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(tri.flatMap(vv=>vv.flatMap(i=>v(q[i],y))),3));g.computeVertexNormals();
  const mesh=new T.Mesh(g,mat(tone));mesh.receiveShadow=mesh.castShadow=true;scene.add(mesh);
 }
 function edgeList(q){
  const dir=Math.sign(q.reduce((s,[x,z],i)=>{const [u,v]=q[(i+1)%q.length];return s+x*v-z*u;},0))||1;
  return q.map((a,i)=>{const b=q[(i+1)%q.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;return {a,b,L,dx,dz,nx:dz*dir,nz:-dx*dir,i};});
 }
 function join(e,f){
  const a=e.a,b=f.b,L=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
  return {a,b,L,dx,dz,nx:Math.sign(e.nx*e.dz||1)*dz,nz:Math.sign(e.nz*e.dx||1)*dx};
 }
 function inPoly([x,z],q){
  let test=false;for(let i=0,j=q.length-1;i<q.length;j=i++){const [a,b]=q[i],[c,d]=q[j];if((b>z)!=(d>z)&&x<(c-a)*(z-b)/(d-b)+a)test=!test;}return test;
 }
 const midpoint=(e)=>localPt(e,e.L*.5);
 function roofLimits(q,e,ts,ns){
  return ts.every(t=>ns.every(n=>inPoly(localPt(e,t,n),q)));
 }
 function pane(e,u,y,n,w,h,color=0x516e75,door=false){
  edgeBox(0x9ca7a5,e,u,y,n,w+.14,h+.15,.14);
  edgeBox(color,e,u,y,n+.103,w,h,.082);
  const N=Math.max(2,Math.round(w/(door?1.13:1.75)));
  for(let i=0;i<=N;i++)edgeBox(0x4b5759,e,u+w*(i/N-.5),y,n+.16,.062,h+.06,.071);
  edgeBox(0x6f858b,e,u,y+h*.32,n+.165,w,.058,.061);
  if(door){
   edgeBox(0x95a3a2,e,u,y-.420,n+.188,Math.min(w*.74,1.66),.044,.045);
   edgeBox(0x96a8a6,e,u,y-.580,n+.180,w,.085,.043);
  }
 }
 function chute(q,e,u,yTop,w,n,dx){
  const [x,z]=localPt(e,u,n),angle=-Math.atan2(e.dz,e.dx);
  if(!roofLimits(q,e,[u-w*.502,u+w*.502],[n-dx*.506,n+dx*.506]))return;
  recordBox(0x899490,x,yTop+.19,z,w,.36,dx,angle);
  recordBox(0x536d78,x,yTop+.401,z,w-.19,.071,dx-.21,angle);
  for(let j=0;j<=5;j++)edgeBox(0xa3adaa,e,u+w*(j/5-.5),yTop+.43,n,.051,.041,dx-.095);
 }
 function shell(q,es,base,top,kind){
  const [wall,roof,baseC]=material[kind];
  for(const e of es){
   const f=Math.min(base-.53,heightAt(...e.a)-.22,heightAt(...e.b)-.22,heightAt(...midpoint(e))-.23);
   edgeBox(wall,e,e.L*.5,(top+f)*.5,-.103,e.L+.04,top-f,.23);
   edgeBox(baseC,e,e.L*.5,base+.43,.024,e.L,.85,.058);
   edgeBox(roof,e,e.L*.5,top-.10,.009,e.L+.075,.26,.23);
   for(let u=1.36;u<e.L-.3;u+=kind==='factory'?4.15:2.74)
    edgeBox(kind==='factory'?0x9ca9a6:kind==='nike'?0x4b5c5f:0x758380,e,u,base+(top-base)*.55,.026,.022,(top-base)*.83,.028);
  }
  surface(q,top-.09,roof);
 }
 function plate(e,u,y,w,h,tone,text,fg='#faf9ed'){
  edgeBox(tone,e,u,y,.185,w,h,.27);
  if(text)sign(text,e,u,y,.337,w*.93,h*.84,fg);
 }
 // Terrain-draped frontage strips replace grass only on actual public aprons.
 function apron(e,minU,maxU,depth,col,lift=.082,start=.19){
  const n=Math.max(2,Math.ceil((maxU-minU)/3)),m=Math.ceil(depth/2.5),p=[];
  const xyz=(i,j)=>{const a=localPt(e,minU+(maxU-minU)*i/n,start+depth*j/m);return v(a,heightAt(...a)+lift);};
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   const a=xyz(i,j),b=xyz(i+1,j),c=xyz(i+1,j+1),d=xyz(i,j+1);p.push(...a,...b,...c,...a,...c,...d);
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,mat(col));mesh.receiveShadow=true;scene.add(mesh);
 }
 function canopy(e,u,y,w,n=1.55,d=3.10){
  edgeBox(0x596668,e,u,y,n,w,.24,d);
  edgeBox(0xafb7b2,e,u,y-.092,n+d*.5,w,.13,.20);
  for(let i=0;i<=Math.max(1,Math.floor(w/9));i++){
   const j=Math.max(1,Math.floor(w/9)),k=u+(i/j-.5)*(w-.41),p=n+d*.5-.36,[x,z]=localPt(e,k,p);
   const pY=heightAt(x,z);
   if(y>pY+.4)edgeBox(0x768783,e,k,(pY+y)*.5,p,.19,y-pY,.19);
  }
 }
 function getLocal(e,u){const p=localPt(e,u,.12);return heightAt(...p);}
 for(const [id,d] of Object.entries(defs)){
  const row=D.b.find(b=>b[3]===id);if(!row)continue;
  const q=row[0],a=datumOf(q),base=a.cy,top=base+d.h,es=edgeList(q);
  blocks.push({q,l:a.l,r:a.r,t:a.t,b:a.b,kind:d.kind});
  shell(q,es,base,top,d.kind);
  let loc=null;
  if(d.kind==='decathlon'){
   // Mapped main entrance is the actual break q[3]. Stitch collinear eastern facade
   // across the store instead of hanging the sign on the side of another unit.
   const e=join(es[1],es[3]),doorQ=q[3];
   const u=(doorQ[0]-e.a[0])*e.dx+(doorQ[1]-e.a[1])*e.dz, g=getLocal(e,u);loc=localPt(e,u,21);
   for(const [i,t] of [2,3].entries()){
    const k=es[t];
    for(let n=0;n<Math.ceil(k.L/3.2);n++){
     const w=k.L/Math.ceil(k.L/3.2),u=w*(n+.5);
     edgeBox([0x9a5145,0xa35446,0x95584b,0xa8594d][(i+n)%4],k,u,g+4.3,.089,w-.019,8.05,.132);
    }
   }
   plate(e,u,g+7.61,18.3,3.05,0x1767ac,'DECATHLON');
   pane(e,u,g+1.79,.188,9.25,3.45,0x3b555e,true);
   pane(e,u-8.33,g+1.72,.182,5.64,3.31,0x486873);pane(e,u+8.29,g+1.72,.185,5.64,3.30,0x486873);
   canopy(e,u,g+4.00,21.8,1.23,2.52);
   apron(e,u-29,u+25,6.70,0xb7b6ac,.115);
   apron(e,u-29,u+25,.25,0x9c9b8e,.124,6.89);
   apron(e,u-29,u+25,5.75,0x5d6361,.074,7.15);
   for(let j=0;j<7;j++)apron(e,u-13+j*3.1,u-12.65+j*3.1,3.8,0xd1d4c6,.133,8.35);
   for(let n=0;n<7;n++)for(const r of [-14,-30,-49])chute(q,e,16+n*16,top,6.20,r,1.63);
  }else if(d.kind==='leroy'){
   const e=join(es[1],es[2]),u=e.L*.47,g=getLocal(e,u);loc=localPt(e,u,29);
   for(let i=0;i<5;i++){
    const u=e.L*(i+.50)/5;
    const ground=getLocal(e,u);
    edgeBox(0x54645d,e,u,ground+3.18,.084,e.L/5-.28,5.78,.13);
    pane(e,u,ground+1.79,.149,e.L/5-1.10,3.35,0x3d5a5a,i===2);
   }
   canopy(e,u,g+4.23,Math.min(96,e.L-3),1.75,3.55);
   apron(e,u-49,u+49,4.84,0xc0b9a7,.12);
   plate(e,u,g+6.90,31.0,3.34,0x2d8d69,'LEROY MERLIN');
   for(let n=0;n<6;n++)for(const r of [-12,-28,-46])chute(q,e,16+n*24,top,8.6,r,2.21);
  }else if(d.kind==='park'){
   // Anchored to MediaMarkt and Conforama POIs inside the shared north block;
   // these are the two storefronts facing the parking court, not on the road behind.
   const e=es[9];loc=localPt(e,e.L*.53,22);
   apron(e,.51,e.L-.44,5.45,0xb8b3a5,.122);
   for(const [t,name,paint] of [[.27,'Conforama',0x943236],[.74,'MediaMarkt',0x9e3434]]){
    const u=t*e.L,g=getLocal(e,u);
    pane(e,u,g+1.65,.13,e.L*.35,3.16,0x425b60,true);
    canopy(e,u,g+3.81,e.L*.39,1.48,3.13);
    plate(e,u,g+6.39,e.L*.33,2.74,paint,name);
   }
   for(const k of [10,11,12,13,14,15]){
    const f=es[k];
    for(let j=0;j<Math.ceil(f.L/13.8);j++){
     const N=Math.ceil(f.L/13.8),u=(j+.50)*f.L/N,yg=getLocal(f,u),w=f.L/N-1.16;
     if(w>2.65){
      pane(f,u,yg+1.82,.111,w,3.48,0x486369,j%2===0);
      plate(f,u,yg+4.34,w,1.38,[0x777e70,0x586b72,0x785458,0x475b62][(k+j)%4],null);
     }
    }
   }
   for(const [n,k,u,col,w] of [['adidas',11,14.4,0x333d41,9.84],['Ahorramás',15,11.3,0x2e7a70,11.25]]){
    const f=es[k],yg=getLocal(f,u);plate(f,u,yg+5.13,w,1.76,col,n);
   }
   for(let n=0;n<6;n++)for(const r of [-13,-26,-51])chute(q,e,8+n*13,top,7.5,r,1.72);
  }else if(d.kind==='factory'){
   const e=es[0],u=e.L*.55,g=getLocal(e,u);loc=localPt(e,u,26);
   // Continuous white insulated siding, green-sided office emphasis and a distinct
   // loading frontage. Roof panels are geometry, not an aerial image.
   plate(e,u,g+8.54,16.9,2.04,0xd0d5c9,'SEDIASA','#477456');
   apron(e,.3,e.L-.3,9.7,0xa6ada4,.105);
   for(let n=0;n<8;n++){
    const p=(n+.55)*e.L/8,bot=getLocal(e,p);
    edgeBox(0x445257,e,p,bot+1.86,.137,3.67,3.03,.22);
    edgeBox(0x61716d,e,p,bot+1.73,.272,3.07,2.78,.058);
    for(let i=0;i<5;i++)edgeBox(0x526561,e,p,bot+.60+.5*i,.308,3.06,.051,.035);
    edgeBox(0xb7b9af,e,p,bot+.22,.31,3.59,.18,.96);
    edgeBox(0x88948e,e,p,bot+3.55,.27,3.42,.19,.63);
   }
   const office=es[24],ou=office.L*.47,oy=getLocal(office,ou);
   edgeBox(0x537a5b,office,ou,oy+3.73,.086,office.L*.36,6.85,.17);
   pane(office,ou,oy+1.87,.22,office.L*.33,2.98,0x496a6d,true);
   pane(office,ou,oy+4.75,.22,office.L*.33,2.20,0x577581,false);
   const ang=-Math.atan2(e.dz,e.dx);
   for(let n=0;n<8;n++)for(let r=0;r<5;r++){
    const u=7.65+n*9.34,k=-12-r*12;
    if(!roofLimits(q,e,[u-4.1,u+4.1],[k-2.67,k+2.67]))continue;
    const [x,z]=localPt(e,u,k);
    recordBox(0x344c61,x,top+.137,z,8.05,.105,4.52,ang);
    for(let i=-1;i<=1;i++)edgeBox(0x68767f,e,u+i*2.0,top+.198,k,.044,.035,4.49);
   }
  }else{
   // Nike’s curved dark shell uses glazing along the public promenade only.
   // Replace the previous stock sign/facade for this one footprint.
   const look=[1661,2076];
   const selected=es.filter(e=>e.L>3).filter(e=>{
    const [x,z]=midpoint(e),N=(look[0]-x)*e.nx+(look[1]-z)*e.nz;
    return N/Math.hypot(x-look[0],z-look[1])>.28;
   });
   const e=selected.slice().sort((a,b)=>b.L-a.L)[0]||es[15],u=e.L*.50,g=getLocal(e,u);loc=localPt(e,u,18);
   for(const f of selected){
    const y=getLocal(f,f.L*.5);
    pane(f,f.L*.5,y+2.59,.109,f.L-.092,4.56,0x48616a,f===e);
    edgeBox(0x293a41,f,f.L*.5,y+4.68,.209,f.L-.06,.72,.24);
    edgeBox(0x586775,f,f.L*.5,y+5.52,.40,f.L+.07,.175,.84);
   }
   const cv=document.createElement('canvas');cv.width=684;cv.height=208;const cx=cv.getContext('2d');
   cx.fillStyle='#ff8055';cx.beginPath();cx.moveTo(36,102);cx.bezierCurveTo(8,157,49,185,99,174);cx.lineTo(646,23);
   cx.lineTo(145,133);cx.bezierCurveTo(69,147,58,125,36,102);cx.fill();
   mural(cv,e,u,g+4.72,.369,Math.min(e.L*.81,9.25),1.53);
  }
  done[id]={name:d.name,h:d.h,look:loc};
 }
 return done;
})();

/* CEIP La Escuela: OSM 32683502, public exterior only; no interior or copied photo. */
const schoolSite=(()=>{
 const site=[[-92.05,-120.12],[-104.99,-210.56],[-108.17,-216.72],[-112.1,-251.31],[-40.47,-272.91],[-31.62,-257.78],[-29.7,-254.5],[-20.83,-239.19],[-14.29,-224.29],[-12.29,-206.09],[-17.58,-188.41],[-32.27,-168.11],[-48.27,-143.02],[-58.67,-112.84]];
 const heights={'669089606':[9.8,'main'],'669089584':[5.95,'gym'],'669089598':[3.55,'low'],'669089602':[3.45,'low'],'669089607':[3.0,'utility'],'669089608':[3.35,'low'],'669089610':[3.0,'utility'],'669089600':[2.9,'cover'],'669089604':[2.85,'cover'],'669089609':[2.9,'cover']};
 const records=D.b.filter(b=>heights[b[3]]),layer=new Map();if(records.length<2)return null;
 function edge(a,b,n=1){const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1;return {a,b,L,dx:dx/L,dz:dz/L,nx:n*dz/L,nz:-n*dx/L};}
 function outline(q){const d=Math.sign(q.reduce((s,p,i)=>s+p[0]*q[(i+1)%q.length][1]-p[1]*q[(i+1)%q.length][0],0))||1;return q.map((a,i)=>edge(a,q[(i+1)%q.length],d));}
 const at=(p,h)=>[p[0],typeof h==='function'?h(p):h,p[1]];
 function tri(col,a,b,c){if(!layer.has(col))layer.set(col,[]);layer.get(col).push(...a,...b,...c);}
 function quad(col,a,b,c,d){tri(col,a,b,c);tri(col,a,c,d);}
 function flat(q,h,col){for(const [i,j,k] of T.ShapeUtils.triangulateShape(q.map(([x,z])=>new T.Vector2(x,z)),[]))tri(col,at(q[i],h),at(q[j],h),at(q[k],h));}
 function strip(a,b,w,col){const e=edge(a,b),off=(p,n)=>[p[0]+e.nx*n,p[1]+e.nz*n],q=[off(a,w/2),off(b,w/2),off(b,-w/2),off(a,-w/2)];flat(q,p=>heightAt(...p)+.068,col);}
 for(const [q,_,__,id] of records){
  const [h,type]=heights[id],es=outline(q),c=q.reduce((a,p)=>[a[0]+p[0]/q.length,a[1]+p[1]/q.length],[0,0]),y=heightAt(...c),roof=y+h;
  flat(q,roof,type==='gym'?0xadb4b0:type==='cover'?0x535550:0x9d998e);
  if(type==='cover'){
   for(const e of es){edgeBox(0x535550,e,e.L*.5,roof-.045,0,e.L+.03,.115,.11);if(e.L>5)for(const u of [.08,.52,.92]){
    const p=localPt(e,e.L*u,-.12),base=heightAt(...p),len=roof-base;edgeBox(0x6f776d,e,e.L*u,base+len*.5,-.12,.09,len,.09);
   }}continue;
  }
  for(const e of es){
   if(e.L<.17)continue;
   const A=at(e.a,p=>heightAt(...p)-.30),B=at(e.b,p=>heightAt(...p)-.30);
   quad(type==='gym'?0xbdb9ac:type==='low'?0xc2b09a:0xbf9a84,A,at(e.a,roof),at(e.b,roof),B);
   edgeBox(type==='gym'?0xa3a59b:0x535550,e,e.L*.5,roof-.09,.019,e.L+.10,.18,.23);
   if(type==='utility'||e.L<3||type==='gym')continue;
   const windows=Math.max(1,Math.floor(e.L/(type==='main'?3.12:3.58))),nFloors=type==='main'?3:1;
   for(let f=0;f<nFloors;f++){
    const wy=y+(type==='main'?1.66+2.72*f:1.75),width=Math.min(type==='main'?2.25:1.65,e.L/(windows+.28)*.78);
    if(type==='main')edgeBox(0xa59884,e,e.L*.5,wy-.69,.04,e.L,.13,.09);
    for(let i=0;i<windows;i++){
     const u=e.L*(i+.50)/windows;
     edgeBox(0x354c55,e,u,wy,.019,width,1.28,.074);
     edgeBox(i%4===0?0x70858a:0x5c757b,e,u,wy,.061,width-.10,1.16,.031);
     edgeBox(0xa3a59b,e,u,wy,.083,.045,1.14,.033);
     edgeBox(0xbdb9ac,e,u,wy-.68,.094,width+.12,.105,.15);
    }
   }
  }
  if(type==='gym'){
   // An original graphic in the site's color family, not a tracing of the public mural.
   for(const [ix,e] of [es[1],es[3]].entries()){
    if(!e)continue;
    const canvas=document.createElement('canvas');canvas.width=768;canvas.height=256;
    const g=canvas.getContext('2d');g.fillStyle=ix?'#c98655':'#f1ae72';g.fillRect(0,0,768,256);
    const shape=(c,p)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<p.length;i++)i?g.lineTo(...p[i]):g.moveTo(...p[i]);g.closePath();g.fill();};
    shape('#50786d',[[0,163],[181,101],[384,147],[606,84],[768,114],[768,256],[0,256]]);
    shape('#eac764',[[0,35],[201,72],[399,2],[522,21],[340,110],[84,98],[0,111]]);
    shape('#d26870',[[0,192],[161,155],[366,198],[526,172],[768,216],[768,256],[0,256]]);
    const bx=ix?287:495,by=ix?124:118,r=ix?42:68;
    g.fillStyle='#be5545';g.strokeStyle='#654839';g.lineWidth=7;g.beginPath();g.arc(bx,by,r,0,Math.PI*2);g.fill();g.stroke();
    g.beginPath();g.moveTo(bx-r+6,by);g.lineTo(bx+r-6,by);g.moveTo(bx,by-r+6);g.lineTo(bx,by+r-6);g.stroke();
    mural(canvas,e,e.L*.50,y+2.88,.035,e.L*.975,5.19);
   }
  }
 }
 const courts=[[[ -95.66,-195.63],[-46,-196.24],[-45.70,-154.01],[-95.50,-153.56]],[[-46,-195.61],[-31.28,-195.70],[-31.31,-176.99],[-45.87,-176.87]]];
 for(const [index,[a,b,c,d]] of courts.entries()){
  const l=(a,b,t)=>[mixR(a[0],b[0],t),mixR(a[1],b[1],t)],p=(u,v)=>l(l(a,b,u),l(d,c,u),v);
  for(let i=0;i<8;i++)for(let j=0;j<8;j++)flat([p(i/8,j/8),p((i+1)/8,j/8),p((i+1)/8,(j+1)/8),p(i/8,(j+1)/8)],k=>heightAt(...k)+.043,index?0x78949a:0x688791);
  for(const u of [.055,.50,.945])strip(p(u,.08),p(u,.92),.10,0xd9d3be);
  for(const v of [.08,.50,.92])strip(p(.055,v),p(.945,v),.10,0xd9d3be);
 }
 const per=outline(site),gate=per[5];
 for(const e of per){
  if(e.L<.3)continue;
  const n=Math.max(1,Math.ceil(e.L/2.5));
  for(let j=0;j<n;j++){
   const u=(j+.5)*e.L/n,p=localPt(e,u,.015),y=heightAt(...p),len=e.L/n;
   edgeBox(0xbdb9ac,e,u,y+.21,-.018,len+.03,.49,.30);
   for(const k of [.48,1.56])edgeBox(0x64726c,e,u,y+k,-.015,len,.069,.056);
   for(let i=0;i<4;i++){const a=u+len*(i/4-.39),q=localPt(e,a,0);edgeBox(0x64726c,e,a,heightAt(...q)+.88,-.018,i===0?.080:.029,1.77,.058);}
  }
 }
 const pos=localPt(gate,gate.L*.50,.06),y=heightAt(...pos);
 sign('CEIP LA ESCUELA',gate,gate.L*.50,y+1.49,.074,2.7,.39,'#ece8db','#34443e');
 blocks.push({q:site,l:-112.1,r:-12.29,t:-272.91,b:-112.84});
 for(const [c,vertices] of layer)if(vertices.length)vertexMesh(vertices,3,[['position',3,0]],mat(c));
 return {visit:[-24.65,-259.18],look:[-49.2,-246.64],muralVisit:[-48.10,-139.2],muralLook:[-54.5,-136.9],surfaceOnly:true,wayId:'32683502'};
})();

/* Standalone McDonald's volume and terrace; profile from user reference + mapped footprint. */
const mcStreet=(()=>{
 const b=D.b.find(b=>b[2]==='mcd'),feature=featured.mcd;if(!b||!feature)return null;
 const q=b[0],E=(a,b,n)=>{const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);return {a,b,L,dx:dx/L,dz:dz/L,nx:n*dz/L,nz:-n*dx/L};};
 const w=Math.sign(q.reduce((s,p,i)=>s+p[0]*q[(i+1)%q.length][1]-p[1]*q[(i+1)%q.length][0],0));
 const es=q.map((p,i)=>E(p,q[(i+1)%q.length],w));
 const y=feature.cy, green=0x456353,metal=0x495458,dark=0x41494b,glass=0x557174;
 for(const [i,e] of es.entries()){
  const u=e.L*.50, W=e.L-.055;
  const vv=(j,h,n,w,hh,d,c)=>edgeBox(c,e,j,y+h,n,w,hh,d);
  vv(u,3.39,.075,W,.95,.22,green);
  vv(u,2.93,.19,W,.18,.26,0x798575);
  vv(u,3.99,.10,W,.17,.23,green);
  if(e.L>15){vv(u,1.52,.16,W-.26,2.51,.19,glass);
   for(let j=0;j<=10;j++){const at=.27+j*W*.095;vv(at,1.49,.28,.072,2.58,.075,dark);}
   vv(u,.95,.28,W-.19,.06,.065,metal);
  }else{
   vv(u,1.58,.154,W-.14,2.65,.17,i===0?0x8c644a:metal);
   if(i===2){vv(u,1.41,.295,4.92,2.45,.10,glass);vv(u,1.45,.36,.078,2.35,.116,dark);}
  }
  if(i===2){sign("McDonald’s",e,u,y+3.45,.224,W*.82,.66,'#eed261');}
  if(i===1){sign("McDonald’s",e,W*.71,y+3.52,.225,W*.47,.65,'#efca6b');}
 }
 // Service box and separate white terrace cover. Local placements inferred from aerial views.
 const patio=es[1],J=patio.L*.43;
 edgeBox(0xa27b58,patio,J,y+.025,4.04,13.50,.105,7.50);
 edgeBox(0xe4ddc9,patio,J-1.6,y+2.67,4.51,7.75,.15,4.51);
 for(const u of [J-5.01,J+1.85])for(const v of [2.4,6.6])edgeBox(0x8c9088,patio,u,y+1.37,v,.102,2.62,.105);
 for(let i=0;i<5;i++){
  const u=J+i*.94-3.8,n= i%2?3.35:5.72;
  edgeBox(0xa09a85,patio,u,y+.73,n,.72,.079,.72);
  edgeBox(0x62615b,patio,u,y+.34,n,.073,.68,.076);
  for(const l of [-1,1])edgeBox(0x9b7855,patio,u+l*.49,y+.37,n,.29,.070,.40);
 }
 for(const [x,z,r] of [[-226.8,137.9,.85],[-223.6,140.8,.73],[-221.6,143.4,.75]])recordBox(0x9c9b8c,x,y+4.19,z,r*1.51,.43,r*1.22,-.72);
 return true;
})();

/* Exterior only, original modeled representation. OSM w1488822152/194707932/
1488822153/194707914 and municipal page, with the dry pond in the comparison. */
const bellavistaSite=(()=>{
 const K=D.bella;if(!K||!K.spiral||!K.pond||!K.bridge)return null;
 const {spiral,pond,bank,bridge}=K,view=[1711.76,-.12],pondMid=[1656.7,61.3],parts=new Map();
 const world=(p,d=0)=>[p[0],heightAt(...p)+d,p[1]],M=(p,y)=>[p[0],y,p[1]];
 const lerp=(a,b,t)=>[mixR(a[0],b[0],t),mixR(a[1],b[1],t)];
 const move=(p,o,d)=>{const r=Math.hypot(p[0]-o[0],p[1]-o[1])||1;return [p[0]+(p[0]-o[0])*d/r,p[1]+(p[1]-o[1])*d/r];};
 function E(a,b){const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1;return {a,b,L,dx:dx/L,dz:dz/L,nx:dz/L,nz:-dx/L};}
 function seg(q,max){let P=[q[0]];for(let i=1;i<q.length;i++){const a=q[i-1],b=q[i],n=Math.max(1,Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/max));for(let j=1;j<=n;j++)P.push(lerp(a,b,j/n));}return P;}
 function tri(c,a,b,d){if(!parts.has(c))parts.set(c,[]);parts.get(c).push(...a,...b,...d);}
 function quad(c,a,b,d,e){tri(c,a,b,d);tri(c,a,d,e);}
 function tess(a,b,d,c,lift,n){if(!n){tri(c,world(a,lift),world(b,lift),world(d,lift));return;}const ab=lerp(a,b,.5),ad=lerp(a,d,.5),bd=lerp(b,d,.5);for(const q of [[a,ab,ad],[ab,b,bd],[ad,bd,d],[ab,bd,ad]])tess(...q,c,lift,n-1);}
 function flat(q,c,d,n){for(const [i,j,k] of T.ShapeUtils.triangulateShape(q.map(([x,z])=>new T.Vector2(x,z)),[]))tess(q[i],q[j],q[k],c,d,n);}
 function ribbon(q,w,c){const P=seg(q,1.9);for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],e=E(a,b),off=(p,r)=>[p[0]+e.nx*r,p[1]+e.nz*r];quad(c,...[off(a,-w/2),off(b,-w/2),off(b,w/2),off(a,w/2)].map(p=>world(p,.10)));}}
 // The two visible rings are genuine volumes, not a tracing on the same heightfield.
 for(const i of [0,1]){
  const T=(i===0?zigurat.top:zigurat.mid),B=(i===0?zigurat.mid:zigurat.foot);
  for(let j=0;j<108;j++){
   const a=j*Math.PI/54,b=(j+1)*Math.PI/54,g=(zigurat.gate(i,a)+zigurat.gate(i,b))*.50;
   const A=zigurat.pt(zigurat.radius(i,a)+.06,a),D=zigurat.pt(zigurat.radius(i,b)+.06,b);
   const landA=heightAt(...zigurat.pt(zigurat.radius(i,a)+1.4,a)),landD=heightAt(...zigurat.pt(zigurat.radius(i,b)+1.4,b));
   const TA=T+.035,TD=T+.035;
   if(g<.41){
    const c=j%3===0?0x8c4d48:0x9a544e;
    quad(c,M(A,Math.min(landA-.12,B)),M(D,Math.min(landD-.12,B)),M(D,TD),M(A,TA));
    const Z=E(A,D);edgeBox(0x673c39,Z,Z.L*.5,(B+T)*.50,.022,.035,T-B,.056);
    quad(0xd0beb0,M(A,TA),M(D,TD),M(zigurat.pt(zigurat.radius(i,b)-.27,b),TD),M(zigurat.pt(zigurat.radius(i,a)-.27,a),TA));
   }
  }
 }
 const cap=Array.from({length:72},(_,i)=>{const a=i*Math.PI/36;return zigurat.pt(zigurat.radius(0,a)-.18,a);});
 flat(cap,0xcabda8,.034,3);
 for(let i=0;i<96;i++){
  const a=i*Math.PI/48,b=(i+1)*Math.PI/48,Oa=zigurat.pt(zigurat.radius(1,a)-.09,a),Ob=zigurat.pt(zigurat.radius(1,b)-.09,b),Ia=zigurat.pt(zigurat.radius(0,a)+1.78,a),Ib=zigurat.pt(zigurat.radius(0,b)+1.78,b);
  quad(0xc9baa4,world(Oa,.049),world(Ob,.049),world(Ib,.049),world(Ia,.049));
 }
 const rim=seg([...pond,pond[0]],2.25),inset=p=>move(p,pondMid,-1.67),edgeOut=p=>move(p,pondMid,.43);
 flat(pond.map(inset),0xc9baa1,.23,5);
 for(let i=1;i<rim.length;i++){
  const a=rim[i-1],b=rim[i];quad(0xddd8c6,world(edgeOut(a),.30),world(edgeOut(b),.30),world(inset(b),.245),world(inset(a),.245));
 }
 const bridgeA=bridge[0],bridgeB=bridge.at(-1),e=E(bridgeA,bridgeB);
 if(bank?.length){
  const chain=seg(bank,1.9);for(let i=1;i<chain.length;i++){
   const a=chain[i-1],b=chain[i],e=E(a,b),y=heightAt(...lerp(a,b,.5));
   quad(0x82725f,world(a,-.88),world(b,-.88),world(b,.34),world(a,.34));
   for(const f of [.15,.40,.65,.90])edgeBox(i%3?0x937557:0x7f664f,e,e.L*f,y-.23,0,e.L*.22,1.26,.105);
  }
 }
 ribbon([[1606.9,-29.81],[1607.83,-17.01],[1614.2,.25],[1621.94,13.43],[1631.04,22.07],[1640.77,28.27],[1645.94,30],bridgeA],2.65,0xc0ad8e);
 ribbon([bridgeB,[1687.03,48.66],[1693.84,63.41],[1708.4,68.85],[1729.33,70.22],[1746.69,67.65]],2.65,0xc0ad8e);

 const A=heightAt(...bridgeA),B=heightAt(...bridgeB);
 function bpt(u,w,h){const p=localPt(e,u,w);return M(p,(bellaBridge?bellaBridge.height(u/e.L):heightAt(...p)*.18+mixR(A,B,u/e.L)*.82+.19)+h);}
 for(let i=0;i<60;i++){
  const u=e.L*i/60,v=e.L*(i+1)/60,w=1.325;
  for(let k=0;k<6;k++){const a=mixR(-w,w,k/6),b=mixR(-w,w,(k+1)/6);
   quad(Math.floor(i/3)%2?0xa9a294:0xb1aba0,bpt(u,a,0),bpt(v,a,0),bpt(v,b,0),bpt(u,b,0));}
  for(const s of [-w,w]){
   quad(0x989d90,bpt(u,s,-.17),bpt(v,s,-.17),bpt(v,s,.03),bpt(u,s,.03));
   quad(0x646864,bpt(u,s,.90),bpt(v,s,.90),bpt(v,s,.967),bpt(u,s,.967));
   if(i%3===0)edgeBox(0x646864,e,u,bpt(u,s,.51)[1],s,.066,.98,.066);
  }
 }
 const treeCoords=(D.bella?.trees??[]).filter(([x,z])=>Math.hypot(x-view[0],z-view[1])>9.6&&!fundInside(x,z,pond));
 if(treeCoords.length){
  const treeObj=new T.Object3D(),v=new T.Color(),cap=new T.IcosahedronGeometry(1,2),stem=new T.CylinderGeometry(.075,.12,1,7);
  const trees=new T.InstancedMesh(cap,mat(0xffffff),treeCoords.length*5),trunks=new T.InstancedMesh(stem,mat(0x70644d),treeCoords.length);
  const palettes=[0x3f593c,0x4c6037,0x536d46,0x586840,0x637b50];
  for(const [i,[x,z,r]] of treeCoords.entries()){
   const seed=hashF(x*2.7+z*8.21),pine=seed>.56&&seed<.69,thin=seed>.91;
   const h=pine?r*1.52+2.30:thin?Math.max(3,r*2.40):r*1.08+1.79,base=heightAt(x,z);
   treeObj.position.set(x,base+h*.38,z);treeObj.scale.set(.6+r*.24,h*.78,.6+r*.24);treeObj.rotation.set(0,0,0);treeObj.updateMatrix();trunks.setMatrixAt(i,treeObj.matrix);
   for(let j=0;j<5;j++){
    const a=seed*6.28+j*2.4,s=j===0?.12:.49;
    treeObj.position.set(x+Math.sin(a)*r*(thin?.19:s),base+h*(thin?.36+j*.14:pine?.91:.68+.077*j),z+Math.cos(a)*r*(thin?.15:s));
    treeObj.scale.set(thin?r*.30:r*.64,thin?h*.23:pine?r*.35:r*.60,thin?r*.29:r*.61);treeObj.rotation.set(0,a,0);treeObj.updateMatrix();
    trees.setMatrixAt(i*5+j,treeObj.matrix);trees.setColorAt(i*5+j,v.setHex(palettes[(i+j)%palettes.length]));
   }
  }
  trunks.castShadow=true;trees.castShadow=true;trees.receiveShadow=true;scene.add(trunks,trees);
 }
 for(const [color,v] of parts)if(v.length)vertexMesh(v,3,[['position',3,0]],mat(color));
 return {treeCount:treeCoords.length,visit:[1626,96.2],look:[1681,33],lookout:view,lookoutLook:pondMid,pond,bridge:[bridgeA,bridgeB],publicExterior:true,wayId:'32683178'};
})();

/* Original underground interior, loosely reconstructed; no exact stalls/doors are claimed. */
const parkingMesh=(()=>{
 const A=[],lines=[],V=[],C=[],Tops=[],arrows=[];
 const outline=(s,v,h)=>{const a=parking.sample(s);return [a.x-a.dz*v,parking.floor(s)+h,a.z+a.dx*v];}
 const quad=(arr,a,b,c,d)=>arr.push(...a,...b,...c,...a,...c,...d);
 const westWallTop=(p,s)=>p[1]+(Math.max(p[1]+.31,heightAt(p[0],p[2])+.19)-p[1])*smoothN((s-parking.westApron)/3.0);
 const C1=0x9e9c94,stations=parking.stations;
 for(let i=1;i<stations.length;i++){
  const s=stations[i-1],t=stations[i];
  const throat=parking.total-parking.throat;
  if(s>=throat)break;
  if(t<=parking.westApron)continue;
  const w=parking.width(s)*.5,d=parking.width(t)*.5;
  quad(A,outline(s,-w-.13,0),outline(t,-d-.13,0),outline(t,d+.13,0),outline(s,w+.13,0));
  const inside=s>=parking.west-.20&&t<=parking.east+.7;
  for(const k of [-1,1]){
   const a=outline(s,k*w,0),b=outline(t,k*d,0),A=inside?outline(s,k*w,3.35):[a[0],(s<parking.west?westWallTop(a,s):Math.max(a[1]+.31,heightAt(a[0],a[2])+.19)),a[2]],
    B=inside?outline(t,k*d,3.35):[b[0],(t<parking.west?westWallTop(b,t):Math.max(b[1]+.31,heightAt(b[0],b[2])+.19)),b[2]];
   const fork=parking.legs.branch.near((a[0]+b[0])/2,(a[2]+b[2])/2);
   if(parking.civicExit&&fork.s>1&&fork.s<28&&fork.d<parking.legs.branch.width(fork.s)/2+.16)continue;
   quad(V,a,b,B,A);
   quad(Tops,A,B,[B[0],B[1]-.20,B[2]],[A[0],A[1]-.20,A[2]]);
   const h=Math.min(s>parking.west+18&&s<parking.east-18?3.47:parking.width(s)*.5-.45,parking.width(s)*.5-.31)*k;
   quad(lines,outline(s,h-.055,.028),outline(t,h-.055,.028),outline(t,h+.055,.028),outline(s,h+.055,.028));
  }
  if(inside)quad(C,outline(s,-w,3.35),outline(t,-d,3.35),outline(t,d,3.35),outline(s,w,3.35));
 }
 for(let s=parking.west+38;s<parking.east-33;s+=2.68)for(const k of [-1,1]){
  const n=parking.width(s)*.5;if(n<7.0)continue;
  quad(lines,outline(s-.045,k*3.59,.04),outline(s+.045,k*3.59,.04),
    outline(s+.045,k*(n-.38),.04),outline(s-.045,k*(n-.38),.04));
 }
 function mesh(arr,c){if(!arr.length)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(arr,3));g.computeVertexNormals();
  const o=new T.Mesh(g,mat(c));o.receiveShadow=true;scene.add(o);}
 const branch=parking.legs.branch;
 const bp=(s,v,h=0)=>{const a=branch.sample(s);return [a.x-a.dz*v,branch.floor(s)+h,a.z+a.dx*v];};
 if(parking.civicExit)for(let i=1;i<parking.branchStations.length;i++){
  const s=parking.branchStations[i-1],t=parking.branchStations[i],w=branch.width(s)*.5,v=branch.width(t)*.5,mid=(s+t)*.5;
  const a0=branch.sample(mid),base=parkingBase.near(a0.x,a0.z),inBase=base.d<parkingBase.width(base.s)*.5-.22;
  quad(A,bp(s,-w-.13,-.012),bp(t,-v-.13,-.012),bp(t,v+.13,-.012),bp(s,w+.13,-.012));
  const indoor=mid<branch.portal+.34;
  for(const k of [-1,1]){
   const a=bp(s,k*w),b=bp(t,k*v),near=parkingBase.near((a[0]+b[0])/2,(a[2]+b[2])/2);
   if(s<28&&near.d<parkingBase.width(near.s)*.5-.10)continue;
   const c=indoor?bp(t,k*v,3.35):[b[0],Math.max(b[1]+.31,heightAt(b[0],b[2])+.19),b[2]],d=indoor?bp(s,k*w,3.35):[a[0],Math.max(a[1]+.31,heightAt(a[0],a[2])+.19),a[2]];
   quad(V,a,b,c,d);quad(Tops,d,c,[c[0],c[1]-.20,c[2]],[d[0],d[1]-.20,d[2]]);
   const m=k*(w-.29);quad(lines,bp(s,m-.055,.027),bp(t,m-.055,.027),bp(t,m+.055,.027),bp(s,m+.055,.027));
  }
  if(indoor&&!inBase)quad(C,bp(s,-w,3.35),bp(t,-v,3.35),bp(t,v,3.35),bp(s,w,3.35));
 }
 // The first and last metres share the existing street; no slab overlaps it.
 // Opposing directional markings tie each lane to the correct access.
 function oneArrow(s,side,dir){
  const v=side*1.52;
  quad(lines,outline(s-.60,v-.068,.031),outline(s+.60,v-.068,.031),outline(s+.60,v+.068,.031),outline(s-.60,v+.068,.031));
  const lead=s+dir*.92,base=s+dir*.32;
  const a=outline(base,v-.31,.031),b=outline(base,v+.31,.031),c=outline(lead,v,.031);lines.push(...a,...b,...c);
 }
 oneArrow(parking.total-9,-1,-1);oneArrow(parking.total-9,1,1);
 if(parking.civicExit){
  const s=branch.total,q=branch.sample(s),r=branch.width(s)*.5;
  const p=(j,v)=>{const x=q.x+q.dx*j-q.dz*v,z=q.z+q.dz*j+q.dx*v,t=Math.min(1,j/2.5);
   return [x,branch.floor(s)*(1-t)+(heightAt(x,z)+.034)*t+.014,z];};
  for(let j=0;j<2.5;j+=.5)quad(A,p(j,-r),p(j+.5,-r),p(j+.5,r),p(j,r));
 }
 // The west pedestrian crossing is on the asphalt, not on the removed terrain plane.
 for(let v=-2.25;v<2.25;v+=.56)
  quad(lines,outline(12.6,v,.032),outline(14.98,v,.032),outline(14.98,Math.min(2.28,v+.29),.032),outline(12.6,Math.min(2.28,v+.29),.032));
 for(let s=parking.east-5;s<parking.total-parking.throat;s+=2.9){const t=Math.min(s+1.5,parking.total-parking.throat);if(t>s)quad(lines,outline(s,-.056,.032),outline(t,-.056,.032),outline(t,.056,.032),outline(s,.056,.032));}
 // The exposed east mouth shares the street asphalt tone. Blend it into
 // the older parking surface along the ramp, without changing collision.
 const surface=new T.BufferGeometry(), tones=[],oldAsphalt=new T.Color(0x848582),streetAsphalt=new T.Color(0x555b64),tone=new T.Color();
 surface.setAttribute('position',new T.Float32BufferAttribute(A,3));
 for(let i=0;i<A.length;i+=3){
  const [x,z]=[A[i],A[i+2]];
  const near=x>128&&z<-37?parkingBase.near(x,z):null;
  const west=x<-37&&z>-59&&z<-31?parkingBase.near(x,z):null;
  const f=near?smoothN(clampN((near.s-parkingBase.total+13)/9,0,1)):west?1-smoothN(clampN((west.s-parkingBase.west+2)/8,0,1)):0;
  tone.copy(oldAsphalt).lerp(streetAsphalt,f);tones.push(tone.r,tone.g,tone.b);
 }
 surface.setAttribute('color',new T.Float32BufferAttribute(tones,3));surface.computeVertexNormals();
 const rampMaterial=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.89,side:T.DoubleSide});
 rampMaterial.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec2 apronPosition;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\napronPosition=position.xz;');
  shader.fragmentShader='varying vec2 apronPosition;\nfloat apronGrain(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }\n'+shader.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
    float aa=1.-smoothstep(.2,.8,max(length(dFdx(apronPosition))*16.,length(dFdy(apronPosition))*16.));
    float gr=mix(apronGrain(floor(apronPosition*26.)),apronGrain(floor(apronPosition*115.)),.33)-.5;
    float shade=sin(apronPosition.x*.083+apronPosition.y*.029)*sin(apronPosition.y*.104-apronPosition.x*.032);
    diffuseColor.rgb*=1.+aa*gr*.35+.032*shade;`);
 };
 const pavement=new T.Mesh(surface,rampMaterial);pavement.name='Rivas Centro · rampas';
 pavement.receiveShadow=true;scene.add(pavement);
 mesh(lines,0xe5ddd0);mesh(V,C1);mesh(C,0xa0a09b);mesh(Tops,0x707575);
 const bright=new T.MeshStandardMaterial({color:0xf0f6ff,roughness:.58,emissive:0xecf5fd,emissiveIntensity:1.04});
 function box(c,xyz,X,Y,Z){const o=new T.Mesh(new T.BoxGeometry(X,Y,Z),typeof c==='number'?mat(c):c);o.position.set(...xyz);o.receiveShadow=true;scene.add(o);return o;}
 if(parking.civicExit)for(let s=15;s<branch.portal-2;s+=7.6){const a=branch.sample(s),o=box(bright,bp(s,0,3.14),2.0,.13,.23);o.rotation.y=Math.atan2(-a.dz,a.dx);}
 for(let s=parking.west+8;s<parking.east-6;s+=7.6){
  const a=parking.sample(s),p=outline(s,0,3.14),x=box(bright,p,2.0,.13,.23);x.rotation.y=Math.atan2(-a.dz,a.dx);
  const w=parking.width(s);if(w>12&&Math.floor(s/7.6)%2===0)for(const k of [-1,1]){
   const t=outline(s,k*(w*.5-.38),1.62);box(0xb2b1a3,t,.42,3.23,.42);box(0xb7a04d,[t[0],t[1]-.77,t[2]],.445,.59,.445);
  }
  for(const k of [1,-1]){
   const y=parking.floor(s)+1.4,w=parking.width(s)*.5-.04,p=outline(s,k*w,0),q=parking.sample(s-1.1),f=parking.sample(s+1.1),L=Math.hypot(f.x-q.x,f.z-q.z)||1;
   const e={a:[p[0],p[2]],L:2.2,dx:(f.x-q.x)/L,dz:(f.z-q.z)/L,nx:k*a.dz,nz:-k*a.dx};
   if(Math.floor(s/7.6)%3===0)sign('P  −1',e,0,y,.10,1.53,.39,'#eee9d9','#3a6482');
  }
 }
 for(const [s,name] of [[parking.west+.32,'P · RIVAS CENTRO'],[parking.east-.5,'← ENTRADA   |   SALIDA →']]){
  const f=parking.sample(s),p=outline(s,0,3.15);
  const e={a:[p[0],p[2]],L:3,dx:-f.dz,dz:f.dx,nx:-f.dx,nz:-f.dz};
  sign(name,e,0,p[1]-.07,.095,3.9,.45,'#f1f0e6','#365064');
 }
 return {length:parking.total+(parking.civicExit?branch.total:0),approximate:true};
})();

/* The retaining walls, ground aperture and walkable steps use a shared courtyard profile. */
const mallPatioMesh=(()=>{
 const c=mallCourtyard,{U0,U1,V0,V1,stairWidth,stairStart,stairEnd,n,topY,lowY}=c;
 const A=[],V=[],P=[],E=[],J=[],St=[];
 const xyz=(u,v,y)=>{const [x,z]=c.point(u,v);return [x,y,z];};
 const rim=(u,v)=>heightAt(...c.point(u,v))+.05;
 const quad=(ar,a,b,c,d)=>ar.push(...a,...b,...c,...a,...c,...d);
 const box=(ar,a,b,l,h,y)=>quad(ar,xyz(a,l,y),xyz(b,l,y),xyz(b,h,y),xyz(a,h,y));
 box(A,U0,U1,V0,V1,lowY);
 for(let i=0;i<n;i++){
  const t=stairStart-(stairStart-stairEnd)*i/n,u=stairStart-(stairStart-stairEnd)*(i+1)/n,y=topY-(topY-lowY)*(i+1)/n;
  const prev=i?topY-(topY-lowY)*i/n:topY;
  box(St,U0,U0+stairWidth,u,t,y);
  quad(V,xyz(U0,t,y),xyz(U0+stairWidth,t,y),xyz(U0+stairWidth,t,prev),xyz(U0,t,prev));
  box(E,U0+.10,U0+stairWidth-.05,t-.060,t-.002,y+.012);
  quad(V,xyz(U0+stairWidth,u,lowY),xyz(U0+stairWidth,t,lowY),xyz(U0+stairWidth,t,y),xyz(U0+stairWidth,u,y));
 }
 const railSegments=[[U0,V0,U1,V0],[U1,V0,U1,V1],[U1,V1,U0+stairWidth,V1],[U0,V1,U0,V0]];
 for(const [u,v,s,t] of railSegments){
  const count=Math.ceil(Math.hypot(u-s,v-t)/.86);
  for(let i=0;i<count;i++){
   const k=i/count,l=(i+1)/count,a=u+(s-u)*k,b=v+(t-v)*k,x=u+(s-u)*l,z=v+(t-v)*l;
   const y0=rim(a,b),y1=rim(x,z);
   quad(V,xyz(a,b,lowY-.042),xyz(x,z,lowY-.042),xyz(x,z,y1),xyz(a,b,y0));
   quad(P,xyz(a,b,y0),xyz(x,z,y1),xyz(x,z,y1+.15),xyz(a,b,y0+.15));
   for(const e of [.22,.88])quad(J,xyz(a,b,y0+e),xyz(x,z,y1+e),xyz(x,z,y1+e+.040),xyz(a,b,y0+e+.04));
   const ar=xyz(a,b,y0+.1),br=xyz(a,b,y0+.94),pos=new T.Mesh(new T.BoxGeometry(.046,br[1]-ar[1],.046),mat(0x555d5d));pos.position.set(ar[0],(ar[1]+br[1])*.5,ar[2]);scene.add(pos);
  }
 }
 function mesh(ar,col){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(ar,3));g.computeVertexNormals();const m=new T.Mesh(g,mat(col));m.receiveShadow=true;scene.add(m);}
 mesh(A,0xa5aaa0);mesh(V,0x69787f);mesh(P,0xc0c1ad);mesh(St,0xacaa9b);mesh(E,0x696e68);mesh(J,0x5d686a);
 return {width:U1-U0,length:V1-V0,depth:topY-lowY,steps:n};
})();

for(const [color,arr] of extras){
 const m=new T.InstancedMesh(new T.BoxGeometry(1,1,1),mat(color),arr.length), o=new T.Object3D();
 arr.forEach(([x,y,z,w,h,d,a],i)=>{
  o.position.set(x,y,z);o.rotation.set(0,a,0);o.scale.set(w,h,d);o.updateMatrix();m.setMatrixAt(i,o.matrix);
 });
 m.castShadow=true;m.receiveShadow=true;scene.add(m);
}

for (const q of outerBridges.colliders) blocks.push({ ...datumOf(q), q, kind: 'bridgePier' });
/* Lightweight measured OSM footprints. Heights without applicable OSM attributes are estimates. */
const expansionBuildings=(()=>{
 // CV-B01: repeated modules of the same Regenta block; the elbow and
 // short cap are not regular modules. Retain the survey polygon per piece.
 const regentaCandidates=new Set(['594718511','594718512','594718513','594718514','594718515']);
 const regentaFamily={accepted:[],excluded:[]};
 // CV-B02: two offset-end modules at the west side of Regenta. Short cap,
 // crossbar and irregular corner are not repeats of this footprint.
 const westRegentaCandidates=new Set(['594718516','594718518','594718519','594718520','594718521']);
 const westRegentaFamily={accepted:[],excluded:[]};
 const regentaArea=q=>Math.abs(q.reduce((a,[x,z],i)=>{
  const [u,v]=q[(i+1)%q.length];return a+x*v-z*u;
 },0))/2;
 const tiles=new Map(),palettes={
  apartments:[0xb3917c,0xa96e58,0xb57d64,0xc0ad95,0xbba599,0xad8171],
  house:[0xd0b79e,0xc49679,0xd3c4ae,0xc69580,0xc3ac91,0xcca57b],
  institution:[0xb09e8b,0xadaea6],shed:[0xa0a5a1,0x969b98],shops:[0xacaead,0xc3b9a2],canopy:[0xb0aaa2]
 };
 const wall=new T.MeshStandardMaterial({vertexColors:true,roughness:.89,side:T.DoubleSide});
 const roof=new T.MeshStandardMaterial({vertexColors:true,roughness:.98,side:T.DoubleSide});
 wall.onBeforeCompile=shader=>{
  shader.vertexShader='attribute vec3 facade; varying vec3 vLocal;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLocal=facade;');
  shader.fragmentShader='varying vec3 vLocal;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 grids=vLocal.xy;vec2 f=fract(grids);vec2 dv=max(vec2(.01),fwidth(grids));
   vec2 bay=floor(grids);float r=fract(sin(dot(bay+vec2(floor(vLocal.z)*.43,0.),vec2(12.9898,78.233)))*43758.5453);
   float type=floor(vLocal.z),hasWindows=fract(vLocal.z)*2.;
   float modern=step(1.5,type),jam=modern*step(.55,fract(bay.x*.333));
   float aa=1.-smoothstep(.21,.98,max(dv.x,dv.y));
   vec2 low=vec2(.23+jam*.09,.24+modern*.055),high=vec2(.77-jam*.085,.81);
   vec2 taper=smoothstep(low-dv*.6,low+vec2(.038,.042)+dv*.6,f)*(1.-smoothstep(high-vec2(.04,.04)-dv*.5,high+dv*.5,f));
   float mixWin=taper.x*taper.y*hasWindows*aa;
   vec2 band=smoothstep(low-vec2(.07),low,f)*(1.-smoothstep(high,high+vec2(.07),f));
   diffuseColor.rgb*=1.-aa*.12*band.x*band.y+aa*modern*.057*(2.*step(.33,fract(bay.x*.333))-1.);
   diffuseColor.rgb*=1.-aa*.12*(1.-smoothstep(.025,.061,f.y));
   vec3 tint=mix(vec3(.096,.132,.148),vec3(.205,.251,.254),r*.75+smoothstep(.62,.85,f.y)*.25);
   float mullion=1.-smoothstep(.015,.045,abs(f.x-.5));
   tint=mix(tint,vec3(.30,.30,.275),mullion*.53);
   if(type>3.5){
    vec2 uv=vec2(grids.x*9.,grids.y*40.);
    uv.x+=mod(floor(uv.y),2.)*.5;
    float joints=smoothstep(.43,.50,max(abs(fract(uv.x)-.5),abs(fract(uv.y)-.5)));
    float crisp=1.-smoothstep(.2,.8,max(fwidth(uv.x),fwidth(uv.y)));
    diffuseColor.rgb*=1.-.17*joints*crisp-.12*(1.-smoothstep(0.,.04,min(f.y,1.-f.y)));
    vec2 reg0=vec2(.24,.33),reg1=vec2(.76,.80);
    vec2 opening=smoothstep(reg0-dv,reg0+dv,f)*(1.-smoothstep(reg1-dv,reg1+dv,f));
    mixWin=opening.x*opening.y*hasWindows*aa;
    tint=mix(tint,vec3(.30,.29,.26),.55*(1.-smoothstep(.013,.052,abs(f.x-.5))));
   }
   diffuseColor.rgb=mix(diffuseColor.rgb,tint,mixWin*.86);
  `);
 };
 wall.customProgramCacheKey=()=> 'rivas-outskirts-v50';
 const emit=(g,p,y,c,u=0,v=0,w=0)=>{g.p.push(p[0],y,p[1]);g.c.push(c.r,c.g,c.b);if(g.a)g.a.push(u,v,w);};
 let rendered=0,bSize=0;
 const venueHuts=new Set(['221796000','221796001','221796002','221796003','221796004','221796005','221796006','1375201377']);
 for(const [q,height,kind,id,profile,floors] of EXPANSION.b){
  if(q.length<3||q.length>180||id==='221795999'||id==='445288558')continue;  // Permanent base behind the temporary stage is modeled with the venue, not as housing.
  // The mapped Regenta outline is exactly the union of ten surveyed parts.
  // Keep the original collision outline but do not render its coplanar
  // walls or the extra 8.5 m roof underneath the four-storey modules.
  if(id==='101623432'){
   const d=datumOf(q);
   blocks.push({q,l:d.l,r:d.r,t:d.t,b:d.b,kind:'expansionBuilding'});
   continue;
  }
  const venueHut=venueHuts.has(id);
  const area=regentaCandidates.has(id)?regentaArea(q):0;
  const regenta=area>=365&&area<=403&&q.length===5&&floors===4&&profile==='apartments'&&height===12.9;
  if(area)(regenta?regentaFamily.accepted:regentaFamily.excluded).push({id,area,floors,corners:q.length});
  const westArea=westRegentaCandidates.has(id)?regentaArea(q):0;
  const westRegenta=westArea>=405&&westArea<=418&&q.length===7&&floors===4&&profile==='apartments'&&height===12.9;
  if(westArea)(westRegenta?westRegentaFamily.accepted:westRegentaFamily.excluded).push({id,area:westArea,floors,corners:q.length});
  const d=datumOf(q),cx=(d.l+d.r)/2,cz=(d.t+d.b)/2,k=(Math.floor(cx/440))+':'+(Math.floor(cz/440));
  const A=tiles.get(k)||{walls:{p:[],c:[],a:[]},roofs:{p:[],c:[]}};
  const colors=palettes[profile]||palettes.house,seed=Number(id)%10007||1;
  const typical=profile==='shed'?2:profile==='shops'?3:1;
  const width=Math.max(2.6,Math.min(5.2,height*.43)),storeys=Math.max(1,floors||Math.round(height/2.95));
  const nearPueblo=cz>2900&&cx>2200&&cx<2850;
  const puebloPalette=[0xd9cdb7,0xcdbea1,0xded7c7,0xc1a586,0xb8856d,0xcbb99d];
  const color=new T.Color(venueHut?0xb7b8ad:regenta?0xad6e56:westRegenta?0xa96d57:nearPueblo?puebloPalette[Math.abs(seed)%puebloPalette.length]:colors[Math.abs(seed)%colors.length]),extent=(d.r-d.l)*(d.b-d.t);
  const textureGroup=(regenta||westRegenta)?4:profile==='apartments'?2+(seed%2===0?1:0):profile==='house'?1:0;
  const cRoof=new T.Color(venueHut?0x888c85:profile==='shed'||profile==='shops'||profile==='canopy'?0x999e9c:nearPueblo||profile==='house'?0xa0715e:0xa09383);
  const H=venueHut?2.65:Math.max(2.5,height),Y=d.cy+H;
  if(profile!=='canopy')blocks.push({q,l:d.l,r:d.r,t:d.t,b:d.b,kind:'expansionBuilding'});
  for(let i=0;i<q.length;i++){
   const a=q[i],b=q[(i+1)%q.length],L=Math.hypot(a[0]-b[0],a[1]-b[1]);if(L<.12)continue;
   const G0=Math.min(heightAt(...a)-.20,Y-.24),G1=Math.min(heightAt(...b)-.20,Y-.24),un=Math.max(1,Math.floor(L/(regenta?2.75:westRegenta?2.81:width+typical*.14)+.15));
   const part=color.clone().multiplyScalar(.92+(i%5)*.032),haveWindows=!venueHut&&profile!=='shed'&&profile!=='canopy'&&L>1.65?1:0;
   for(const [p,y,u,v] of [[a,G0,0,0],[b,G1,un,0],[b,Y,un,storeys],[a,G0,0,0],[b,Y,un,storeys],[a,Y,0,storeys]])
    emit(A.walls,p,y,part,u+.011,v,textureGroup+haveWindows*.5);
  }
  for(const tri of T.ShapeUtils.triangulateShape(q.map(([x,z])=>new T.Vector2(x,z)),[]))for(const i of tri)
   emit(A.roofs,q[i],Y,cRoof);
  tiles.set(k,A);rendered++;bSize+=extent;
 }
 for(const V of tiles.values())for(const [G,m] of [[V.walls,wall],[V.roofs,roof]]){
  if(!G.p.length)continue;
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(G.p,3));g.setAttribute('color',new T.Float32BufferAttribute(G.c,3));
  if(G.a)g.setAttribute('facade',new T.Float32BufferAttribute(G.a,3));
  g.computeVertexNormals();g.computeBoundingSphere();const ob=new T.Mesh(g,m);ob.receiveShadow=true;scene.add(ob);
 }
 return {rendered,tiles:tiles.size,areaBoundingM2:Math.round(bSize),regentaFamily,westRegentaFamily};
})();

/* Two mapped pedestrian links for the Clarín stairs. Do not pave the
   cycle crossing or extend the upper link into unmapped routes. */
const clarinAccess=(()=>{
 const fromWay=id=>EXPANSION.r[EXPANSION.rTags.findIndex(t=>t[0]===id)]?.[0];
 const lower=fromWay('367909248'),upper=fromWay('367909246');
 const road=D.r.filter(([q,w,c])=>q.some(p=>p[0]>-530&&p[0]<-415&&p[1]>-738&&p[1]<-643)&&
  ['tertiary','secondary','primary','residential','service','unclassified','living_street','cycleway'].includes(c));
 const verts=[],features=[];
 function distance(p,q){
  let d=Infinity;
  for(let i=1;i<q.length;i++){
   const a=q[i-1],b=q[i],x=b[0]-a[0],z=b[1]-a[1];
   const u=clampN(((p[0]-a[0])*x+(p[1]-a[1])*z)/(x*x+z*z||1),0,1);
   d=Math.min(d,Math.hypot(p[0]-a[0]-x*u,p[1]-a[1]-z*u));
  }
  return d;
 }
 for(const [id,q] of [['367909248',lower],['367909246',upper?.slice().reverse()]]){
  if(!q||q.length<2)continue;
  const a=q[0],b=q[1],L=projected(a,b),u=(b[0]-a[0])/L,v=(b[1]-a[1])/L;
  const point=(s,w)=>[a[0]+u*s-v*w,a[1]+v*s+u*w];
  const ok=p=>!curbGrid.carriageway(...p)&&!road.some(([p2,w])=>distance(p,p2)<w*.5+.09);
  let length=0,minBikeGap=Infinity;
  for(let s=0;s<L-1e-5;){
   const t=Math.min(L,s+.16),w=.71;
   const corners=[point(s,-w),point(t,-w),point(t,w),point(s,w)];
   if(!corners.every(ok)||!ok(point((s+t)*.5,0)))break;
   const ht=p=>heightAt(...p)+.055;
   const pts=corners.map(p=>[p[0],ht(p),p[1]]);
   for(const i of [0,1,2,0,2,3])verts.push(...pts[i]);
   for(const p of corners)for(const [axis,w,c] of road)if(c==='cycleway')minBikeGap=Math.min(minBikeGap,distance(p,axis)-w*.5);
   length=t;s=t;
  }
  features.push({id,length,from:a,to:point(length,0),minBikeGap,trace:q});
 }
 if(verts.length){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.computeVertexNormals();
  const m=new T.Mesh(g,new T.MeshStandardMaterial({color:0xb8aa98,roughness:.95,side:T.DoubleSide}));
  m.name='Clarín accesos pavimentados';m.receiveShadow=true;scene.add(m);
 }
 return features;
})();

/* CRTM INTATME p. 29: two 115 × 4 m lateral platforms, 80 m cantilevered canopies.
   CRTM station 4_184 and July 2026 zonal plan identify the Wenceslao García entrance.
   OSM W445288558/N4427405181 fix site footprint and entrance; no photographs are embedded.
   Interior gradients and passenger circulation are modeled, not a measured floor plan. */
const puebloMetroSite = (() => {
 const data=puebloMetroData, O=[2288.10,2997.07], l=Math.hypot(.409,.913), ux=.409/l,uz=.913/l,vx=uz,vz=-ux;
 const stationIds=new Set(['445288558']);
 const xy=(u,v)=>[O[0]+u*ux+v*vx,O[1]+u*uz+v*vz];
 const uv=(x,z)=>{x-=O[0];z-=O[1];return [x*ux+z*uz,x*vx+z*vz];};
 const [du,dv]=uv(...data.entrance), door=data.entrance, loc=xy(du,dv+5.25);
 const tag='puebloMetro', H=heightAt(...door)+.14;
 const mat=(color,props={})=>new T.MeshStandardMaterial({color,roughness:.89,side:T.DoubleSide,...props});
 const brick=mat(0xb68b68),trim=mat(0x474e51),white=mat(0xd0cec6),grey=mat(0x8e9292),
       stone=mat(0x9a9790),edge=mat(0xc9c4ad),windowMaterial=mat(0x7d9292,{transparent:true,opacity:.43,depthWrite:false,roughness:.34});
 brick.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 brickP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbrickP=position;');
  s.fragmentShader='varying vec3 brickP;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec2 sz=vec2(dot(brickP.xz,vec2(${ux.toFixed(5)},${uz.toFixed(5)}))/.28,brickP.y/.079);
  sz.x+=mod(floor(sz.y),2.0)*.5;
  float seam=min(min(fract(sz.x),1.-fract(sz.x))*2.,min(fract(sz.y),1.-fract(sz.y))*2.);
  float aa=1.-smoothstep(.15,.80,max(length(dFdx(sz)),length(dFdy(sz))));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.405,.348,.277),aa*.55*(1.-smoothstep(.10,.19,seam)));
  diffuseColor.rgb*=.91+.14*fract(sin(dot(floor(sz),vec2(12.9898,78.233)))*43758.5453);`);
 };
 brick.customProgramCacheKey=()=> 'rivas-pueblo-brick-v1';
 const group=new T.Group();group.name='Metro Pueblo · Rivas Vaciamadrid';scene.add(group);
 const batches=new Map();
 function tris(m,a,b,c,d){let p=batches.get(m);if(!p)batches.set(m,p=[]);p.push(...a,...b,...c,...a,...c,...d);}
 const V=(u,v,y)=>{const [x,z]=xy(u,v);return [x,y,z];};
 function slab(m,u0,u1,v0,v1,y,depth=.12){
  const A=V(u0,v0,y),B=V(u1,v0,y),C=V(u1,v1,y),D=V(u0,v1,y);
  tris(m,A,B,C,D);
  for(const [a,b] of [[A,B],[B,C],[C,D],[D,A]])tris(m,a,b,[b[0],b[1]-depth,b[2]],[a[0],a[1]-depth,a[2]]);
 }
 function wall(m,u0,v0,u1,v1,y0,y1){tris(m,V(u0,v0,y0),V(u1,v1,y0),V(u1,v1,y1),V(u0,v0,y1));}
 function box(m,u,v,y,w,h,d){
  const a=new T.Mesh(new T.BoxGeometry(w,h,d),m);const [x,z]=xy(u,v);
  a.position.set(x,y,z);a.rotation.y=-Math.atan2(uz,ux);a.castShadow=false;a.receiveShadow=true;group.add(a);return a;
 }
 const getRail=(i,u)=>metroSurface.sampleAt(i,...xy(u,0));
 const py=(i,u)=>getRail(i,u).y+1.075;
 const pv=(i,u)=>uv(getRail(i,u).x,getRail(i,u).z)[1];
 const limits=(i,u)=>{const c=pv(i,u),s=i===0?1:-1;return [c+s*1.63,c+s*5.63];};
 const bridgeY=Math.max(...[-1,0,1].map(k=>Math.max(getRail(0,31+k*4).y,getRail(1,31+k*4).y)))+5.83;
 function platformPoint(i,u,span=.60){const [a,b]=limits(i,u);return xy(u,mixR(a,b,span));}
 const name=['Arganda del Rey · La Poveda','Puerta de Arganda · Rivas Futura'];
 function sign(label,small,u,v,y,w,h,look=1,ink='#143a68'){
  const c=document.createElement('canvas');c.width=640;c.height=112;let g=c.getContext('2d');
  g.fillStyle=ink;g.fillRect(0,0,640,112);g.fillStyle='#9f2588';g.fillRect(0,0,640,12);
  g.fillStyle='#fff';g.font='bold 34px sans-serif';g.fillText(label,19,57);g.font='20px sans-serif';g.fillText(small,20,90);
  const a=new T.CanvasTexture(c);a.colorSpace=T.SRGBColorSpace;
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:a,side:T.FrontSide}));
  mesh.position.set(...V(u,v,y));mesh.rotation.y=Math.atan2(look*vx,look*vz);group.add(mesh);
 }
 function glassDoor(p,k){
  for(const v of [-1,1])box(trim,du+v*1.35,dv+.04,H+1.32,.08,2.64,.13);
  box(trim,du,dv+.04,H+2.64,2.78,.09,.13);
  for(const v of [-1,1]){
   const w=.43,c=du+v*1.17;box(windowMaterial,c,dv+.06,H+1.34,w,2.58,.04);
   box(edge,c,dv+.08,H+.95,w,.075,.05);
  }
 }
 // Public street approach, traced vestibule footprint east of the tracks, and modeled overhead connection.
 const hallPoly=[[21.32,22.36],[24.72,22.63],[28.01,23.59],[du-1.23,dv],[du+1.23,dv],[32.82,23.92],[35.19,23.35],[37.82,22.56],[41.07,22.72],[41.26,9.1],[21.25,9.1]];
 const roof=bridgeY+2.08;
 for(let i=0;i<hallPoly.length;i++){
  const p=hallPoly[i],q=hallPoly[(i+1)%hallPoly.length];
  if(i===3){wall(brick,...p,...q,H+2.64,roof);continue;}
  if(i===8){wall(brick,41.26,9.1,35.04,9.1,H-.15,roof);wall(brick,27.29,9.1,23.5,9.1,H-.15,roof);continue;}
  if(i===9){wall(brick,21.25,11.1,...p,H-.12,H+.1);wall(brick,21.25,11.1,...q,H-.12,roof);continue;}
  wall(brick,...p,...q,Math.min(heightAt(...xy(...p)),heightAt(...xy(...q)),H)-.10,roof);
 }
 function poly(m,q,y){
  for(const [a,b,c] of T.ShapeUtils.triangulateShape(q.map(([u,v])=>new T.Vector2(u,v)),[])){
   const a0=V(...q[a],y),b0=V(...q[b],y),c0=V(...q[c],y);const v=batches.get(m)||[];v.push(...a0,...b0,...c0);batches.set(m,v);
  }
 }
 poly(stone,hallPoly,H+.025);poly(white,hallPoly,roof+.04);glassDoor();
 sign('9  Rivas Vaciamadrid','Metro · Entrada Wenceslao García',du,dv+.075,H+3.03,4.1,.68);
 sign('Rivas Vaciamadrid','Andenes · Línea 9',du,dv-3.45,H+2.47,3.8,.59,-1);
 // Street area deliberately transitions into existing MDE; the doorway retains the map position.
 for(let i=0;i<10;i++){
  const a=dv-.35+i*.60,b=a+.60,q0=xy(du,a),q1=xy(du,b),f=v=>mixR(H,heightAt(...xy(du,v))+.025,smoothN((v-dv)/4.3));
  tris(grey,V(du-1.55,a,f(a)),V(du+1.55,a,f(a)),V(du+1.55,b,f(b)),V(du-1.55,b,f(b)));
 }
 const bridge={u0:27.5,u1:34.8,v0:-9.0,v1:11.0,y:bridgeY};
 slab(white,bridge.u0,bridge.u1,bridge.v0,bridge.v1,bridgeY,.47);
 slab(white,bridge.u0,bridge.u1,bridge.v0,bridge.v1,bridgeY+2.15,.18);
 for(const u of [bridge.u0,bridge.u1]){
  wall(windowMaterial,u,bridge.v0,u,bridge.v1,bridgeY+.62,bridgeY+1.98);
  wall(trim,u,bridge.v0,u,bridge.v1,bridgeY,bridgeY+.65);
 }
 const es={u0:27.55,u1:34.74,v0:10.5,v1:19.1,high:bridgeY,low:H};
 const ws={u0:5.7,u1:34.65,v0:-8.98,v1:-6.15,high:bridgeY,low:py(1,5.7)};
 const entr={u0:5.9,u1:22.3,v0:6.25,v1:9.55,high:H,low:py(0,5.9)};
 const smoothStairs=(s,t)=>mixR(s.low,s.high,clampN(s===ws?t*1.24:t,0,1));
 function steps(o,alongU,reverse=false){
  const n=Math.max(2,Math.ceil(Math.abs(o.high-o.low)/.155)),ua=o.u0,ub=o.u1,va=o.v0,vb=o.v1;
  for(let i=0;i<n;i++){
   const a=i/n,b=(i+1)/n,y=smoothStairs(o,reverse?1-a:b);
   if(alongU)slab(stone,mixR(ua,ub,a),mixR(ua,ub,b),va,vb,y,.17);
   else slab(stone,ua,ub,mixR(va,vb,a),mixR(va,vb,b),y,.17);
  }
 }
 steps(es,false,true);steps(ws,true);steps(entr,true);
 for(const u of [es.u0,es.u1])wall(trim,u,es.v0,u,es.v1,H+.25,Math.min(roof,bridgeY+.76));
 // A compact rail/canopy view is assembled with original geometry, not ripped imagery.
 for(const i of [0,1]){
  const side=i===0?1:-1;
  for(let u=-60;u<55;u++){
   const U=u+1,a=limits(i,u),b=limits(i,U),h=py(i,u),j=py(i,U);
   tris(grey,V(u,a[0],h),V(U,b[0],j),V(U,b[1],j),V(u,a[1],h));
   tris(stone,V(u,a[0],h-.93),V(U,b[0],j-.93),V(U,b[0],j),V(u,a[0],h));
   tris(edge,V(u,a[0]+side*.12,h+.014),V(U,b[0]+side*.12,j+.014),V(U,b[0]+side*.38,j+.014),V(u,a[0]+side*.38,h+.014));
   if(u>=-30&&u<50){
    tris(white,V(u,a[0]-.24*side,h+2.97),V(U,b[0]-.24*side,j+2.97),V(U,b[1]+.08*side,j+3.10),V(u,a[1]+.08*side,h+3.10));
    const aU=(i===0&&u>=5&&u<24)||(i===1&&u>=4&&u<35);
    if(!aU)tris(brick,V(u,a[1],h-.04),V(U,b[1],j-.04),V(U,b[1],j+3.08),V(u,a[1],h+3.08));
    if(u%8===0)box(trim,u,a[1]-side*.13,h+1.43,.13,2.86,.13);
    if(u%11===0){// procedural diffuser strip under each canopy
     box(white,u,a[0]+side*.72,h+2.906,1.9,.062,.09);
    }
   }else if(u%4===0)box(trim,u,a[1],h+.49,.055,1.0,.07);
  }
  for(const u of [-48,-18,42]){
   const v=limits(i,u)[1]-.65*side,h=py(i,u);
   box(trim,u,v,h+.42,1.92,.1,.48);
   for(const du of [-.62,.62])box(trim,u+du,v,h+.19,.08,.38,.32);
  }
  for(const u of [-23,8,45]){
   const v=limits(i,u)[1]-side*.145;
   sign('Rivas Vaciamadrid',name[i],u,v,py(i,u)+2.29,3.56,.60,-side);
  }
 }
 // Outside the passenger zones, fence the ballast and prevent stepping off platform ends.
 function zone(u,v,radius=.0){
  const eps=.035;
  const inQ=(a,b,c,d)=>u>=a-eps+radius&&u<=b+eps-radius&&v>=c-eps+radius&&v<=d+eps-radius;
  const z=[];
  if(inQ(du-1.31,du+1.31,21.96,dv+4.4))z.push({l:tag+'Hall',y:mixR(H,heightAt(...xy(u,v)),smoothN((v-dv)/4.3))});
  if(inQ(21.3,40.8,9.0,22.55)&&!(u>es.u0+.07&&u<es.u1-.07&&v>=es.v0&&v<es.v1-.04))z.push({l:tag+'Hall',y:H});
  if(inQ(es.u0,es.u1,es.v0,es.v1+.22))z.push({l:tag+'Hall',y:smoothStairs(es,(es.v1-v)/(es.v1-es.v0))});
  if(inQ(bridge.u0,bridge.u1,bridge.v0,bridge.v1))z.push({l:tag+'Hall',y:bridgeY});
  if(inQ(5.58,6.48,-9.0,-4.75))z.push({l:tag+'West',y:py(1,u)});
  if(inQ(ws.u0,ws.u1,ws.v0,ws.v1))z.push({l:tag+'West',y:smoothStairs(ws,(u-ws.u0)/(ws.u1-ws.u0))});
  if(inQ(entr.u0,entr.u1,entr.v0,entr.v1))z.push({l:tag+'East',y:smoothStairs(entr,(u-entr.u0)/(entr.u1-entr.u0))});
  for(const i of [0,1]){
   const [a,b]=limits(i,clampN(u,-60,55)),iv0=Math.min(a,b),iv1=Math.max(a,b);
   if(inQ(-60,55,iv0,iv1))z.push({l:tag+(i?'West':'East'),y:py(i,u)});
  }
  return z;
 }
 function contains(x,z){const [u,v]=uv(x,z);return u>-63&&u<58&&v>-10.4&&v<24.75;}
 function nav(x,z,layer,currentY,radius,from){
  const mounted=layer.startsWith(tag),[u,v]=uv(x,z);
  if(!mounted&&(!contains(x,z)&&!(u>du-1.5&&u<du+1.5&&v>dv&&v<dv+5.1)))return null;
  if(radius>=.55)return null;
  const zz=zone(u,v,Math.min(.20,radius*.45)),mouth=u>=du-1.23&&u<=du+1.23&&v>=dv+.08;
  if(!mounted&&!mouth)return null;
  const best=zz.sort((a,b)=>Math.abs(a.y-currentY)-Math.abs(b.y-currentY))[0];
  if(best&&Math.abs(best.y-currentY)<1.07)return {layer:best.l,y:best.y,hit:null};
  if(mounted&&v>dv+3.92&&u>=du-1.50&&u<=du+1.50&&Math.abs(heightAt(x,z)-currentY)<.90)return {layer:'ground',y:heightAt(x,z),hit:null};
  return null;
 }
 function blocked(x,z,radius=0){const [u,v]=uv(x,z);return (u>-60.25&&u<55.25&&v>-9.55-radius&&v<9.85+radius)||(u>20.92&&u<41.45&&v>8.85-radius&&v<dv+.10+radius);}
 // Preserve traffic under the real L9 span at the end of Avenida de Francia.
 // A simple concrete rail deck follows the already-correct train profile there.
 const br=data.railBridge;
 for(let j=0;j<20;j++){
  const A=br[0],B=br[1],ga=[mixR(A[0],B[0],j/20),mixR(A[1],B[1],j/20)],gb=[mixR(A[0],B[0],(j+1)/20),mixR(A[1],B[1],(j+1)/20)];
  const fan=(p,k,d)=>{let r=metroSurface.sampleAt(k,...p);return [r.x+r.nx*d,r.y-.50,r.z+r.nz*d];};
  const p=fan(ga,0,1.73),q=fan(gb,0,1.73),r=fan(gb,1,-1.73),s=fan(ga,1,-1.73);
  tris(stone,p,q,r,s);for(const [a,b] of [[p,q],[s,r]])tris(stone,a,b,[b[0],b[1]+.64,b[2]],[a[0],a[1]+.64,a[2]]);
 }
 slab(grey,5.58,6.48,-9.0,-4.75,py(1,6),.32);
 for(const [m,points] of batches){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.computeVertexNormals();g.computeBoundingSphere();
  const a=new T.Mesh(g,m);a.receiveShadow=true;group.add(a);
 }
 const plans={
  arganda:[loc,xy(du,dv+2),xy(du,22.29),xy(39,20.18),xy(39,9.30),xy(35.25,9.30),xy(22,9.30),xy(20.64,8.0),xy(6.6,7.44),platformPoint(0,5.95),platformPoint(0,-26),platformPoint(0,-55)],
  puerta:[loc,xy(du,dv+2),xy(du,22.29),xy(du,19.05),xy(du,10.72),xy(31,-7.21),xy(24,-7.21),xy(13,-7.21),xy(6,-7.21),platformPoint(1,5.95),platformPoint(1,-26),platformPoint(1,-55)]
 };
 return {loc,door,blocked,nav,id:tag,plans,platformPoint,stationIds,stats:()=>({source:'CRTM y OSM',platformLength:115,platformWidth:4,canopyLength:80,door,loc,directions:name,visit:'Wenceslao García'})};
})();

/* Exterior reconstruction, not an event setup survey or backstage plan.
   Main outline OSM W221708307. Reference: https://www.rivasciudad.es/equipamiento/auditorio-miguel-rios/ */
function buildMiguelRios(THREE,scene,height,{eventStage=true}={}){
 const center=[2864.86,1115.27],stage=[2822.5,1152.8],face=-39*Math.PI/180;
 const ux=Math.cos(face),uz=Math.sin(face),out=new Map(),parts=new Map();
 const polar=(r,a)=>[center[0]+r*Math.cos(a),center[1]+r*Math.sin(a)];
 const P=(p,y)=>[p[0],y,p[1]], G=(p,d=.07)=>P(p,height(...p)+d);
 const T=(c,a,b,d)=>{if(!out.has(c))out.set(c,[]);out.get(c).push(...a,...b,...d);};
 const Q=(c,a,b,d,e)=>{T(c,a,b,d);T(c,a,d,e);};
 const X=(x,z)=>[stage[0]+ux*x-uz*z,stage[1]+uz*x+ux*z];
 const SX=(x,z,y)=>P(X(x,z),y);
 const pointSet=(r0,r1,a0,a1)=>[polar(r0,a0),polar(r0,a1),polar(r1,a1),polar(r1,a0)];
 const Y=height(...stage); const foot=0xd4c1a8,paving=0xb6b8af,pink=0xae7363,edge=0xd7cfbe,riser=0x9b8065;
 const R=Math.PI/180, start=-105*R,end=27.1*R;
 const bands=[65,77,88,100,111,122,133.4],aisles=[-99,-75,-40,-7,22];
 function surf(c,a,b,d,e){Q(c,...[a,b,d,e].map(p=>G(p)));}
 const apron=[X(-4,-31),...Array.from({length:42},(_,i)=>polar(48.5,start+(end-start)*i/41)),X(-4,31)];
 const pol=apron.map(([x,z])=>new THREE.Vector2(x,z));
 function paveTri(a,b,d,depth=0){
  if(depth>3||Math.max(projected(a,b),projected(b,d),projected(d,a))<8){T(paving,...[a,b,d].map(p=>G(p,.12)));return;}
  const ab=fundMix(a,b,.5),bd=fundMix(b,d,.5),da=fundMix(d,a,.5);
  for(const q of [[a,ab,da],[ab,b,bd],[bd,d,da],[ab,bd,da]])paveTri(...q,depth+1);
 }
 for(const ids of THREE.ShapeUtils.triangulateShape(pol,[]))paveTri(...ids.map(i=>apron[i]));
 for(let i=0;i<64;i++){
  const a=start+(end-start)*i/64,b=start+(end-start)*(i+1)/64;
  for(const [r0,r1] of [[47,53],[53,59],[59,65]])surf(pink,...pointSet(r0,r1,a,b));
 }
 // Visible terrain-following terraces and five continuous radial public ways.
 const top=(r,a)=>Math.max(height(...polar(r-.18,a)),height(...polar(r+.85,a)))+.17;
 for(let j=0;j<bands.length-1;j++){
  const r=bands[j],R2=bands[j+1];
  for(let i=0;i<108;i++){
   const a=start+(end-start)*i/108,b=start+(end-start)*(i+1)/108;
   const deg=(a+b)*.5/R,aisle=aisles.some(v=>Math.abs(deg-v)<(j<2?1.55:1.04));
   if(aisle){
    for(let s=0;s<5;s++){
     const u=r+(R2-r)*s/5,v=r+(R2-r)*(s+1)/5;
     surf(paving,...pointSet(u,v,a,b));
     Q(0x9a9c92,G(polar(v-.18,a),.19),G(polar(v-.18,b),.19),G(polar(v+.12,b),.19),G(polar(v+.12,a),.19));
    }
    continue;
   }
   for(let s=0;s<3;s++){
    const u=r+1.78*s,v=u+1.78, A=polar(u,a),B=polar(u,b),C=polar(v,b),D=polar(v,a);
    const ya=top(u,a),yb=top(u,b),zc=Math.max(yb,height(...C)+.14),zd=Math.max(ya,height(...D)+.14);
    Q(s%2?0xc0ad93:foot,P(A,ya),P(B,yb),P(C,zc),P(D,zd));
    Q(riser,G(A,-.14),G(B,-.14),P(B,yb+.26),P(A,ya+.26));
    const U=polar(u+.31,a),V=polar(u+.31,b);
    Q(edge,P(A,ya+.26),P(B,yb+.26),P(V,yb+.26),P(U,ya+.26));
   }
   surf(paving,...pointSet(r+5.34,R2,a,b));
   if(j===bands.length-2){
    const A=polar(R2,a),B=polar(R2,b);
    Q(0xaea697,G(A,-.03),G(B,-.03),G(B,.46),G(A,.46));
   }
  }
 }
 const box=(c,p,w,h,d,angle=0)=>{
  if(!parts.has(c))parts.set(c,[]);
  const o=new THREE.Object3D();o.position.set(...p);o.rotation.y=angle;o.scale.set(w,h,d);o.updateMatrix();parts.get(c).push(o.matrix.clone());
 };
 // Low platform. Removable festival staging shown as a representative assembly.
 box(0x514b45,SX(0,0,Y+.58),14,1.15,30,-face);
 // Present the low permanent service frontage as concrete, not as apartment windows.
 box(0xa6a39b,SX(-8.8,0,Y+1.67),3.0,3.34,33.8,-face);
 for(const side of [-1,1]){
  box(0x6a6b63,SX(-7.23,side*16.52,Y+.92),.10,1.78,1.4,-face);
  box(0xb9b8ad,SX(-8.75,side*15.22,Y+3.44),3.34,.18,4.0,-face);
 }
 if(eventStage){
  const frame=0x353942,skin=0x23252b,trim=0x82858a;
  for(const x of [-7.35,7.35])for(const z of [-15.6,15.6]){
   box(frame,SX(x,z,Y+5.7),.55,11.1,.55,-face);
   for(let j=0;j<8;j++)box(trim,SX(x,z,Y+1.6+j*1.11),.66,.08,.66,-face);
  }
  box(skin,SX(0,0,Y+11.22),15.9,.45,32.2,-face);
  box(0x42454e,SX(7.7,0,Y+10.91),.44,1.04,32.0,-face);
  box(0x22242a,SX(-7.12,0,Y+5.36),.24,8.5,30.5,-face);
  for(const side of [-1,1]){
   for(let i=0;i<7;i++)box(0x282e36,SX(6.6,side*16.75,Y+9.3-.46*i),.76,.42,.49,-face);
   for(let i=0;i<4;i++)box(0x34383d,SX(7.4+.42*i,side*12.7,Y+.28-.06*i),.47,.38-.063*i,2.2,-face);
  }
 }
 const grp=new THREE.Group();grp.name='Auditorio Miguel Ríos · exterior';
 for(const [c,a] of out){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:c,side:THREE.DoubleSide,roughness:.92}));m.receiveShadow=true;grp.add(m);}
 const cube=new THREE.BoxGeometry(1,1,1);
 for(const [c,a] of parts){const m=new THREE.InstancedMesh(cube,new THREE.MeshStandardMaterial({color:c,roughness:.8}),a.length);a.forEach((v,i)=>m.setMatrixAt(i,v));m.instanceMatrix.needsUpdate=true;m.castShadow=true;m.receiveShadow=true;grp.add(m);}
 scene.add(grp);
 return {stage,center,extent:[2765,982,2998,1208],audience:[2890.95,1104.58],radiusM:133.4,terraces:bands.length-1,access:[2673.46,1168.44],estimated:true,eventStage};
}
const miguelRiosSite=buildMiguelRios(T,scene,heightAt,{eventStage:true});

const stageYaw = (-39 * Math.PI) / 180,
  stageQ = [
    [-7, -15],
    [-7, 15],
    [7, 15],
    [7, -15],
  ].map(([x, z]) => [
    miguelRiosSite.stage[0] + Math.cos(stageYaw) * x - Math.sin(stageYaw) * z,
    miguelRiosSite.stage[1] + Math.sin(stageYaw) * x + Math.cos(stageYaw) * z,
  ]);
blocks.push({ ...datumOf(stageQ), q: stageQ, kind: 'venueStage' });
const coreStreet=(()=>{
 const F=D.coreDetails;
 const colors={sidewalk:0xb8b5a4,curb:0x9c9b8e,mark:0xd9d8c6,steel:0x555d5b,wood:0x83684b,stone:0xb6b1a3,soil:0x8e8764};
 const bins=new Map(), ax=(x,z)=>Math.floor(x/180)+':'+Math.floor(z/180), props=new Map();
 function stash(color,q){
  const key=color+':'+ax(q[0][0],q[0][2]);let r=bins.get(key);if(!r){r={a:[],color};bins.set(key,r);}
  const [a,b,c,d]=q;r.a.push(...a,...b,...c,...a,...c,...d);
 }
 function pos(x,z,y){return [x,heightAt(x,z)+y,z];}
 const edges=q=>q.slice(1).map((b,i)=>[q[i],b]);
 function sidewalk(q,w=1.65,surface='',derived=false){
  const c=surface==='asphalt'?0x858484:derived?0xbeb9ad:surface==='paving_stones'?0xc6bba7:colors.sidewalk;
  for(const [a,b] of edges(q)){
   const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);if(len<.15)continue;
   const ex=-dz/len,ez=dx/len,n=Math.ceil(len/.94);
   const p=(j,o,h)=>{const x=a[0]+j*dx/n+o*ex,z=a[1]+j*dz/n+o*ez;return pos(x,z,h>.03?curbGrid.heightNearCrossing(x,z)+.014:h);};
   for(let j=1;j<=n;j++){
    const x=a[0]+(j-.5)*dx/n,z=a[1]+(j-.5)*dz/n;
    if(curbGrid.carriageway(x,z,dx,dz))continue;
    if(!derived&&x>-52&&x<-30&&z>-65&&z<-32){
     const n=parkingBase.near(x,z);
     if(n.s>parkingBase.westApron-.25&&n.s<parkingBase.west+.4&&n.d<parkingBase.width(n.s)*.5+.24)continue;
    }
    if(derived&&(mallCourtyard.contains(x,z,.15)||parking.isCut(x,z,.24)||outsideCut(x,z)||(x>-60&&x<152&&z<-21&&z>-152&&parking.near(x,z).d<3.0)))continue;
    stash(c,[p(j-1,-w/2,.081),p(j,-w/2,.081),p(j,w/2,.081),p(j-1,w/2,.081)]);
    for(const k of [-.5,.5]){
     stash(colors.curb,[p(j-1,k*w,.082),p(j,k*w,.082),p(j,k*w,.016),p(j-1,k*w,.016)]);
    }
   }
  }
 }
 function strip(x,z,dx,dz,w,len,y,c){
  const p=(u,v)=>pos(x+dx*u-dz*v,z+dz*u+dx*v,y);
  stash(c,[p(-len*.5,-w*.5),p(len*.5,-w*.5),p(len*.5,w*.5),p(-len*.5,w*.5)]);
 }
 for(const [q,surface,width,derived] of curbGrid.lists)sidewalk(q,width,surface,derived);
 function xRef(q){
  if(q.some(([x,z])=>x>-45&&x<-39&&z>-54&&z<-45))return true;
  const a=q[0],b=q.at(-1),d=Math.hypot(a[0]-b[0],a[1]-b[1]);
  for(let i=0;i<Math.ceil(d);i++){const t=i/Math.max(1,Math.ceil(d));if(parking.isCut(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,.15))return true;}
  return false;
 }
 for(const q of F.crossings){
  const a=q[0],b=q.at(-1),len=projected(a,b);
  if(xRef(q))continue;
  if(len<2.1||len>26)continue;
  const dx=(b[0]-a[0])/len,dz=(b[1]-a[1])/len;
  for(let u=.47;u<len-.35;u+=.81)strip(a[0]+dx*u,a[1]+dz*u,dx,dz,2.38,.405,.039,colors.mark);
 }
 function box(c,x,y,z,w,h,d,angle=0){
  const k=c+':'+ax(x,z);let a=props.get(k);if(!a){a={color:c,p:[]};props.set(k,a);}
  a.p.push([x,y,z,w,h,d,angle]);
 }
 function fence(q,type,kind,h){
  const hi=Number.parseFloat(h)||(type==='guard_rail'?.82:type==='kerb'?.107:type==='retaining_wall'?1.1:1.31);
  for(const [a,b] of edges(q)){
   const dx=b[0]-a[0],dz=b[1]-a[1],len=projected(a,b);
   if(len<.20||len>180)continue;
   const ex=dx/len,ez=dz/len,angle=-Math.atan2(dz,dx),N=Math.ceil(len/(type==='fence'?2.75:2.4));
   if(type==='fence'||type==='wall'||type==='retaining_wall'){
    const w=type==='fence'?.10:.17,Q=[[a[0]-ez*w,a[1]+ex*w],[b[0]-ez*w,b[1]+ex*w],[b[0]+ez*w,b[1]-ex*w],[a[0]+ez*w,a[1]-ex*w]];
    blocks.push({q:Q,l:Math.min(...Q.map(v=>v[0])),r:Math.max(...Q.map(v=>v[0])),t:Math.min(...Q.map(v=>v[1])),b:Math.max(...Q.map(v=>v[1])),kind:'fence'});
   }
   for(let i=1;i<=N;i++){
    const s=(i-1)/N,t=i/N,l=len/N;
    const A=[a[0]+s*dx,a[1]+s*dz],B=[a[0]+t*dx,a[1]+t*dz],x=(A[0]+B[0])*.5,z=(A[1]+B[1])*.5,y=heightAt(x,z);
    if(type==='wall'||type==='retaining_wall'||type==='kerb'){
     box(type==='kerb'?colors.curb:colors.stone,x,y+hi*.44,z,l+.061,hi+.09,type==='kerb'?.16:.26,angle);
    }else if(type==='guard_rail'){
     const tidy=railSegment(A,B);if(!tidy)continue;
     const [a,b]=tidy,[xx,zz]=[(a[0]+b[0])*.5,(a[1]+b[1])*.5];
     box(0x9b9d98,xx,heightAt(xx,zz)+hi*.72,zz,projected(a,b)+.035,.17,.13,angle);box(colors.steel,a[0],heightAt(...a)+hi*.43,a[1],.083,hi*.90,.091,angle);
     auditRail(a,b);
    }else{
     const metal=kind==='metal_bars'?0x4e5755:0x778477;
     box(metal,A[0],heightAt(...A)+hi*.5,A[1],.077,hi,.081,angle);
     box(metal,x,y+hi*.81,z,l+.05,.046,.048,angle);box(metal,x,y+hi*.20,z,l+.05,.036,.048,angle);
     const Nbar=Math.max(1,Math.floor(l/(kind==='metal_bars'?.19:.45)));
     for(let j=1;j<Nbar;j++){const f=j/Nbar,xx=mixR(A[0],B[0],f),zz=mixR(A[1],B[1],f);
      box(metal,xx,heightAt(xx,zz)+hi*.455,zz,.017,hi*.69,.019,angle);
     }
    }
   }
  }
 }
 for(const [q,type,kind,h] of F.fences)fence(q,type,kind,h);
 for(const [q,kind] of D.coreSurvey?.pitches||[]){
  if(q.length<4||q.length>8)continue;
  const e=projected(q[0],q[1])>projected(q[1],q[2])?0:1;
  const [a,b,c,d]=[q[e],q[(e+1)%q.length],q[(e+2)%q.length],q[(e+3)%q.length]];
  const L=projected(a,b),W=projected(b,c);
  if(L<8||W<4||Math.abs(projected(d,c)-L)>L*.28||Math.abs(projected(a,d)-W)>W*.28)continue;
  const origin=[(a[0]+b[0]+c[0]+d[0])*.25,(a[1]+b[1]+c[1]+d[1])*.25];
  const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
  const map=(u,v)=>[origin[0]+u*dx-v*dz,origin[1]+u*dz+v*dx];
  const cLine=0xcdd1b7,stroke=.085, mark=(u,v,x,y)=>{
   const a=map(u,v),b=map(x,y),l=projected(a,b);if(l<.10)return;
   const sx=(b[0]-a[0])/l,sz=(b[1]-a[1])/l,n=Math.ceil(l/2.5);
   for(let j=0;j<n;j++){
    const t=(j+.5)/n;strip(mixR(a[0],b[0],t),mixR(a[1],b[1],t),sx,sz,stroke,l/n+.01,.034,cLine);
   }
  };
  const rect=(xl,zl,xr,zr)=>{mark(xl,zl,xr,zl);mark(xr,zl,xr,zr);mark(xr,zr,xl,zr);mark(xl,zr,xl,zl);};
  const u=L*.478,v=W*.469;rect(-u,-v,u,v);mark(0,-v,0,v);
  if(kind==='tennis'){
   for(const vv of [-v*.78,v*.78])mark(-u,vv,u,vv);
   for(const uu of [-u*.55,u*.55])mark(uu,-v*.78,uu,v*.78);
   mark(-u*.55,0,u*.55,0);
  }else if(kind==='soccer'||kind==='american_football'){
   for(const side of [-1,1]){
    const a=side*u,b=a-side*Math.min(15.8,u*.45);
    rect(a,-v*.62,b,v*.62);
   }
   const r=Math.min(9.0,W*.17);
   for(let i=0;i<32;i++){
    const a=i/32*Math.PI*2,b=(i+1)/32*Math.PI*2;mark(Math.sin(a)*r,Math.cos(a)*r,Math.sin(b)*r,Math.cos(b)*r);
   }
  }
 }
 function addSeat(x,z,matl,back,idx){
  const y=heightAt(x,z)+.02;
  if(matl==='concrete'&&back==='no'){
   const ang=-.37;
   box(0xb9b5a7,x,y+.31,z,1.90,.255,.53,ang);box(0xa6a394,x,y+.095,z,1.52,.23,.42,ang);
  }else{
   const ang=idx*.63,ca=Math.cos(ang),sa=Math.sin(ang);
   for(const a of [-.56,.56])box(colors.steel,x+ca*a,y+.25,z-sa*a,.075,.49,.39,ang);
   for(const v of [-.16,-.055,.052,.157])box(colors.wood,x+sa*v,y+.49,z+ca*v,1.61,.045,.089,ang);
   if(back!=='no')for(const v of [.70,.84])box(colors.wood,x+sa*.24,y+v,z+ca*.24,1.61,.09,.055,ang);
  }
 }
 F.benches.forEach(([q,t,b],i)=>addSeat(...q,t,b,i));
 for(const [x,z,L,W] of F.beds){
  const e={dx:Math.cos(.38),dz:Math.sin(.38)};const ang=-.38,y=heightAt(x,z)+.06;
  for(const v of [-W*.5,W*.5]){
   const X=x-e.dz*v,Z=z+e.dx*v;box(colors.stone,X,heightAt(X,Z)+.08,Z,L,.18,.18,ang);
  }
  for(const u of [-L*.5,L*.5]){
   const X=x+e.dx*u,Z=z+e.dz*u;box(colors.stone,X,heightAt(X,Z)+.08,Z,.18,.18,W,ang);
  }
 }
 // The low circular pool/fountain is south of the plaza, inside the mapped roundabout.
 const q=F.fountain,cX=q.reduce((u,p)=>u+p[0],0)/q.length,cZ=q.reduce((u,p)=>u+p[1],0)/q.length;
 const Y=heightAt(cX,cZ),R=q.reduce((u,p)=>u+projected(p,[cX,cZ]),0)/q.length;
 const pool=new T.Mesh(new T.CylinderGeometry(R,R,.38,48),mat(0xaca694));pool.position.set(cX,Y+.20,cZ);pool.receiveShadow=true;scene.add(pool);
 const surface=new T.Mesh(new T.CylinderGeometry(R*.94,R*.94,.034,48),new T.MeshStandardMaterial({color:0x527d74,roughness:.27,metalness:.20}));surface.position.set(cX,Y+.405,cZ);scene.add(surface);

 const signFaces=new Map();
 function roadSign(type){
  let matl=signFaces.get(type);if(matl)return matl;
  const c=document.createElement('canvas');c.width=c.height=160;const g=c.getContext('2d');
  const oct=type==='stop';g.lineJoin='round';g.beginPath();
  const shape=oct?Array.from({length:8},(_,i)=>[80+73*Math.cos((i+.5)*Math.PI/4),80+73*Math.sin((i+.5)*Math.PI/4)]):[[7,34],[153,34],[80,154]];
  for(let i=0;i<shape.length;i++)i?g.lineTo(...shape[i]):g.moveTo(...shape[i]);g.closePath();
  g.fillStyle=oct?'#ac3d32':'#f1e7d6';g.fill();g.lineWidth=oct?5:12;g.strokeStyle=oct?'#f7efe0':'#b24133';g.stroke();
  if(oct){g.fillStyle='#fff5e3';g.font='800 44px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText('STOP',80,84);}
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
  matl=new T.MeshStandardMaterial({map:tex,alphaTest:.3,transparent:false,side:T.DoubleSide,roughness:.65});
  signFaces.set(type,matl);return matl;
 }
 const stopGeo=new T.PlaneGeometry(.61,.61);
 const SG=D.coreRoadSurvey?.signs||[];
 for(const [[x,z],type] of SG){
  let near=null,dd=26;
  for(const [q,w,c,isOne] of D.coreRoadSurvey?.roads||[]){
   if(c==='service')continue;
   for(const [a,b] of edges(q)){
    const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<1)continue;
    const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(l*l))),xx=a[0]+t*dx,zz=a[1]+t*dz,dr=(xx-x)**2+(zz-z)**2;
    if(dr<dd){near={dx:dx/l,dz:dz/l,x:xx,z:zz,w,t,c,isOne};dd=dr;}
   }
  }
  if(!near)continue;
  const dir=near.isOne||near.t>.5?1:-1;
  const delta=near.w*.5+.65,xx=near.x-dir*near.dz*delta,zz=near.z+dir*near.dx*delta;
  const h=heightAt(xx,zz);box(0x92928a,xx,h+1.26,zz,.049,2.52,.049);
  const sign=new T.Mesh(stopGeo,roadSign(type));sign.position.set(xx-dir*near.dx*.033,h+2.35,zz-dir*near.dz*.033);sign.rotation.y=Math.atan2(-dir*near.dx,-dir*near.dz);scene.add(sign);
 }
 const paveMaterials=new Map(),stoneColors=new Set([0xbeb9ad,0xc6bba7,colors.sidewalk]);
 function masonryMaterial(color){
  if(!stoneColors.has(color))return mat(color);
  if(paveMaterials.has(color))return paveMaterials.get(color);
  const m=mat(color).clone();m.roughness=.91;
  m.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec2 blockXY;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nblockXY=position.xz;');
   shader.fragmentShader='varying vec2 blockXY;\nfloat cobHash(vec2 p){return fract(sin(dot(p,vec2(59.3,103.1)))*15731.74); }\n'+shader.fragmentShader
    .replace('#include <color_fragment>',`#include <color_fragment>
      vec2 uv0=mat2(.91,-.414,.414,.91)*blockXY/vec2(.255,.151);
      uv0.x+=.5*mod(floor(uv0.y),2.0);
      vec2 pix=smoothstep(.04,.31,fwidth(uv0));
      vec2 f=abs(fract(uv0)-.5);
      float joint=max(smoothstep(.44-pix.x*.20,.495+pix.x*.12,f.x),smoothstep(.425-pix.y*.20,.493+pix.y*.12,f.y));
      float relief=(1.-smoothstep(.18,.62,max(fwidth(uv0.x),fwidth(uv0.y))));
      float bevel=smoothstep(.32,.44,max(f.x,f.y))*(1.-joint);
      float grains=cobHash(floor(blockXY*95.0))-.5;
      float shade=(cobHash(floor(uv0))-.5)*.24+grains*.12;
      diffuseColor.rgb*=1.+relief*(shade+bevel*.16-joint*.42);
    `);
  };
  m.customProgramCacheKey=()=> 'rivas-masonry-v1';paveMaterials.set(color,m);return m;
 }
 // The west end of the Constitution plaza is a single pedestrian surface,
 // not separate OSM sidewalk ribbons. Keep the physical terrain, road and all
 // openings unchanged; render slabs only within the mapped square.
 // Public OpenStreetMap objects. Shape/orientation estimates are fitted without moving the node.
 const mappedFurniture=[];
 for(const [id,kind,x,z] of [['2732480690','bicin',4.84,33.17],['11494439496','bicin',54.68,-187.69],['12308286715','recicla',95.26,-94.57],['12467277129','recicla',-65.96,74.8],['13696117214','recicla',-191.95,139.47],['12468845263','recicla',-248.71,-79.4],['12467226392','canina',64.11,-232.04]]){
  const dock=kind==='bicin',bin=kind==='canina',half=dock?2.45:bin?.25:.6,depth=dock?.36:bin?.25:.45;
  const near=D.b.map(b=>b[0]).filter(q=>Math.min(...q.map(p=>p[0]))<x+3&&Math.max(...q.map(p=>p[0]))>x-3&&Math.min(...q.map(p=>p[1]))<z+3&&Math.max(...q.map(p=>p[1]))>z-3);
  function ok(X,Z){return !curbGrid.carriageway(X,Z)&&!mallCourtyard.contains(X,Z,.25)&&!parking.isCut(X,Z,.30)&&!outsideCut(X,Z)&&!near.some(q=>fundInside(X,Z,q));}
  const angles=[0,Math.PI*.5,Math.PI*.25,-Math.PI*.25],samples=Array.from({length:11},(_,i)=>half*(i/5-1));
  const angle=angles.find(a=>samples.every(u=>[-depth,0,depth].every(v=>ok(x+Math.cos(a)*u+Math.sin(a)*v,z-Math.sin(a)*u+Math.cos(a)*v))));
  if(angle===undefined)continue;
  const p=u=>[x+Math.cos(angle)*u,z-Math.sin(angle)*u];
  const part=(col,u,y,w,h,d)=>{const [X,Z]=p(u);box(col,X,heightAt(X,Z)+.032+y,Z,w,h,d,angle);};
  if(dock){
   part(0x69716c,0,.065,4.87,.13,.42);
   for(let i=0;i<10;i++){const u=(i-4.5)*.45;part(0x3e5554,u,.295,.12,.43,.24);part(0x9ca6a1,u,.525,.18,.08,.28);}
   part(0x23575d,2.18,.79,.33,1.58,.26);part(0xddd8c8,2.18,1.34,.34,.25,.28);
  }else if(bin){
   part(0x697570,0,.42,.09,.83,.09);part(0x838d88,0,.79,.37,.45,.32);part(0x333e39,0,1.022,.31,.04,.26);
  }else{
   part(0x59645f,0,.60,1.15,1.18,.85);part(0x76807a,0,1.225,1.18,.09,.88);part(0x333d38,0,1.274,.62,.018,.31);
  }
  mappedFurniture.push({id,kind,x,z,angle});
 }
 const plazaPaving=(()=>{
  const extent=[-53.6,-53.8,19.5,6.6], polygon=D.s;
  const nearby=(q)=>Math.min(...q.map(p=>p[0]))<extent[2]&&Math.max(...q.map(p=>p[0]))>extent[0]&&
   Math.min(...q.map(p=>p[1]))<extent[3]&&Math.max(...q.map(p=>p[1]))>extent[1];
  const cs=Math.cos(.38),sn=Math.sin(.38);
  const beds=F.beds.map(([x,z,l,w])=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>{
   const a=u*(l*.5+.12),b=v*(w*.5+.12);
   return [x+a*cs-b*sn,z+a*sn+b*cs];
  }));
  const excluded=[...beds,...D.p.filter(nearby),...D.b.map(b=>b[0]).filter(nearby)];
  const step=.48,vertices=[];
  const mask=new Map();
  function onPaving(x,z){
   const key=x.toFixed(5)+':'+z.toFixed(5);
   if(mask.has(key))return mask.get(key);
   let open=fundInside(x,z,polygon)&&!excluded.some(q=>fundInside(x,z,q))&&
     !curbGrid.carriageway(x,z)&&!mallCourtyard.contains(x,z,.38)&&!outsideCut(x,z);
   if(open&&z<-28){
    const ramp=parking.near(x,z);
    open=!parking.isCut(x,z,.34)&&ramp.d>=parking.width(ramp.s)*.5+.47;
   }
   // Spare the active car lane even where the width inferred by the curb grid
   // has a near-parallel pedestrian overlap.
   open=open&&!curbGrid.carriageway(x-.42,z)&&!curbGrid.carriageway(x+.42,z)&&
      !curbGrid.carriageway(x,z-.42)&&!curbGrid.carriageway(x,z+.42);
   mask.set(key,open);return open;
  }
  function add(a,b,c){
   const mx=(a[0]+b[0]+c[0])/3,mz=(a[1]+b[1]+c[1])/3;
   if(!onPaving(mx,mz)||![a,b,c].every(([x,z])=>onPaving(x,z)))return;
   for(const [x,z] of [a,b,c])vertices.push(x,heightAt(x,z)+.032,z);
  }
  for(let z=extent[1];z+step<extent[3];z+=step)for(let x=extent[0];x+step<extent[2];x+=step){
   const a=[x,z],b=[x+step,z],c=[x+step,z+step],d=[x,z+step];
   add(a,c,b); add(a,d,c);
  }
  if(!vertices.length)return null;
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.computeVertexNormals();
  // Stable world-space texture, with joint strength faded using pixel width.
  // The orthophoto is a location reference, not a texture stamped into the game.
  const matl=mat(0xc3b9a7).clone();matl.roughness=.92;
  matl.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec2 placaXY;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nplacaXY=position.xz;');
   shader.fragmentShader='varying vec2 placaXY;\nfloat slabVariation(vec2 p){return fract(sin(dot(p,vec2(79.13,112.97)))*13717.53); }\n'+shader.fragmentShader
    .replace('#include <color_fragment>',`#include <color_fragment>
      vec2 m=mat2(.924,-.382,.382,.924)*placaXY;
      vec2 p=m/vec2(.46,.29); p.x+=.5*mod(floor(p.y),2.);
      vec2 px=fwidth(p), f=abs(fract(p)-.5);
      float detail=1.-smoothstep(.15,.55,max(px.x,px.y));
      float joint=max(smoothstep(.454,.493,f.x),smoothstep(.450,.491,f.y));
      float shade=(slabVariation(floor(p))-.5)*.11;
      float grain=(slabVariation(floor(m*67.))-.5)*.068;
      diffuseColor.rgb*=1.+detail*(shade+grain-.26*joint);
    `);
  };
  matl.customProgramCacheKey=()=> 'rivas-plaza-slab-west-1';
  const o=new T.Mesh(g,matl);o.name='Plaza Constitución · losas oeste';o.receiveShadow=true;scene.add(o);
  // Fictional furniture, aligned with the paving and kept outside the public
  // through route. Reserve the full footprint plus room to pass on all sides.
  const plazaFurniture=[];
  const reserve=[[-52.05,-38.7],[-55.90,-35.28],[-45.56,-24.76],[-30.5,-25.5],[-21.5,-37],[-13.68,-48.50]];
  const clearDistance=(x,z,a,b)=>{
   const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));
   return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);
  };
  function fit(x,z,r){
   if(!onPaving(x,z)||edges(reserve).some(([a,b])=>clearDistance(x,z,a,b)<3+r)||
     F.benches.some(([[a,b]])=>Math.hypot(x-a,z-b)<2.2+r))return false;
   for(let i=0;i<16;i++){
    const a=i*Math.PI/8;
    if(!onPaving(x+r*Math.cos(a),z+r*Math.sin(a)))return false;
   }
   return plazaFurniture.every(p=>Math.hypot(x-p.x,z-p.z)>r+p.r+3);
  }
  for(const [kind,cx,cz,r] of [['bike',-43,-11,2.1],['bin',-12,-12,1.05],['bench',-35,-9,1.6],['bin',1,-36,1.05]]){
   const options=[];
   for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++)options.push([i,j]);
   options.sort((a,b)=>a[0]**2+a[1]**2-b[0]**2-b[1]**2);
   const spot=options.map(([i,j])=>[cx+i*.67,cz+j*.67]).find(([x,z])=>fit(x,z,r));
   if(!spot)continue;
   const [x,z]=spot,y=heightAt(x,z)+.032;
   plazaFurniture.push({kind,x,z,r});
   if(kind==='bike')for(const u of [-1.12,-.56,0,.56,1.12]){
    for(const t of [-.32,.32])box(0x65706e,x+u,y+.37,z+t,.065,.75,.065,0);
    box(0x76807e,x+u,y+.735,z,.065,.065,.705,0);
   }
   if(kind==='bench')addSeat(x,z,'wood','yes',0);
   const [rx,rz]=kind==='bike'?[1.16,.355]:kind==='bench'?[.81,.28]:[.24,.235];
   const q=[[x-rx,z-rz],[x+rx,z-rz],[x+rx,z+rz],[x-rx,z+rz]];
   blocks.push({...datumOf(q),q,kind:'plazaFurniture'});
   if(kind==='bin'){
    box(0x354543,x,y+.45,z,.45,.90,.44,0);
    box(0x64726c,x,y+.925,z,.48,.05,.47,0);
    box(0x1b2523,x,y+.928,z-.08,.29,.012,.14,0);
    box(0x8e9b91,x,y+.67,z+.223,.20,.035,.01,0);
   }
  }
  // Decorative walkers use verified strips of public paving, not traffic lanes.
  const people=[], pedestrianGeo=new T.BoxGeometry(1,1,1);
  function pedSafe(x,z){
   if(edges(reserve).some(([a,b])=>clearDistance(x,z,a,b)<3)||plazaFurniture.some(p=>Math.hypot(x-p.x,z-p.z)<p.r+.45)||F.benches.some(([[a,b]])=>Math.hypot(x-a,z-b)<1.6))return false;
   return [[0,0],[.4,0],[-.4,0],[0,.4],[0,-.4]].every(([u,v])=>onPaving(x+u,z+v));
  }
  const clothes=[0xb17b53,0x637c84,0x71546e,0x59644b];
  for(let z=-49;z<4&&people.length<4;z+=7){
   const len=12;
   for(let x=-48;x+len<17;x+=2){
    if(!Array.from({length:61},(_,i)=>pedSafe(x+i*.2,z)).every(Boolean))continue;
    const i=people.length, model=new T.Group(); model.name='Peatón de plaza '+(i+1);
    function part(parent,col,w,h,d,x,y,z){const m=new T.Mesh(pedestrianGeo,mat(col));m.scale.set(w,h,d);m.position.set(x,y,z);parent.add(m);}
    part(model,clothes[i],.42,.51,.24,0,1.16,0);
    part(model,[0xa97759,0x9b624c,0xc38963,0x774d38][i],.23,.25,.22,0,1.56,0);
    part(model,0x393132,.245,.095,.23,0,1.705,0);
    const limbs=[];
    for(const side of [-1,1]){
     const leg=new T.Group(),arm=new T.Group();
     leg.position.set(side*.105,.89,0);arm.position.set(side*.265,1.38,0);model.add(leg,arm);
     part(leg,0x353c44,.13,.69,.14,0,-.35,0);part(leg,0x272b2c,.14,.12,.23,0,-.73,.038);
     part(arm,clothes[i],.12,.51,.14,0,-.23,0);limbs.push(leg,arm);
    }
    people.push({model,limbs,x,z,len,t:i*3.1,speed:1.04+i*.12});scene.add(model);break;
   }
  }
  function tickPedestrians(dt,view){
   let changed=false;
   for(const p of people){
    const was=p.model.visible;
    p.model.visible=!view||Math.hypot(view.x-p.x,view.z-p.z)<230;
    changed=changed||was!==p.model.visible;
    if(!p.model.visible)continue;
    p.t=(p.t+dt*p.speed)%(2*p.len);
    const turn=p.t/p.len*Math.PI, travelled=p.len*(1-Math.cos(turn))*.5;
    const phase=Math.sin(p.t*5.7)*.30*Math.abs(Math.sin(turn));
    p.model.rotation.y=Math.sign(Math.sin(turn)||1)*Math.PI*.5;
    p.model.position.set(p.x+travelled,heightAt(p.x+travelled,p.z)+.032,p.z);
    p.limbs.forEach((g,i)=>g.rotation.x=phase*([1,-.72,-1,.72][i]));
    changed=changed||dt>0;
   }
   return changed;
  }
  tickPedestrians(0);
  return {triangles:vertices.length/9,areaM2:+(vertices.length/18*step*step).toFixed(2), furniture:plazaFurniture,pedestrianLanes:people.map(({x,z,len})=>({x,z,len})),tickPedestrians};
 })();
 // Public pedestrian OSM paths w1110827305 and w1347823600 at their existing axes.
 const pabloWalk=(()=>{
  const starts=new Map([
   ['-138.27,-22.45','1110827305'],['-103,-29.09','1347823600'],
   ['-153.72,32.9','1102984367'],['-277.68,-110.97','197955811'],
   ['-271.62,-185.42','1102984377'],['-284.59,-94.47','197955807']
  ]);
  const existing=new Set(['1110827305','1347823600']);
  const rows=D.r.filter(([q,w,t])=>t==='footway'&&q.length>1&&starts.has(q[0].join(',')));
  const insideBox=q=>Math.min(...q.map(p=>p[0]))<-88&&Math.max(...q.map(p=>p[0]))>-356&&Math.min(...q.map(p=>p[1]))<76&&Math.max(...q.map(p=>p[1]))>-189;
  const roofs=D.b.map(b=>b[0]).filter(insideBox), panels=[];
  const valid=(x,z)=>!curbGrid.carriageway(x,z)&&!parking.isCut(x,z,.2)&&!mallCourtyard.contains(x,z,.2)&&!outsideCut(x,z)&&!roofs.some(q=>fundInside(x,z,q));
  for(const [q,width] of rows){
   const osm=starts.get(q[0].join(',')),reuse=existing.has(osm);
   let painted=0,n=0,skip=0;
   for(const [a,b] of edges(q)){
    const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);if(L<.2)continue;
    const count=Math.ceil(L/.52),h=Math.min(.825,width*.49),cell=L/count;
    const pt=(s,v)=>[a[0]+(dx*s-dz*v)/L,a[1]+(dz*s+dx*v)/L];
    const p=(s,v,y)=>pos(...pt(s,v),y);
    for(let i=0;i<count;i++){
     const s=i*cell,m=s+cell*.5,e=s+cell;
     if(![s,m,e].every(u=>[-h,0,h].every(v=>{const [x,z]=pt(u,v);return valid(x,z)&&(reuse||!curbGrid.rise(x,z));}))){skip++;continue;}
     stash(0x9c988c,[p(s,-h,.028),p(e,-h,.028),p(e,h,.028),p(s,h,.028)]);
     for(let j=0;j<3;j++){
      const l=-h+j*h*2/3,r=l+h*2/3,color=[0xbab5a8,0xc0baad,0xb6b1a5][(i+j*2+n)%3];
      stash(color,[p(s+.008,l+.008,.035),p(e-.008,l+.008,.035),p(e-.008,r-.008,.035),p(s+.008,r-.008,.035)]);
     }
     painted+=cell;n++;
    }
   }
   panels.push({osm,metres:+painted.toFixed(2),panels:n,masked:skip});
  }
  return panels;
 })();
 for(const {a,color} of bins.values()){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.computeVertexNormals();const obj=new T.Mesh(g,masonryMaterial(color));obj.receiveShadow=true;scene.add(obj);
 }
 for(const {p,color} of props.values()){
  const m=new T.InstancedMesh(new T.BoxGeometry(1,1,1),mat(color),p.length),o=new T.Object3D();
  p.forEach(([x,y,z,w,h,d,angle],i)=>{o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.y=angle;o.updateMatrix();m.setMatrixAt(i,o.matrix);});
  m.castShadow=true;m.receiveShadow=true;scene.add(m);
 }
 return {plazaPaving,mappedFurniture,pabloWalk,sidewalks:curbGrid.lists.length,masonry:paveMaterials.size,crossings:F.crossings.length,benches:F.benches.length,fences:F.fences.length};
})();

/* PI-02 · Calle de Zeus shoulder finish (OSM w90056317). The OSM axis and width are mapped;
   concrete modules, joints and shallow edges are a visual interpretation.
   No road, grade, fixtures, colliders or navigation are added. */
const pi02Passage=(()=>{
 const row=D.coreRoadSurvey?.roads?.find(r=>r[7]==='Calle de Zeus'&&Math.hypot(r[0][0][0]+218.8,r[0][0][1]+110.08)<.03);
 if(!row)return null;
 const [[a,b],width]=row,[x,z]=a,dx=b[0]-x,dz=b[1]-z,L=Math.hypot(dx,dz), ux=dx/L,uz=dz/L;
 const Q=(u,v)=>[x+ux*u-uz*v,z+uz*u+ux*v];
 const scope=q=>q.some(([x,z])=>x>-227&&x<-167&&z>-129&&z<-96);
 const building=D.b.map(b=>b[0]).filter(scope),existingGreen=D.p.filter(scope);
 const dseg=(x,z,a,b)=>{const u=b[0]-a[0],v=b[1]-a[1],t=clampN(((x-a[0])*u+(z-a[1])*v)/(u*u+v*v||1),0,1);return Math.hypot(x-a[0]-u*t,z-a[1]-v*t);};
 const insideOrNear=(x,z,q,d)=>fundInside(x,z,q)||q.some((b,i)=>dseg(x,z,q[(i+q.length-1)%q.length],b)<d);
 const allow=(u,v)=>{
  if(Math.abs(v)<width*.5+.075||u<2.10||u>L-2.60)return false;
  const [x,z]=Q(u,v);
  return !curbGrid.carriageway(x,z)&&!curbGrid.rise(x,z)&&!parking.isCut(x,z,.15)&&
   !mallCourtyard.contains(x,z,.18)&&!outsideCut(x,z)&&
   !building.some(q=>insideOrNear(x,z,q,.11))&&!existingGreen.some(q=>insideOrNear(x,z,q,.04));
 };
 const groups={slabs:{xyz:[],uv:[]},trim:{xyz:[],uv:[]}};
 const pavingColor=0xbcb4a7,naturalKerb=0xb2a999;
 const height=(u,v,lift)=>{const p=Q(u,v);return [p[0],heightAt(...p)+lift,p[1]];};
 const K=(u)=>smoothN(Math.min((u-2.1)/3.35,(L-2.60-u)/3.35));
 function quad(g,a,b,c,d,offsets){
  const [A,B,C,E]=[a,b,c,d].map(([u,v],k)=>height(u,v,offsets[k]*K(u)+.006));
  if(c[1]>b[1]){g.xyz.push(...A,...C,...B,...A,...E,...C);g.uv.push(...a,...c,...b,...a,...d,...c);}
  else{g.xyz.push(...A,...B,...C,...A,...C,...E);g.uv.push(...a,...b,...c,...a,...c,...d);}
 }
 const clean=[];
 let discarded=0,paintedArea=0,maxLift=0;
 const N=Math.ceil((L-4.77)/.41);
 for(let i=0;i<N;i++){
  const u0=2.15+i*(L-4.82)/N,u1=2.15+(i+1)*(L-4.82)/N,u=(u0+u1)/2;
  for(const s of [-1,1]){
   const edge=width*.5+.082,wide=edge+1.62*mixR(.46,1,K(u));
   // Test both ends, midpoint, and inset boundary so no strip crosses a setback or mapped curb.
   const tested=(v,w)=>[u0,u,u1].every(t=>[v,(v+w)*.5,w].every(p=>allow(t,s*p)));
   if(tested(edge,edge+.155)){
    quad(groups.trim,[u0,s*edge],[u1,s*edge],[u1,s*(edge+.155)],[u0,s*(edge+.155)],[.016,.016,.045,.045]);
    maxLift=Math.max(maxLift,.045*K(u)+.006);
   }
   for(let v=edge+.155;v<wide-.006;v+=.23){
    const w=Math.min(v+.23,wide);
    if(w-v<.035||!tested(v,w)){discarded++;continue;}
    const rise=n=>n>wide-.26?mixR(.045,.012,clampN((n-wide+.26)/.26,0,1)):.045;
    quad(groups.slabs,[u0,s*v],[u1,s*v],[u1,s*w],[u0,s*w],[rise(v),rise(v),rise(w),rise(w)]);
    paintedArea+=(u1-u0)*(w-v);clean.push(Q(u,s*(v+w)*.5));
   }
  }
 }
 function pavingMaterial(color,isSlab){
  const matl=new T.MeshStandardMaterial({color,roughness:.89,side:T.DoubleSide});
  matl.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec2 piModule;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npiModule=uv;');
   shader.fragmentShader='varying vec2 piModule;\nfloat piNoise(vec2 p){return fract(sin(dot(p,vec2(71.37,111.19)))*11793.5);}\n'+shader.fragmentShader
    .replace('#include <color_fragment>',`#include <color_fragment>
     vec2 run=piModule/vec2(${isSlab?'.36,.28':'1.02,.18'});
     run.x+=${isSlab?'.5':'0.'}*mod(floor(run.y),2.0);
     vec2 f=abs(fract(run)-.5);
     float flatness=1.-smoothstep(.16,.66,max(fwidth(run.x),fwidth(run.y)));
     float joint=smoothstep(.467,.5,${isSlab?'max(f.x,f.y)':'f.x'});
     float seam=smoothstep(.30,.457,max(f.x,f.y))*(1.-joint);
     float stone=(piNoise(floor(run))-.5)*.135+(piNoise(floor(piModule*104.))-.5)*.055;
     diffuseColor.rgb*=1.+flatness*(stone+seam*.10-joint*.28);
    `);
  };
  matl.customProgramCacheKey=()=>isSlab?'pi02-module-slip-cast':'pi02-module-kerb';
  return matl;
 }
 const meshes=[];
 for(const [name,{xyz,uv}] of Object.entries(groups)){
  if(!xyz.length)continue;
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.computeVertexNormals();
  // Both carriageway flanks are separate; keep their authored surface normals
  // upwards even on the opposite offset, without rendering a thick obstruction.
  const norm=geo.getAttribute('normal');
  for(let i=0;i<norm.count;i++)if(norm.getY(i)<0)norm.setXYZ(i,-norm.getX(i),-norm.getY(i),-norm.getZ(i));
  const o=new T.Mesh(geo,pavingMaterial(name==='slabs'?pavingColor:naturalKerb,name==='slabs'));
  o.name='PI-02 Zeus · '+name;o.receiveShadow=true;scene.add(o);meshes.push(o);
 }
 return {length:L,paintedArea:+paintedArea.toFixed(2),centres:clean,discarded,maxLift,triangles:meshes.reduce((s,o)=>s+o.geometry.attributes.position.count/3,0)};
})();

/* Pablo Iglesias ↔ Rivas Centro: exact OSM w1495605441 and w669089582 axes,
   and tagged grass polygon w1559317283. Width and finish of paths not tagged;
   restrained mineral and modular appearances are interpretations. Visual only. */
const piPublicGround=(()=>{
 const roads=D.r.filter(([q,w,c])=>['living_street','residential','service','tertiary','secondary','primary','unclassified'].includes(c)&&q.some(([x,z])=>x>-235&&x<-10&&z>-164&&z<4));
 const paths=[
  ['1495605441',[-216.94,-.78],.73,'walk'],
  ['669089582',[-97.1,-117.95],1.19,'link']
 ];
 const turf=D.p.find(q=>q.some(p=>p[0]===-50&&p[1]===-90.54)&&q.some(p=>p[0]===-16.07&&p[1]===-170.13));
 const roofs=D.b.map(b=>b[0]).filter(q=>q.some(([x,z])=>x>-238&&x<0&&z>-180&&z<9));
 const fences=D.coreDetails.fences.map(r=>r[0]).filter(q=>q.some(([x,z])=>x>-237&&x<-50&&z>-178&&z<9));
 const bins={},stat=[],samples={},frac=clampN;
 function dist(x,z,q,stop){
  for(let i=1;i<q.length;i++){
   const [a,b]=q[i-1],[u,v]=q[i],dx=u-a,dz=v-b,f=frac(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1),0,1);
   if(Math.hypot(x-a-dx*f,z-b-dz*f)<stop)return true;
  }
  return false;
 }
 function ok(x,z,grass){
  return !curbGrid.carriageway(x,z)&&!curbGrid.rise(x,z)&&!outsideCut(x,z)&&!parking.isCut(x,z,.19)&&!mallCourtyard.contains(x,z,.19)&&
   !roofs.some(q=>fundInside(x,z,q)||dist(x,z,[...q,q[0]],.12))&&!fences.some(q=>dist(x,z,q,.17))&&
   !roads.some(([q,w])=>dist(x,z,q,w*.5+.09))&&(!grass||!D.coreDetails.sidewalks.some(([q])=>dist(x,z,q,.9)));
 }
 function face(k,a,b,c){
  const x=(a[0]+b[0]+c[0])/3,z=(a[1]+b[1]+c[1])/3;
  const g=k==='grass';
  if(![a,b,c,[(a[0]+b[0])/2,(a[1]+b[1])/2],[(b[0]+c[0])/2,(b[1]+c[1])/2],[(c[0]+a[0])/2,(c[1]+a[1])/2],[x,z]].every(p=>ok(...p,g)))return false;
  const f=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),out=bins[k]??=[];
  for(const [x,z] of f>0?[a,c,b]:[a,b,c])out.push(x,heightAt(x,z)+(g?.015:.038),z);
  (samples[k]??=[]).push([x,z]);return Math.abs(f)*.5;
 }
 for(const [id,p,w,k] of paths){
  const [q]=D.r.find(([q,w,c])=>(c==='footway'||c==='pedestrian')&&q[0][0]===p[0]&&q[0][1]===p[1])||[];
  if(!q)continue;
  let m2=0;
  for(let i=1;i<q.length;i++){
   const a=q[i-1],b=q[i],L=projected(a,b),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L,N=Math.ceil(L/.8);
   const p=(u,v)=>[a[0]+u*dx-v*dz,a[1]+u*dz+v*dx];
   for(let j=0;j<N;j++)for(let n=0;n<4;n++){
    const u=j*L/N,v=(j+1)*L/N,l=(n*.5-1)*w,r=l+w*.5;
    m2+=Number(face(k,p(u,l),p(v,l),p(v,r)))+Number(face(k,p(u,l),p(v,r),p(u,r)));
   }
  }
  stat.push({id,m2:+m2.toFixed(2),samples:samples[k]?.length||0});
 }
 if(turf){
  let area=0;
  function sub(a,b,c,depth){
   if(depth<=0||Math.max(projected(a,b),projected(b,c),projected(c,a))<1.38){area+=Number(face('grass',a,b,c));return;}
   const mid=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2],u=mid(a,b),v=mid(b,c),w=mid(c,a);
   sub(a,u,w,depth-1);sub(u,b,v,depth-1);sub(w,v,c,depth-1);sub(u,v,w,depth-1);
  }
  for(const p of T.ShapeUtils.triangulateShape(turf.map(a=>new T.Vector2(...a)),[]))sub(...p.map(i=>turf[i]),5);
  stat.push({id:'1559317283',m2:+area.toFixed(2),samples:samples.grass?.length||0});
 }
 const colors={walk:0xbdb7a5,link:0xb8ac99,grass:0x788452};
 for(const [k,v] of Object.entries(bins)){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();
  const m=new T.MeshStandardMaterial({color:colors[k],roughness:.96});
  m.onBeforeCompile=s=>{
   s.vertexShader='varying vec2 picGround;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npicGround=position.xz;');
   s.fragmentShader='varying vec2 picGround;\nfloat picRand(vec2 p){return fract(sin(dot(p,vec2(71.11,18.79)))*9471.75);}\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 p=picGround;
    float textureA=picRand(floor(p*${k==='grass'?'32.':'83.'}))-.5;
    float textureB=picRand(floor(p*${k==='grass'?'2.2':'14.'}))-.5;
    float damp=1.-smoothstep(.07,.58,max(fwidth(p.x),fwidth(p.y)));
    diffuseColor.rgb*=1.+textureA*damp*.11+textureB*.10;
    ${k==='link'?`vec2 q=mat2(.971,-.238,.238,.971)*p/vec2(.45,.32);
      q.x+=.5*mod(floor(q.y),2.); vec2 f=abs(fract(q)-.5);
      float anti=1.-smoothstep(.15,.55,max(fwidth(q.x),fwidth(q.y)));
      diffuseColor.rgb*=1.-anti*.21*smoothstep(.454,.499,max(f.x,f.y));`:''}
   `);
  };
  m.customProgramCacheKey=()=> 'pi48-'+k;
  const o=new T.Mesh(g,m);o.name='PI acceso público · '+k;o.receiveShadow=true;scene.add(o);
 }
 return {features:stat,samples};
})();

/* Public paths and garden geometry: OpenStreetMap contributors (ODbL).
   Width, finish and planting treatment are illustrative; no changes to navigation. */
const naranjoGround=(()=>{
 const axes={"197921117":[[62.22,-637.75],[60.24,-637.48],[13.52,-606.21],[-39.86,-570.5],[-87.15,-540.03],[-106.13,-527.79],[-140.17,-505.59]],"197921124":[[29.25,-570.95],[26.29,-565.28],[-20.0,-534.09],[-44.7,-517.58],[-49.02,-515.54],[-55.39,-515.54],[-64.95,-512.58],[-69.95,-509.86],[-76.32,-503.94],[-80.19,-498.72],[-84.06,-492.36],[-114.28,-471.28],[-118.42,-468.39]],"197921127":[[13.52,-606.21],[9.91,-597.07],[9.91,-591.39],[11.04,-584.8],[13.55,-580.95],[21.74,-573.9],[29.25,-570.95],[38.85,-568.26],[42.19,-567.69],[44.02,-567.38]],"539378454":[[9.07,-843.28],[12.2,-841.92],[13.76,-839.1],[43.71,-737.98],[44.37,-735.73],[47.44,-725.03],[50.3,-715.03],[55.24,-695.33],[58.94,-673.84],[60.29,-662.95],[60.48,-661.37],[60.48,-654.48],[60.58,-645.08],[60.54,-643.48],[60.48,-640.29],[60.24,-637.48],[57.74,-617.79],[54.86,-604.73],[50.16,-586.62],[42.19,-567.69],[12.72,-503.98]],"539385208":[[54.5,-642.4],[-142.62,-515.29],[-144.86,-514.01],[-186.36,-490.21],[-228.19,-473.23]],"539385210":[[54.5,-642.4],[59.26,-644.5],[60.58,-645.08],[68.04,-647.03],[75.74,-649.55]],"1409770176":[[-36.18,-570.95],[6.38,-599.45],[5.35,-593.73],[6.15,-588.93],[8.15,-584.04],[-30.65,-561.0],[-36.18,-570.95]],"1409770177":[[-24.02,-550.98],[12.11,-574.84],[19.49,-571.36],[26.26,-569.59],[-18.01,-540.41],[-24.02,-550.98]],"1409770178":[[58.41,-633.25],[15.49,-604.96],[11.94,-597.21],[11.94,-590.79],[13.2,-585.46],[17.7,-580.41],[24.86,-576.44],[33.58,-575.18],[42.25,-575.74],[44.43,-576.01],[49.21,-587.03],[57.87,-625.88],[58.41,-633.25]]};
 const pathIds=['197921117','197921127','197921124'];
 const gardenIds=['1409770176','1409770177','1409770178'];
 const cycling=['539378454','539385208','539385210'];
 const modelBounds=([x,z])=>x>-175&&x<80&&z>-760&&z<-440;
 const collisionBuildings=D.b.map(b=>b[0]).filter(q=>q.some(modelBounds));
 const hardRoads=D.r.filter(([q,w,c])=>q.some(modelBounds)&&['living_street','residential','service','tertiary','secondary','primary','unclassified'].includes(c));
 const strips=hardRoads.map(([q,w])=>[q,w*.5+.09]).concat(cycling.map(id=>[axes[id],1.22]));
 const edgeDist=(p,q)=>{
  let min=Infinity;
  for(let i=1;i<q.length;i++){
   const a=q[i-1],b=q[i],x=b[0]-a[0],z=b[1]-a[1];
   const u=clampN(((p[0]-a[0])*x+(p[1]-a[1])*z)/(x*x+z*z||1),0,1);
   min=Math.min(min,(a[0]+u*x-p[0])**2+(a[1]+u*z-p[1])**2);
  }
  return Math.sqrt(min);
 };
 const gardens=gardenIds.map(id=>axes[id].slice(0,-1));
 const allPaths=pathIds.map(id=>axes[id]);
 const midpoint=(a,b)=>[(a[0]+b[0])*.5,(a[1]+b[1])*.5];
 function allowed(p,isGarden){
  const [x,z]=p;
  return modelBounds(p)&&!curbGrid.carriageway(x,z)&&!curbGrid.rise(x,z)&&
   !outsideCut(x,z)&&!collisionBuildings.some(q=>fundInside(x,z,q))&&
   !strips.some(([q,w])=>edgeDist(p,q)<w)&&
   (isGarden?!allPaths.some(q=>edgeDist(p,q)<1.07):!gardens.some(q=>fundInside(x,z,q)));
 }
 const features=[],geom={garden:[],walk:[]};
 function triangle(k,a,b,c,stat){
  const center=[(a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3];
  if(![a,b,c,midpoint(a,b),midpoint(b,c),midpoint(c,a),center].every(p=>allowed(p,k==='garden')))return false;
  const det=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  if(Math.abs(det)<.00001)return false;
  for(const [x,z] of det<0?[a,b,c]:[a,c,b])geom[k].push(x,heightAt(x,z)+(k==='garden'?.042:.062),z);
  stat.area+=Math.abs(det)*.5;stat.centres.push(center);return true;
 }
 for(const id of pathIds){
  const q=axes[id],stat={id,area:0,length:0,centres:[],walk:[]};
  const W=.91;
  for(let i=1;i<q.length;i++){
   const a=q[i-1],b=q[i],L=projected(a,b),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L,N=Math.ceil(L/.45);
   const p=(j,s)=>[a[0]+j*L/N*dx-s*dz,a[1]+j*L/N*dz+s*dx];
   for(let j=0;j<N;j++){
    let valid=0;
    for(const [l,h] of [[-W,-W/2],[-W/2,0],[0,W/2],[W/2,W]]){
     const u=p(j,l),v=p(j+1,l),w=p(j+1,h),x=p(j,h);
     valid+=Number(triangle('walk',u,v,w,stat))+Number(triangle('walk',u,w,x,stat));
    }
    if(valid>=4){stat.length+=L/N;stat.walk.push([p(j,0),p(j+1,0)]);}
   }
  }
  features.push(stat);
 }
 for(let i=0;i<gardens.length;i++){
  const q=gardens[i],stat={id:gardenIds[i],area:0,centres:[]};
  function sub(a,b,c,depth){
   if(depth<=0||Math.max(projected(a,b),projected(b,c),projected(c,a))<1.6){triangle('garden',a,b,c,stat);return;}
   const u=midpoint(a,b),v=midpoint(b,c),w=midpoint(c,a);
   sub(a,u,w,depth-1);sub(u,b,v,depth-1);sub(w,v,c,depth-1);sub(u,v,w,depth-1);
  }
  for(const is of T.ShapeUtils.triangulateShape(q.map(a=>new T.Vector2(...a)),[]))sub(...is.map(j=>q[j]),6);
  features.push(stat);
 }
 const meshes={};
 for(const [k,v] of Object.entries(geom)){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();
  const m=new T.MeshStandardMaterial({color:k==='garden'?0x657445:0xc2b39e,roughness:.96});
  m.onBeforeCompile=s=>{
   s.vertexShader='varying vec2 nrGround;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nnrGround=position.xz;');
   s.fragmentShader='varying vec2 nrGround;\nfloat nrRand(vec2 p){return fract(sin(dot(p,vec2(71.11,18.79)))*9471.75);}\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 p=nrGround;
    float damp=1.-smoothstep(.06,.45,max(fwidth(p.x),fwidth(p.y)));
    diffuseColor.rgb*=1.+(nrRand(floor(p*26.))-.5)*damp*.16+(nrRand(floor(p*3.))-.5)*.09;
    ${k==='walk'?'vec2 q=mat2(.834,-.552,.552,.834)*p/vec2(.45,.30); q.x+=.5*mod(floor(q.y),2.); float a=1.-smoothstep(.13,.5,max(fwidth(q.x),fwidth(q.y))); vec2 d=abs(fract(q)-.5); diffuseColor.rgb*=1.-.24*a*smoothstep(.454,.499,max(d.x,d.y));':''}
   `);
  };
  m.customProgramCacheKey=()=> 'naranjo055-'+k;
  const o=new T.Mesh(g,m);o.name='Naranjo · '+k;o.receiveShadow=true;scene.add(o);meshes[k]=o;
 }
 return {features,allowed,meshes};
})();

/* Grimey Factory, Cincel 2. Original reconstruction of the frontage shown on
   grimey.com/pages/shop/factory and official Block Party footage.
   Original materials and generic lettering; no video frames or mural art included. */
const grimeyFactory=(()=>{
 const pt=[414.6,756.41],r=D.b.find(b=>b[3]==='670998132');
 D.poi.push(['Grimey Factory · Cincel 2',pt]);
 if(!r)return {pt,facade:false};
 const [q,h]=r,a=q.at(-1),b=q[0],L=projected(a,b);
 if(L<14||L>16)return {pt,facade:false};
 const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L,e={a,dx,dz,nx:dz,nz:-dx};
 const base=datumOf(q).cy,top=base+h;
 const ground=u=>heightAt(...localPt(e,u,.09));
 const sill=u=>Math.min(base+.86,Math.max(base-.10,ground(u)+.045));
 const angle=-Math.atan2(dz,dx),parts={upper:0,showcases:0,signs:0};
 const pigment=(color,roughness=.85,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const black=pigment(0x171b1b,.57,.13), cap=pigment(0x314d43,.55,.18), concrete=pigment(0xbebcaa), rails=pigment(0x292d2e,.6,.16), blind=pigment(0x393834);
 function box(u,y,v,w,hh,d,m,shadow=false) {
  const mesh=new T.Mesh(new T.BoxGeometry(w,hh,d),m);
  const [x,z]=localPt(e,u,v);mesh.position.set(x,y,z);mesh.rotation.y=angle;
  mesh.castShadow=shadow;mesh.receiveShadow=true;scene.add(mesh);return mesh;
 }
 const bricks=document.createElement('canvas');bricks.width=1024;bricks.height=512;
 const g=bricks.getContext('2d');g.fillStyle='#b9aaa1';g.fillRect(0,0,1024,512);
 const shades=['#906147','#a87352','#804e38','#b58260','#b48157','#986447','#87593f'];
 for(let j=0;j<90;j++)for(let i=-1;i<72;i++){
  const seed=Math.abs(Math.sin(j*31.22+i*12.18)*43758.5453)%1;
  g.fillStyle=shades[Math.floor(seed*shades.length)];
  g.fillRect(i*15+(j%2?7:0),j*5.7,14,4.8);
 }
 const lo=Math.min(...[0,L/4,L/2,.75*L,L].map(ground))-.23;
 mural(bricks,e,L/2,(lo+top)/2,.041,L-.018,top-lo);
 box(L/2,top-.044,.067,L+.05,.088,.15,cap,true);
 const band=base+3.00,concreteBar=base+4.91;
 box(L/2,concreteBar,.072,L-.06,.103,.071,concrete);
 for(const f of [.025,.278,.512,.748,.988])box(L*f,(band+.33+top)/2,.069,.094,top-band-.33,.067,concrete);
 // Upper openings: upright blue glass, one shallow transom and two tall columns.
 const glassUpper=[0x4e7794,0x6a91a9,0x577e99,0x7a9cad].map(x=>pigment(x,.27,.25));
 const glassLower=[0x293d3d,0x304045,0x3e4c4a,0x2d393c].map(x=>pigment(x,.37,.22));
 function glazed(u,low,high,w,glass,kind,i){
  const y=(high+low)/2,H=high-low,t=.095;
  box(u,y,.075,w+.115,H+.10,.058,black,true);
  box(u,y,.103,w,H,.035,rails);
  const C=kind==='upper'?[0,.34,.65,1]:[0,.31,.68,1],R=kind==='upper'?[0,.24,.55,1]:[0,.24,.77,1];
  for(let m=1;m<C.length;m++)for(let n=1;n<R.length;n++){
   const X=C[m]-C[m-1],Y=R[n]-R[n-1];
   const p=(C[m]+C[m-1]-1)*.5*w;
   box(u+p,high-(R[n]+R[n-1])*.5*H,.127,X*w-t,Y*H-t,.017,glass[(i+m+n)%glass.length]);
  }
 }
 for(const [i,f] of [.113,.33,.557,.801].entries()){
  glazed(L*f,band+.34,base+4.50,L*[.137,.151,.161,.173][i],glassUpper,'upper',i);
  parts.upper++;
 }
 // Street-level glass ends at the sloping existing modeled apron, not datumOf.
 for(const [i,f] of [.105,.307,.508,.76].entries()){
  const u=L*f,w=L*[.146,.155,.171,.188][i];
  const y=Math.max(sill(u-w*.4),sill(u+w*.4));
  glazed(u,y+.228,band-.30,w,glassLower,'store',i);
  box(u,y+.113,.108,w,.226,.069,black);
  if(i===1||i===2){
   for(const s of [-1,1])box(u+s*.114,y+1.00,.157,.021,.235,.055,concrete);
  }
  parts.showcases++;
 }
 // Original neutral cladding on piers; no reproduction of the photo posters.
 for(const [i,f] of [.026,.209,.413,.629,.924].entries()){
  const u=L*f, y=sill(u),w=L*[.044,.039,.043,.052,.059][i];
  box(u,(y+band-.28)/2,.071,w,band-.28-y,.062,i%2?blind:concrete);
 }
 // Continuous black projecting fascia, with three separate signs as in the
 // reference. Ordinary typesetting rather than the logo or photo montage.
 box(L/2,band,.22,L+.02,.52,.36,black,true);
 for(const [i,f] of [.907,.618,.206].entries()){
  const u=L*f,w=L*.117;
  box(u,band,.427,w,.33,.028,rails);
  for(const s of [-1,1]){
   box(u,band+s*.155,.447,w,.013,.012,concrete);
   box(u+s*(w/2-.008),band,.447,.014,.31,.012,concrete);
  }
  const glyphs=document.createElement('canvas');glyphs.width=512;glyphs.height=100;
  const ink=glyphs.getContext('2d');ink.fillStyle='#f3f0e5';ink.textAlign='center';ink.textBaseline='middle';
  ink.font='700 75px system-ui';ink.fillText('G R I M E Y',256,51,490);
  mural(glyphs,e,u,band,.458,w*.93,.279);
  parts.signs++;
 }
 for(const f of [.76,.422,.057])sign('F A C T O R Y',e,L*f,band,.418,L*.12,.207,'#b5b3aa');
 // Facade uplights sit above the fascia; the glow is local to the wall.
 const lamps=new T.Group();lamps.name='Grimey · iluminación de fachada';scene.add(lamps);
 const lightFace=pigment(0xcbb796,.46,.18);
 const glow=document.createElement('canvas');glow.width=64;glow.height=128;
 const gl=glow.getContext('2d'), pixels=gl.createImageData(64,128);
 for(let j=0;j<128;j++)for(let i=0;i<64;i++){
  const h=(127-j)/127, u=(i-31.5)/(4+h*28), k=(j*64+i)*4;
  pixels.data[k]=255;pixels.data[k+1]=211;pixels.data[k+2]=157;
  pixels.data[k+3]=Math.round(250*Math.exp(-2.2*u*u-2.8*h)*Math.min(1,h*37)*Math.max(0,1-h*h*h));
 }
 gl.putImageData(pixels,0,0);
 const glowTex=new T.CanvasTexture(glow);glowTex.colorSpace=T.SRGBColorSpace;
 const glowMat=new T.MeshBasicMaterial({map:glowTex,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.88,toneMapped:false,side:T.DoubleSide});
 for(const f of [.222,.451,.676,.91]){
  const u=L*f;box(u,band+.325,.24,.188,.095,.15,rails);
  box(u,band+.376,.23,.145,.024,.105,lightFace);
  const m=new T.Mesh(new T.PlaneGeometry(1.48,1.98),glowMat);
  const [x,z]=localPt(e,u,.145);m.position.set(x,band+1.30,z);m.rotation.y=angle;lamps.add(m);
 }
 lamps.visible=false;
 return {pt,facade:true,lights:lamps,id:r[3],face:[a,b],length:L,parts,groundRange:[ground(0),ground(L)]};
})();

/* Cincel 2: rear mass/roof and forecourt from mapped footprints + PNOA.
   Block Party reel confirms mesh over mural panels, open deck, DJ and lateral
   speakers. Position and size of furniture remain approximate. */
const grimeyYard=(()=>{
 const rear=D.b.find(b=>b[3]==='658571805'),canopy=D.b.find(b=>b[3]==='670998133');
 if(!rear||!canopy)return null;
 const site=new T.Group(),show=new T.Group();site.name='Grimey · nave y patio';show.name='Montaje temporal · Block Party';site.add(show);show.visible=false;scene.add(site);
 const tone=(color,roughness=.82,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide});
 const concrete=tone(0x989891),metal=tone(0xb7b9b4,.62,.22),dark=tone(0x343737,.78,.08),glass=tone(0x5e6f75,.41,.13),rail=tone(0xe4e1d9);
 function box(x,y,z,w,h,d,m,yaw=0,parent=site,cast=true){
  const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.rotation.y=yaw;o.castShadow=cast;o.receiveShadow=true;parent.add(o);return o;
 }
 function skin(q,y,m){
  const p=q.map(u=>new T.Vector2(...u)),v=[];
  for(const tri of T.ShapeUtils.triangulateShape(p,[]))for(const j of tri){
   const [x,z]=q[j];v.push(x,typeof y==='function'?y(x,z):y,z);
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.computeVertexNormals();
  const o=new T.Mesh(geo,m);o.receiveShadow=true;site.add(o);return o;
 }
 function line(x,z,X,Z,y,m,w=.05,h=.07,parent=site){
  const l=Math.hypot(X-x,Z-z);return box((X+x)/2,y,(Z+z)/2,l,h,w,m,-Math.atan2(Z-z,X-x),parent,false);
 }
 // Measured aerial direction, approximate covering material. The roof skin
 // stays on the original building polygon and does not obscure the shopfront.
 const q=rear[0],Y=datumOf(q).cy+rear[1],x0=416,z0=759,ang=.846,d=[Math.cos(ang),Math.sin(ang)],n=[d[1],-d[0]];
 const rim=tone(0x9ea29d,.66,.17),rib=tone(0xa6a9a4,.66,.20);
 skin(q,Y+.017,metal);
 for(let i=0;i<q.length;i++)line(...q[i],...q[(i+1)%q.length],Y-.035,rim,.11,.14);
 const trim=[],roofQ=q;
 for(let j=-29;j<31;j+=1.02){
  let run=null;
  for(let u=-37;u<=38.01;u+=.26){
   const x=x0+n[0]*j+d[0]*u,z=z0+n[1]*j+d[1]*u;
   if(fundInside(x,z,roofQ)){if(!run)run=[x,z];}
   else if(run){const X=x-d[0]*.35,Z=z-d[1]*.35;if(Math.hypot(X-run[0],Z-run[1])>.30)trim.push([...run,X,Z]);run=null;}
  }
 }
 if(trim.length){
  const ribs=new T.InstancedMesh(new T.BoxGeometry(1,.018,.036),rib,trim.length),o=new T.Object3D();
  trim.forEach(([x,z,X,Z],i)=>{o.position.set((x+X)*.5,Y+.027,(z+Z)*.5);o.rotation.y=-Math.atan2(Z-z,X-x);o.scale.x=Math.hypot(X-x,Z-z);o.updateMatrix();ribs.setMatrixAt(i,o.matrix);});
  ribs.receiveShadow=true;site.add(ribs);
 }
 const vents=[[402.66,748.80],[408.41,756.37],[414.93,763.55],[420.93,770.09]];
 for(const [x,z] of vents)if(fundInside(x,z,q)){
  box(x,Y+.16,z,2.4,.28,.51,rim,-ang);
  box(x,Y+.312,z,2.19,.042,.38,glass,-ang);
 }
 const cy=datumOf(canopy[0]).cy+canopy[1];
 skin(canopy[0],cy+.023,tone(0xbebdb0,.7,.15));
 for(let i=0;i<canopy[0].length;i++)line(...canopy[0][i],...canopy[0][(i+1)%canopy[0].length],cy-.025,rim,.085,.12);
 // Subtle 1 m pavement mesh conforms to the existing terrain instead of
 // flattening it. Outer geometry follows the visible north apron and excludes the road.
 const court=[[390,727],[394,710],[408,699],[422,720],[407,732],[395,741]];
 const rows=D.b.filter(([v])=>v.some(([x,z])=>x>374&&x<445&&z>684&&z<753));
 const safe=(x,z)=>fundInside(x,z,court)&&!curbGrid.carriageway(x,z)&&!rows.some(([v])=>fundInside(x,z,v));
 const mix=(A,B)=>A.map((v,i)=>(v+B[i])*.5),area=[];
 function sub(A,B,C,depth){
  if(depth>0){const ab=mix(A,B),bc=mix(B,C),ca=mix(C,A);sub(A,ab,ca,depth-1);sub(ab,B,bc,depth-1);sub(ca,bc,C,depth-1);sub(ab,bc,ca,depth-1);return;}
  if([A,B,C,mix(A,B),mix(B,C),mix(C,A)].every(u=>safe(...u)))area.push(A,B,C);
 }
 for(const ids of T.ShapeUtils.triangulateShape(court.map(u=>new T.Vector2(...u)),[]))sub(...ids.map(i=>court[i]),5);
 if(area.length){
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(area.flatMap(([x,z])=>[x,heightAt(x,z)+.041,z]),3));geo.computeVertexNormals();
  const o=new T.Mesh(geo,concrete);o.receiveShadow=true;site.add(o);
 }
 // Ground equipment must remain within the inferred apron and outside built footprints.
 const hoop=[404.86,714.72],hoopSafe=safe(...hoop);
 const hoopYaw=.53;
 const hoopPoint=(x,z,u,v)=>[x+u*Math.cos(hoopYaw)+v*Math.sin(hoopYaw),z-u*Math.sin(hoopYaw)+v*Math.cos(hoopYaw)];
 if(hoopSafe){
  const [x,z]=hoop,y=heightAt(x,z);
  const atHoop=(u,v,Y,w,h,d,m)=>{const [X,Z]=hoopPoint(x,z,u,v);return box(X,Y,Z,w,h,d,m,hoopYaw);};
  atHoop(0,0,y+.105,.60,.21,.56,dark);
  atHoop(0,0,y+1.69,.105,3.38,.105,rail);
  atHoop(-.32,0,y+3.26,.70,.077,.088,rail);
  atHoop(-.66,0,y+3.35,.087,.89,1.55,glass);
  atHoop(-.71,0,y+3.31,.025,.42,.69,rail);
  const ring=new T.Mesh(new T.TorusGeometry(.23,.023,7,20),tone(0xc15b33));
  const [rx,rz]=hoopPoint(x,z,-.92,0);
  ring.position.set(rx,y+3.04,rz);ring.rotation.x=-Math.PI*.5;site.add(ring);
  const cord=tone(0xe1dfd7);
  for(let k=0;k<8;k++){const a=k*Math.PI/4,b=a+Math.PI/8;
   const o=new T.Mesh(new T.CylinderGeometry(.008,.008,.42,4),cord);
   const v1=new T.Vector3(rx+.22*Math.cos(a),y+3.035,rz+.22*Math.sin(a)),v2=new T.Vector3(rx+.127*Math.cos(b),y+2.660,rz+.127*Math.sin(b));
   o.position.copy(v1).add(v2).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v1.sub(v2).normalize());site.add(o);
  }
 }
 // Geometry traced on IGN and matched to the owner's paint annotations;
 // panel heights, hardware and graffiti art are illustrative, not copied.
 const returns=[[[392.4,729.35],[395.2,719.98]],[[395.2,719.98],[398.85,705.2]],[[398.85,705.2],[399.7,702.35]]];
 const graffitiWall=[[399.7,702.35],[418.45,731.37]];
 const gateA=returns[0][0],gateB=[390.6,735.3],gateEnd=[389.38,739.36];
 const fenceRuns=[...returns.map(([a,b])=>({a,b,paint:false})),{a:graffitiWall[0],b:graffitiWall[1],paint:true},{a:gateB,b:gateEnd,paint:false,gate:true}];
 const wallMat=tone(0x9e9a90,.94),metalFence=tone(0x293d32,.72,.26),blueRail=tone(0x435f83,.66,.31);
 const capStone=tone(0xb7b2a1,.91);
 const stone=document.createElement('canvas');stone.width=256;stone.height=96;
 const st=stone.getContext('2d');st.fillStyle='#938e7d';st.fillRect(0,0,256,96);
 for(let j=0;j<3;j++)for(let i=-1;i<6;i++){
  const h=i*52+(j%2?26:0),v=j*32;const shades=['#c2bbab','#b4ab96','#c6bdab','#bcb29d'];
  st.fillStyle=shades[(i+5+j*3)%4];st.fillRect(h+1,v+2,49,26);
  for(let k=0;k<20;k++){st.fillStyle=k%2?'rgba(75,61,44,.16)':'rgba(248,238,218,.32)';
   st.fillRect(h+2+(k*37+i*7+125)%47,v+3+(k*17+j*7)%23,2+k%3,1+k%2);}
 }
 const stoneTex=new T.CanvasTexture(stone);stoneTex.colorSpace=T.SRGBColorSpace;
 const stoneWall=new T.MeshStandardMaterial({map:stoneTex,roughness:.98,side:T.DoubleSide});
 const gateShade=tone(0x272d2a,.56,.27);
 const art=document.createElement('canvas');art.width=1024;art.height=192;
 const g=art.getContext('2d');g.fillStyle='#77726b';g.fillRect(0,0,1024,192);
 for(let i=0;i<34;i++){
  const h=i*31,s=20*Math.sin(i*1.93);
  g.fillStyle=['#a65468','#58b5a7','#c2ad58','#455a83','#a0a8a1'][i%5];
  g.beginPath();g.moveTo(h-20,101+s);g.lineTo(h+20,19+s);g.lineTo(h+49,38+s);g.lineTo(h+11,111+s);g.closePath();g.fill();
 }
 g.lineWidth=5;g.strokeStyle='#cbc5ad';
 for(let i=0;i<5;i++){g.beginPath();g.moveTo(i*208,105);g.bezierCurveTo(i*208+140,19,i*208+65,10,i*208+214,91);g.stroke();}
 // Original second row of tags, separated by the dark joint of the mural.
 g.fillStyle='#514940';g.fillRect(0,125,1024,5);
 for(let j=0;j<44;j++){
  const x=j*24,y=156+Math.cos(j*2.7)*15;
  g.strokeStyle=['#86c5bd','#a9ae74','#d9997b','#8e7ab3','#d8cbb7'][j%5];g.lineWidth=5+j%4;
  g.beginPath();g.moveTo(x-3,y+22);g.lineTo(x+10,y-10);g.quadraticCurveTo(x+37,y-15,x+28,y+20);g.lineTo(x+49,y-3);g.stroke();
 }
 const paint=new T.CanvasTexture(art);paint.colorSpace=T.SRGBColorSpace;
 const wire=document.createElement('canvas');wire.width=256;wire.height=96;
 const wg=wire.getContext('2d');wg.strokeStyle='#344a3d';wg.lineWidth=2.3;
 for(let u=0;u<=256;u+=10){wg.beginPath();wg.moveTo(u,0);wg.lineTo(u,96);wg.stroke();}
 for(let u=7;u<96;u+=19){wg.beginPath();wg.moveTo(0,u);wg.lineTo(256,u);wg.stroke();}
 const tex=new T.CanvasTexture(wire);
 const fenceMat=new T.MeshStandardMaterial({map:tex,transparent:true,alphaTest:.32,side:T.DoubleSide});
 const blueWire=wire.cloneNode();blueWire.width=256;blueWire.height=96;
 const bctx=blueWire.getContext('2d');bctx.drawImage(wire,0,0);
 bctx.globalCompositeOperation='source-in';bctx.fillStyle='#485f86';bctx.fillRect(0,0,256,96);
 const railMesh=new T.MeshStandardMaterial({map:new T.CanvasTexture(blueWire),transparent:true,alphaTest:.32,side:T.DoubleSide});
 const paintedMat=new T.MeshStandardMaterial({map:paint,roughness:.91,side:T.DoubleSide});
 function quad(points,uv,mat,n){
  const g=new T.BufferGeometry(),ix=[0,1,2,0,2,3];
  g.setAttribute('position',new T.Float32BufferAttribute(ix.flatMap(i=>points[i]),3));
  g.setAttribute('uv',new T.Float32BufferAttribute(ix.flatMap(i=>uv[i]),2));g.computeVertexNormals();
  const o=new T.Mesh(g,mat);o.name=n;o.receiveShadow=true;site.add(o);
 }
 let fenceMetres=0,muralMetres=0;const collisions=[];
 for(const {a,b,paint:art,gate} of fenceRuns){
  const L=projected(a,b),parts=Math.ceil(L/2.1),ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;
  // Interior face of mural points into the forecourt (southwest).
  const nx=-uz,nz=ux, H=art?3.07:(gate?.60:.64),F=art?.89:1.15;
  const xy=(u,w=0)=>[a[0]+u*ux+w*nx,a[1]+u*uz+w*nz];
  for(let j=0;j<parts;j++){
   const u=L*j/parts, v=L*(j+1)/parts, A=xy(u),B=xy(v),M=xy((u+v)/2);
   if([A,B,M].some(p=>curbGrid.carriageway(...p)||rows.some(([q])=>fundInside(...p,q))))continue;
   const ya=heightAt(...A)-.04,yb=heightAt(...B)-.04;
   const point=(t,w,y)=>{const [x,z]=xy(t,w);return [x,y,z];};
   const P=(u,y,v,y2,w)=>[point(u,w,y),point(v,w,y2)];
   const uv=[[0,0],[1,0],[1,1],[0,1]],c=art?.24:.17;
   const mh=H+(gate?.16:0),topy=ya+mh,topY=yb+mh;
   for(const w of [-c,c]){
    quad([...P(u,ya,v,yb,w),...P(u,topy,v,topY,w).reverse()],uv,art?wallMat:stoneWall,art?'muro de contención':'murete de bloque');
   }
   quad([point(u,-c-.023,topy),point(v,-c-.023,topY),point(v,c+.023,topY),point(u,c+.023,topy)],uv,capStone,'albardilla');
   if(art){
    quad([...P(u,ya+.03,v,yb+.03,c+.012),...P(u,ya+H-.035,v,yb+H-.035,c+.012).reverse()],
      [[u/L,0],[v/L,0],[v/L,1],[u/L,1]],paintedMat,'grafiti lateral');
    muralMetres+=v-u;
   }
   const netBase=gate?ya+.12:topy,netEnd=gate?yb+.12:topY,netHeight=gate?1.80:F;
   quad([...P(u,netBase,v,netEnd,0),...P(u,netBase+netHeight,v,netEnd+netHeight,0).reverse()],uv,art?railMesh:fenceMat,art?'barandilla azul superior':gate?'hoja de portón recogida':'malla verde del cierre');
   const [x,z]=A, frame=art?blueRail:gate?gateShade:metalFence;
   box(x,netBase+netHeight*.51,z,gate?.086:.056,netHeight+.08,gate?.086:.056,frame,0,site,false);
   const beamY=(netBase+netEnd)*.5+netHeight;
   line(...A,...B,beamY,frame,gate?.055:.035,gate?.060:.042);
   collisions.push([A,B]);fenceMetres+=v-u;
  }
 }
 const gatePillars=[gateA,gateB];
 for(const [x,z] of gatePillars)if(!curbGrid.carriageway(x,z)){
  const y=heightAt(x,z);box(x,y+.97,z,.16,1.94,.18,gateShade);
 }
 // Portón representado abierto: su guía queda enrasada y no crea colisión.
 const midGate=fundMix(gateA,gateB,.5),gateOpen=!curbGrid.carriageway(...midGate);
 if(gateOpen){
  const gw=projected(gateA,gateB),nr=Math.ceil(gw/.53);
  for(let i=0;i<nr;i++){
   const aa=fundMix(gateA,gateB,i/nr),bb=fundMix(gateA,gateB,(i+1)/nr),m=fundMix(aa,bb,.5);
   if(!curbGrid.carriageway(...m))line(...aa,...bb,heightAt(...m)+.018,gateShade,.053,.019);
  }
 }
 // Markings on the apron near the mural (not inferred public-road markings).
 const parkingInk=tone(0xc9c5b7,.93);
 const [ab,bb]=graffitiWall,len=projected(ab,bb),nx=-(bb[1]-ab[1])/len,nz=(bb[0]-ab[0])/len;
 let parkingLines=0;
 for(let i=0;i<8;i++){
  const m=fundMix(ab,bb,(2.3+i*2.55)/len),x=m[0]+nx*1.03,z=m[1]+nz*1.03;
  if(Math.hypot(x-hoop[0],z-hoop[1])<2.8)continue;
  const pts=Array.from({length:10},(_,k)=>[x+nx*k*.42,z+nz*k*.42]);
  if(!pts.every(p=>safe(...p)))continue;
  for(let j=1;j<pts.length;j++){
   const a=pts[j-1],b=pts[j],c=fundMix(a,b,.5);
   line(...a,...b,heightAt(...c)+.055,parkingInk,.096,.008);
  }
  parkingLines++;
 }
 if(collisions.length)extraGroundObstacles.push((x,z)=>{
  if(x<386||x>420||z<701||z>741)return false;
  return collisions.some(([a,b])=>{
   const dx=b[0]-a[0],dz=b[1]-a[1],t=clampN(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz),0,1);
   return (x-a[0]-dx*t)**2+(z-a[1]-dz*t)**2<.24**2;
  });
 });
 const wallSafe=muralMetres>0;
 // The Block Party shows an open, unroofed deck. Keep the audience-facing
 // side open toward the shopfront; absolute position and dimensions are inferred.
 const stage=[400.9,722.8],stageYaw=.52,at=(u,v)=>[stage[0]+u*Math.cos(stageYaw)+v*Math.sin(stageYaw),stage[1]-u*Math.sin(stageYaw)+v*Math.cos(stageYaw)];
 const samples=[-2.9,0,2.9].flatMap(u=>[-1.85,0,1.85].map(v=>at(u,v)));
 const stageLocal=([x,z])=>{
  const dx=x-stage[0],dz=z-stage[1];
  return [dx*Math.cos(stageYaw)-dz*Math.sin(stageYaw),dx*Math.sin(stageYaw)+dz*Math.cos(stageYaw)];
 };
 const stageClear=p=>{const [u,v]=stageLocal(p);return Math.abs(u)>3.35||Math.abs(v)>2.25;};
 const stageSafe=samples.every(p=>safe(...p))&&stageClear(hoop)&&collisions.every(([a,b])=>{
  const n=Math.max(1,Math.ceil(projected(a,b)/.18));
  return Array.from({length:n+1},(_,i)=>fundMix(a,b,i/n)).every(stageClear);
 });
 if(stageSafe){
  const y=Math.max(...samples.map(p=>heightAt(...p)));
  const px=(u,v,Y,w,h,d,m)=>{const [x,z]=at(u,v);return box(x,Y,z,w,h,d,m,stageYaw,show);};
  const timber=tone(0x918075),black=tone(0x1c2425,.91),al=tone(0x959b97,.63,.3);
  const lens=new T.MeshStandardMaterial({color:0xc9f0ff,emissive:0x5dacca,emissiveIntensity:1.75});
  px(0,0,y+.34,5.75,.68,3.6,black);
  for(let i=0;i<5;i++)px(-2.288+i*1.144,0,y+.688,1.138,.033,3.60,timber);
  for(const sign of [-1,1]){
   px(sign*2.52,1.18,y+1.11,.59,.79,.51,black);
   px(sign*2.52,1.441,y+1.125,.51,.66,.012,dark);
   px(sign*2.48,-1.37,y+1.99,.062,2.58,.062,al);
   px(sign*2.48,-1.37,y+3.26,.25,.19,.23,black);
   px(sign*2.48,-1.24,y+3.26,.192,.133,.035,lens);
  }
  px(.80,-1.02,y+1.225,1.78,1.01,.57,black);
  px(.80,-1.02,y+1.756,1.62,.052,.47,dark);
  px(.80,-.99,y+1.787,.32,.044,.31,al);
  for(const u of [.25,1.35]){
   const [x,z]=at(u,-.99);
   const disk=new T.Mesh(new T.CylinderGeometry(.149,.149,.023,24),black);
   disk.position.set(x,y+1.798,z);show.add(disk);
  }
 }
 const setEvent=enabled=>{
  show.visible=Boolean(enabled)&&stageSafe;
  if(grimeyFactory?.lights)grimeyFactory.lights.visible=show.visible;
  return show.visible;
 };
 return {rear:true,canopy:true,vents:vents.length,roofRibs:trim.length,forecourtTriangles:area.length/3,hoop:hoopSafe,mural:wallSafe,eventAvailable:stageSafe,retainingHeight:3.07,gateWidth:projected(gateA,gateB),gateOpen,gateSpan:[gateA,gateB],parkingLines,fenceMetres,muralMetres,fenceRuns:collisions,setEvent,toggleEvent:()=>setEvent(!show.visible),get event(){return show.visible;}};
})();

const coreTrees=(()=>{
 const mats=new Map(),tmp=new T.Object3D();
 const treeIndex=new Set(D.coreDetails.treeInfo.map(([q])=>q.join(',')));
 const random=k=>{const p=Math.sin(k*819.93+48.49)*43210.8;return p-Math.floor(p);};
 const geometries=[
  new T.IcosahedronGeometry(1,2),new T.IcosahedronGeometry(1,1),
  new T.CylinderGeometry(.062,.105,1,7),new T.ConeGeometry(1,2,9)
 ];
 function mesh(geo,color,x,y,z,sx,sy,sz,ry=0){
  const key=geo+':'+Math.floor(x/215)+':'+Math.floor(z/215);let row=mats.get(key);if(!row){row={geo,a:[]};mats.set(key,row);}
  row.a.push([x,y,z,sx,sy,sz,ry,color]);
 }
 function trunk(x,z,y,h,s,c){
  mesh(2,c,x,y+h*.51,z,s,h,s);
 }
 for(let i=0;i<D.coreDetails.treeInfo.length;i++){
  const [[x,z],leaf]=D.coreDetails.treeInfo[i],g=heightAt(x,z),r=random(x*2+z*.84);
  const cityTree=x>-52&&x<4&&z>-39&&z<3;
  const type=cityTree?'broad':leaf==='broadleaved'?'broad':r<.51?'broad':r<.77?'pine':r<.93?'column':'small';
  if(type==='broad'){
   const h=3.35+r*1.40,w=2.49+r*.57;trunk(x,z,g,h,1.56,0x71624a);
   // Preserve the mapped centre. Trunk flare and crown core are original
   // visual approximations, not a confirmed species or canopy survey.
   if(cityTree){
    mesh(2,0x665742,x,g+.115,z,2.52,.23,2.52);
    mesh(0,0x4c6440,x,g+h*.74,z,w*.54,.64,w*.51,r*6);
    mesh(1,0x42573a,x+w*.22,g+h*.75,z-w*.17,w*.38,.59,w*.30,r);
   }
   for(let j=0;j<7;j++){
    const a=2.4*j+r*4,D=w*(j===0?.12:.49),dx=Math.sin(a)*D,dz=Math.cos(a)*D;
    const c=[0x4c6a43,0x536e45,0x58764c,0x66844e,0x5c7951][(j+i)%5];
    mesh(j%3===0?0:1,c,x+dx,g+h*.84+.42+random(j+i*4)*1.13,z+dz,w*.70,w*(.48+r*.14),w*.61,a);
   }
  }else if(type==='pine'){
   const h=4.75+r*1.76,w=2.90+r*.47;trunk(x,z,g,h,1.7,0x68563e);
   for(let j=0;j<4;j++){const a=j*Math.PI*.5;mesh(0,j%2?0x536a3b:0x485f37,x+Math.sin(a)*w*.36,g+h*.96,z+Math.cos(a)*w*.38,w*.66,w*.32,w*.70,a);}
  }else if(type==='column'){
   const h=5.1+r*2.9,w=.81+r*.20;trunk(x,z,g,1.96,1.17,0x5e543c);
   mesh(0,0x37553c,x,g+h*.53,z,w,h*.48,w,.25);mesh(3,0x46654a,x,g+h*.74,z,w*.62,h*.23,w*.60,r);
  }else{
   const h=2.7,w=1.87;trunk(x,z,g,h,1.22,0x73684e);
   mesh(0,0x748251,x,g+2.85,z,w,w*.68,w*1.01,r);
  }
 }
 for(const [x,z,L,W] of D.coreDetails.beds){
  for(let i=0;i<8;i++){
   const off=(random(x*9+i)-.50)*L,side=(random(z*3+i)-.50)*W*.83;
   const X=x+Math.cos(.38)*off-Math.sin(.38)*side,Z=z+Math.sin(.38)*off+Math.cos(.38)*side;
   mesh(1, i%2?0x677748:0x737e52,X,heightAt(X,Z)+.20,Z,.54,.27,.54,i);
  }
 }

 const estimates=D.coreSurvey?.treeCandidates||[];
 for(let i=0;i<estimates.length;i++){
  const [x,z,r]=estimates[i],g=heightAt(x,z),j=random(x*.13+z*2.7),d=random(i*.39);
  const c=[0x4c643e,0x557446,0x668552,0x546746][i%4];
  if(j<.16){const h=r*2.2+1.25;trunk(x,z,g,h,.93,0x695a41);
   for(let k=0;k<4;k++){const a=k*Math.PI/2+d;mesh(1,c,x+Math.sin(a)*r*.45,g+h-.10+r*.08*(k%2),z+Math.cos(a)*r*.43,r*.63,r*.29,r*.82,a);}
  }else if(j<.24){const h=r*2.6+1.1;trunk(x,z,g,h*.44,.88,0x625338);
   mesh(1,c,x,g+h*.55,z,r*.43,h*.44,r*.45,d);
  }else{
   const h=r*1.65+1.35;trunk(x,z,g,h*.77,Math.min(1.48,r*.48),0x6a5a46);
   for(let k=0;k<4;k++){const a=k*2.40+d;mesh(1,k===3?0x668251:c,x+Math.sin(a)*r*.36,g+h*(.89+.10*Math.sin(k*2)),z+Math.cos(a)*r*.36,r*.69,r*.59,r*.75,a);}
  }
 }
 for(const {a,geo} of mats.values()){

  const m=new T.InstancedMesh(geometries[geo],mat(0xffffff),a.length);
  a.forEach(([x,y,z,sx,sy,sz,ry,color],i)=>{tmp.position.set(x,y,z);tmp.rotation.set(0,ry,0);tmp.scale.set(sx,sy,sz);tmp.updateMatrix();m.setMatrixAt(i,tmp.matrix);m.setColorAt(i,new T.Color(color));});
  m.castShadow=true;m.receiveShadow=true;scene.add(m);
 }
 return {isCore:p=>treeIndex.has(p.join(',')),count:treeIndex.size,estimates:estimates.length,styles:['copa ancha','pino aparasolado','columnar','ornamental']};
})();

/* Sample from the municipal Inventario de Arbolado (Ayuntamiento de Rivas-Vaciamadrid).
   Public trees only; trunk position and recorded height. Crown shape is approximate. */
const almendrosTrees=(()=>{
 const candidates=[[1256.82,-1444.48,4,3],[1262.27,-1448.25,6,0],[1269.7,-1452.42,6,3],[1273.34,-1438.52,4,0],[1291.21,-1677.3,3,0],[1292.68,-1678.29,3,0],[1292.69,-1676.2,3,0],[1292.72,-1672.49,3,0],[1292.73,-1670.03,12,0],[1292.79,-1680.02,4.5,0],[1295.28,-1451.92,4,0],[1295.76,-1639.69,2,0],[1300.14,-1621.7,14,2],[1300.39,-1682.35,13,1],[1300.71,-1670.44,10,1],[1301.13,-1659.64,12,1],[1301.86,-1614.57,11,2],[1301.89,-1648.82,9,1],[1303.39,-1637.92,9,1],[1305.25,-1627.06,11,1],[1308.92,-1604.38,9,1],[1309.04,-1476.97,13,2],[1310.05,-1685.35,18,0],[1310.6,-1461.18,4,0],[1310.98,-1594.43,11,1],[1310.99,-1664.36,15,0],[1312.81,-1479.26,7,0],[1314.32,-1628.45,13,0],[1316.36,-1615.67,13,0],[1316.5,-1689.04,10,0],[1317.47,-1682.36,27,0],[1317.5,-1677.02,25,0],[1318.31,-1465.89,7.5,0],[1318.46,-1573.43,10,1],[1318.92,-1598.94,12,0],[1319.57,-1628.33,26,0],[1320.08,-1594.19,12,0],[1321.27,-1588.29,15,0],[1322.48,-1666.56,11,0],[1322.59,-1675.41,14,0],[1322.86,-1564.52,10,1],[1323.4,-1646.14,7.5,0],[1323.43,-1583.06,8,0],[1323.86,-1605.78,20,0],[1323.89,-1485.67,5,0],[1324.89,-1598.86,7.5,0],[1325.75,-1629.41,12,0],[1326.01,-1470.6,8.5,0],[1326.76,-1554.97,15,1],[1327.01,-1577.85,7,0],[1328.92,-1586.02,24,0],[1331.08,-1596.78,5,0],[1331.86,-1544.58,8,1],[1332.93,-1575.94,16,0],[1335.41,-1570.58,16,0],[1335.72,-1556.78,13,0],[1338.51,-1564.81,21,0],[1340.1,-1526.79,7,1],[1340.26,-1546.84,7,0],[1341.11,-1558.71,24,0],[1342.05,-1542.55,15,0],[1343.36,-1670.04,3,0],[1343.4,-1552.44,12,0],[1343.49,-1662.22,9,0],[1344.42,-1537.09,8,0],[1344.94,-1652.04,2,0],[1346.3,-1549.23,10,0],[1346.39,-1532.8,9,0],[1348.47,-1544.15,16,0],[1348.57,-1527.92,7.5,0],[1349.35,-1620.84,2,0],[1349.54,-1615.59,3,0],[1350.15,-1524.03,17,0],[1350.78,-1551.4,4.5,0],[1352.63,-1534.4,18,0],[1353.71,-1517.01,12,0],[1354.44,-1484.83,11,0],[1354.8,-1529.91,20,0],[1356.42,-1480.02,7,0],[1358.3,-1510.08,19,0],[1358.4,-1475.23,8,0],[1358.95,-1521.74,21,0],[1359.65,-1579.67,5,0],[1360.37,-1470.44,10,0],[1361.67,-1466.93,10,0],[1361.73,-1583.8,6,0],[1362.31,-1515.6,21,0],[1363.82,-1479.11,7,1],[1363.85,-1569.6,4,0],[1364.28,-1494.36,12,0],[1364.78,-1457.3,7.5,0],[1366.54,-1489.41,15,0],[1366.97,-1453.56,11,0],[1367.31,-1563.69,5,0],[1367.67,-1471.04,16,1],[1368.59,-1449.85,8.5,0],[1368.79,-1484.46,13,0],[1368.85,-1497.78,21,0],[1371.05,-1479.51,9,0],[1371.18,-1492.55,18,0],[1373.52,-1487.32,27,0],[1374.6,-1548.0,6,0],[1375.57,-1469.63,8,0],[1375.86,-1482.08,6.5,0],[1376.42,-1544.07,6,0],[1377.04,-1427.8,9,0],[1377.82,-1464.67,13,0],[1378.2,-1476.85,7,0],[1379.41,-1426.03,7,0],[1380.08,-1459.73,6.5,0],[1380.54,-1471.62,5,0],[1382.34,-1454.79,16,0],[1382.88,-1466.39,7,0],[1384.6,-1449.84,18,0],[1385.21,-1461.15,21,0],[1386.86,-1444.89,6.5,0],[1387.55,-1455.92,8.5,0],[1388.68,-1476.03,17,0],[1389.12,-1439.95,8,0],[1389.74,-1463.35,8.5,0],[1389.89,-1450.69,7,0],[1392.23,-1445.46,7.5,0],[1392.7,-1431.34,17,0],[1393.09,-1509.67,7,3],[1394.57,-1440.23,8,0],[1396.71,-1421.93,9,0],[1396.9,-1445.08,7,0],[1396.91,-1434.99,8,0],[1398.86,-1439.62,7,0],[1399.25,-1429.76,8.5,0],[1401.58,-1424.53,20,0],[1402.71,-1407.8,18,0],[1403.5,-1428.9,7,0],[1403.91,-1484.83,3,0],[1403.92,-1419.3,20,0],[1406.25,-1414.06,8,0],[1409.6,-1405.98,10,0],[1410.57,-1261.08,14,0],[1410.92,-1274.01,9,0],[1412.02,-1264.28,13,0],[1413.46,-1267.47,13,0],[1414.42,-1462.27,2,0],[1414.9,-1270.67,11,0],[1415.02,-1285.75,11,0],[1417.2,-1294.7,7.5,0],[1417.84,-1401.66,22,0],[1419.01,-1283.43,23,0],[1419.36,-1313.29,12,0],[1419.68,-1397.44,9,0],[1423.64,-1299.41,9,0],[1423.79,-1444.99,6.5,0],[1423.99,-1362.28,11,0],[1424.1,-1276.18,13,0],[1424.32,-1305.17,11,0],[1424.83,-1392.86,24,0],[1425.13,-1311.06,14,0],[1425.49,-1348.76,20,0],[1426.19,-1332.99,18,0],[1426.63,-1388.97,10,0],[1426.96,-1318.81,10,0],[1428.47,-1292.73,6.5,0],[1431.81,-1313.62,13,0],[1432.11,-1347.2,8,0],[1432.64,-1336.0,16,0],[1439.17,-1411.11,9,0],[1440.85,-1260.73,3.5,0],[1443.0,-1268.69,5,0],[1445.6,-1391.4,9,0],[1449.04,-1374.83,11,0],[1451.82,-1363.29,4.5,0],[1452.28,-1360.05,4.5,0],[1452.32,-1354.12,6,0],[1452.97,-1342.67,6,0],[1453.04,-1333.39,6,0],[1453.05,-1331.01,3,0]];
 const bounds=[1220,-1700,1495,-1250],region=([x,z])=>x>bounds[0]&&x<bounds[2]&&z>bounds[1]&&z<bounds[3];
 const roads=D.r.filter(([q])=>q.some(region));
 const bld=D.b.filter(([q])=>q.some(region));

 const isPath=c=>['footway','pedestrian','steps','track','cycleway','path'].includes(c);
 function distance(x,z,q){
  let near=Infinity;
  for(let i=1;i<q.length;i++){
   const [a,b]=q[i-1],[u,v]=q[i],dx=u-a,dz=v-b,f=clampN(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1),0,1);
   near=Math.min(near,Math.hypot(x-a-dx*f,z-b-dz*f));
  }
  return near;
 }
 const clearance=(x,z,path)=>Math.min(Infinity,...roads.filter(([,_,c])=>isPath(c)===path).map(([q,w,c])=>distance(x,z,q)-w*.5-(path?.26:c==='service'?.31:1.55)));
 const allowed=(x,z,rad)=>clearance(x,z,false)>rad&&clearance(x,z,true)>rad&&
  !curbGrid.carriageway(x,z)&&!curbGrid.rise(x,z)&&!bld.some(([q])=>fundInside(x,z,q)||distance(x,z,[...q,q[0]])<rad+.32);
 const batches=[[],[],[]],out=[];
 let excluded=0;
 for(const [x,z,h,type] of candidates){
  const r=Math.min(.40,.105+h*.012);
  if(!allowed(x,z,r)||out.some(t=>Math.hypot(t.x-x,t.z-z)<1.70)){excluded++;continue;}
  const j=hashF(x*2.7+z*4.4), g=heightAt(x,z);
  const c=[0x577648,0x596a3e,0x476941,0x6a824d,0x795b63][type], dark=[0x405e39,0x455b36,0x365735,0x587143,0x694d57][type];
  const stemH=h*[.68,.74,.40,.83,.66][type];
  const w=Math.min([5.35,4.85,1.66,2.65,2.85][type],h*[.27,.39,.18,.38,.30][type]);
  const crownY=h*[.73,.78,.56,.87,.74][type];
  const stretch=h*[.229,.190,.396,.061,.219][type];
  const add=(dest,X,Y,Z,sx,sy,sz,a,color)=>batches[dest].push([X,Y,Z,sx,sy,sz,a,color]);
  add(0,x,g+stemH*.5-.045,z,r,stemH+.13,r,0,0x6e5c46);
  add(1,x,g+crownY,z,w*.88,stretch,w*.88,j*6,c);
  if(type===3){
   for(let i=0;i<6;i++){const a=j+i*Math.PI/3;add(2,x+Math.sin(a)*w*.58,g+crownY+.19*Math.sin(i),z+Math.cos(a)*w*.58,w*.83,.20,w*.17,a-Math.PI/2,i%2?c:dark);}
  }else if(type!==2){
   for(let i=0;i<4;i++){const a=j+i*2.39996;add(1,x+Math.sin(a)*w*.51,g+crownY+stretch*(.12+hashF(i+x)*.21),z+Math.cos(a)*w*.51,w*.61,stretch*.76,w*.62,a,i%2?c:dark);}
  }
  out.push({x,z,h,type,r,ground:g});
 }
 const geos=[new T.CylinderGeometry(.63,1,1,7),new T.IcosahedronGeometry(1,1),new T.IcosahedronGeometry(1,0)];
 batches.forEach((v,k)=>{
  if(!v.length)return;
  const m=new T.InstancedMesh(geos[k],mat(0xffffff),v.length),o=new T.Object3D();
  v.forEach(([x,y,z,sx,sy,sz,a,c],i)=>{o.position.set(x,y,z);o.rotation.set(0,a,0);o.scale.set(sx,sy,sz);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,new T.Color(c));});
  m.name='Almendros · '+['troncos','copas','palmas'][k];m.castShadow=true;m.receiveShadow=true;m.computeBoundingSphere();scene.add(m);
 });
 return {out,excluded,allowed,clearance,isPlaced:([x,z])=>out.some(t=>Math.hypot(t.x-x,t.z-z)<1.7)};
})();

const darkRoad=mat(0x474951), lining=mat(0xaaa79a), innerLining=mat(0x868783), retro=mat(0xb7af97);
const tunnelLight=new T.MeshStandardMaterial({color:0xffe6bc,emissive:0xffc17b,emissiveIntensity:1.75,roughness:.65});
const tunnelLane=mat(0xd0cebb), metalSculpture=new T.MeshStandardMaterial({color:0x575e60,metalness:.65,roughness:.36,emissive:0x152950,emissiveIntensity:.07});
const axisBox=(x0,y0,z0,x1,y1,z1,w,d,material)=>{
 const dir=new T.Vector3(x1-x0,y1-y0,z1-z0),m=new T.Mesh(new T.BoxGeometry(w,dir.length(),d),material);
 m.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;
};
function quadTo(arr,a,b,c,d){arr.push(...a,...b,...c,...a,...c,...d);}
function fromTriangles(arr,material){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(arr,3));g.computeVertexNormals();const m=new T.Mesh(g,material);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;}
function buildUnderpass(){
 const surfaces=[],walls=[],ceilings=[],line=[],barriers=[],dividers=[],aprons=[],backing=[],portalFill=[],centerWeb=[];
 for(const r of tunnelRoutes){
  const paths=tunnelStations(r);
  for(const [d,sgn] of [[0,-1],[r.total,1]]){
   const shoulder=r.width*.5;
   const seam=(off,v)=>{const a=atRoute(r,d,v),x=a.x+a.dx*sgn*off,z=a.z+a.dz*sgn*off;
    const f=smoothN(off/7);return [x,mixR(a.y,heightAt(x,z)+.205,f)+.024,z];};
   for(let o=0;o<7;o+=.5){
    const w=shoulder+.15+o*.009;
    quadTo(aprons,seam(o,-w),seam(o+.5,-w),seam(o+.5,w),seam(o,w));
   }
  }
  for(let i=1;i<paths.length;i++){
   const a=paths[i-1],b=paths[i],lo=r.width*.5;
   if(a>r.approach1+.2||b<r.approach0-.2)continue;
   const la=atRoute(r,a,-lo),lb=atRoute(r,b,-lo),ra=atRoute(r,a,lo),rb=atRoute(r,b,lo);
   const p=(a,dy=0)=>[a.x,a.y+dy,a.z];
   // A narrow buried shoulder seals sub-pixel gaps between the cut and retained ground.
   const wa=atRoute(r,a,-lo-.15),wb=atRoute(r,b,-lo-.15),ea=atRoute(r,a,lo+.15),eb=atRoute(r,b,lo+.15);
   quadTo(surfaces,p(wa),p(wb),p(eb),p(ea));
   {
    const L0=atRoute(r,a,-lo-.48),L1=atRoute(r,b,-lo-.48),R0=atRoute(r,a,lo+.48),R1=atRoute(r,b,lo+.48);
    quadTo(backing,p(L0,-.55),p(L1,-.55),p(R1,-.55),p(R0,-.55));
   }
   const ceiling=(a)=>heightAt(a.x,a.z)-.46;
   const apronFade=d=>smoothN(Math.min(d,r.total-d)/5.5);
   const edgeTop=(p,d)=>p.y+mixR(.01,Math.max(.06,heightAt(p.x,p.z)+.11-p.y),apronFade(d));
   const top=(p,on,d)=>[p.x,on?ceiling(p):edgeTop(p,d),p.z];
   const covered=r.isCovered((a+b)*.5);
   const middle=!covered&&((r.id==='tunnel0'&&b<=r.start)||(r.id==='tunnel1'&&a>=r.end));
   if(!middle)quadTo(walls,p(lb),p(la),top(la,covered,a),top(lb,covered,b));
   quadTo(walls,p(ra),p(rb),top(rb,covered,b),top(ra,covered,a));
   if(covered){
    const L0=top(la,true,a),R0=top(ra,true,a),L1=top(lb,true,b),R1=top(rb,true,b);
    quadTo(ceilings,L0,R0,R1,L1);
    const rim=p=>[p.x,Math.max(ceiling(p)+.68,heightAt(p.x,p.z)+.065),p.z];
    quadTo(portalFill,L0,L1,rim(lb),rim(la));
    quadTo(portalFill,R1,R0,rim(ra),rim(rb));
    if(r.coverage.some(c=>Math.abs(c[0]-a)<.002))quadTo(portalFill,R0,L0,rim(la),rim(ra));
    if(r.coverage.some(c=>Math.abs(c[1]-b)<.002))quadTo(portalFill,L1,R1,rim(rb),rim(lb));
   }
   else for(const sgn of middle?[1]:[-1,1]){
    const ea=atRoute(r,a,sgn*(lo+.04)), eb=atRoute(r,b,sgn*(lo+.04));
    if(Math.min(a,r.total-b)<2.9)continue;
    const ta=edgeTop(ea,a),tb=edgeTop(eb,b);
    quadTo(barriers,[ea.x,ta-.53,ea.z],[eb.x,tb-.53,eb.z],[eb.x,tb+.43,eb.z],[ea.x,ta+.43,ea.z]);
    axisBox(ea.x,ta+.91,ea.z,eb.x,tb+.91,eb.z,.052,.065,mat(0x646e6d));
    if(i%3===0)axisBox(ea.x,ta+.20,ea.z,ea.x,ta+.91,ea.z,.047,.048,mat(0x646e6d));
   }
   for(const at of [-lo+.26,lo-.26,...(r.lanes>1&&Math.floor(a/4)%2===0?[0]:[])]){
    const oa=atRoute(r,a,at-.075),ob=atRoute(r,b,at-.075),ia=atRoute(r,a,at+.075),ib=atRoute(r,b,at+.075);
    quadTo(line,p(oa,.017),p(ob,.017),p(ib,.017),p(ia,.017));
   }
  }
  for(const [a,b] of r.coverage){
   const d=(a+b)*.5,m=atRoute(r,d,.3),p=atRoute(r,d+1.65,.3);
   axisBox(m.x,heightAt(m.x,m.z)-.58,m.z,p.x,heightAt(p.x,p.z)-.58,p.z,.19,.15,tunnelLight);
  }

 }
 // In the east approach the opposite lanes share the cutting.
 for(let i=1;i<sharedEast.length;i++){
  const A=sharedEast[i-1],B=sharedEast[i],n=tunnelRoutes[0],s=tunnelRoutes[1];
  const a=A.a,b=A.b,c=B.b,d=B.a;
  const flat=p=>[p.x,p.y+.015,p.z];quadTo(dividers,flat(a),flat(b),flat(c),flat(d));
  const below=p=>[p.x,p.y-.65,p.z];quadTo(backing,below(a),below(b),below(c),below(d));
  // Separate ramp bores at the high median beside the portal; no open slit onto the terrain.
  const raised=(v)=>[v.x,Math.min(v.y+4.68,heightAt(v.x,v.z)+.03),v.z];
  if(i<=13){
   const f=smoothN(Math.max(0,14-i)/7),l=v=>{const h=raised(v);return [v.x,mixR(v.y+.21,h[1],f),v.z];};
   quadTo(centerWeb,flat(a),flat(d),l(d),l(a));quadTo(centerWeb,flat(c),flat(b),l(b),l(c));
   quadTo(centerWeb,l(a),l(d),l(c),l(b));
   if(i===1||i===13)quadTo(centerWeb,flat(a),flat(b),l(b),l(a));
  }
  if(i>13&&i<sharedEast.length-6&&i%2===0){
   const f=(a.y+b.y)*.5+.22,g=(d.y+c.y)*.5+.22;
   axisBox(A.m[0],f,A.m[1],B.m[0],g,B.m[1],.24,.27,mat(i%2?0xb7b4a1:0x9b6552));
  }
 }
 const median=mat(0x9a8d7e).clone();median.side=T.DoubleSide;fromTriangles(dividers,median);
 const concrete=mat(0x9b9587).clone();concrete.side=T.DoubleSide;fromTriangles(portalFill,concrete);fromTriangles(centerWeb,concrete);
 const asphalt=mat(0x474951).clone();asphalt.side=T.DoubleSide;
 const subgrade=mat(0x67605a).clone();subgrade.side=T.DoubleSide;
 const apron=mat(0x51575c).clone();apron.side=T.DoubleSide;fromTriangles(aprons,apron).castShadow=false;fromTriangles(backing,subgrade).castShadow=false;
 const pavement=fromTriangles(surfaces,asphalt);pavement.castShadow=false;fromTriangles(walls,lining);fromTriangles(ceilings,innerLining);fromTriangles(line,tunnelLane).castShadow=false;fromTriangles(barriers,retro);

}
buildUnderpass();
function buildOverpass(){
 const r=overpass,deck=[],fascia=[],mark=[],barrier=[];
 const distances=Array.from(new Set([0,...r.dist,...Array.from({length:Math.ceil(r.total/.86)},(_,i)=>i*.86),r.total])).sort((a,b)=>a-b);
 const P=(d,s,v=0)=>{const a=atRoute(r,d,s);return [a.x,a.y+v,a.z];};
 for(let i=1;i<distances.length;i++){
  const a=distances[i-1],b=distances[i],w=r.width*.5;
  for(let n=0;n<16;n++){const q=mixR(-w,w,n/16),v=mixR(-w,w,(n+1)/16);quadTo(deck,P(a,q),P(b,q),P(b,v),P(a,v));}
  for(const side of [-w,w]){
   quadTo(fascia,P(a,side),P(b,side),P(b,side,-.66),P(a,side,-.66));
   if(a>=r.start-3&&b<=r.end+3){
    quadTo(barrier,P(a,side),P(b,side),P(b,side,.37),P(a,side,.37));
   }
  }
  for(const s of [-w+.35,w-.35,-w+3.4,-w+6.6,-w+9.75]){
   const edge=Math.abs(s)>w-.50,separation=Math.abs(s-(-w+3.4))<.1;
   if(!edge&&!separation&&Math.floor(a/3.15)%2)continue;
   quadTo(mark,P(a,s-.071,.014),P(b,s-.071,.014),P(b,s+.071,.014),P(a,s+.071,.014));
  }
 }
 fromTriangles(deck,darkRoad).castShadow=false;fromTriangles(fascia,lining);fromTriangles(mark,tunnelLane).castShadow=false;fromTriangles(barrier,retro);
 for(const side of [-r.width*.5,r.width*.5]){
  for(let d=Math.max(0,r.start-4);d<Math.min(r.total,r.end+4);d+=3.5){
   const a=P(d,side,.99),b=P(Math.min(r.end,d+3.5),side,.99),foot=P(d,side,.27);
   const aa=P(d,side,.66),bb=P(Math.min(r.end,d+3.5),side,.66);
   axisBox(...aa,...bb,.053,.069,mat(0x678497));
   axisBox(...a,...b,.075,.09,mat(0x546f83));
   axisBox(...foot,...a,.10,.10,mat(0x678497));
  }
 }
 for(const fraction of [.17,.52,.86]){
  const d=mixR(r.start,r.end,fraction);
  for(const s of [-r.width*.28,r.width*.28]){
   const a=P(d,s,-.61),base=heightAt(a[0],a[2])-.27;
   if(a[1]-base>1)axisBox(a[0],base,a[2],...a,1.08,1.42,lining);
  }
 }
}
buildOverpass();
/* Rivas Oeste on-grade connectors: align paved ribbons to exact OSM traces.
 Heights are sampled from IGN; rail colors, islands and retaining finish use the reference photos. */
const oeste=(()=>{
 if(!D.oeste)return null;
 const pavement=[],deckPavement=[],deckStripes=[],deckEdges=[],deckBorders=[],edgeLines=[],stripes=[],borders=[],curbs=[],blue=[],island=[],hatch=[],asphalt=mat(0x535b61),white=mat(0xe3e1cf);
 function f(q,z){return q.map(([x,v])=>[x,heightAt(x,v)+z,v]);}
 function flat(q,z,arr){const pts=f(q,z),tt=T.ShapeUtils.triangulateShape(q.map(([x,z])=>new T.Vector2(x,z)),[]);for(const t of tt)for(const i of t)arr.push(...pts[i]);}
 function cutAt(x,z){return outsideCut(x,z);}
 function grade(a){
  const [x,z]=a;
  const b=nearestRoute(overpass,x,z);
  if(b.dist<overpass.width*.50+.18&&b.s>7&&b.s<overpass.total-1.6){
   return Math.max(heightAt(x,z),atRoute(overpass,b.s,b.side).y-.070);
  }
  return heightAt(x,z);
 }
 function road(id,q,n,one,group){
  if(q.length<2)return;
  // Bridges are an independent physical surface, not another road painted over the A3.
  if(id==='320826408')return;
  const {total,sample}=surfaceRoute(q),half=n*1.63+(group==='round'?.45:.60);
  const a=(s,v,h)=>{const [x,z]=sample(s,v);return [x,grade([x,z])+h,z];};
  const strip=(dest,s,e,lo,hi,h)=>quadTo(dest,a(s,lo,h),a(e,lo,h),a(e,hi,h),a(s,hi,h));
  const deck=group==='round';
  const pav=deck?deckPavement:pavement,el=deck?deckEdges:edgeLines,st=deck?deckStripes:stripes,bd=deck?deckBorders:borders;
  const guard=group==='loopIn'||group==='loopOut'||id==='32195026'||id==='48244105';
  const dd=.92,cross=Math.ceil(half*2/1.05);
  for(let i=0,d=0;d<total;i++,d=i*dd){
   const e=Math.min(total,d+dd),p=sample((d+e)*.5);
   if(p[0]<-460||p[0]>25||p[1]<-28||p[1]>540)continue;
   if(cutAt(...p)&&['cityUp','cityDown','eastOuter','southLink'].includes(group))continue;
   for(let j=0;j<cross;j++)strip(pav,d,e,mixR(-half,half,j/cross),mixR(-half,half,(j+1)/cross),.17);
   for(const v of [-half+.19,half-.19]){
    const a=sample((d+e)*.5,v),road=nearCorridors(a[0],a[1],-.29);
    if(road.some(([e])=>e.id!==id))continue;
    strip(el,d,e,v-.065,v+.065,.206);
   }
   for(let j=1;j<n;j++){
    const side=(j-n*.50)*3.27;
    if((!one&&j===Math.floor(n/2))||d%9.45<4.1)strip(st,d,e,side-.072,side+.072,.207);
   }
   for(const k of [-1,1]){
    const s=k*half,lo=Math.min(s,s+k*.39),hi=Math.max(s,s+k*.39);
    if(!nearCorridors(...sample((d+e)*.5, (lo+hi)*.5),-.24).some(([e])=>e.id!==id))strip(bd,d,e,lo,hi,.123);
    if(group==='round'||group==='cityUp'||group==='eastOuter'){const l=a(d,s+.08*k,.13),r=a(e,s+.08*k,.13);quadTo(curbs,l,r,[r[0],r[1]+.11,r[2]],[l[0],l[1]+.11,l[2]]);}
    if(guard&&(k===1||group==='westTie')&&d>3&&d<total-5){
     const u=a(d,s+k*.57,.76),v=a(e,s+k*.57,.76),lo=a(d,s+k*.57,.61),hi=a(e,s+k*.57,.61);
     const U=[u[0],u[2]],V=[v[0],v[2]];
     if(Array.from({length:7},(_,i)=>[mixR(U[0],V[0],i/6),mixR(U[1],V[1],i/6)]).some(([x,z])=>nearCorridors(x,z,.24).length))continue;
     auditRail(U,V,true);
     quadTo(blue,lo,hi,v,u);
     if(i%5===0)axisBox(...a(d,s+k*.57,.09),...u,.061,.070,mat(0x687a80));
    }
   }
  }
 }
 for(const [g,rows] of Object.entries(D.oeste))for(const [id,q,n,one] of rows)road(id,q,n,one,g);
 // Colored median pockets at the curved ramp, following the aerial wedges; not driveable decks.
 const patches=[
  [[-320,385],[-303,385],[-291,376],[-285,362],[-290,351],[-310,322],[-335,302],[-365,289],[-353,321],[-340,354]],
  [[-319,179],[-301,166],[-288,157],[-271,152],[-281,173],[-295,188],[-307,193]],
  [[-252,96],[-248,91],[-244,79],[-246,75],[-255,87],[-260,101]],
  [[-244,48],[-249,54],[-248,66],[-261,91],[-260,73],[-251,50]],
  [[-267,149],[-277,164],[-293,181],[-263,168],[-252,149]],
  [[-154,5],[-147,4],[-109,-2],[-121,1],[-142,9]]
 ];
 // Only the broad landscaped inside of the hairpin is paved as soil; narrow tips are hatching and kerbs.
 const raw=patches[0]; flat(raw,.050,island);
 const q=[[-300,161],[-292,154],[-286,148],[-289,154],[-295,162],[-299,165]];
 for(let i=0;i<5;i++){
  const t=(i+1)/6,lo=fundMix(q[0],q[2],t),hi=fundMix(q[5],q[3],t);
  const [x,z]=lo,[x1,z1]=hi;flat([[x,z],[x1,z1],[x1+.31,z1+.18],[x+.31,z+.18]],.118,hatch);
 }
 for(let i=1;i<patches.length;i++){
  const P=patches[i],xs=P.map(p=>p[0]),zs=P.map(p=>p[1]);
  for(let j=0;j<7;j++){
   const x=mixR(Math.min(...xs),Math.max(...xs),hashF(i*72+j*4.4)),z=mixR(Math.min(...zs),Math.max(...zs),hashF(i*36+j*2.7));
   if(!fundInside(x,z,P)||cutAt(x,z))continue;
   const o=new T.Mesh(new T.IcosahedronGeometry(.39+hashF(i*9+j)*.31,1),mat(j%2?0x756535:0x858052));
   o.scale.y=.61;o.position.set(x,heightAt(x,z)+.29,z);scene.add(o);
  }
 }
 for(const [dest,m] of [[island,mat(0xab9270)],[pavement,asphalt],[borders,mat(0xadab9e)],[edgeLines,white],[stripes,white],[hatch,white],[curbs,mat(0xc3b9a2)],[blue,mat(0x667c86)]]){
  if(dest.length){const M=m.clone();if(dest!==blue&&dest!==curbs)clipTunnelMaterial(M);const mesh=fromTriangles(dest,M);mesh.castShadow=dest===blue;}
 }
 for(const [arr,m] of [[deckPavement,asphalt],[deckStripes,white],[deckEdges,white],[deckBorders,mat(0xadab9e)]]){
  if(arr.length)fromTriangles(arr,m).castShadow=false;
 }
 // Approach lamp heads are set back from the shoulders and bracket the main bends.
 for(const [x,z,dx,dz] of [[-386,329,1,-1],[-361,371,1,-1],[-301,401,0,-1],[-276,359,-1,.3],[-379,244,-1,.2],[-351,202,0,-1],[-324,185,0,-1],[-291,160,.3,-1],[-249,87,1,0],[-222,67,-1,-1],[-172,44,-1,-1],[-160,4,0,1]]){
  const Y=heightAt(x,z); axisBox(x,Y,z,x,Y+7.6,z,.13,.13,mat(0x7d8380));
  const P=[x+dx*1.18,Y+8.08,z+dz*1.18];
  axisBox(x,Y+7.52,z,...P,.087,.089,mat(0x7d8380));
  axisBox(...P,P[0]+dx*.51,P[1]-.08,P[2]+dz*.51,.20,.27,mat(0xa6aa9f));
 }
 return {ways:Object.values(D.oeste).flat().length,loop:D.oeste.loopIn.at(-1)[1],profile:'Rivas Oeste'};
})();

// La Espiral de Javier Herreros, Rivas Oeste. PNOA (EPSG:25830 WMS 0.2 m, project origin)
// fixes SE foot / NW knee / SW shaft plan. 50 m total per municipal 2006 report:
// https://www.rivasciudad.es/portal/RecursosWeb/DOCUMENTOS/1/0_3857_1.pdf#page=14
// Construction photo references: https://www.diarioderivas.es/espiral-pirulo-monumento-rivas-vaciamadrid/
// Materials and geometry are original; no source imagery is embedded.
const piruliLandmark=(()=>{
 const base=[-197.64,53.55],knee=[-206.72,39.39],foot=[-213.09,43.63];
 const y0=heightAt(...base),v=(x,y,z)=>new T.Vector3(x,y+y0,z);
 const nodes=[
  {p:v(base[0],.30,base[1]),w:4.15,d:3.26},
  {p:v(knee[0],11.23,knee[1]),w:3.40,d:2.97},
  {p:v(foot[0],18.92,foot[1]),w:2.56,d:2.34},
  {p:v(foot[0],50.0,foot[1]),w:2.55,d:2.32}
 ];
 const u=new T.Vector3(.84,0,.543).normalize(), globalVertical=new T.Vector3(0,1,0);
 const grayMesh=0xb7b9b2,rim=0xb0b4ab;
 const matMesh=new T.MeshStandardMaterial({color:grayMesh,roughness:.66,metalness:.18,side:T.DoubleSide});
 // Tiny woven weave repeated in UV space; no transparent moire screens or imported imagery.
 const dim=16, weave=new Uint8Array(dim*dim*4);
 for(let y=0;y<dim;y++)for(let x=0;x<dim;x++){
  const i=(y*dim+x)*4,dark=x%8===0||y%8===0,g=dark?115+(x+y)%11:177+(x*19+y*13)%21;
  weave.set([g,g+2,g,255],i);
 }
 const tex=new T.DataTexture(weave,dim,dim);
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;
 tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;
 matMesh.map=tex;
 const railMaterial=new T.MeshStandardMaterial({color:rim,roughness:.57,metalness:.24});
 const structural=new Map();
 function bar(a,b,width,height,m){
  const dv=b.clone().sub(a),L=dv.length();
  if(L<.01)return;
  const o=new T.Object3D();o.position.copy(a).lerp(b,.5);
  o.quaternion.setFromUnitVectors(globalVertical,dv.normalize());o.scale.set(width,L,height);o.updateMatrix();
  if(!structural.has(m))structural.set(m,[]);structural.get(m).push(o.matrix);
 }
 const basis=i=>{
  const a=nodes[Math.max(0,i-1)].p,b=nodes[Math.min(nodes.length-1,i+1)].p,
   tangent=b.clone().sub(a).normalize();
  if(i>=2){ // hold the tall rectangular shaft absolutely upright; no wobbling at its foot.
   return [u,new T.Vector3(-u.z,0,u.x)];
  }
  const b1=u.clone().addScaledVector(tangent,-u.dot(tangent)).normalize();
  return [b1,b1.clone().cross(tangent).normalize()];
 };
 const ring=(center,b1,b2,w,d)=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([a,b])=>
  center.clone().addScaledVector(b1,a*w*.5).addScaledVector(b2,b*d*.5));
 const shape=nodes.map((n,i)=>ring(n.p,...basis(i),n.w,n.d));
 const position=[],uv=[];
 function tri(a,b,c,ua,ub,uc){
  position.push(...a.toArray(),...b.toArray(),...c.toArray());uv.push(...ua,...ub,...uc);
 }
 function face(a,b,c,d,metres,length){
  const aw=metres*7,bw=length*7;
  tri(a,b,c,[0,0],[aw,0],[aw,bw]);tri(a,c,d,[0,0],[aw,bw],[0,bw]);
 }
 for(let s=0;s<shape.length-1;s++){
  const a=shape[s],b=shape[s+1],A=nodes[s],B=nodes[s+1],L=A.p.distanceTo(B.p);
  for(let i=0;i<4;i++){const j=(i+1)%4;face(a[i],a[j],b[j],b[i],a[i].distanceTo(a[j]),L);bar(a[i],b[i],.09,.076,railMaterial);}
  const div=s===0?[.28,.51,.73]:s===1?[.38,.74]:Array.from({length:10},(_,i)=>(i+1)/11);
  for(const t of div){
   const section=a.map((p,j)=>p.clone().lerp(b[j],t));
   const center=A.p.clone().lerp(B.p,t);
   for(let j=0;j<4;j++){
    const [p,q]=[section[j],section[(j+1)%4]].map(P=>P.clone().lerp(center,-.029));
    bar(p,q,s===2?.071:.105,.094,railMaterial);
   }
  }
 }
 // Continuous skin with closed miters: seams stay attached to the structure at both doglegs.
 for(const j of [1,2,3]){
  const r=shape[j],c=nodes[j].p;
  for(let k=0;k<4;k++){
   const a=r[k].clone().lerp(c,-.022),b=r[(k+1)%4].clone().lerp(c,-.022);
   bar(a,b,.12,.10,railMaterial);
  }
 }
 const top=shape.at(-1),bot=shape[0];
 for(const a of [top,bot])face(...a,2.52,2.34);
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(position,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
 const mast=new T.Mesh(geo,matMesh);mast.name='La Espiral · malla continua';mast.castShadow=true;mast.receiveShadow=true;scene.add(mast);

 const dir=new T.Vector3(knee[0]-base[0],0,knee[1]-base[1]).normalize();
 const across=new T.Vector3(dir.z,0,-dir.x);
 const f=(t,s,y)=>v(base[0]+t*dir.x+s*across.x,y,base[1]+t*dir.z+s*across.z);
 function polygon(matC,polys){
  const a=[];for(const p of polys)for(let i=1;i<p.length-1;i++)a.push(...p[0].toArray(),...p[i].toArray(),...p[i+1].toArray());
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.computeVertexNormals();
  const mesh=new T.Mesh(g,matC);mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);return mesh;
 }
 function prism(color,a,b){
  const p=[a,b];for(let j=0;j<4;j++){const k=(j+1)%4;p.push([a[j],a[k],b[k],b[j]]);}
  polygon(color,p);
 }
 // Actual footing: retaining masonry strip + light triangular concrete counterweight,
 // not a circular platform. The masonry sits around/below the flared metal beginning.
 const slab=(y)=>[f(-3.75,-3.18,y),f(5.85,-3.18,y),f(5.85,3.18,y),f(-3.75,3.18,y)];
 prism(mat(0x9a8f80),slab(-.62),slab(.34));
 const A=[f(-2.8,-2.16,.33),f(6.75,-1.73,.34),f(6.75,-1.64,4.35)];
 const B=[f(-2.8,2.16,.33),f(6.75,1.73,.34),f(6.75,1.64,4.35)];
 polygon(mat(0xb7b0a1),[A,B,[A[0],B[0],B[2],A[2]],[A[1],B[1],B[2],A[2]]]);
 const stone=[0x8e7c68,0x928573,0xa6a090,0xa59c88,0x7d766c].map(mat);
 for(let i=0;i<18;i++)for(let k=0;k<3;k++){
  const t=-3.48+i*.518+(k%2)*.13,y=-.47+k*.278,d=t+.46;
  if(d>5.84)continue;
  const jitter=.045*Math.sin(i*15+k*10),h=.18+.035*Math.sin(i*7+k*4);
  for(const s of [-1,1])polygon(stone[(i+2*k)%stone.length],[[f(t,s*3.188,y+jitter),f(d,s*3.185,y-.04),f(d+.02,s*3.20,y+h),f(t-.035,s*3.186,y+h+.025)]]);
 }
 const welded=new T.BoxGeometry(1,1,1);
 for(const [m,arr] of structural){
  const mesh=new T.InstancedMesh(welded,m,arr.length);arr.forEach((v,i)=>mesh.setMatrixAt(i,v));
  mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);
 }
 return {base,knee,shaft:foot,height:50,joints:3,reference:'PNOA + Rivas al Día 2006'};
})();

/* La Espiral island: visible terrace materials and risers, aligned to the IGN
   0.20 m plan and the user's three oblique exterior views. No full-width roof,
   no new deck or collision surface is created; all pieces avoid the low lanes. */
const piruliIsland=(()=>{
 const polygons={
  north:[[-233.36,29.74],[-230.98,26.12],[-225.60,23.09],[-218.23,20.44],[-210.84,19.39],[-206.63,22.37],[-213.41,23.41],[-220.0,24.45],[-226.38,26.50],[-230.36,29.52]],
  middle:[[-223.12,36.49],[-213.96,32.83],[-207.96,32.39],[-201.75,35.75],[-207.53,38.79],[-214.10,41.84],[-219.68,44.88],[-225.08,43.11]],
  redMid:[[-221.72,37.80],[-214.35,34.36],[-212.70,37.65],[-219.55,41.25]],
  east:[[-207.03,21.17],[-200.03,22.73],[-195.02,25.30],[-190.39,30.68],[-186.35,38.86],[-189.93,41.09],[-192.75,37.10],[-196.79,29.72],[-200.41,26.33],[-205.21,24.96]],
  south:[[-226.54,57.56],[-221.30,60.70],[-216.59,61.05],[-208.78,61.63],[-204.19,60.60],[-200.01,58.17],[-197.03,55.35],[-193.11,49.57],[-195.00,46.84],[-198.85,50.43],[-204.07,54.25],[-210.60,56.42],[-216.70,57.36],[-222.85,56.11]],
  sandNE:[[-201.50,23.4],[-197.00,25.8],[-193.0,30.0],[-196.6,30.4],[-200.1,28.2]]
 };
 const colors={pale:0xb8b3a5,chip:0x9d8b73,pave:0x997861,red:0xa76d58,redDeep:0x995744,stone:0xa6a292,gap:0x81796a,cap:0xb6b0a1,rail:0x617e7b,earth:0xa69577};
 const tess=new Map(),edges=new Map();
 function inside(x,z,p){
  let h=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[c,d]=p[j];if((b>z)!=(d>z)&&x<(c-a)*(z-b)/(d-b)+a)h=!h;}return h;
 }
 function safe(x,z,slack=.04){
  for(const r of tunnelRoutes){
   const h=nearestRoute(r,x,z);
   // A footprint can dress the adjacent terrace, never cover either traffic slot.
   if(h?.dist<r.width*.50+.34+slack&&h.s>.2&&h.s<r.total-.2)return false;
  }
  return !outsideCut(x,z);
 }
 function V(x,z,h){return[x,heightAt(x,z)+h,z];}
 const tri=(dest,a,b,c)=>dest.push(...a,...b,...c);
 function quad(dest,a,b,c,d){tri(dest,a,b,c);tri(dest,a,c,d);}
 function pave(q,c,lift){
  const dst=tess.get(c)||[];tess.set(c,dst);
  const a=Math.min(...q.map(p=>p[0])),b=Math.max(...q.map(p=>p[0])),s=Math.min(...q.map(p=>p[1])),n=Math.max(...q.map(p=>p[1])),g=.42;
  function hit(P){return inside(...P,q)&&safe(...P);}
  for(let x=a;x<b;x+=g)for(let z=s;z<n;z+=g){
   const A=[x,z],B=[x+g,z],C=[x+g,z+g],D=[x,z+g];
   if([A,B,C].every(hit))tri(dst,...[A,B,C].map(p=>V(...p,lift)));
   if([A,C,D].every(hit))tri(dst,...[A,C,D].map(p=>V(...p,lift)));
  }
 }
 function beam(c,a,b,w,h){
  const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A),L=v.length();if(L<.01)return;
  const o=new T.Object3D();o.position.copy(A).lerp(B,.50);o.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),v.normalize());
  o.scale.set(L,h,w);o.updateMatrix();if(!edges.has(c))edges.set(c,[]);edges.get(c).push(o.matrix);
 }
 function stripe(q,c,lift,w=.14,rails=false){
  for(let i=1;i<q.length;i++){
   const a=q[i-1],b=q[i],L=Math.hypot(a[0]-b[0],a[1]-b[1]),m=Math.max(1,Math.ceil(L/.83));
   for(let j=0;j<m;j++){
    const A=a.map((h,k)=>mixR(h,b[k],j/m)),B=a.map((h,k)=>mixR(h,b[k],(j+1)/m));
    if(!safe(...A,.14)||!safe(...B,.14))continue;
    beam(c,V(...A,lift),V(...B,lift),w,.176);
    if(rails){
     beam(colors.rail,V(...A,lift+.66),V(...B,lift+.66),.056,.059);
     if(j%2===0)beam(colors.rail,V(...A,lift+.12),V(...A,lift+.65),.058,.061);
    }
   }
  }
 }
 pave(polygons.north,colors.pale,.114);pave(polygons.middle,colors.pale,.084);
 pave(polygons.redMid,colors.redDeep,.118);pave(polygons.east,colors.red,.101);
 pave(polygons.south,colors.chip,.085);pave(polygons.sandNE,colors.earth,.121);
 stripe([[-233.25,29.63],[-228.70,26.22],[-223.30,23.59],[-216.79,21.71],[-211.11,20.35]],colors.cap,.18,.39);
 stripe([[-229.76,30.2],[-225.40,27.59],[-219.21,25.62],[-213.28,23.71]],colors.stone,.14,.245,true);
 stripe([[-224.2,39.14],[-221.1,41.64],[-217.73,42.57],[-213.29,40.31]],colors.cap,.18,.32);
 stripe([[-222.15,59.42],[-216.59,60.61],[-208.78,61.38],[-204.18,60.22],[-200.01,58.01],[-196.86,55.36],[-193.68,50.46]],colors.cap,.20,.43);
 stripe([[-218.19,58.23],[-211.74,58.76],[-205.24,57.89],[-200.76,55.93]],colors.stone,.15,.37);
 // Jointed low retaining risers on the grounded edge of the lower platform.
 // No seating is presumed: several low linear blocks read as terrace caps, not benches.
 const wallRuns=[
  [[-214.7,38.93],[-209.12,36.77],[-205.64,35.75]],
  [[-224.21,41.52],[-221.59,43.28],[-218.97,43.18]],
  [[-219.73,56.42],[-215.30,56.96],[-209.65,56.26],[-205.43,54.64]]
 ];
 for(const q of wallRuns){
  for(let i=1;i<q.length;i++){
   const a=q[i-1],b=q[i],N=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.66);
   for(let j=0;j<N;j++){
    const p=a.map((v,k)=>mixR(v,b[k],j/N)),e=a.map((v,k)=>mixR(v,b[k],(j+.965)/N));
    if(!safe(...p,.19)||!safe(...e,.19))continue;
    const h=.37;
    beam(j%3===0?colors.stone:colors.gap,V(...p,h*.49),V(...e,h*.49),.31,h);
    beam(colors.cap,V(...p,h+.045),V(...e,h+.045),.395,.088);
   }
  }
 }
 for(const [color,X] of tess){
  if(!X.length)continue;
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(X,3));g.computeVertexNormals();
  const o=new T.Mesh(g,mat(color));o.receiveShadow=true;scene.add(o);
 }
 const cube=new T.BoxGeometry(1,1,1);
 for(const [color,arr] of edges){
  const m=new T.InstancedMesh(cube,mat(color),arr.length);for(let i=0;i<arr.length;i++)m.setMatrixAt(i,arr[i]);
  m.castShadow=true;m.receiveShadow=true;scene.add(m);
 }
 return {terracePatches:[...tess.values()].filter(x=>x.length).length,lowRiserRuns:wallRuns.length,roadFacesAdded:0};
})();

/* Exterior detail from user photographs cross-checked against the preserved PNOA base.
 Titles name places. The reference photos are never copied into textures. */
const oesteDetalles=(()=>{
 const middle=[
  [-399,278,3.8,0],[-389,288,5,0],[-385,301,4.2,0],[-379,309,3.4,1],[-371,322,3.1,0],
  [-359,339,3.7,1],[-350,347,5.1,0],[-339,355,4.9,0],[-327,367,3.7,0],[-315,374,4.4,1],
  [-307,365,3.4,0],[-317,355,2.2,1],[-330,348,3.1,0],[-343,332,4.1,0],[-355,318,2.5,1],
  [-371,303,3.2,0],[-397,288,2.6,1],[-369,314,2.4,0],[-319,364,4.2,0],[-313,383,3.0,1],
  [-302,375,3.4,0],[-290,365,2.6,0],[-343,359,3.1,0],[-353,330,2.7,1]
 ];
 // Cypresses along the ring and in front of the south-side commercial frontage.
 const tall=[
  [-222,58,8.5,2],[-206.5,63.4,7.6,2],[-190.3,61.0,8.7,2],[-182.5,53.0,8.0,2],
  [-189.1,75.2,8.6,2],[-169.5,58.4,8.5,2],[-214.2,24.0,8.1,2],[-202.4,26.8,9.1,2],
  [-188.4,33.2,7.1,2],[-182.2,28.5,7.9,2],[-226.1,45.1,8.7,2],[-169.1,85.0,6.6,2],
  [-237.3,121.7,6.0,2],[-210.5,115.9,6.8,2],[-209.2,143.0,6.0,2],[-244.7,142.8,7.9,2]
 ];
 const ridge=[[-329,105,4.2,1],[-330,117,6.2,0],[-313,121,4.7,0],[-320,139,3.9,0],[-304,132,5.0,0],[-308,104,4.3,1],[-296,119,5.1,0],[-335,135,4.1,1],[-347,143,4.8,0],
 [-374,151,3.9,0],[-350,143,4.3,0],[-376,165,3.8,1],[-343,154,5.45,0],[-351,169,4.5,1],[-356,162,5.4,0],[-381,172,3.8,1],[-366,178,4.9,0],[-351,181,4.3,0],[-340,170,4.5,1],[-340,181,3.8,0],[-362,191,4.6,0],[-378,192,3.3,0],[-369,208,3.9,1],[-344,202,4,0]];
 const major=[];
 for(const a of D.r){const [q,w,c]=a;if(walk.has(c))continue;for(let i=1;i<q.length;i++)if(q[i][0]>-465&&q[i][0]<-132&&q[i][1]>-32&&q[i][1]<500)major.push([q[i-1],q[i],w*.45]);}
 for(const [,q,n] of D.motorways)for(let i=1;i<q.length;i++)if(q[i][0]>-505&&q[i][0]<-100&&q[i][1]>-32&&q[i][1]<510)major.push([q[i-1],q[i],n*1.72+1.68]);
 function free(x,z){
  for(const [a,b,w] of major){
   if(x<Math.min(a[0],b[0])-w||x>Math.max(a[0],b[0])+w||z<Math.min(a[1],b[1])-w||z>Math.max(a[1],b[1])+w)continue;
   const dx=b[0]-a[0],dz=b[1]-a[1],s=clampN(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1),0,1);
   if(Math.hypot(x-a[0]-s*dx,z-a[1]-s*dz)<w+.38)return false;
  }
  return !outsideCut(x,z)&&!blocks.some(p=>x>=p.l-.22&&x<=p.r+.22&&z>=p.t-.22&&z<=p.b+.22);
 }
 const mm=new Map(),tmp=new T.Object3D(),foliage=new T.IcosahedronGeometry(1,2),stem=new T.CylinderGeometry(.065,.092,1,7);
 function leaf(m,g,x,y,z,X,Y,Z){const k=m+':'+g;let a=mm.get(k);if(!a){a={m,g,l:[]};mm.set(k,a);}a.l.push([x,y,z,X,Y,Z]);}
 const plants=[...middle,...tall,...ridge].filter(([x,z])=>free(x,z));
 plants.forEach(([x,z,h,k],i)=>{
  const y=heightAt(x,z),g=hashF(x*i*.113+z);
  leaf(0x736047,1,x,y+h*.39,z,Math.max(.7,h*.23),h*.80,Math.max(.7,h*.23));
  if(k===2){
   for(let j=0;j<4;j++){const v=[1.0,.95,.77,.53][j];leaf(j%2?0x3d5642:0x344c39,0,x+(g-.50)*.29*j,y+h*(.32+j*.18),z,v*(.66+h*.086),h*(.27-j*.026),v*(.69+h*.056));}
  }else if(k===1){
   for(let j=0;j<5;j++){const a=j*Math.PI*.40+g;const r=h*.23;leaf(j%2?0x6a764c:0x596a3e,0,x+Math.sin(a)*r,y+h*.88,z+Math.cos(a)*r,r*1.12,h*.21,r*1.20);}
  }else{
   for(let j=0;j<6;j++){const a=j*2.15+g,r=h*.25;leaf([0x58683f,0x59744d,0x6c794b][j%3],0,x+Math.sin(a)*r*.86,y+h*(.69+(j%3)*.10),z+Math.cos(a)*r*.88,r*1.16,h*.29,r*1.08);}
  }
 });
 for(const {m,g,l} of mm.values()){
  const o=new T.InstancedMesh(g?stem:foliage,mat(m),l.length);
  l.forEach(([x,y,z,X,Y,Z],i)=>{tmp.position.set(x,y,z);tmp.scale.set(X,Y,Z);tmp.updateMatrix();o.setMatrixAt(i,tmp.matrix);});
  o.receiveShadow=true;o.castShadow=true;scene.add(o);
 }
 return {plants:plants.length,sameGrade:'real topographic basis; planting only approximated'};
})();

/* Reconstruct confirmed roundabouts from complete centerline loops, or core survey arcs.
   Any open or non-round street remains unchanged. The handmade Espiral is excluded.
*/
const cityRoundabouts=(()=>{
 const rounds=[],seen=[],key=p=>p[0].toFixed(2)+','+p[1].toFixed(2),drivable=new Set(['secondary','tertiary','residential','unclassified','primary']);
 const center=q=>q.reduce((a,p)=>[a[0]+p[0]/q.length,a[1]+p[1]/q.length],[0,0]);
 function add(q,w,n){
  if(q.length<8||Math.hypot(q[0][0]-q.at(-1)[0],q[0][1]-q.at(-1)[1])>.10)return;
  q=q.slice(0,-1);
  const c=center(q),rx=q.map(p=>projected(c,p)),r=rx.reduce((a,k)=>a+k/q.length,0);
  if(min(rx)<3||r>55||max(rx)-min(rx)>Math.max(4,r*.39)||seen.some(p=>projected(p,c)<r*.55)||projected(c,[-210,42])<65)return;
  if(c[0]<left+r||c[0]>right-r||c[1]<top+r||c[1]>bottom-r)return;
  if(projected(c,[22,106])<9||projected(c,[18.60,-202.10])<12)return; // existing fountain and Fundición hand-model
  if(projected(c,[146.7,-64.9])<14)return; // Protected Rivas Centro east ramp and its two portal lanes.
  seen.push(c);rounds.push({q,c,r,w,n:Math.max(1,Math.min(3,n||Math.round(w/4)))});
 }
 const min=a=>Math.min(...a),max=a=>Math.max(...a);
 const arcs=(D.coreRoadSurvey?.roads||[]).filter(a=>a[6]).map(a=>[a[0],a[1],a[4]]);
 let live=arcs.map((a,i)=>i);
 while(live.length){
  let j=live.shift(),[q,w,n]=arcs[j];q=[...q];
  for(let k=0;k<14&&key(q[0])!==key(q.at(-1));k++){
   const where=live.findIndex(i=>key(arcs[i][0][0])===key(q.at(-1))||key(arcs[i][0].at(-1))===key(q.at(-1)));
   if(where<0)break;
   const [r,ww,nn]=arcs[live.splice(where,1)[0]];w=Math.max(w,ww);n=Math.max(n,nn||1);
   q.push(...(key(r[0])===key(q.at(-1))?r:r.slice().reverse()).slice(1));
  }add(q,w,n);
 }
 for(const [q,w,c] of D.r)if(drivable.has(c))add(q,w,1);
 const lanes=[],curbs=[],coping=[],median=[],green=[],gravel=[],red=[],paint=[],shrubs=[];
 // Inferred visually from the included PNOA orthophoto, not a planting survey.
 const planted=[[146.7,-64.9],[86.1,-1133.6],[221.3,-968.8],[-210,-912.7],[379.3,-889.7],[1103.6,1769],[2182.9,470.7]];
 const paverRed=[[1414.2,2239.3]], stone=[[1018.1,1769.6]];
 const matches=(a,p)=>a.some(q=>projected(p,q)<4);

 const near=inMap();
 function inMap(){
  const m=new Map(),l=50;
  for(const [q,w,c] of D.r){if(!drivable.has(c))continue;
   for(const p of [q[0],q.at(-1)]){
    const idx=Math.floor(p[0]/l)+':'+Math.floor(p[1]/l),a=m.get(idx)||[];
    a.push({p,w});m.set(idx,a);
   }
  }
  return (x,z)=>{
   const a=[];for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)a.push(...(m.get((Math.floor(x/l)+i)+':'+(Math.floor(z/l)+j))||[]));return a;
  };
 }
 function surf(p,y=.0){return [p[0],heightAt(...p)+y,p[1]];}
 for(const r of rounds){
  const cycle=r.q.flatMap((p,i)=>{
   const q=r.q[(i+1)%r.q.length],n=Math.max(1,Math.ceil(projected(p,q)/1.20));
   return Array.from({length:n},(_,j)=>fundMix(p,q,j/n));
  }),qd=cycle.concat([cycle[0]]),line=surfaceRoute(qd);
  const isSmall=r.r<8.5,half=r.w*.5;
  const inner=cycle.map(p=>{const d=projected(r.c,p);return fundMix(r.c,p,Math.max(.15,(d-half+.18)/d));});
  const outer=cycle.map(p=>{const d=projected(r.c,p);return fundMix(r.c,p,Math.max(.15,(d+half)/d));});
  const lift=isSmall?.096:.205, isGreen=matches(planted,r.c);
  const fill=isGreen?green:matches(paverRed,r.c)?red:matches(stone,r.c)?gravel:median;
  const lip=p=>fundMix(p,r.c,Math.min(.13,.25/projected(p,r.c)));

  const centerH=surf(r.c,lift);
  const radialSteps=Math.max(2,Math.ceil(r.w/1.5));
  const insideSteps=Math.max(2,Math.ceil(Math.max(0,r.r-half)/1.55));
  for(let i=0;i<cycle.length;i++){
   const j=(i+1)%cycle.length,ra=inner[i],rb=inner[j];
   for(let k=0;k<radialSteps;k++){
    const t=k/radialSteps,u=(k+1)/radialSteps;
    quadTo(lanes,surf(fundMix(ra,outer[i],t),.046),surf(fundMix(rb,outer[j],t),.046),
      surf(fundMix(rb,outer[j],u),.046),surf(fundMix(ra,outer[i],u),.046));
   }
   const la=lip(ra),lb=lip(rb),Ya=surf(ra,lift+.018),Yb=surf(rb,lift+.018),ya=surf(ra,.045),yb=surf(rb,.045);
   quadTo(curbs,ya,yb,Yb,Ya);
   quadTo(coping,Ya,Yb,surf(lb,lift+.018),surf(la,lift+.018));
   const pin=(p,t)=>surf(fundMix(r.c,p,t),lift);
   fill.push(...centerH,...pin(lb,1/insideSteps),...pin(la,1/insideSteps));
   for(let k=1;k<insideSteps;k++){
    const t=k/insideSteps,u=(k+1)/insideSteps;
    quadTo(fill,pin(lb,t),pin(la,t),pin(la,u),pin(lb,u));
   }
  }
  const crossings=near(...r.c).filter(o=>Math.abs(projected(o.p,r.c)-r.r)<2.7&&o.w>=5).map(o=>o.p);
  for(let s=0;s<line.total;s+=.53){
   const t=Math.min(line.total,s+.53),p=line.sample((s+t)*.5);
   if(crossings.some(v=>projected(v,p)<3.15))continue;
   if(r.n>1&&s%8.5<3.6)quadTo(paint,surf(line.sample(s,-.077),.067),surf(line.sample(t,-.077),.067),surf(line.sample(t,.077),.067),surf(line.sample(s,.077),.067));
   if(s%6<3.9)for(const e of [-half+.29,half-.29]){
    // Avoid painting the outbound lip where an approach joins.
    const a=surf(line.sample(s,e-.055),.067),b=surf(line.sample(t,e-.055),.067),c=surf(line.sample(t,e+.055),.067),d=surf(line.sample(s,e+.055),.067);
    quadTo(paint,a,b,c,d);
   }
  }
  if(isGreen&&!isSmall){
   const seed=(i,t)=>.5+.5*Math.sin(i*12.193+t*21.841+r.c[0]*2.83+r.c[1]*9.56);
   const count=Math.floor(r.r/2)+3;
   for(let i=0;i<count;i++){
    const a=6.283*i/count+r.c[0],rr=(r.r-half-1.6)*(.35+seed(i,1)*.52),p=[r.c[0]+rr*Math.cos(a),r.c[1]+rr*Math.sin(a)];
    shrubs.push([p,.36+seed(i,0)*.62,.35+seed(i,2)*.42,seed(i,3)]);
   }
  }
  if(!isSmall){
   // The raised island is physical for cars.
   blocks.push({q:inner,l:min(inner.map(a=>a[0])),r:max(inner.map(a=>a[0])),t:min(inner.map(a=>a[1])),b:max(inner.map(a=>a[1])),kind:'roundIsland'});
  }
 }
 function fabric(color,kind){
  const m=mat(color).clone(), paving=kind==='paving';
  m.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec2 loopPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nloopPos=position.xz;');
   shader.fragmentShader='varying vec2 loopPos; float loopHash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }\n'+shader.fragmentShader
    .replace('#include <color_fragment>',`#include <color_fragment>
    float noiseAA=1.-smoothstep(.2,.8,max(length(dFdx(loopPos))*16.,length(dFdy(loopPos))*16.));
    float fleck=mix(loopHash(floor(loopPos*26.)),loopHash(floor(loopPos*115.)),.33)-.5;
    diffuseColor.rgb*=1.+noiseAA*fleck*${paving?'.17':'.35'};
    ${paving?'vec2 tile=loopPos/vec2(.65,.46);tile.x+=mod(floor(tile.y),2.)*.5;vec2 e=abs(fract(tile)-.5);float grout=smoothstep(.444,.49,max(e.x,e.y))*(1.-smoothstep(.18,.60,max(length(dFdx(tile)),length(dFdy(tile)))));diffuseColor.rgb*=1.-.24*grout;':''}
    `);
  };
  m.customProgramCacheKey=()=> 'rivas-round-30-'+kind;
  return m;
 }
 for(const [positions,material] of [[lanes,fabric(0x555b64,'asphalt')],[curbs,mat(0xa7a391)],[coping,mat(0xbab5a8)],[median,fabric(0xb4aea0,'paving')],[red,fabric(0x977662,'paving')],[green,fabric(0x7d8554,'grass')],[gravel,fabric(0xa79e88,'gravel')],[paint,mat(0xdfdccc)]]){
  if(positions.length)fromTriangles(positions,material).castShadow=false;
 }
 if(shrubs.length){
  const bush=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),mat(0xffffff),shrubs.length),o=new T.Object3D();
  const a=new T.Color(0x495635),b=new T.Color(0x738758);
  shrubs.forEach(([p,w,h,shade],i)=>{
   o.position.set(p[0],heightAt(...p)+.205+h*.72,p[1]);o.rotation.y=shade*6.28;o.scale.set(w,h,w*.85);
   o.updateMatrix();bush.setMatrixAt(i,o.matrix);bush.setColorAt(i,a.clone().lerp(b,shade));
  });bush.receiveShadow=true;scene.add(bush);
 }
 return {count:rounds.length,network:rounds.map(r=>({x:r.c[0],z:r.c[1],width:r.w,centreline:r.r,trace:r.q}))};
})();

/* Vector carriageways in the browser prototype.
   Map centerlines and mapped widths are the same source as navigation; not a legal lane survey. */
const urbanRoads=(()=>{
 const driveTypes=new Set(['motorway','motorway_link','primary','primary_link','secondary','secondary_link','tertiary','tertiary_link','residential','service','unclassified','living_street']);
 const isDrive=c=>driveTypes.has(c);
 const key=p=>p[0].toFixed(2)+':'+p[1].toFixed(2);
 const edgeKey=(a,b)=>{const u=key(a),v=key(b);return u<v?u+'|'+v:v+'|'+u;};
 const rounds=cityRoundabouts.network, bins=new Map(), sampleNodes=new Map(), existing=new Map(), seen=new Set(), M=180;
 let ways=0,metres=0,joins=0,marks=0,skips=0,triangles=0,foundRings=0;
 function setNode(a,b,data){
  const k=key(a),list=sampleNodes.get(k)||[];
  if(!list.some(o=>projected(o.b,b)<.39)){list.push({a,b,data});sampleNodes.set(k,list);}
 }
 for(const [q,w,c,one,n,surface,round] of D.coreRoadSurvey?.roads||[]){
  if(!isDrive(c))continue;
  for(let i=1;i<q.length;i++)existing.set(edgeKey(q[i-1],q[i]),{w,c,one,n,surface,round});
 }
 const rows=[];
 const tags=new Map(EXPANSION.r.map((r,i)=>[r,EXPANSION.rTags[i]]));
 for(const row of D.r){
  const [q,w,c]=row,tag=tags.get(row);if(tag&&outerBridges.omit(q,tag[0]))continue;
  if(tag?.[0]==='30111327')continue;
  if((c.startsWith('motorway')&&!tag)||!isDrive(c)||q.length<2||gradeSig(q)||metroBridges.hasPaint(q)||futuraViaduct.omit(q)||entry17.omit(q))continue;
  const segs=[];
  for(let i=1;i<q.length;i++){
   const k=edgeKey(q[i-1],q[i]),L=projected(q[i-1],q[i]);
   if(L<.10||seen.has(k)){segs.push(null);continue;}
   seen.add(k);
   const detail=existing.get(k),a=q[i-1],b=q[i],w0=detail?.w||w;
   const o={i,a,b,L,w:w0,c,one:detail?.one??(tag?tag[3]==='yes':false),n:detail?.n||0,surface:detail?.surface||tag?.[4],outer:!!tag,osm:tag?.[0]};
   segs.push(o);
  }
  if(segs.some(Boolean)){rows.push(segs);ways++;}
 }
 for(const segs of rows)for(const d of segs)if(d){setNode(d.a,d.b,d);setNode(d.b,d.a,d);}
 function color(d){
  if(d.surface==='paving_stones'||d.c==='living_street')return 'pavers';
  if(d.surface==='gravel'||d.surface==='unpaved'||d.surface==='compacted'||d.surface==='ground'||d.surface==='dirt')return 'gravel';
  if(d.surface==='concrete')return 'concrete';
  return d.c==='service'?'service':'asphalt';
 }
 function coords(q){return Math.floor(q[0]/M)+':'+Math.floor(q[2]/M);}
 function backstop(x,z){
  if(puebloLevels.ownsGround(x,z))return true;
  if(x>left&&x<right&&z>top&&z<bottom){
   // For the west portal use the exact same per-pixel aperture as the terrain.
   // Whole-quad omission here cuts a sawtooth in the through lane.
   if((!(x>-59&&x<-30&&z>-65&&z<-31)&&parking.isCut(x,z,.02))||mallCourtyard.contains(x,z,.03)||outsideCut(x,z)||noCarStair(x,z,0))return true;
   // Main motorway and dedicated ramp/roundabout meshes take precedence.
   if(x<-105&&x>-440&&z>-32&&z<198&&nearCorridors(x,z,-.11).length)return true;
   if(nearCorridors(x,z,-.13).some(([C])=>C.type==='motor'))return true;
   return false;
  }
  return true;
 }
 // The rendered terrain uses a different triangulation from heightAt. At Regenta, Clarín and the avenue by Rivas Centro,
 // project the paved polygons onto the actual visible triangles, keeping 2.6 cm
 // clearance. The DEM, terrain triangles, road edges and physics stay unchanged.
 const drapeBoxes=[[-755,-832,-552,-625],[-530,-754,-421,-638],[-176,-164,-13,28]], grid=10, groundCells=new Map();
 const cross=(a,b,p)=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);
 const box=(ps)=>[Math.min(...ps.map(p=>p[0])),Math.min(...ps.map(p=>p[1])),Math.max(...ps.map(p=>p[0])),Math.max(...ps.map(p=>p[1]))];
 const intersects=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
 const at=(a,cb)=>{for(let x=Math.floor(a[0]/grid);x<=Math.floor(a[2]/grid);x++)for(let z=Math.floor(a[1]/grid);z<=Math.floor(a[3]/grid);z++)cb(x+':'+z);};
 for(const m of scene.children){
  if(m.name!=='CORE TERRAIN'&&m.name!=='EXPANDED TERRAIN')continue;
  const g=m.geometry,v=g.attributes.position,j=g.index;
  g.computeBoundingBox();const {min,max}=g.boundingBox;
  if(!drapeBoxes.some(rect=>intersects(rect,[min.x,min.z,max.x,max.z])))continue;
  for(let i=0;i<(j?.count??v.count);i+=3){
   const pts=[i,i+1,i+2].map(k=>{const s=j?j.getX(k):k;return [v.getX(s),v.getZ(s),v.getY(s)];});
   const bounds=box(pts);if(!drapeBoxes.some(rect=>intersects(rect,bounds)))continue;
   const [a,b,c]=pts,det=cross(a,b,c);if(Math.abs(det)<1e-8)continue;
   const tri={a,b,c,det,bounds};
   at(bounds,k=>{if(!groundCells.has(k))groundCells.set(k,[]);groundCells.get(k).push(tri);});
  }
 }
 function clipGround(poly,{a,b,c,det}){
  for(const [u,v] of [[a,b],[b,c],[c,a]]){
   const next=[];if(!poly.length)break;
   let p=poly.at(-1),d=cross(u,v,p)*Math.sign(det);
   for(const q of poly){
    const e=cross(u,v,q)*Math.sign(det);
    if((d>=0)!==(e>=0))next.push(fundMix(p,q,d/(d-e)));
    if(e>=0)next.push(q);
    p=q;d=e;
   }
   poly=next;
  }
  return poly;
 }
 let drapedTriangles=0;
 function roadTriangle(c,verts,y){
  const ps=verts.map(([x,_,z])=>[x,z]),bounds=box(ps);
  if(!drapeBoxes.some(([l,t,r,b])=>bounds[0]>=l&&bounds[1]>=t&&bounds[2]<=r&&bounds[3]<=b)){
   add(c,...verts);return;
  }
  const touched=new Set();at(bounds,k=>{for(const t of groundCells.get(k)||[])if(intersects(bounds,t.bounds))touched.add(t);});
  let covered=0,result=[];
  for(const t of touched){
   const clipped=clipGround(ps,t);if(clipped.length<3)continue;
   const {a,b,c:k,det}=t;
   const project=p=>[p[0],a[2]+(b[2]-a[2])*cross(a,p,k)/det+(k[2]-a[2])*cross(a,b,p)/det+y,p[1]];
   for(let i=1;i<clipped.length-1;i++){
    const area=Math.abs(cross(clipped[0],clipped[i],clipped[i+1]));
    if(area>1e-8){covered+=area;result.push([clipped[0],clipped[i],clipped[i+1]].map(project));}
   }
  }
  // An unsupported patch must keep its original polygon, not leave a hole.
  if(!result.length||Math.abs(covered-Math.abs(cross(...ps)))>.001){add(c,...verts);return;}
  for(const item of result)add(c,...item);
  drapedTriangles+=result.length;
 }
 function point(p,y){return [p[0],heightAt(...p)+y,p[1]];}
 function add(c,a,b,d,count=true){
  const k=coords(a)+':'+c,v=bins.get(k)||{c,verts:[]};
  v.verts.push(...a,...b,...d);bins.set(k,v);
  if(count)triangles++;
 }
 function quad(c,a,b,d,e,y){
  const P=point(a,y),Q=point(b,y),R=point(d,y),S=point(e,y);
  roadTriangle(c,[P,Q,R],y);roadTriangle(c,[P,R,S],y);
 }
 const direction=(a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1;return [dx/L,dz/L];};
 const side=(p,v,w)=>[p[0]-v[1]*w,p[1]+v[0]*w];
 function edgeAt(A,B,C,h,s){
  if(!C)return side(A,direction(A,B),h*s);
  const a=direction(C,A),b=direction(A,B),den=Math.max(.35,1+a[0]*b[0]+a[1]*b[1]);
  const m=[-(a[1]+b[1])*s*h/den,(a[0]+b[0])*s*h/den],L=Math.hypot(...m),f=Math.min(1,h*1.72/(L||1));
  return [A[0]+m[0]*f,A[1]+m[1]*f];
 }
 function overlaps(a,b,m){
  return rounds.some(r=>Math.abs(projected([r.x,r.z],m)-r.centreline)<.42 &&
   Math.abs(projected([r.x,r.z],a)-r.centreline)<1.9&&Math.abs(projected([r.x,r.z],b)-r.centreline)<1.9);
 }
 for(const segs of rows)for(let i=0;i<segs.length;i++){
  const d=segs[i];if(!d)continue;
  const {a,b,L,w}=d,dir=direction(a,b),c=color(d),dl=w*.5,h=dl-.045;
  const sa=segs[i-1]?.a,sb=segs[i+1]?.b;
  const A0=edgeAt(a,b,sa,h,1),B0=edgeAt(a,b,sa,h,-1),
        A1=edgeAt(b,a,sb,h,-1),B1=edgeAt(b,a,sb,h,1);
  // Add small section bins; preserve mapped branches without stacking a UV-painted duplicate.
  const n=Math.ceil(L/(d.outer?3.8:2.55)),crossN=Math.max(2,Math.ceil(w/(d.outer?4.05:2.9)));
  const A=t=>fundMix(A0,A1,t),B=t=>fundMix(B0,B1,t);
  const f=(t,u)=>fundMix(A(t),B(t),u);
  const y=.023+(c==='service'?.001:c==='asphalt'?.003:.004);
  for(let j=0;j<n;j++){
   const t=j/n,v=(j+1)/n,md=(t+v)*.50,mid=f(md,.50);
   if(backstop(...mid)||(d.osm&&outerBridges.mask(...mid,d.osm))||overlaps(a,b,mid)){skips++;if(overlaps(a,b,mid))foundRings++;continue;}
   metres+=L/n;
   for(let k=0;k<crossN;k++){
    const l=k/crossN,r=(k+1)/crossN,mc=f(md,(l+r)*.5);
    if(k>0&&k<crossN-1||!backstop(...mc))quad(c,f(t,l),f(v,l),f(v,r),f(t,r),y);
   }
  }
  const both=d.n>=2?Math.min(d.n,5):(!d.one&&w>=7&&['primary','secondary','tertiary'].includes(d.c)?2:0);
  if(both<2||L<5)continue;
  const offA=(sampleNodes.get(key(a))?.length||0)>2?Math.min(5,L*.3):.45;
  const offB=(sampleNodes.get(key(b))?.length||0)>2?Math.min(5,L*.3):.45;
  for(let j=1;j<both;j++){
   const u=j/both,dw=.073/w;
   for(let s=offA;s+1.6<L-offB;s+=7.0){
    const t=s/L,v=(s+Math.min(2.5,L-s-offB))/L,md=(t+v)*.5,mid=f(md,u);
    if(backstop(...mid)||(d.osm&&outerBridges.mask(...mid,d.osm))||overlaps(a,b,mid))continue;
    quad('paint',f(t,u-dw),f(v,u-dw),f(v,u+dw),f(t,u+dw),.041);marks++;
   }
  }
 }
 // Fill only true branch nodes (3 or more unique outgoing vectors). Edges
 // connecting as a simple bend are already mitred by their source polyline.
 for(const arms of sampleNodes.values()){
  if(arms.length<2)continue;
  const p=arms[0].a;
  if(backstop(...p)||rounds.some(r=>projected([r.x,r.z],p)<r.centreline+1.3))continue;
  const rays=arms.map(o=>({u:direction(p,o.b),d:o.data}));
  const angled=Math.min(...rays.slice(1).map(o=>rays[0].u[0]*o.u[0]+rays[0].u[1]*o.u[1]))>-.996;
  if(arms.length===2&&!angled&&Math.abs(arms[0].data.w-arms[1].data.w)<.20)continue;
  let outer=rays.flatMap(({u,d})=>{
   const wm=d.w*.5-.045,q=[p[0]+u[0]*.37,p[1]+u[1]*.37];
   return [side(q,u,wm),side(q,u,-wm)];
  });
  outer=outer.sort((a,b)=>Math.atan2(a[1]-p[1],a[0]-p[0])-Math.atan2(b[1]-p[1],b[0]-p[0]));
  const c=arms.some(o=>color(o.data)==='asphalt')?'asphalt':color(arms[0].data),C=point(p,.025);
  for(let i=0;i<outer.length;i++)roadTriangle(c,[C,point(outer[i],.025),point(outer[(i+1)%outer.length],.025)],.025);joins++;
 }
 const colors={asphalt:0x555b64,service:0x686b6e,gravel:0xa69b82,pavers:0x90897f,concrete:0x797e7a,paint:0xd9d8c6},materials=new Map();
 function material(kind){
  if(materials.has(kind))return materials.get(kind);
  const m=mat(colors[kind]).clone();
  if(kind!=='paint'){
   m.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 asphaltPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nasphaltPos=position.xz;');
    shader.fragmentShader='varying vec2 asphaltPos;\nfloat roadHash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }\n'+shader.fragmentShader
     .replace('#include <color_fragment>',`#include <color_fragment>
      float aa=1.-smoothstep(.2,.8,max(length(dFdx(asphaltPos))*16.,length(dFdy(asphaltPos))*16.));
      float gr=mix(roadHash(floor(asphaltPos*26.)),roadHash(floor(asphaltPos*115.)),.33)-.5;
      float shade=sin(asphaltPos.x*.083+asphaltPos.y*.029)*sin(asphaltPos.y*.104-asphaltPos.x*.032);
      diffuseColor.rgb*=1.+aa*gr*.35+.032*shade;
      ${kind==='pavers'?'vec2 grout=abs(fract(asphaltPos/vec2(.34,.21))-.5);diffuseColor.rgb*=1.-aa*.22*smoothstep(.42,.49,max(grout.x,grout.y));':''}`);
   };
   m.customProgramCacheKey=()=> 'rivas-solid-road-'+kind;
  }
  const roadShader=m.onBeforeCompile;
  m.onBeforeCompile=shader=>{
   roadShader.call(m,shader);
   shader.uniforms.streetParkingMask={value:parkingMask};
   shader.uniforms.streetParkingBox={value:parkingCutBox};
   shader.vertexShader='varying vec2 streetXZ;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nstreetXZ=position.xz;');
   shader.fragmentShader='varying vec2 streetXZ; uniform sampler2D streetParkingMask; uniform vec4 streetParkingBox;\n'+shader.fragmentShader
    .replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
     if(streetXZ.x>-59.&&streetXZ.x<-30.&&streetXZ.y>-65.&&streetXZ.y<-31.){
      vec2 uvPark=(streetXZ-streetParkingBox.xy)/streetParkingBox.zw;
      if(texture2D(streetParkingMask,vec2(uvPark.x,1.-uvPark.y)).r>.50) discard;
     }`);
  };
  m.customProgramCacheKey=()=> 'rivas-solid-road-west-portal-'+kind;
  materials.set(kind,m);return m;
 }
 for(const {c,verts} of bins.values()){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.computeVertexNormals();g.computeBoundingSphere();
  const mesh=new T.Mesh(g,material(c));mesh.name='DRIVABLE '+c;mesh.receiveShadow=true;scene.add(mesh);
 }
 return {ways,metres:Math.round(metres),joins,marks,skips,foundRings,triangles,drapedTriangles,tiles:bins.size};
})();

/* Tramos segregados del eje OSM corroborados con documentos municipales.
   Anchura y acabado de representación aproximados. Sin cruces nuevos. */
function makeCycleway(name, anchors, bounds, rangeX, width=2.1) {
 const axis=D.r.find(([q,w,c])=>c==='cycleway'&&q[0][0]===anchors[0]&&q[1]?.[0]===anchors[1])?.[0];
 if(!axis)return {metres:0,samples:[],triangles:0};
 const [lo,hi,near,far]=bounds;
 const half=width*.5;
 const types=new Set(['motorway','primary','secondary','tertiary','unclassified','residential','service','living_street','tertiary_link','motorway_link','primary_link','secondary_link']);
 const roads=D.r.filter(([q,w,c])=>types.has(c)&&q.some(([x,z])=>x>lo-120&&x<hi+120&&z>near-150&&z<far+150));
 const buildings=D.b.map(b=>b[0]).filter(q=>q.some(([x,z])=>x>lo-25&&x<hi+25&&z>near-25&&z<far+25));
 const hits=(x,z,q,r)=>q.slice(1).some(([b,c],i)=>{
  const [a,d]=q[i],u=b-a,v=c-d,t=clampN(((x-a)*u+(z-d)*v)/(u*u+v*v||1),0,1);
  return (x-a-u*t)**2+(z-d-v*t)**2<r*r;
 });
 const ok=([x,z])=>z>=near&&z<=far&&(!rangeX||(x>=rangeX[0]&&x<=rangeX[1]))&&!curbGrid.carriageway(x,z)&&!curbGrid.rise(x,z)&&
  !roads.some(([q,w])=>hits(x,z,q,w*.5+.35))&&!buildings.some(q=>fundInside(x,z,q)||hits(x,z,[...q,q[0]],.12));
 const verts=[[],[]],samples=[];let metres=0,along=0;
 function draw(k,ends){
  for(const p of [ends[0],ends[1],ends[2],ends[0],ends[2],ends[3]]){
   const [x,z]=p;verts[k].push(x,heightAt(x,z)+(k?.066:.044),z);
  }
 }
 const normals=axis.map((p,i)=>{
  function normal(a,b){const x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z)||1;return [-z/l,x/l];}
  const a=i?normal(axis[i-1],p):normal(p,axis[i+1]),b=i<axis.length-1?normal(p,axis[i+1]):a;
  const d=Math.max(1,1+a[0]*b[0]+a[1]*b[1]);return [(a[0]+b[0])/d,(a[1]+b[1])/d];
 });
 for(let i=1;i<axis.length;i++){
  const a=axis[i-1],b=axis[i],L=projected(a,b);
  if(!L)continue;
  const n=Math.ceil(L/.65),d=L/n;
  function p(t,w){const o=fundMix(a,b,t),v=fundMix(normals[i-1],normals[i],t);return [o[0]+v[0]*w,o[1]+v[1]*w];}
  for(let j=0;j<n;j++,along+=d){
   const s=j/n,e=(j+1)/n,m=(s+e)/2;
   const box=(w,z)=>[p(s,-w),p(e,-w),p(e,z),p(s,z)];
   if(![...box(half,half),p(m,0),p(m,-half),p(m,half)].every(ok))continue;
   draw(0,box(half,half));metres+=d;samples.push(p(m,0));
   if((along+d/2)%6<2.1)draw(1,box(.048,.048));
  }
 }
 for(const [k,v] of verts.entries()){
  if(!v.length)continue;
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({color:k?0xe1dfd2:0x555957,roughness:.96,side:T.DoubleSide});
  const m=new T.Mesh(g,mat);m.name=name+(k?'-cycle-line':'-cycle-asphalt');m.receiveShadow=true;scene.add(m);
 }
 return {metres:+metres.toFixed(2),samples,triangles:(verts[0].length+verts[1].length)/9};
}
const covibarCycleway = makeCycleway('covibar',[-369.17,-372.15],[-515,-355,-805,-492],null);
const almendrosCycleway = makeCycleway('almendros',[375.64,378.63],[375,614,-743,-598],[380,606]);

/* Calle Junkal (works opened Sep 2026). Only the intermediate straight;
   do not draw either end crossing until their layout is surveyed. */
const junkalCycleway=(()=>{
 const flanks=D.r.filter(([q,w,c,name])=>c==='residential'&&name==='Calle de Junkal');
 const none={metres:0,samples:[],triangles:0};
 if(flanks.length!==2)return none;
 const lerp=(a,b,t)=>a+(b-a)*t;
 function atZ(q,z){
  for(let i=1;i<q.length;i++){
   const a=q[i-1],b=q[i];
   if(z>=Math.min(a[1],b[1])&&z<=Math.max(a[1],b[1])&&a[1]!==b[1])return lerp(a[0],b[0],(z-a[1])/(b[1]-a[1]));
  }
 }
 function row(z){const xx=flanks.map(([q])=>atZ(q,z)).sort((a,b)=>a-b);return xx.every(Number.isFinite)?[(xx[0]+xx[1])*.5,z,xx]:null;}
 const verts=[[],[],[]],samples=[];let metres=0,triangles=0,maxRubber=0;
 function quad(k,a,b,c,d,dy){
  for(const [x,z] of [a,b,c,a,c,d])verts[k].push(x,heightAt(x,z)+dy,z);
  triangles+=2;
 }
 for(let z=-480;z< -365;z+=.5){
  const a=row(z),b=row(z+.5),c=row(z+.25);if(!a||!b||!c)continue;
  const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),nx=dz/l,nz=-dx/l;
  // Flanks keep their traffic paths, model width and vertical profile.
  const lx=flanks[0][1]*.5,rx=flanks[1][1]*.5;
  if((c[2][1]-c[2][0])*nx<7.5)continue;
  const P=([x,z],w)=>[x+nx*w,z+nz*w], Q=(p,w)=>[p[0]+w,p[1]];
  // Match existing carriageway color to bridge their cartographic split.
  quad(0,Q(a,a[2][0]-a[0]+(Math.min(lx-.25,(c[2][1]-c[2][0])*nx*.5-1.6))/nx),Q(b,b[2][0]-b[0]+(Math.min(lx-.25,(c[2][1]-c[2][0])*nx*.5-1.6))/nx),
      Q(b,b[2][1]-b[0]-(Math.min(rx-.25,(c[2][1]-c[2][0])*nx*.5-1.6))/nx),Q(a,a[2][1]-a[0]-(Math.min(rx-.25,(c[2][1]-c[2][0])*nx*.5-1.6))/nx),.048);
  const band=(k,w,half,h)=>quad(k,P(a,w-half),P(b,w-half),P(b,w+half),P(a,w+half),h);
  for(const w of [-1.56,-1.1,1.1,1.56])band(1,w,.037,.073);
  if(metres%5<2.1)band(1,0,.048,.073);
  if(metres%8<.45){band(2,-1.33,.12,.08);band(2,1.33,.12,.08);maxRubber++;}
  metres+=l;samples.push(c.slice(0,2));
 }
 for(const [k,v] of verts.entries()){
  if(!v.length)continue;
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({color:[0x555b64,0xdedbc9,0x444442][k],roughness:.96,side:T.DoubleSide});
  const m=new T.Mesh(g,mat);m.name=['junkal-median-asphalt','junkal-cycle-line','junkal-cycle-separators'][k];m.receiveShadow=true;scene.add(m);
 }
 return {metres:+metres.toFixed(2),samples,triangles,maxRubber};
})();

/* Avenida de Levante: two physically separated median runs either side of the
   intermediate junction. Geometry derived from the four directed OSM traces.
   Leave both roundabouts and the crossing between runs untouched. */
const levanteCycleway=(()=>{
 const none={metres:0,samples:[],triangles:0,runs:[]};
 const axes=[[[2315.71,1431.67],[2411.44,1635.72]],[[2414.45,1661.4],[2547.93,1965.37]]].map(pair=>pair.map(([x,z])=>D.r.find(([q,w,c])=>c==='cycleway'&&q[0][0]===x&&q[0][1]===z)?.[0]));
 if(axes.some(q=>!q.every(Boolean)))return none;
 const motor=new Set(['motorway','primary','secondary','tertiary','unclassified','residential','service','living_street','tertiary_link','motorway_link','primary_link','secondary_link']);
 const roads=D.r.filter(([q,w,c])=>motor.has(c)&&q.some(([x,z])=>x>2220&&x<2660&&z>1350&&z<2050));
 const buildings=D.b.map(b=>b[0]).filter(q=>q.some(([x,z])=>x>2288&&x<2595&&z>1422&&z<1980));
 function xAt(q,z){
  for(let i=1;i<q.length;i++){const [x,v]=q[i-1],[X,V]=q[i];
   if(v!==V&&z>=Math.min(v,V)&&z<=Math.max(v,V))return x+(X-x)*(z-v)/(V-v);
  }
  return NaN;
 }
 function safe([x,z]){
  if(curbGrid.carriageway(x,z)||buildings.some(q=>fundInside(x,z,q)))return false;
  return !roads.some(([q,w])=>q.slice(1).some(([X,Z],i)=>{
   const [u,v]=q[i],dx=X-u,dz=Z-v,s=clampN(((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1),0,1);
   return (x-u-dx*s)**2+(z-v-dz*s)**2<(w*.5+.075)**2;
  }));
 }
 // The desktop terrain triangles do not always match the height sampler.
 // Index only the neighbourhood and use the rendered terrain for this visual surface.
 const cell=8,bins=new Map();
 for(const m of scene.children){
  if(m.name!=='CORE TERRAIN'&&m.name!=='EXPANDED TERRAIN')continue;
  const g=m.geometry,v=g.attributes.position,j=g.index;g.computeBoundingBox();
  const {min,max}=g.boundingBox;
  if(max.x<2308||min.x>2560||max.z<1428||min.z>1970)continue;
  for(let i=0;i<(j?.count??v.count);i+=3){
   const f=[i,i+1,i+2].map(k=>{const s=j?j.getX(k):k;return [v.getX(s),v.getZ(s),v.getY(s)];});
   const l=Math.min(...f.map(p=>p[0])),r=Math.max(...f.map(p=>p[0])),t=Math.min(...f.map(p=>p[1])),b=Math.max(...f.map(p=>p[1]));
   if(r<2308||l>2560||b<1428||t>1970)continue;
   for(let x=Math.floor(l/cell);x<=Math.floor(r/cell);x++)for(let z=Math.floor(t/cell);z<=Math.floor(b/cell);z++){
    const n=x+':'+z;if(!bins.has(n))bins.set(n,[]);bins.get(n).push(f);
   }
  }
 }
 function floorAt(x,z){
  const n=Math.floor(x/cell)+':'+Math.floor(z/cell);let h=-Infinity;
  for(const [a,b,c] of bins.get(n)||[]){
   const den=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);if(Math.abs(den)<1e-8)continue;
   const u=((x-a[0])*(c[1]-a[1])-(z-a[1])*(c[0]-a[0]))/den,v=((b[0]-a[0])*(z-a[1])-(b[1]-a[1])*(x-a[0]))/den;
   if(u>=-1e-6&&v>=-1e-6&&u+v<=1.000001)h=Math.max(h,a[2]+u*(b[2]-a[2])+v*(c[2]-a[2]));
  }
  return Number.isFinite(h)?h:heightAt(x,z);
 }
 const v=[[],[],[]],samples=[],runs=[];
 const surface=(k,points,dy)=>{for(const n of [0,1,2,0,2,3]){
  const [x,z]=points[n];v[k].push(x,floorAt(x,z)+dy[n],z);
 }};
 for(const [index,[z0,z1]] of [[1437,1634],[1665,1964]].entries()){
  const [A,B]=axes[index],at=z=>[(xAt(A,z)+xAt(B,z))*.5,z],samplesLocal=[];let d=0,rejected=0;
  const widths=[1.04,.98,.92,.86,.80,.74,.68,.62,.56],row=z=>{
   const p=at(z),a=at(Math.max(z0,z-.40)),b=at(Math.min(z1,z+.40)),x=b[0]-a[0],Z=b[1]-a[1],l=Math.hypot(x,Z);
   return w=>[p[0]+Z/l*w,p[1]-x/l*w];
  };
  for(let z=z0;z<z1;z+=.50){
   const b=Math.min(z1,z+.50),q=row(z),r=row(b),m=row((z+b)/2);
   const width=f=>widths.find(w=>[f(-w),f(w),f(0)].every(safe));
   const u=width(q),v=width(r),w=width(m);if(!u||!v||!w){rejected++;continue;}
   const a0=Math.min(u,w),a1=Math.min(v,w),h0=a0-.08,h1=a1-.08;
   const l=projected(q(0),r(0));
   surface(0,[q(-h0),r(-h1),r(h1),q(h0)],[.150,.150,.150,.150]);
   surface(1,[q(-a0),r(-a1),r(-h1),q(-h0)],[.024,.024,.150,.150]);
   surface(1,[q(h0),r(h1),r(a1),q(a0)],[.150,.150,.024,.024]);
   if(d%5.8<1.92)surface(2,[q(-.044),r(-.044),r(.044),q(.044)],[.157,.157,.157,.157]);
   d+=l;samplesLocal.push(m(0));samples.push(m(0));
  }
  runs.push({metres:+d.toFixed(2),samples:samplesLocal,rejected,limits:[z0,z1]});
 }
 const mats=[0x575958,0xb5b0a5,0xe4ddca],names=['asphalt','kerbs','line'];
 v.forEach((a,i)=>{if(!a.length)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.computeVertexNormals();
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({color:mats[i],roughness:.96,side:T.DoubleSide}));
  mesh.name='levante-cycle-'+names[i];mesh.receiveShadow=true;scene.add(mesh);
 });
 return {metres:+runs.reduce((sum,o)=>sum+o.metres,0).toFixed(2),samples,triangles:v.reduce((s,a)=>s+a.length/9,0),runs};
})();

/* Island beside the east parking access. Footprint interpreted from PNOA and
   the OSM road ring; curb height and planting design are model estimates.
   No lane, ground elevation, parking portal, or collision profile changes. */
const fundicionIsland=(()=>{
 const center=[146.9,-65.7],radius=[11.15,10.7],N=56,sub=12,lift=.118;
 const y=(x,z)=>heightAt(x,z),pt=(a,r,h)=>{
  const x=center[0]+Math.cos(a)*radius[0]*r,z=center[1]+Math.sin(a)*radius[1]*r;
  return [x,y(x,z)+h,z];
 };
 const outline=[],top=[],bed=[],rim=[];
 for(let i=0;i<N;i++){
  const a=i*2*Math.PI/N,b=(i+1)*2*Math.PI/N;
  quadTo(outline,pt(a,1,.028),pt(b,1,.028),pt(b,1,lift),pt(a,1,lift));
  quadTo(top,pt(a,1,lift),pt(b,1,lift),pt(b,.979,lift),pt(a,.979,lift));
  const shell=.83;
  quadTo(rim,pt(a,.979,lift-.01),pt(b,.979,lift-.01),pt(b,shell,lift-.02),pt(a,shell,lift-.02));
  for(let j=0;j<sub;j++){
   const r0=j/sub*shell,r1=(j+1)/sub*shell;
   if(j===0)bed.push(...pt(a,0,lift-.021),...pt(b,r1,lift-.021),...pt(a,r1,lift-.021));
   else quadTo(bed,pt(a,r0,lift-.021),pt(b,r0,lift-.021),pt(b,r1,lift-.021),pt(a,r1,lift-.021));
  }
 }
 function paint(array, color, name, texture){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(array,3));g.computeVertexNormals();
  const m=mat(color).clone();
  if(texture)m.onBeforeCompile=s=>{
   s.vertexShader='varying vec2 islandXZ;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nislandXZ=position.xz;');
   s.fragmentShader='varying vec2 islandXZ;\nfloat fundNoise(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float aa=1.-smoothstep(.2,.85,max(length(dFdx(islandXZ))*8.,length(dFdy(islandXZ))*8.));
    float grain=fundNoise(floor(islandXZ*16.))-.5;
    diffuseColor.rgb*=1.+.27*aa*grain+.038*sin(islandXZ.x*1.83)*sin(islandXZ.y*1.41);
   `);
  };
  const o=new T.Mesh(g,m);o.name='Fundición · '+name;o.receiveShadow=true;scene.add(o);
 }
 paint(outline,0xa7a495,'frente del bordillo');paint(top,0xc0baaa,'coronación del bordillo');
 paint(rim,0xb7ae9a,'anillo mineral',true);paint(bed,0x928879,'tierra de la isla',true);
 // Compact vegetation clusters visible in the aerial; not a tree inventory.
 const shrubs=[[-4.8,-1.7,1.52],[-2.8,-1.1,1.75],[-1.85,.85,1.90],[.10,1.75,1.55],[1.6,.03,1.47],[2.30,-3.3,1.25],[-3.40,-4.05,1.12],[-.65,-4.75,.98],[.35,3.54,1.01]];
 const shape=new T.IcosahedronGeometry(1,3),verts=shape.getAttribute('position'),tints=[];
 for(let i=0;i<verts.count;i++){
  const x=verts.getX(i),v=verts.getY(i),z=verts.getZ(i);
  const c=Math.sin(34*x+15*v+47*z)*Math.cos(29*v-22*z+37*x);
  const k=1+.088*Math.sin(16*x-18*z)*Math.sin(17*v+9*z)+.045*c;
  verts.setXYZ(i,x*k,v*k,z*k);
  const t=.89+.09*c+.09*Math.max(0,v);tints.push(t,t,t*.97);
 }
 shape.computeVertexNormals();
 shape.setAttribute('color',new T.Float32BufferAttribute(tints,3));
 const colors=[0x5c6e4c,0x67734f,0x4c6347].map(c=>{const m=mat(c).clone();m.vertexColors=true;return m;});
 shrubs.forEach(([dx,dz,r],i)=>{
  const x=center[0]+dx,z=center[1]+dz;
  const shrub=new T.Mesh(shape,colors[i%3]);shrub.name='Fundición · arbusto';
  shrub.position.set(x,y(x,z)+.30+r*.45,z);shrub.scale.set(r,r*.64,r*.81);shrub.rotation.y=i*1.216;
  shrub.castShadow=true;shrub.receiveShadow=true;scene.add(shrub);
 });
 return {center,radius,lift};
})();

const mappedWall=D.interchange.retaining;
if(mappedWall?.length){
 const front=[],sill=[];
 for(let i=1;i<mappedWall.length;i++){
  const a=mappedWall[i-1],b=mappedWall[i],len=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(len/2.2));
  for(let j=1;j<=n;j++){
   const L=(k)=>{const x=mixR(a[0],b[0],k/n),z=mixR(a[1],b[1],k/n);return [x,heightAt(x,z),z];};
   const A=L(j-1),B=L(j);
   quadTo(front,[A[0],A[1]-.35,A[2]],[B[0],B[1]-.35,B[2]],[B[0],B[1]+1.65,B[2]],[A[0],A[1]+1.65,A[2]]);
  }
 }
 fromTriangles(front,lining);
}

/* Original studio/environment gradients. Applies only to the cars. */
let vehicleFinishMap;
function vehicleFinish(){
 if(vehicleFinishMap)return vehicleFinishMap;
 const c=document.createElement('canvas');c.width=192;c.height=96;
 const g=c.getContext('2d'),im=g.createImageData(c.width,c.height);
 for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
  const t=y/(c.height-1),u=x/c.width,div=(a,b)=>Math.min(Math.abs(a-b),1-Math.abs(a-b));
  const top=Math.max(0,1-t/.51),land=(1-Math.exp(-Math.max(0,t-.49)*15));
  const lift=.75*Math.exp(-(div(u,.19)**2/.006+(t-.315)**2/.0024));
  const rim=.37*Math.exp(-(div(u,.70)**2/.008+(t-.37)**2/.0044));
  const horizon=.09*Math.exp(-((t-.495)**2/.003));
  const base=(.29+top*.24-land*.14)+lift+rim+horizon,i=(y*c.width+x)*4;
  im.data[i]=Math.round(255*Math.min(1,base*.97+lift*.07));
  im.data[i+1]=Math.round(255*Math.min(1,base*1.03));
  im.data[i+2]=Math.round(255*Math.min(1,base*1.13-rim*.10));im.data[i+3]=255;
 }
 g.putImageData(im,0,0);
 const tex=new T.CanvasTexture(c);tex.mapping=T.EquirectangularReflectionMapping;tex.colorSpace=T.SRGBColorSpace;
 const b=new T.PMREMGenerator(renderer);vehicleFinishMap=b.fromEquirectangular(tex).texture;b.dispose();tex.dispose();return vehicleFinishMap;
}

/* Coachbuilt, fictional street cars. Procedural geometry, metres, front at −Z. */
const playerModelSpecs={
 hatch:{name:'Brava 2.0',kind:'Compacto · tracción delantera',tip:'Ágil y fácil de colocar. Ideal para empezar.',defaultPaint:0x68849c,width:1.795,length:4.34,wheelbase:2.65,radius:.326,tire:.235,roof:1.445,cab:[-.94,-.385,.95,1.803],hood:.808,tail:.888,rim:.80,spokes:10},
 coupe:{name:'Sierra RS',kind:'Coupé clásico · propulsión',tip:'La zaga entra antes en el giro. Pide contravolante.',defaultPaint:0xd43b36,width:1.81,length:4.47,wheelbase:2.57,radius:.317,tire:.238,roof:1.33,cab:[-.99,-.42,.51,1.51],hood:.675,tail:.731,rim:.79,spokes:5},
 gt:{name:'Vértice GT',kind:'Gran turismo · asfalto',tip:'El más rápido en recta. Más estable y menos dócil en tierra.',defaultPaint:0x647881,width:1.852,length:4.542,wheelbase:2.45,radius:.34,tire:.245,roof:1.303,cab:[-.96,-.49,.25,1.62],hood:.74,tail:.79,rim:.84,spokes:7},
 kumo:{name:'Kumo R',kind:'Coupé noventero · tracción integral',tip:'Batalla larga, salida firme y zaga progresiva.',defaultPaint:0x56408c,width:1.82,length:4.67,wheelbase:2.72,radius:.325,tire:.246,roof:1.36,cab:[-.89,-.39,.68,1.58],hood:.755,tail:.804,rim:.78,spokes:6},
 regente:{name:'Regente V8',kind:'Berlina deportiva · tracción integral',tip:'Aplomado en recta; más masa al frenar y cambiar de dirección.',defaultPaint:0x273c44,width:1.903,length:4.983,wheelbase:2.982,radius:.355,tire:.279,roof:1.473,cab:[-.98,-.40,1.10,1.72],hood:.831,tail:.881,rim:.835,spokes:9},
 offroad:{name:'Cerro 4×4',kind:'Todoterreno · tracción integral',tip:'Pierde menos empuje fuera del asfalto. Más pesado al frenar.',defaultPaint:0x687a49,width:1.99,length:4.50,wheelbase:2.65,radius:.392,tire:.285,roof:1.91,cab:[-1.16,-.87,1.57,1.91],hood:1.045,tail:1.10,rim:.65,spokes:6}
};
function buildPlayerModel(id){
 const spec=playerModelSpecs[id]||playerModelSpecs.hatch;
 const {width:W,length:L,wheelbase:B,radius:R,tire:TW,roof,cab,hood,tail}=spec;
 const [f0,f1,b1,b0]=cab,N=-L/2,E=L/2,X=W/2,hatch=id==='hatch',off=id==='offroad',retro=id==='coupe',sport=id==='gt',kumo=id==='kumo',regente=id==='regente';
 const group=new T.Group(),shell=new T.Group(),stockWing=[];group.add(shell);group.name='Coche · '+spec.name;
 const M=(color,roughness=.65,metalness=.1,more={})=>new T.MeshStandardMaterial({color,roughness,metalness,...more});
 const reflection=vehicleFinish();
 const coat=(side=T.FrontSide)=>new T.MeshPhysicalMaterial({color:spec.defaultPaint,roughness:.36,metalness:.51,clearcoat:.72,clearcoatRoughness:.22,envMap:reflection,envMapIntensity:1.08,side});
 const body=coat(),black=M(0x161b20,.53,.17),sill=M(0x25292e,.62,.22),chrome=M(0x9caab2,.25,.72,{envMap:reflection}),rim=M(0xafb7ba,.27,.68,{envMap:reflection}),glass=new T.MeshPhysicalMaterial({color:0x314650,roughness:.26,metalness:.18,clearcoat:.55,envMap:reflection,envMapIntensity:.97,side:T.DoubleSide}),rubber=M(0x17181a,.91,.015),rotor=M(0x58616b,.41,.72,{envMap:reflection}),brakes=M(0x9e391f,.53,.4),plate=M(0xe4ddca,.35,.15),lamp=M(0xe3f6ff,.28,.16,{emissive:0xc9ecff,emissiveIntensity:.47}),rear=M(0xd91023,.31,.17,{emissive:0xff1520,emissiveIntensity:.33});
 const add=(parent,geo,m,x=0,y=0,z=0)=>{const a=new T.Mesh(geo,m);a.position.set(x,y,z);a.castShadow=true;a.receiveShadow=true;parent.add(a);return a;};
 const cube=(m,x,y,z,w,h,d,parent=shell)=>add(parent,new T.BoxGeometry(w,h,d),m,x,y,z);
 function skin(pts,faces,m){
  const g=new T.BufferGeometry(),v=[]; for(const [a,b,c] of faces)v.push(...pts[a],...pts[b],...pts[c]);
  g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();return add(shell,g,m);
 }
 function loft(rows,m){
  const step=Math.ceil(L/.09), A=R+(off?.076:.088);
  const zs=new Set(rows.map(r=>r[0]));
  for(let j=1;j<step;j++)zs.add(N+j*L/step);
  for(const zc of [-B/2,B/2])for(let i=0;i<18;i++)zs.add(zc+Math.cos(i*Math.PI/17)*A);
  const stations=[...zs].filter(z=>z>=N-1e-7&&z<=E+1e-7).sort((a,b)=>a-b).filter((z,i,l)=>i===0||z-l[i-1]>.0001);
  function at(z){
   let i=1;while(i+1<rows.length&&rows[i][0]<z)i++;
   const a=rows[i-1],b=rows[i],u=clampN((z-a[0])/(b[0]-a[0]),0,1);
   return a.slice(1).map((v,j)=>v+(b[j+1]-v)*u);
  }
  const pos=[],index=[],edges=[],edgeFaces=[];
  for(const z of stations){
   const [w,y0,y1,k]=at(z),d=Math.min(Math.abs(z+B/2),Math.abs(z-B/2));
   const a=clampN((A-d)/.064,0,1),y=d<A?y0+((R+Math.sqrt(Math.max(0,A*A-d*d)))-y0)*a:y0;
   const arch=y>y0+.005;
   const outer=arch?w*.998:w*.955, yShoulder=Math.max(y+.012,y1-.065), crown=Math.max(yShoulder+.01,y1);
   const p=[[-outer,y,z],[-w,yShoulder,z],[-w*k,crown,z],[-w*.38,crown+.015,z],[0,crown+.022,z],[w*.38,crown+.015,z],[w*k,crown,z],[w,yShoulder,z],[outer,y,z]];
   p.forEach(v=>pos.push(...v));
   edges.push(-outer,y,z,-outer+.068,y-.015,z,outer,y,z,outer-.068,y-.015,z);
  }
  for(let i=1;i<stations.length;i++){
   for(let j=0;j<8;j++){const a=(i-1)*9+j,b=a+1,c=b+9,d=a+9;index.push(a,c,b,a,d,c);}
   if(i%1===0)for(const j of [0,2]){const a=(i-1)*4+j,b=a+1,c=b+4,d=a+4;edgeFaces.push(a,b,c,a,c,d);}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(index);g.computeVertexNormals();add(shell,g,m);
  const line=new T.BufferGeometry();line.setAttribute('position',new T.Float32BufferAttribute(edges,3));line.setIndex(edgeFaces);line.computeVertexNormals();
  add(shell,line,M(0x242729,.86,.025,{side:T.DoubleSide}));
  for(const [z,d] of [[N,-1],[E,1]]){
   const [w,y0,y1]=at(z);skin([[-w*.955,y0,z],[w*.955,y0,z],[w*.98,y1-.07,z],[w*.56,y1,z],[-w*.56,y1,z],[-w*.98,y1-.07,z]],d<0?[[0,2,1],[0,3,2],[0,4,3],[0,5,4]]:[[0,1,2],[0,2,3],[0,3,4],[0,4,5]],m);
  }
 }
 const under=hatch?.167:sport?.19:retro?.22:kumo?.17:regente?.19:.37;
 const standard=[[N,X*.83,under+.01,hood-.16,.86],[N+.16,X*.95,under,hood-.046,.88],[-B/2,X,under,Math.max(hood,2*R+.155),.88],[f0+.08,X*.955,under,Math.max(hood+.065,2*R+.14),.89],[.24,X*.945,under,(hood+tail)*.5,.9],[B/2,X,under,Math.max(tail,2*R+.14),.86],[E-.19,X*.94,under,tail-.045,.85],[E,X*.84,under+.035,tail-.10,.86]];
 const modern=[[N,.774,.17,.655,.87],[N+.13,.827,.165,.765,.86],[-1.62,.858,.163,.813,.88],[-1.30,.894,.163,.838,.90],[-.94,.875,.163,.865,.93],[-.42,.854,.163,.873,.95],[.33,.861,.163,.886,.96],[.98,.877,.163,.889,.95],[1.33,.896,.163,.889,.92],[1.77,.879,.163,.870,.90],[2.05,.852,.17,.853,.88],[E,.775,.205,.82,.86]];
 const classic=[[N,X*.835,under+.024,.620,.88],[N+.13,X*.925,under,.727,.87],[-B*.5,X*.975,under,.786,.87],[-.96,X*.965,under,.795,.91],[-.19,X*.942,under,.808,.94],[.78,X*.962,under,.831,.91],[B*.5,X,under,.851,.90],[E-.18,X*.945,under,.817,.86],[E,X*.875,under+.037,.763,.87]];
 const saloon=[[N,X*.85,under+.028,.675,.83],[N+.18,X*.958,under,.772,.87],[-B*.5,X,under,.868,.88],[-1.02,X*.965,under,.899,.91],[-.22,X*.948,under,.913,.93],[.86,X*.951,under,.915,.92],[B*.5,X,under,.913,.875],[E-.21,X*.955,under,.857,.84],[E,X*.88,under+.03,.813,.84]];
 loft(hatch?modern:kumo?classic:regente?saloon:standard,body);
 const fb=X*(hatch?.93:.85),rb=X*(hatch?.91:.84),rt=X*(off?.83:sport?.68:hatch?.74:regente?.78:.72),floor=(hood+tail)*.5-.02;
 const cp=[[-fb,hood-.025,f0],[fb,hood-.025,f0],[rt,roof-.045,f1],[-rt,roof-.045,f1],[-rb,tail-.025,b0],[rb,tail-.025,b0],[rt*.96,roof-.04,b1],[-rt*.96,roof-.04,b1]];
 skin(cp,[[0,2,1],[0,3,2],[5,7,4],[5,6,7]],glass);
 skin(cp,[[3,6,2],[3,7,6]],body);
 function beam(a,b,w,m){const d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const slab=add(shell,new T.BoxGeometry(w,d.length(),w),m,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);slab.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return slab;}
 for(const [a,b] of [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[2,6],[3,7]])beam(cp[a],cp[b],off?.059:.042,body);
 const doors=[],doorInner=M(0x2d3034,.88,.04,{side:T.DoubleSide}),doorPaint=coat(T.DoubleSide);
 const mix3=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 for(const side of [-1,1]){
  const [A,B,C,D]=side===1?[cp[1],cp[2],cp[5],cp[6]]:[cp[0],cp[3],cp[4],cp[7]];
  const u=hatch?.56:off?.52:regente?.51:kumo?.73:.64, lb=mix3(A,C,u), lt=mix3(B,D,u);
  const a=[A[0]+side*.023,A[1],A[2]],f=[B[0]+side*.016,B[1]-.02,B[2]],b=[lb[0]+side*.023,lb[1],lb[2]],t=[lt[0]+side*.016,lt[1]-.02,lt[2]];
  skin([b,C,D,t],[[0,2,1],[0,3,2]],glass);beam(lb,lt,off?.063:.047,black);
  if(regente){const j=mix3(b,C,.70);cube(chrome,j[0]+side*.023,j[1]-.083,j[2]-.067,.039,.023,.102);beam([j[0]+side*.020,under+.10,b[2]],[j[0]+side*.020,hood-.03,b[2]],.012,black);}

  const pivot=new T.Group();pivot.position.set(...a);shell.add(pivot);
  function mount(m){pivot.add(m);m.position.sub(pivot.position);}
  mount(skin([a,b,t,f],[[0,1,2],[0,2,3]],glass));
  const lows=[[side*(hatch?.842:X*.968),under+.10,A[2]+.115],[side*(hatch?.837:X*.968),under+.10,lb[2]-.084]];
  mount(skin([...lows,b,a],[[0,2,1],[0,3,2]],doorPaint));
  mount(skin([...lows,b,a].map(([x,y,z])=>[x-side*.016,y,z]),[[0,1,2],[0,2,3]],doorInner));
  mount(cube(chrome,b[0]+side*.020,b[1]-.077,b[2]-.107,.042,.030,.105));
  mount(cube(body,side*(X+.045),hood+.15,f0+.13,.185,.097,.18));
  mount(cube(glass,side*(X+.05),hood+.15,f0+.226,.14,.07,.017));
  const seat=cube(doorInner,side*.33,floor+.015,B[2]+.49,.38,.38,.31);seat.rotation.x=-.14;
  for(const [p,q] of [[a,f],[f,t],[t,b],[b,a]])mount(beam(p,q,.033,black));
  cube(black,side*X*.937,under+.044,.02,.045,.066,hatch?1.36:spec.wheelbase*.62);
  if(off){cube(sill,side*X*.97,under+.08,.08,.14,.115,spec.wheelbase*.82);cube(black,side*X*.58,roof+.047,(f1+b1)/2,.041,.09,(b1-f1)*.84);}
  if(sport)cube(black,side*X*.956,.51,.84,.025,.17,.34);
  doors.push({side,pivot});
 }
 if(hatch){
  const frontZ=N-.012,rearZ=E+.014;
  const mesh=M(0x1d242a,.64,.19,{side:T.DoubleSide}),chin=M(0x282f34,.49,.21),redLip=M(0xae1c2a,.46,.36),smoked=M(0x263843,.25,.27,{side:T.DoubleSide,envMap:reflection});
  function panel(arr,m){const faces=[];for(let i=1;i<arr.length-1;i++)faces.push([0,i,i+1]);skin(arr,faces,m);}
  panel([[-.616,.560,frontZ],[-.492,.655,frontZ],[-.106,.676,frontZ],[.106,.676,frontZ],[.492,.655,frontZ],[.616,.560,frontZ],[.475,.281,frontZ],[-.475,.281,frontZ]],mesh);
  for(let i=0;i<6;i++){
   const y=.315+i*.052,h=.455+(i<4?i*.020:(5-i)*.024);
   beam([-h,y,frontZ-.013],[h,y,frontZ-.013],.013,chin);
  }
  cube(chin,0,.225,N+.035,1.56,.078,.115);cube(redLip,0,.205,N-.029,1.37,.021,.028);
  cube(plate,0,.419,N-.035,.416,.095,.017);
  for(const s of [-1,1]){
   function pts(q,z0){return q.map(([x,y,d])=>[s*x,y,z0+d]);}
   panel(pts([[.419,.665,0],[.716,.653,.019],[.818,.73,.11],[.731,.786,.181],[.556,.757,.065]],frontZ),smoked);
   const v=pts([[.438,.688,-.013],[.584,.691,.024],[.679,.748,.073],[.775,.756,.122]],frontZ);
   for(let j=1;j<v.length;j++)beam(v[j-1],v[j],.014,lamp);
   panel(pts([[.637,.497,.008],[.805,.52,.084],[.812,.32,.060],[.679,.298,.012]],frontZ),mesh);
  }
  // Original multi-layer tail, legible from the low chase camera.
  const dt=M(0x1e252b,.43,.21,{side:T.DoubleSide,envMap:reflection});
  const lens=M(0x4a1620,.28,.24,{side:T.DoubleSide,envMap:reflection});
  const graphite=M(0x283139,.31,.3,{side:T.DoubleSide,envMap:reflection});
  const rearMetal=M(0xa6a7a5,.30,.67,{side:T.DoubleSide,envMap:reflection});
  const Z=E+.031;
  panel([[-.774,.813,Z-.071],[-.60,.832,Z-.008],[.60,.832,Z-.008],[.774,.813,Z-.071],[.622,.708,Z],[.504,.693,Z+.012],[-.504,.693,Z+.012],[-.622,.708,Z]],graphite);
  panel([[-.418,.691,Z+.015],[.418,.691,Z+.015],[.365,.539,Z+.006],[-.365,.539,Z+.006]],dt);
  panel([[-.808,.306,Z-.079],[-.654,.397,Z+.004],[-.491,.405,Z+.017],[.491,.405,Z+.017],[.654,.397,Z+.004],[.808,.306,Z-.079],[.691,.213,Z-.041],[.507,.188,Z-.022],[-.507,.188,Z-.022],[-.691,.213,Z-.041]],dt);
  for(const s of [-1,1]){
   const sign=q=>q.map(([x,y,d])=>[s*x,y,Z+d]);
   panel(sign([[.414,.81,.006],[.617,.827,-.024],[.825,.833,-.123],[.836,.743,-.129],[.704,.700,-.054],[.446,.725,.020]]),lens);
   const upper=sign([[.430,.786,.024],[.628,.794,-.004],[.807,.817,-.085]]),lower=sign([[.463,.750,.030],[.644,.746,.005],[.780,.777,-.094]]);
   for(const trail of [upper,lower])for(let i=1;i<trail.length;i++)beam(trail[i-1],trail[i],i===1?.018:.014,rear);
   beam([s*.445,.677,Z+.015],[s*.560,.681,Z-.013],.023,rearMetal);
   panel(sign([[.719,.461,-.017],[.835,.461,-.117],[.808,.315,-.074],[.702,.339,.010]]),dt);
   for(let i=0;i<4;i++){const y=.353+i*.023;beam([s*.720,y,Z+.016],[s*.803,y+.006,Z-.071],.011,graphite);}
   for(const x of [.164,.320,.468]){
    const o=cube(graphite,s*x,.214,E-.014,.023,.106,.267);o.rotation.x=-.14;
   }
   const pipe=add(shell,new T.CylinderGeometry(.063,.074,.145,24,1,true),rearMetal,s*.594,.253,E+.012);pipe.rotation.x=Math.PI/2;
   add(shell,new T.CircleGeometry(.058,23),dt,s*.594,.253,E+.062);
  }
  const reg=document.createElement('canvas');reg.width=512;reg.height=120;
  const rc=reg.getContext('2d');rc.fillStyle='#efece3';rc.fillRect(0,0,512,120);rc.fillStyle='#283944';rc.fillRect(0,0,75,120);
  rc.fillStyle='#f0ded0';rc.font='700 35px sans-serif';rc.textAlign='center';rc.textBaseline='middle';rc.fillText('GT',38,61);
  rc.fillStyle='#192027';rc.font='700 66px sans-serif';rc.fillText('RIVAS 60',292,62);
  const plateMap=new T.CanvasTexture(reg);plateMap.colorSpace=T.SRGBColorSpace;
  const printed=M(0xffffff,.56,.11,{map:plateMap,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  cube(graphite,0,.601,Z+.032,.478,.121,.023);add(shell,new T.PlaneGeometry(.450,.106),printed,0,.601,Z+.045);
  const lowL=mix3(cp[4],cp[7],.20),lowR=mix3(cp[5],cp[6],.20),hiL=mix3(cp[4],cp[7],.34),hiR=mix3(cp[5],cp[6],.34);
  for(const p of [lowL,lowR,hiL,hiR])p[2]+=.022;
  panel([lowL,lowR,hiR,hiL],dt);
  stockWing.push(beam([-.663,roof-.005,1.53],[.663,roof-.005,1.53],.040,dt));
  const wing=cube(graphite,0,roof-.015,1.535,1.45,.045,.244);wing.rotation.x=-.10;stockWing.push(wing);
  stockWing.push(beam([-.602,roof-.014,1.652],[.602,roof-.014,1.652],.017,body));
  beam([-.308,roof-.031,1.649],[.308,roof-.031,1.649],.015,rear);
  for(const s of [-1,1]){
   stockWing.push(beam([s*.610,1.185,1.419],[s*.690,roof-.013,1.560],.048,body));
   const tip=cube(graphite,s*.722,roof-.019,1.552,.037,.14,.253);tip.rotation.x=.14;stockWing.push(tip);
  }
 }else if(kumo||regente){
  const frontZ=N-.017,rearZ=E+.038, h=hood-.22,r=tail-.215;
  const housing=M(0x26303a,.41,.13,{envMap:reflection}),tinted=M(0x54262c,.25,.16),bumper=M(0x262b30,.47,.3);
  const lens=(m,x,y,z,rad)=>{const a=add(shell,new T.CylinderGeometry(rad,rad,.017,20),m,x,y,z);a.rotation.x=Math.PI*.5;return a;};
  cube(bumper,0,h-.19,N+.040,W*.88,.16,.17);
  cube(black,0,h-.055,N-.011,W*(regente?.48:.40),regente?.158:.109,.065);
  for(let j=0;j<(regente?9:6);j++)cube(chrome,(j-(regente?4:2.5))*.086,h-.056,N-.048,.014,.078,.013);
  cube(black,0,r-.132,E+.021,W*.86,.137,.108);
  cube(plate,0,r-.04,E+.086,.39,.092,.021);
  for(const s of [-1,1]){
   const w=.43,z=frontZ;
   const o=cube(housing,s*X*.641,h+.098,z,w,regente?.125:.100,.062);o.rotation.z=s*(regente?.095:.03);
   beam([s*X*.43,h+.077,z-.04],[s*X*.79,h+.093,z-.045],.020,lamp);
   if(regente){
    beam([s*X*.51,h+.122,z-.048],[s*X*.79,h+.143,z-.042],.017,lamp);
    beam([s*X*.45,r+.085,rearZ+.008],[s*X*.88,r+.119,rearZ-.029],.038,tinted);
    beam([s*X*.48,r+.083,rearZ+.027],[s*X*.84,r+.114,rearZ-.001],.018,rear);
    cube(chrome,s*X*.69,r-.177,rearZ,.146,.039,.112);
    cube(body,s*.46,tail+.009,E-.18,.23,.024,.20);
   }else{
    cube(housing,s*X*.65,r+.101,rearZ-.033,.43,.183,.053);
    for(const j of [0,1]){const x=s*(X*.53+j*.16),y=r+.106; lens(tinted,x,y,rearZ,.074);lens(rear,x,y,rearZ+.011,.047);}
    cube(chrome,s*X*.70,r-.181,E+.076,.111,.075,.142);
   }
  }
 }else{
 const ff=hood-.245, rr=tail-.18;
 cube(sill,0,ff-.10,N+.005,W*.86,.15,.11);
 cube(black,0,ff+.032,N+.005,W*(sport?.64:off?.51:.38),off?.18:.12,.038);
 cube(sill,0,rr-.145,E-.006,W*.89,.14,.132);cube(plate,0,rr-.065,E+.064,.41,.097,.021);
 const spot=(m,x,y,z,r)=>{const a=add(shell,new T.CylinderGeometry(r,r,.035,16),m,x,y,z);a.rotation.x=Math.PI/2;};
 for(const s of [-1,1]){
  if(off){spot(chrome,s*X*.655,ff+.116,N-.042,.117);spot(lamp,s*X*.655,ff+.116,N-.063,.087);}
  else if(sport){
   const lens=add(shell,new T.SphereGeometry(1,23,11),glass,s*.62,hood-.031,N+.316);lens.scale.set(.145,.044,.207);lens.rotation.x=.12;
   const projector=add(shell,new T.SphereGeometry(1,14,9),lamp,s*.612,hood-.009,N+.306);projector.scale.set(.076,.024,.094);
  }else if(retro)for(const j of [0,1])spot(lamp,s*(X*.59+j*.16),ff+.117,N-.016,.077);
  else {const h=cube(lamp,s*X*.64,ff+.10,N-.008,W*.22,.072,.054);h.rotation.z=s*.16;}
  cube(rear,s*X*.65,rr+.038,E+.022,W*.22,off?.16:.089,.046);
  if(!off)cube(chrome,s*X*.66,rr-.199,E+.019,.13,.06,.10);
 }
 if(sport){cube(rear,0,rr+.062,E+.047,W*.78,.042,.032);cube(black,0,tail+.046,E-.39,W*.75,.043,.22);for(const s of [-1,1])cube(black,s*.43,tail-.003,E-.39,.038,.12,.08);}
 if(off){const spare=add(shell,new T.CylinderGeometry(R*.84,R*.84,.25,18),rubber,0,.98,E+.095);spare.rotation.x=Math.PI/2;spot(rim,0,.98,E+.24,R*.36);}
 }
 const wheels=[];
 for(const side of [-1,1])for(const front of [true,false]){
  const steer=new T.Group();steer.position.set(side*(hatch?.764:X-TW*.50+(off?.027:0)),R,front?-B/2:B/2);group.add(steer);
  const spin=new T.Group();steer.add(spin);
  function cyl(m,r,d,x){const a=add(spin,new T.CylinderGeometry(r,r,d,20),m,x);a.rotation.z=Math.PI/2;return a;}
  const tyreProfile=[[-.50,.931],[-.49,.960],[-.42,.993],[-.34,1],[.34,1],[.42,.993],[.49,.960],[.5,.931]].map(([x,r])=>new T.Vector2(R*r,TW*x));
  const tyre=add(spin,new T.LatheGeometry(tyreProfile,34),rubber);tyre.rotation.z=Math.PI*.5;
  cyl(sill,R*.966,TW*.048,side*TW*.443);
  for(const f of [.82,.88]){const ring=add(spin,new T.TorusGeometry(R*f,.0031,6,30),black,side*TW*.499,0,0);ring.rotation.y=Math.PI/2;}
  const rimRing=add(spin,new T.TorusGeometry(R*spec.rim,.014,7,30),rim,side*TW*.53,0,0);rimRing.rotation.y=Math.PI/2;
  cyl(rotor,R*(spec.rim-.12),.027,side*TW*.39);
  for(let j=0;j<12;j++){const b=j*Math.PI/6;const hole=add(spin,new T.CircleGeometry(.004,5),black,side*TW*.424,Math.cos(b)*R*.535,Math.sin(b)*R*.535);hole.rotation.y=side*Math.PI/2;}
  for(let i=0;i<spec.spokes;i++){const a=i*2*Math.PI/spec.spokes;const spoke=cube(rim,side*TW*.59,Math.cos(a)*R*.405,Math.sin(a)*R*.405,.022,R*.47,.041,spin);spoke.rotation.x=a;}
  cyl(rim,R*.197,.038,side*TW*.597);
  for(let j=0;j<5;j++){const b=j*Math.PI*.4;const bolt=add(spin,new T.CylinderGeometry(.010,.010,.008,6),chrome,side*TW*.69,Math.cos(b)*R*.119,Math.sin(b)*R*.119);bolt.rotation.z=Math.PI/2;}
  cube(brakes,side*TW*.512,R*.41,0,.026,R*.37,.071,steer);
  steer.userData={x:steer.position.x,z:steer.position.z,spinner:spin,y:R,base:R,v:0,spin:0};
  wheels.push(steer);
 }
 return {group,shell,body,doorPaint,rim,wheels,spec,doors,lamp,rear,stockWing,setDoor(i,open){const d=doors[i];if(d)d.pivot.rotation.y=d.side*1.10*Math.max(0,Math.min(1,open));},
  setSignals(on,braking){lamp.emissiveIntensity=on?1.82:.06;rear.emissiveIntensity=braking?2.45:.29;}};
}

/* One bounded particle system and one shadow-free forward light, both reused. */
const vehicleFX=(()=>{
 const count=82,a=new Float32Array(count*3),life=new Float32Array(count),scale=new Float32Array(count);
 const puff=new Array(count);let cursor=0,budget=0;
 const geom=new T.BufferGeometry();
 for(const [k,v,n] of [['position',a,3],['opacity',life,1],['puffSize',scale,1]])geom.setAttribute(k,new T.BufferAttribute(v,n).setUsage(T.DynamicDrawUsage));
 const material=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{pixelHeight:{value:650},tint:{value:new T.Color(0xd0cec6)}},
  vertexShader:'attribute float opacity,puffSize; varying float alpha; uniform float pixelHeight; void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(pixelHeight*puffSize/max(1.,-p.z),1.,122.);alpha=opacity;}',
  fragmentShader:'varying float alpha;uniform vec3 tint;void main(){float r=length(gl_PointCoord-.5);float a=alpha*(1.-smoothstep(.07,.5,r));if(a<.006)discard;gl_FragColor=vec4(tint,a); #include <tonemapping_fragment>\n #include <colorspace_fragment>\n}'.replace('; #include',';\n #include')});
 const batch=new T.Points(geom,material);batch.frustumCulled=false;batch.visible=false;scene.add(batch);
 const contactMaterial=new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,
  vertexShader:'varying vec2 vUV;void main(){vUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 vUV;void main(){float a=.31*(1.-smoothstep(.10,.51,length(vUV-.5)));if(a<.003)discard;gl_FragColor=vec4(.023,.026,.027,a);}'});
 const patch=new T.PlaneGeometry(1.05,1.17);patch.rotateX(-Math.PI*.5);
 const contact=Array.from({length:4},()=>{const p=new T.Mesh(patch,contactMaterial);p.renderOrder=2;p.visible=false;scene.add(p);return p;});
 const light=new T.SpotLight(0xffedcc,118,36,.37,.58,1.68);
 light.visible=false;light.castShadow=false;scene.add(light,light.target);
 let requested=null,door=[0,0],target=[0,0],model=null,signal=false,emitting=0;
 function setModel(m){model=m;door=[0,0];target=[0,0];}
 function toggleLights(){requested=!(requested??signal);announce(requested?'Faros encendidos':'Faros apagados');}
 function toggleDoor(i=0){
  if(!drivingCar||Math.abs(carSpeed)>.7){announce('Para el coche para abrir la puerta.');return;}
  target[i]=target[i]>.5?0:1;
 }
 function doorsClosed(){return target.every(t=>t===0)&&door.every(x=>x<.045);}
 function tick(dt,info={}){
  if(!model)return;
  const moving=drivingCar&&Math.abs(carSpeed)>.85,brake=!!info.brake;
  if(moving)target=[0,0];
  for(let i=0;i<2;i++){door[i]+=(target[i]-door[i])*Math.min(1,dt*9);model.setDoor(i,door[i]);}
  signal=requested??(mode===2||roadLayer==='parking'||roadLayer.startsWith('tunnel'));
  model.setSignals(signal,brake);
  light.visible=drivingCar&&signal&&!aerial;
  const fx=-Math.sin(carYaw),fz=-Math.cos(carYaw),rx=Math.cos(carYaw),rz=-Math.sin(carYaw);
  for(let i=0;i<contact.length;i++){
   const p=contact[i],w=model.wheels[i]?.userData;p.visible=drivingCar&&!!w;
   if(p.visible){
    const x=carPos.x+rx*w.x-fx*w.z,z=carPos.z+rz*w.x-fz*w.z,y=yAtWheel(x,z);
    if(Math.abs(y-carPos.y)>.54){p.visible=false;continue;}
    p.position.set(x,y+.040,z);p.rotation.y=carYaw;
   }
  }
  if(light.visible){
   light.position.set(carPos.x+fx*1.72,carPos.y+.83,carPos.z+fz*1.72);
   light.target.position.set(carPos.x+fx*26,carPos.y+.02,carPos.z+fz*26);
  }
  const drift=drivingCar&&!!info.drift;
  budget+=dt*(drift?Math.min(34,7+slipMps*6):0);
  while(budget>=1){
   budget--;const side=cursor%2===0?-1:1, xr=side*.73,zr=-model.spec.wheelbase*.46;
   puff[cursor]={x:carPos.x+fx*zr+xr*rx,y:carPos.y+.16,z:carPos.z+fz*zr+xr*rz,
    t:0,d:.7+Math.random()*.6,vx:velocityX*.18+.8*(Math.random()-.5),vz:velocityZ*.18+.8*(Math.random()-.5),dust:info.dust};
   cursor=(cursor+1)%count;emitting++;
  }
  let live=0,dust=0;
  for(let i=0;i<count;i++){
   const p=puff[i];if(!p){life[i]=0;continue;}
   p.t+=dt;
   if(p.t>=p.d){puff[i]=undefined;life[i]=0;continue;}
   const q=p.t/p.d;p.x+=p.vx*dt;p.z+=p.vz*dt;p.y+=dt*(.57+q*.5);a.set([p.x,p.y,p.z],i*3);
   life[i]=Math.min(1,p.t*16)*(1-q)**1.4*.27;scale[i]=.32+q*.91;
   live++;if(p.dust)dust++;
  }
  if(live||batch.visible)for(const k of ['position','opacity','puffSize'])geom.getAttribute(k).needsUpdate=true;
  material.uniforms.pixelHeight.value=Math.max(290,renderer.domElement.height*.83);
  material.uniforms.tint.value.setHex(dust>live*.5?0xa38a68:0xcacdd2);
  batch.visible=live>0;
  stat={signal,braking:brake,emit:emitting,live,door:[...door]};
 }
 let stat={signal:false,braking:false,emit:0,live:0,door:[0,0]};
 return {setModel,toggleLights,toggleDoor,doorsClosed,tick,get status(){return {...stat,door:[...stat.door]};}};
})();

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
 function init(yaw=0){return {yaw,yawRate:0,vx:0,vz:0,turn:0,grip:1,handMix:0,load:0,fx:0,fy:0,slipF:0,slipR:0,speed:0,steer:0,gear:0,shift:0,rpm:890,drifting:false};}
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
  const roadFactor=input.loose?(loose===1?(.63+st.grip*.34):Math.min(1.02,(.63+st.grip*.34)*loose)):1;
  const gearSpeed=vTop*engine.ratios[st.gear];
  st.shift=Math.max(0,st.shift-dt);
  if(!parking&&st.shift<=0){
   if(st.gear<5&&forward>gearSpeed){st.gear++;st.shift=.14;}
   else if(st.gear>0&&forward<vTop*engine.ratios[st.gear-1]*.77){st.gear--;st.shift=.10;}
  }
  const ratio=clamp(forward/(vTop*engine.ratios[st.gear]),0,1.04);
  st.rpm=890+5900*ratio;
  const traction=clamp(.34+st.grip*.66,.60,1.11);
  const gearPush=(.91+.105*Math.sin(Math.PI*ratio));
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
  longitudinal-=st.handMix*(2.15*Math.tanh(u*1.35)+.12*u);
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

const car=new T.Group();car.visible=false;scene.add(car);
const installedCars=new Map();
let carModel, chassis, wheels, carModelId;
function loadVehicle(id){
 if(!Object.hasOwn(playerModelSpecs,id))id='hatch';
 if(carModelId===id)return carModel;
 if(carModel)car.remove(carModel.group);
 if(!installedCars.has(id))installedCars.set(id,buildPlayerModel(id));
 carModel=installedCars.get(id);carModelId=id;
 car.add(carModel.group);chassis=carModel.shell;wheels=carModel.wheels;
 vehicleFX.setModel(carModel);renderer.shadowMap.needsUpdate=true;
 return carModel;
}
loadVehicle('hatch');
let drivingCar=false,carSpeed=0,carYaw=0,carTrack=null,tunnelChoice=0;
let roadLayer='ground',velocityX=0,velocityZ=0,slipMps=0,lastSkid=null,skidIndex=0,skidCount=0,firstCarCam=true;
let carAir=null,airCooldown=0;
const VEHICLE_GRAVITY=9.81;
let physics=RivasTires.init(),carMode=0,lastSurface='ASFALTO',chassisPitch=0,chassisRoll=0,lastCollision=false;
const contactMap=document.createElement('canvas');contactMap.width=contactMap.height=512;
const contactContext=contactMap.getContext('2d',{willReadFrequently:true});contactContext.drawImage(atlas,0,0,512,512);
const contactData=contactContext.getImageData(0,0,512,512).data;
function roadGrip(x,z,layer){
 if(layer==='parking')return {name:'PARKING',g:.89};
 if(layer!=='ground')return {g:.98,name:(layer==='bridge'||(layer.startsWith('metroBridge')||(layer.startsWith('outerBridge')||(layer===futuraViaduct.id||layer.startsWith('entry17')))))?'PUENTE':'TÚNEL'};
 const u=clampN(Math.floor((x-H.x0)/tw*512),0,511), v=clampN(Math.floor((z-H.z0)/th*512),0,511),i=(v*512+u)*4;
 const r=contactData[i],b=contactData[i+2],g=contactData[i+1];
 if((b>=r-4&&r<135)||nearCorridors(x,z,-.20).some(([C])=>C.type==='motor'))return {g:1.04,name:'ASFALTO'};
 if(g>r+6)return {g:.56,name:'HIERBA',loose:true};
 return {g:.89,name:'PAVIMENTO'};
}
function yAtWheel(x,z){
 if(roadLayer==='ground')return espiralRingHeight(x,z)??(heightAt(x,z)+curbGrid.rise(x,z));
 if(roadLayer==='parking')return parking.floor(parking.near(x,z).s);
 const r=routeById[roadLayer],hit=nearestRoute(r,x,z);
 return atRoute(r,hit.s,clampN(hit.side,-r.width*.55,r.width*.55)).y;
}
function cycleCarMode(){
 carMode=1-carMode;
 const mode=RivasTires.presets[carMode].label,b=$('#carMode');
 b.setAttribute('aria-pressed',String(!!carMode));b.textContent=mode;
 if(active)announce('Ajuste '+mode);
}
const driveViews=[{name:'Baja',behind:4.85,lift:1.88,fov:57,look:7.7},{name:'Amplia',behind:6.9,lift:3.0,fov:68,look:4},{name:'Capó',behind:-1.02,lift:.30,fov:71,look:23}];
let vehicleView=0;
try{const p=Number(localStorage.getItem('rivas.v60.vehicleView'));if(Number.isInteger(p)&&driveViews[p])vehicleView=p;}catch{}
function nextVehicleView(){
 vehicleView=(vehicleView+1)%driveViews.length;firstCarCam=true;
 const l=driveViews[vehicleView].name;$('#carView').textContent='CÁMARA · '+l;announce('Cámara: '+l);
 try{localStorage.setItem('rivas.v60.vehicleView',String(vehicleView));}catch{}
}
function verticalResponse(dt,fx,fz){
 const rx=Math.cos(carYaw),rz=-Math.sin(carYaw),tune=garage.tuning();
 if(carAir){
  chassisPitch=mixR(chassisPitch,clampN(Math.atan2(carAir.vy,Math.max(3,Math.abs(carSpeed))),-.42,.42),1-Math.exp(-dt*6.2));
  chassisRoll*=Math.exp(-dt*5);chassis.rotation.set(chassisPitch,0,chassisRoll,'YXZ');
  chassis.position.y*=Math.exp(-dt*8);
  for(const w of wheels){
   const k=w.userData,target=k.base-.14;
   k.v+=(tune.spring*(target-k.y)-tune.damping*k.v)*dt;
   k.y=clampN(k.y+k.v*dt,k.base-.24,k.base+.21);
   w.position.set(k.x,k.y,k.z).applyEuler(chassis.rotation).add(chassis.position);
   k.spin-=carSpeed/k.base*dt;k.spinner.rotation.x=k.spin;
   w.rotation.set(chassisPitch,w.rotation.y*Math.exp(-dt*5),chassisRoll,'YXZ');
  }
  return;
 }
 let front=0,rear=0,left=0,right=0,ground=0;
 for(const w of wheels){
  const k=w.userData,wx=carPos.x+rx*k.x-fx*k.z,wz=carPos.z+rz*k.x-fz*k.z;
  const y=clampN(yAtWheel(wx,wz)-carPos.y,-1.13,1.13), target=k.base+y;
  // Damped visual travel; the navigable road still owns the collision surface.
  k.v+=(tune.spring*(target-k.y)-tune.damping*k.v)*dt;k.y=clampN(k.y+k.v*dt,k.base-.92,k.base+.92);
  w.position.set(k.x,k.y,k.z);w.rotation.x=w.rotation.z=0;
  if(k.z<0){
   front+=y*.5;
   const d=-physics.steer;
   if(Math.abs(d)<.002)w.rotation.y=d;
   else {const wb=carModel.spec.wheelbase,R=wb/Math.tan(Math.abs(d)),sign=Math.sign(d);w.rotation.y=Math.atan(wb/Math.max(.7,R+sign*k.x))*sign;}
  }else{rear+=y*.5;}
  if(k.x<0)left+=y*.5;else right+=y*.5;
  ground+=y*.25;
  k.spin-=carSpeed/k.base*dt;k.spinner.rotation.x=k.spin;
 }
 chassisPitch=mixR(chassisPitch,clampN(Math.atan2(front-rear,carModel.spec.wheelbase)+physics.fx*.005,-.73,.73),1-Math.exp(-dt*11));
 chassisRoll=mixR(chassisRoll,clampN(Math.atan2(right-left,carModel.spec.width*.89)-physics.fy*.010,-.42,.42),1-Math.exp(-dt*10));
 chassis.rotation.set(chassisPitch,0,chassisRoll,'YXZ');
 chassis.position.y=mixR(chassis.position.y,ground*.38-physics.load*.13+tune.drop,1-Math.exp(-dt*11));
}
const carPos=new T.Vector3(),vehicleNear=new T.Vector3();
const SKID_CAP=640,skidGeo=new T.BufferGeometry();
const skidPos=new T.BufferAttribute(new Float32Array(SKID_CAP*18),3).setUsage(T.DynamicDrawUsage);
const skidTint=new T.BufferAttribute(new Float32Array(SKID_CAP*18),3).setUsage(T.DynamicDrawUsage);
skidGeo.setAttribute('position',skidPos);skidGeo.setAttribute('tread',skidTint);skidGeo.setDrawRange(0,0);
const skidUniforms={clock:{value:0},ink:{value:new T.Color(0x171617)}};
const skidMesh=new T.Mesh(skidGeo,new T.ShaderMaterial({
 uniforms:skidUniforms,transparent:true,depthWrite:false,side:T.DoubleSide,
 polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,
 vertexShader:'attribute vec3 tread; varying vec3 vTread; void main(){vTread=tread;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform float clock;uniform vec3 ink;varying vec3 vTread;
  void main(){float edge=1.-smoothstep(.55,1.,abs(vTread.x));
   float age=1.-smoothstep(12.,38.,clock-vTread.z);
   float ribs=.94+.06*cos(vTread.x*18.);
   float alpha=edge*age*vTread.y*ribs;
   if(alpha<.008)discard;
   gl_FragColor=vec4(ink,alpha);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`
}));
skidMesh.name='Huellas · contacto trasero';
skidMesh.onBeforeRender=()=>{skidUniforms.clock.value=performance.now()*.001;};
skidMesh.frustumCulled=false;scene.add(skidMesh);
function clearMotion(){carAir=null;airCooldown=0;carSpeed=velocityX=velocityZ=slipMps=0;lastSkid=null;physics=RivasTires.init(carYaw);lastCollision=false;
 chassisPitch=chassisRoll=0;chassis.rotation.set(0,0,0);chassis.position.y=0;
 for(const w of wheels){w.userData.y=w.userData.base;w.userData.v=0;w.position.y=w.userData.base;w.rotation.y=0;}
}
function setDriving(flag){
 drivingCar=flag;car.visible=flag;
 document.body.classList.toggle('driving',flag);
 const b=$('#carToggle');b.setAttribute('aria-pressed',String(flag));b.textContent=flag?'SALIR DEL COCHE':'COCHE';
 if(!flag){carTrack=null;roadLayer='ground';if(cam.fov!==68){cam.fov=68;cam.updateProjectionMatrix();}clearMotion();$('#carInfo').textContent='';}
 else firstCarCam=true;
}
function riding(pos,yaw){
 if(noCarStair(pos[0],pos[1],1.2)){const q=landing(pos[0],pos[1],true);if(!q)return;pos=q;}
 carPos.set(pos[0],heightAt(pos[0],pos[1]),pos[1]);carYaw=yaw;clearMotion();setDriving(true);
}
function surfaceDestination(pos){
 if(noCarStair(pos[0],pos[1],1.2)){const q=landing(pos[0],pos[1],true);if(!q)return;pos=q;}
 roadLayer='ground';carTrack=null;firstCarCam=true;clearMotion();
 carPos.set(pos[0],heightAt(pos[0],pos[1]),pos[1]);
}
function leaveCar(){
 if(carAir){announce('Espera a aterrizar.');return;}
 const here=carPos.clone(),layer=roadLayer;
 setDriving(false);
 if(layer!=='ground'){
  walkLayer=layer;cam.position.set(here.x,here.y+1.72,here.z);
 }else{
  const side=[here.x+Math.cos(carYaw)*1.6,here.z-Math.sin(carYaw)*1.6];
  const pos=landing(...side)||landing(here.x,here.z)||spawn;
  walkLayer='ground';cam.position.set(pos[0],heightAt(...pos)+1.72,pos[1]);
 }
 yaw=carYaw;pitch=-.04;announce('A pie');
}
function toggleCar(){
 if(!active)return;
 if(drivingCar){leaveCar();return;}
 unlock();keys.clear();setMap(false);setAerial(false);
 const level=walkLayer;
 if(level.startsWith('hall')||level.startsWith(puebloMetroSite.id)||level==='piruliWalk'||level==='bellaWalk'){announce('La pasarela es peatonal');return;}
 if(level!=='ground'){
  riding([cam.position.x,cam.position.z],yaw);roadLayer=level;
  if(level==='parking'){carPos.y=parking.floor(parking.near(carPos.x,carPos.z).s);return;}
  const r=routeById[level],n=nearestRoute(r,carPos.x,carPos.z);carPos.y=atRoute(r,n.s,n.side).y;
  return;
 }
 if(noCarStair(cam.position.x,cam.position.z,1.1)){announce('La escalinata es peatonal');return;}
 const pos=landing(cam.position.x,cam.position.z,true);if(!pos)return;
 riding(pos,yaw);announce('W/S acelera o frena · A/D gira · Espacio derrapa');
}
function enterApproach(r,s,label){
 unlock();keys.clear();setMap(false);setAerial(false);
 const p=atRoute(r,s);riding([p.x,p.z],forwardYaw(p.dx,p.dz));
 roadLayer=r.id;carPos.y=p.y;carTrack=r.bridge?null:{r,s,offset:0};
 walkLayer='ground';announce(label);
}
function jumpTunnel(){
 if(!active)return;
 tunnelChoice=(tunnelChoice+1)%tunnelRoutes.length;const r=tunnelRoutes[tunnelChoice];
 enterApproach(r,Math.min(r.start-2.2,r.approach0+3.2),'Rampa del paso inferior · dirección libre');
}
function jumpBridge(){
 if(!active)return;
 enterApproach(overpass,overpass.start-6,'Paso elevado de la A-3 · dirección libre');
}
const collisionAudit={contacts:0,slides:0,escapes:0,separations:0};
function footprintDepth(x,z,dir,nav){
 const u=Math.sin(dir),v=Math.cos(dir);
 let depth=0;
 if(nav.layer==='parking'){
  const east=parkingBase.eastSeam;
  const nearMouth=(x-east.x)**2+(z-east.z)**2<109;
  for(const j of [1.01,-.96])for(const side of [.61,-.61]){
   const X=x-u*j+v*side,Z=z-v*j-u*side;
   // Over the shared apron, use existing road obstacles, not ramp walls
   // which physically end on the mall side of this seam.
   if(nearMouth&&(X-east.x)*east.dx+(Z-east.z)*east.dz>0){
    if(!clear(X,Z)||noCarStair(X,Z,.25)||mallCourtyard.contains(X,Z,.08))depth+=1;
    else if(Math.abs(heightAt(X,Z)-nav.y)>.79)depth=Math.max(depth,(Math.abs(heightAt(X,Z)-nav.y)-.79)*2.5);
    continue;
   }
   const n=parking.near(X,Z);
   depth=Math.max(depth,n.d-parking.width(n.s)*.5+.10);
  }
  return depth;
 }
 if(nav.layer==='ground'){
  const H0=heightAt(x,z),front=heightAt(x-u*1.25,z-v*1.25)-H0,back=heightAt(x+u*1.25,z+v*1.25)-H0;
  // A continuous incline rotates the wheelbase. Keep the old step guard for walls;
  // only an approximately planar, steep approach can use the pitch allowance.
  const localPitch=Math.abs(front+back)<.18&&Math.abs(front-back)>.90&&Math.max(Math.abs(front),Math.abs(back))<1.29?(front-back)/2.50:0;
  for(const [j,side] of [[1.14,0],[-1.06,0],[0,.66],[0,-.66],[.94,.56],[.94,-.56],[-.91,.56],[-.91,-.56]]){
   const X=x-u*j+v*side,Z=z-v*j-u*side;
   if(!clear(X,Z)||noCarStair(X,Z,.25)||mallCourtyard.contains(X,Z,.08))depth+=1;
   else if(Math.abs(heightAt(X,Z)-H0-j*localPitch)>.79)depth+=(Math.abs(heightAt(X,Z)-H0-j*localPitch)-.79)*2.5;
  }
  return depth;
 }
 const r=routeById[nav.layer],c=r.width*.5-.33;
 for(const j of [1.01,-.96])for(const side of [.61,-.61]){
  const h=nearestRoute(r,x-u*j+v*side,z-v*j-u*side);
  if(h.s>1.8&&h.s<r.total-1.8)depth=Math.max(depth,h.dist-c);
 }
 return depth;
}
function trafficDepth(x,y,z,dir,layer){return layer==='parking'?{depth:0,x:0,z:0}:AmbientTraffic.contact(x,y,z,dir);}
function driveContact(oldX,oldY,oldZ,oldYaw,X,Z,heading,vx,vz,throttle,steering,dt){
 const layer=roadLayer,at=[oldX,oldZ],base={layer,y:oldY};
 let baseS,baseA;
 const probe=(x,z,dir,recover)=>{
  const nav=navigation(x,z,layer,oldY,.69,at);if(!nav)return null;
  const sd=footprintDepth(x,z,dir,nav),ad=trafficDepth(x,nav.y,z,dir,nav.layer).depth;
  if(sd<.0005&&ad<.0005)return {x,z,dir,nav};
  if(!recover)return null;
  baseS??=footprintDepth(oldX,oldZ,oldYaw,base);
  baseA??=trafficDepth(oldX,oldY,oldZ,oldYaw,layer);
  const terrainImproves=sd<.0005||(baseS>.0005&&sd<baseS-.0001);
  const trafficImproves=ad<.0005||(baseA.depth>.0005&&ad<baseA.depth-.00002);
  return terrainImproves&&trafficImproves?{x,z,dir,nav,escape:true}:null;
 };
 const move=probe(X,Z,heading,false);if(move)return {...move,vx,vz};
 // Keep the low-speed turning behaviour of the parking manoeuvres. For braking/reverse
 // use the contact solver below, including reduced overlap as a valid way out.
 if(layer==='parking'&&throttle>=0){
  collisionAudit.contacts++;
  return {x:oldX,z:oldZ,dir:heading,nav:base,vx:vx*Math.exp(-dt*19),vz:vz*Math.exp(-dt*19),held:true};
 }
 const dx=X-oldX,dz=Z-oldZ,d=Math.hypot(dx,dz),ang=Math.atan2(Math.sin(heading-oldYaw),Math.cos(heading-oldYaw));
 if(d<1e-6&&Math.abs(ang)<1e-5&&!throttle)return null;
 collisionAudit.contacts++;
 // Keep steering where it fits, but don't commit a heading that puts a corner in the obstacle.
 const correction=probe(X,Z,oldYaw,true)||probe(X,Z,oldYaw+ang*.35,true);
 if(correction)return {...correction,vx:vx*.87,vz:vz*.87,slide:true};
 const moves=[];
 if(d>.00001){
  // Tangents around a corner, then conservative axial slide. Never add movement through a solid collider.
  for(const a of [.31,-.31,.63,-.63,.98,-.98,1.31,-1.31]){
   const k=Math.cos(a),q=Math.sin(a);
   moves.push([(dx*k-dz*q)*k,(dz*k+dx*q)*k]);
  }
  moves.push([dx,0],[0,dz],[dx*.45,dz*.45]);
 }
 if(layer!=='ground'&&layer!=='parking'){
  const r=routeById[layer],hit=nearestRoute(r,oldX,oldZ),p=atRoute(r,hit.s,hit.side),k=(dx*p.dx+dz*p.dz)*.74;
  moves.unshift([k*p.dx,k*p.dz]);
 }
 for(const [u,v] of moves){
  if(Math.hypot(u,v)<.000003)continue;
  const p=probe(oldX+u,oldZ+v,heading,true)||probe(oldX+u,oldZ+v,oldYaw,true);
  if(p)return {...p,vx:u/dt*.82,vz:v/dt*.82,slide:true};
 }
 baseA??=trafficDepth(oldX,oldY,oldZ,oldYaw,layer);
 if(throttle&&baseA.depth>.0005){
  const k=Math.min(.031,.012+baseA.depth*.022),p=probe(oldX+baseA.x*k,oldZ+baseA.z*k,oldYaw,true);
  if(p){collisionAudit.separations++;return {...p,vx:0,vz:0};}
 }
 if(steering&&Math.abs(ang)>1e-5){
  const p=probe(oldX,oldZ,oldYaw+ang*.45,true);if(p)return {...p,vx:0,vz:0};
 }
 return null;
}
function markTyres(drifting,fx,fz,loose=false){
 if(!drifting||roadLayer!=='ground'||carAir||loose){lastSkid=null;return;}
 const x=carPos.x,z=carPos.z,model=carModelId,now=performance.now()*.001;
 const prior=lastSkid,d=prior?Math.hypot(prior.x-x,prior.z-z):Infinity;
 if(prior?.model===model&&d<.21)return;
 const s=clampN((slipMps-1.45)/5.8,0,1),p=clampN(Math.abs(physics.slipR)/.45,0,1);
 const half=carModel.spec.tire*(.48+s*.28+p*.09),opacity=.32+s*.30+p*.12;
 const contacts=wheels.filter(w=>w.userData.z>0).map(w=>{
  const k=w.userData;return [x-fz*k.x-fx*k.z,z+fx*k.x-fz*k.z];
 });
 lastSkid={x,z,model,now,half,opacity,contacts};
 if(prior?.model!==model||d>1.8||now-prior.now>.18)return;
 const good=([a,b])=>!outsideCut(a,b)&&!parking.isCut(a,b,.12)&&!noCarStair(a,b,.05)&&clear(a,b);
 let written=0;
 contacts.forEach(([bx,bz],j)=>{
  const [ax,az]=prior.contacts[j],dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz);
  if(len<.08||len>2)return;
  const ux=-dz/len,uz=dx/len;
  const edge=(x,z,w)=>[x+ux*w,z+uz*w];
  const quad=[edge(ax,az,-prior.half),edge(bx,bz,-half),edge(bx,bz,half),edge(ax,az,prior.half)];
  if(![[ax,az],[bx,bz],...quad].every(good))return;
  const y=quad.map(p=>yAtWheel(...p)+.053);
  if(Math.abs(y[0]-y[1])>.20+len*.85||Math.abs(y[2]-y[3])>.20+len*.85)return;
  const i=(skidIndex++%SKID_CAP)*18;
  for(const [k,q] of [0,1,2,0,2,3].entries()){
   skidPos.array.set([quad[q][0],y[q],quad[q][1]],i+k*3);
   const from=q===0||q===3;
   skidTint.array.set([q<2?-1:1,from?prior.opacity:opacity,from?prior.now:now],i+k*3);
  }
  skidCount=Math.min(SKID_CAP,skidCount+1);written++;
 });
 if(written){skidPos.needsUpdate=skidTint.needsUpdate=true;skidGeo.setDrawRange(0,skidCount*6);}
}
// Estimate chassis support over a short wheelbase, then compare the tangent
// trajectory under gravity against terrain ahead. No lift impulse is added.
function crestRelease(x,z,y,ux,uz,speed){
 if(speed<7)return null;
 const h=d=>heightAt(x+ux*d,z+uz*d);
 const support=d=>(h(d-1.10)+h(d+1.10))*.5;
 const center=support(0),last=support(-1.6),next=support(1.6);
 const past=(center-last)/1.6,ahead=(next-center)/1.6;
 const plane=(h(.8)-h(-.8))/1.6;
 const entry=(last-support(-3.20))/1.6;
 const grade=clampN(past+.45*Math.max(0,entry-past),plane-.075,plane+.18);
 const curvature=(ahead-past)/1.6; // d²h / ds²
 if(Math.abs(y-h(0))>.21||curvature*speed*speed> -VEHICLE_GRAVITY*1.13)return null;
 const vy=clampN(speed*grade,-23,23);
 const ball=d=>{const t=d/speed;return y+vy*t-.5*VEHICLE_GRAVITY*t*t;};
 // Check the real contact plane too: averaged axle heights alone can fire
 // just before the crest while there is still pavement under the car.
 if(ball(.34)-h(.34)<.005||ball(.66)-h(.66)<.014||ball(1.38)-Math.max(h(1.38),support(1.38))<.035
   ||ball(4.1)-support(4.1)<.105)return null;
 // Fixed obstacles, curb changes and protected junctions are not crest ramps.
 for(const d of [-2.3,0,1.55,3.55,5.25]){
  const X=x+ux*d,Z=z+uz*d;
  if(!clear(X,Z)||outsideCut(X,Z)||parking.isCut(X,Z,.25)||noCarStair(X,Z,.69)
     ||espiralRingHeight(X,Z)!==null||curbGrid.rise(X,Z)>.045)return null;
 }
 return {vy,grade,curvature};
}
function carStep(dt){
 const { throttle, steering, hand }=drivingInputs();
 airCooldown=Math.max(0,airCooldown-dt);const wasAir=carAir!==null,previousLayer=roadLayer,oldGround=wasAir?carAir.ground:carPos.y;
 const oldYaw=carYaw,mag=Math.hypot(velocityX,velocityZ),fx0=-Math.sin(carYaw),fz0=-Math.cos(carYaw);
 const surface=roadGrip(carPos.x,carPos.z,roadLayer);lastSurface=surface.name;
 const slope=clampN(-4.3*(yAtWheel(carPos.x+fx0*1.2,carPos.z+fz0*1.2)-yAtWheel(carPos.x-fx0*1.2,carPos.z-fz0*1.2))/2.4,-1.7,1.7);
 const grip=roadLayer.startsWith('tunnel')?surface.g*1.035:surface.g;
 physics.vx=velocityX;physics.vz=velocityZ;
 const tune=garage.tuning(),outside=roadLayer!=='parking';
 const maneuver=!outside||(mag<8&&carPos.x>-75&&carPos.x<165&&carPos.z>-80&&carPos.z<65&&parking.apertures.some(q=>q.some(p=>Math.hypot(p[0]-carPos.x,p[1]-carPos.z)<7)));
 if(!wasAir)RivasTires.step(physics,{throttle,turn:steering,hand,grip:grip*(outside?tune.traction:1),slope,mode:carMode,motor:tune.motor,model:tune.model,brakes:tune.brakes,suspension:tune.suspension,parking:!outside,maneuver,loose:surface.loose===true},dt);
 else {physics.vx*=Math.exp(-dt*.035);physics.vz*=Math.exp(-dt*.035);physics.yawRate=0;physics.drifting=false;physics.fx=physics.fy=0;}
 carYaw=physics.yaw;velocityX=physics.vx;velocityZ=physics.vz;
 // Keep tight underground bays manageable, without a hidden top-speed cap on streets.
 if(roadLayer==='parking'){const v=Math.hypot(velocityX,velocityZ);if(v>7){velocityX*=7/v;velocityZ*=7/v;}}
 const targetYaw=carYaw,x=carPos.x+velocityX*dt,z=carPos.z+velocityZ*dt;
 let hit=driveContact(carPos.x,oldGround,carPos.z,oldYaw,x,z,targetYaw,velocityX,velocityZ,wasAir?0:throttle,wasAir?0:steering,dt);
 if(wasAir&&hit?.nav.layer!=='ground')hit=null;
 const moved=!!hit&&!hit.held;
 if(hit){
  carPos.set(hit.x,hit.nav.y,hit.z);roadLayer=hit.nav.layer;carYaw=physics.yaw=hit.dir;
  velocityX=hit.vx;velocityZ=hit.vz;
  if(hit.slide)collisionAudit.slides++;if(hit.escape)collisionAudit.escapes++;
 }else{
  carYaw=physics.yaw=oldYaw;velocityX*=Math.exp(-dt*20);velocityZ*=Math.exp(-dt*20);physics.yawRate*=Math.exp(-dt*6.2);
 }
 if(wasAir){
  const a=carAir,ground=hit?.nav.y??oldGround;
  a.ground=ground;a.time+=dt;
  a.y+=a.vy*dt-.5*VEHICLE_GRAVITY*dt*dt;a.vy-=VEHICLE_GRAVITY*dt;
  if(a.y<=ground){carAir=null;airCooldown=a.time>.14?.45:.06;carPos.y=ground;}
  else carPos.y=a.y;
 }else if(!airCooldown&&previousLayer==='ground'&&roadLayer==='ground'&&hit&&!hit.held&&!hit.slide&&!hit.escape){
  const v=Math.hypot(velocityX,velocityZ);
  if(v>=7){
   const takeoff=crestRelease(carPos.x,carPos.z,hit.nav.y,velocityX/v,velocityZ/v,v);
   if(takeoff){
    carAir={ground:hit.nav.y,y:hit.nav.y+.010,vy:takeoff.vy,time:0};carPos.y=carAir.y;
   }
  }
 }
 const fx=-Math.sin(carYaw),fz=-Math.cos(carYaw);
 lastCollision=!moved&&mag>.55;
 carSpeed=Math.hypot(velocityX,velocityZ)*Math.sign(velocityX*fx+velocityZ*fz||1);
 slipMps=Math.abs(velocityX*Math.cos(carYaw)-velocityZ*Math.sin(carYaw));
 if(roadLayer.startsWith('tunnel')||roadLayer===puebloLevels.id){
  const r=routeById[roadLayer],p=nearestRoute(r,carPos.x,carPos.z);carTrack={r,s:p.s,offset:p.side};
 }else carTrack=null;
 const drifting=!carAir&&physics.drifting&&slipMps>1.45&&!lastCollision;
 markTyres(drifting,fx,fz,surface.loose===true);
 vehicleFX.tick(dt,{drift:drifting,dust:surface.loose===true,brake:throttle<0&&carSpeed>1.3||hand});
 car.position.copy(carPos);car.rotation.y=carYaw;
 verticalResponse(dt,fx,fz);
 let fovTarget=68;
 const setup=driveViews[vehicleView];
 if(roadLayer==='parking'){
  const n=parking.near(carPos.x,carPos.z),p=parking.sample(n.s), bx=carPos.x-fx*3.35,bz=carPos.z-fz*3.35,b=parking.near(bx,bz);
  const reach=parking.allowed(bx,bz,.12)?1:.48;
  const x=carPos.x-fx*3.35*reach,z=carPos.z-fz*3.35*reach;
  cam.position.set(x,Math.max(carPos.y+1.79,parking.floor(b.s)+1.85),z);
  vehicleNear.set(carPos.x+fx*5.7,carPos.y+1.10,carPos.z+fz*5.7);
 }else if(carTrack){
  const dx=carPos.x-fx*.19,dz=carPos.z-fz*.19;
  cam.position.set(dx,carPos.y+1.88,dz);
  vehicleNear.set(carPos.x+fx*14,carPos.y+1.25,carPos.z+fz*14);
 }else if(vehicleView===2){
  fovTarget=setup.fov+smoothN(Math.abs(carSpeed)/60)*4;
  const x=carPos.x+fx*1.02,z=carPos.z+fz*1.02,y=carPos.y+carModel.spec.hood+.30;
  cam.position.set(x,y,z);
  vehicleNear.set(carPos.x+fx*23,carPos.y+1.34+(carAir?Math.min(1.5,Math.max(-1.5,carAir.vy*.14)):0),carPos.z+fz*23);
 }else{
  const distance=setup.behind+Math.min(1.5,Math.abs(carSpeed)*.027);
  let back=1;
  for(let d=.8;d<distance;d+=.86)if(!clear(carPos.x-fx*d,carPos.z-fz*d)){back=Math.max(.31,(d-.36)/distance);break;}
  const xx=carPos.x-fx*distance*back,zz=carPos.z-fz*distance*back;
  const rearDeck=roadLayer==='bridge'?nearestRoute(overpass,xx,zz):null;
  const req=setup.lift+(rearDeck?.22:0);
  const yy=Math.max(carPos.y+req,heightAt(xx,zz)+1.20,rearDeck?atRoute(overpass,rearDeck.s,rearDeck.side).y+1.50:-Infinity);
  const a=firstCarCam?1:1-Math.exp(-dt*10);
  cam.position.set(mixR(cam.position.x,xx,a),mixR(cam.position.y,yy,a),mixR(cam.position.z,zz,a));
  vehicleNear.set(carPos.x+fx*setup.look,carPos.y+setup.lift*.46,carPos.z+fz*setup.look);
  fovTarget=setup.fov+(roadLayer==='ground'?smoothN(Math.abs(carSpeed)/60)*9:0);
 }
 if(Math.abs(cam.fov-fovTarget)>.025){cam.fov=mixR(cam.fov,fovTarget,1-Math.exp(-dt*5.2));cam.updateProjectionMatrix();}
 firstCarCam=false;cam.lookAt(vehicleNear);
 $('#carInfo').textContent=Math.round(Math.abs(carSpeed)*3.6)+' km/h · '+carModel.spec.name+' · '+tune.motorName.toUpperCase()+' · '+(carSpeed<-.25?'R':'M'+(physics.gear+1))+(carAir?' · EN EL AIRE':roadLayer==='parking'?' · PARKING RIVAS CENTRO':carTrack?' · TÚNEL':roadLayer==='bridge'?' · PASO ELEVADO':drifting?' · DERRAPE':' · '+lastSurface);
}

const AmbientTraffic=(()=>{
 const circuits=TRAFFIC||[],colors=[0x239193,0xb7b8b0,0x344337,0x4c6b89,0xcc6c45,0x8e3839,0xc0ad8e,0x5d5c61];
 const materials=new Map(),vehicles=[];
 const surfaceShadow=document.createElement('canvas');surfaceShadow.width=surfaceShadow.height=64;
 const sg=surfaceShadow.getContext('2d'),grad=sg.createRadialGradient(32,32,1,32,32,31);
 grad.addColorStop(0,'rgba(22,25,24,.35)');grad.addColorStop(.60,'rgba(23,25,24,.19)');grad.addColorStop(1,'rgba(22,25,24,0)');sg.fillStyle=grad;sg.fillRect(0,0,64,64);
 const shadowTex=new T.CanvasTexture(surfaceShadow),shadowMat=new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
 const glass=new T.MeshStandardMaterial({color:0x42565b,roughness:.36,metalness:.13});
 const lampFront=new T.MeshStandardMaterial({color:0xe5e8df,emissive:0xffe6c6,emissiveIntensity:0});
 const lampBack=new T.MeshStandardMaterial({color:0xa33132,emissive:0xd43f36,emissiveIntensity:0});
 const wheels=new T.CylinderGeometry(.30,.30,.15,9),rubber=mat(0x252928),trim=mat(0x333739),white=mat(0xe5e3d8);
 let enabled=true,lastNight=null;
 const wrap=(u,t)=>((u%t)+t)%t;
 function curve(c,d){
  const u=wrap(d,c.total),p=c.points,l=c.s;let i=0,j=l.length-1;
  while(i+1<j){const m=(i+j)>>1;if(l[m]<=u)i=m;else j=m;}
  const f=(u-l[i])/(l[i+1]-l[i]);return [mixR(p[i][0],p[i+1][0],f),mixR(p[i][1],p[i+1][1],f)];
 }
 function position(c,d,offset=1.38){
  const p=curve(c,d),before=curve(c,d-2.2),after=curve(c,d+2.2);
  const a=after[0]-before[0],b=after[1]-before[1],L=Math.hypot(a,b)||1;
  const dx=a/L,dz=b/L,x=p[0]-dz*offset,z=p[1]+dx*offset;
  return {x,z,dx,dz,y:heightAt(x,z)};
 }
 // Nominal simulator targets by OSM class, not posted limits (km/h).
 const classKmh={living_street:16,service:17,unclassified:29,residential:29,tertiary:35,secondary:43,primary:46};
 const edgeKey=(a,b)=>{const u=a.join(','),v=b.join(',');return u<v?u+'|'+v:v+'|'+u;};
 const mappedClass=new Map();
 for(const [q,,kind] of D.r||[])if(classKmh[kind])for(let i=1;i<q.length;i++)mappedClass.set(edgeKey(q[i-1],q[i]),kind);
 const pace=(actual,target,dt,accel,brake)=>actual+Math.max(-brake*dt,Math.min(accel*dt,target-actual));
 function follow(gap,leader,actual,stand,time,comfortable){
  const closing=Math.max(0,actual-leader),desired=stand+leader*time+closing*.35;
  return Math.sqrt(Math.max(0,leader*leader+2*comfortable*(gap-desired)));
 }
 function streetSegment(c,u){let l=0,h=c.s.length-1;u=wrap(u,c.total);while(l+1<h){const m=(l+h)>>1;if(c.s[m]<=u)l=m;else h=m;}return l;}
 function prepareStreet(c){
  c.kind=c.points.slice(1).map((b,j)=>mappedClass.get(edgeKey(c.points[j],b))||'unclassified');c.limit=c.kind.map(k=>classKmh[k]/3.6);c.turns=[];
  for(let i=0;i<c.s.length-1;i++){
   const u=c.s[i],a=curve(c,u-4),b=curve(c,u),d=curve(c,u+4),v=[b[0]-a[0],b[1]-a[1]],w=[d[0]-b[0],d[1]-b[1]],norm=Math.hypot(...v)*Math.hypot(...w);
   if(norm<.2)continue;const theta=Math.acos(Math.max(-1,Math.min(1,(v[0]*w[0]+v[1]*w[1])/norm)));
   if(theta>.16)c.turns.push([u,Math.max(3,Math.min(12.5,Math.sqrt(4.5/theta)))]);
  }
 }
 function streetTarget(v){
  const c=v.c,i=streetSegment(c,v.s);let top=c.limit[i]*v.bias;
  for(let j=1;j<=c.limit.length;j++){const k=(i+j)%c.limit.length,d=wrap(c.s[k]-v.s,c.total);if(d>45)break;top=Math.min(top,Math.sqrt((c.limit[k]*v.bias)**2+2*2.35*d));}
  for(const [at,cap] of c.turns){const f=wrap(at-v.s,c.total);if(f<45||f>c.total-2.5)top=Math.min(top,Math.sqrt(cap*cap+2*2.35*Math.max(0,(f>c.total-2.5?0:f)-1.5)));}
  return top;
 }
 function streetMotion(dt,activeCars,player){
  const n=Math.max(1,Math.ceil(dt/.05)),h=dt/n;
  for(let k=0;k<n;k++){
   for(const v of activeCars){
    const c=v.c,p=v.p,a=v.ahead,gap=wrap(a.s-v.s,c.total);let target=Math.min(streetTarget(v),follow(gap,a.v,v.v,6.65,1.35,2.4));
    const dx=player.x-p.x,dz=player.z-p.z,forward=dx*p.dx+dz*p.dz,side=Math.abs(-dx*p.dz+dz*p.dx);
    if(Math.abs(player.y-p.y)<2.05&&forward>0&&forward<35&&side<2.35){const approach=position(c,v.s+forward);if(Math.hypot(player.x-approach.x,player.z-approach.z)<2.9)target=Math.min(target,follow(forward,0,v.v,5.25,0,2.65));}
    const next=pace(v.v,target,h,1.75,4.55),plan=(v.v+next)*.5*h,ds=Math.min(plan,Math.max(0,gap-5.3+a.v*h));
    v.nextS=wrap(v.s+ds,c.total);v.nextV=h>0&&ds<plan?Math.min(next,ds/h):next;
   }
   for(const v of activeCars){v.s=v.nextS;v.v=v.nextV;v.p=position(v.c,v.s);}
  }
 }
 function makeBody(i){
  const g=new T.Group(),pick=colors[i%colors.length];let body=materials.get(pick);
  if(!body){body=new T.MeshStandardMaterial({color:pick,roughness:.36,metalness:.20});materials.set(pick,body);}
  const van=i%7===5,low=i%5===3;const L=van?4.65:low?4.09:3.87,h=van?1.69:low?1.25:1.41;
  function box(w,h,d,x,y,z,m){const obj=new T.Mesh(new T.BoxGeometry(w,h,d),m);obj.position.set(x,y,z);obj.receiveShadow=true;g.add(obj);return obj;}
  box(1.71,.55,L,0,.61,0,body);
  box(1.77,.14,L*.985,0,.36,0,trim);
  box(1.49,.38,L*(van?.60:.48),0,h-.23,.22,glass);
  box(1.47,.085,L*(van?.61:.47),0,h-.02,.22,body);
  box(1.55,.19,L*.218,0,.84,-L*.38,body);
  if(van){box(1.48,.65,L*.37,0,1.30,L*.25,body);}
  for(const x of [-.67,.67]){
   box(.30,.12,.038,x,.73,-L*.501,lampFront);box(.33,.10,.036,x,.68,L*.502,lampBack);
  }
  box(.36,.09,.024,0,.54,L*.508,white);
  for(const x of [-.81,.81])for(const z of [-L*.31,L*.30]){
   const w=new T.Mesh(wheels,rubber);w.rotation.z=Math.PI/2;w.position.set(x,.31,z);g.add(w);
  }
  const shade=new T.Mesh(new T.PlaneGeometry(2.85,L+1.05),shadowMat);shade.rotation.x=-Math.PI/2;shade.position.y=.024;g.add(shade);
  g.visible=false;scene.add(g);return g;
 }
 for(let r=0;r<circuits.length;r++){
  const c=circuits[r];c.s=[0];for(let i=1;i<c.points.length;i++)c.s.push(c.s.at(-1)+projected(c.points[i-1],c.points[i]));
  c.total=c.s.at(-1);prepareStreet(c);const ring=[];
  const xs=c.points.map(p=>p[0]),zs=c.points.map(p=>p[1]);c.box=[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)];
  const count=Number.isInteger(c.count)?Math.max(3,Math.min(12,c.count)):6+r%2;
  for(let i=0;i<count;i++){
   const distance=c.total*(i+(r===0?.34:.24))/(count+.13);
   const p=position(c,distance),body=makeBody(r*8+i);
   const v={c,s:distance,v:0,bias:[.79,.88,.92,.84,.96,.89,.93][(i+r)%7],p,body};
   vehicles.push(v);ring.push(v);
  }
  for(let i=0;i<ring.length;i++)ring[i].ahead=ring[(i+1)%ring.length];
 }
  // Two continuous lanes in each direction on surveyed A-3 motorway centerlines.
 const main=new Map((D.motorways||[]).filter(p=>!p[3]&&p[4]==='A-3').map(p=>[String(p[0]),p]));
 const motorwayIds=[['Valencia','246343662','246343626','246343670','246343681','246343621','246343656','246343628','246343686','246343661'],['Madrid','464199781','246343646','246343612','246343603','319535366','1222008407','319535365']];
 const motorwayTracks=[],motorwayCars=[];
 function connectMotorway([name,...ids]){
  if(ids.some(id=>!main.has(id)))return;
  const points=[],s=[0],parts=[];
  for(const id of ids){const [,q,n]=main.get(id);if(points.length&&projected(points.at(-1),q[0])>.035)return;
   const start=s.at(-1);if(!points.length)points.push(q[0]);
   for(const p of q.slice(1)){const l=projected(points.at(-1),p);if(l>.025){s.push(s.at(-1)+l);points.push(p);}}
   parts.push({start,end:s.at(-1),n});}
  const total=s.at(-1);if(total<1400||parts.some(p=>p.n<2))return;
  for(let lane=0;lane<2;lane++){
   const track={name,lane,points,s,parts,total};motorwayTracks.push(track);
   const count=Math.max(14,Math.min(26,Math.round(total/165))),spacing=total/count,ring=[];
   for(let i=0;i<count;i++){
    const idx=motorwayCars.length,seed=(idx*31)%17,d=(i+.28+.35*(lane%2))*spacing+(seed-8)*2.5;
    const p=motorwayPosition(track,d),cap=((lane===0?115:100)+((idx*13)%11-5)*(lane===0?.75:1.55))/3.6;
    const v={c:track,s:d,v:cap,cap,p,body:makeBody(idx+47),motor:true,key:idx};
    motorwayCars.push(v);vehicles.push(v);ring.push(v);
   }
   for(let i=0;i<ring.length;i++)ring[i].ahead=ring[(i+1)%ring.length];
  }
 }
 function motorwayPosition(c,d){
  const u=Math.min(c.total,Math.max(0,d)),p=c.points,l=c.s;let i=0,j=l.length-1;
  while(i+1<j){const m=(i+j)>>1;if(l[m]<=u)i=m;else j=m;}
  const at=t=>{t=Math.max(0,Math.min(c.total,t));let a=i;while(a&&l[a]>t)a--;while(a+1<l.length-1&&l[a+1]<t)a++;
   const f=(t-l[a])/(l[a+1]-l[a]);return [mixR(p[a][0],p[a+1][0],f),mixR(p[a][1],p[a+1][1],f)];};
  const b=at(u),behind=at(u-4.8),ahead=at(u+4.8),a=ahead[0]-behind[0],z0=ahead[1]-behind[1],L=Math.hypot(a,z0)||1,dx=a/L,dz=z0/L;
  let jpart=0;while(jpart<c.parts.length-1&&c.parts[jpart].end<u)jpart++;
  const row=c.parts[jpart],off=n=>(c.lane-(n-1)*.5)*3.48;
  const blend=f=>{f=Math.max(0,Math.min(1,f));return f*f*(3-2*f);};let lateral=off(row.n);
  if(jpart&&u-row.start<18)lateral=mixR((off(c.parts[jpart-1].n)+lateral)*.5,lateral,blend((u-row.start)/18));
  else if(jpart<c.parts.length-1&&row.end-u<18)lateral=mixR((lateral+off(c.parts[jpart+1].n))*.5,lateral,blend((row.end-u)/18));
  const x=b[0]-dz*lateral,z=b[1]+dx*lateral;return {x,z,dx,dz,y:heightAt(x,z)+.105};
 }
 motorwayIds.forEach(connectMotorway);
 function motorwayMotion(dt,player){
  const n=Math.max(1,Math.ceil(dt/.05)),h=dt/n;
  for(let k=0;k<n;k++){
   for(const v of motorwayCars){
    const c=v.c,p=v.p,a=v.ahead,gap=wrap(a.s-v.s,c.total);let target=Math.min(v.cap,follow(gap,a.v,v.v,10.5,1.65,2.2));
    const dx=player.x-p.x,dz=player.z-p.z,forward=dx*p.dx+dz*p.dz,side=Math.abs(-dx*p.dz+dz*p.dx);
    if(Math.abs(player.y-p.y)<1.50&&forward>0&&forward<150&&side<2.35){const approach=motorwayPosition(c,v.s+forward);if(Math.hypot(player.x-approach.x,player.z-approach.z)<2.8)target=Math.min(target,follow(forward,0,v.v,6.6,0,4.0));}
    const next=pace(v.v,target,h,1.65,6.5),plan=(v.v+next)*.5*h,ds=Math.min(plan,Math.max(0,gap-7.5+a.v*h));
    v.nextS=wrap(v.s+ds,c.total);v.nextV=h>0&&ds<plan?Math.min(next,ds/h):next;
   }
   for(const v of motorwayCars){v.s=v.nextS;v.v=v.nextV;v.p=motorwayPosition(v.c,v.s);}
  }
 }
 function motorwayUpdate(dt,view,player,live){
  let animated=false;const b=D.bounds,R=touch?240:410;
  if(live)motorwayMotion(dt,player);
  for(const v of motorwayCars){
   const p=v.p,shown=v.s>20&&v.s<v.c.total-20&&p.x>=b[0]-45&&p.x<=b[2]+45&&p.z>=b[1]-45&&p.z<=b[3]+45&&(p.x-view.position.x)**2+(p.z-view.position.z)**2<=R*R;
   v.body.visible=shown;if(shown){v.body.position.set(p.x,p.y,p.z);v.body.rotation.y=forwardYaw(p.dx,p.dz);animated||=live&&v.v>.085;}
  }
  return animated;
 }
 function motorwayStatus(){
  const shown=motorwayCars.filter(v=>v.body.visible);
  return {tracks:motorwayTracks.length,count:motorwayCars.length,visible:shown.length,moving:shown.filter(v=>v.v>.5).length,visibleByDirection:{Madrid:shown.filter(v=>v.c.name==='Madrid').length,Valencia:shown.filter(v=>v.c.name==='Valencia').length},cars:shown.slice(0,24).map(v=>({id:v.key,direction:v.c.name,lane:v.c.lane,distance:v.s,speed:v.v,...v.p}))};
 }

 function toggle(flag){
  enabled=flag;if(!flag)for(const v of vehicles)v.body.visible=false;
  return enabled;
 }
 function status(){return {on:enabled,circuits:circuits.length,a3:motorwayStatus(),count:vehicles.length,visible:vehicles.filter(v=>v.body.visible).length,moving:vehicles.filter(v=>v.v>.5&&v.body.visible).length};}
 function nearDistrict(c,x,z){return x>=c.box[0]-300&&x<=c.box[2]+300&&z>=c.box[1]-300&&z<=c.box[3]+300;}
 function update(dt,view,player,options={}){
  if(!enabled)return false;
  const live=options.live!==false,shown=options.night;
  if(shown!==lastNight){lampFront.emissiveIntensity=shown?.73:0;lampBack.emissiveIntensity=shown?.6:0;lastNight=shown;}
  let drawn=motorwayUpdate(dt,view,player,live);
  const circleLimit=(touch?165:290)**2;
  const city=vehicles.filter(v=>!v.motor&&nearDistrict(v.c,view.position.x,view.position.z));
  for(const v of vehicles)if(!v.motor)v.body.visible=false;
  if(live)streetMotion(dt,city,player);
  for(const v of city){
   const p=v.p,res=(p.x-view.position.x)**2+(p.z-view.position.z)**2<=circleLimit;
   v.body.visible=res;
   if(res){v.body.position.set(p.x,p.y,p.z);v.body.rotation.y=forwardYaw(p.dx,p.dz);drawn||=live&&v.v>.085;}
  }
  return drawn;
 }
 // The same hull used for impact and for leaving an existing overlap.
 function contact(x,y,z,heading){
  if(!enabled)return {depth:0,x:0,z:0};
  const u=[-Math.sin(heading),-Math.cos(heading)],v=[-u[1],u[0]];
  let best={depth:0,x:0,z:0};
  for(const a of vehicles){
   const p=a.p;if(!a.body.visible||Math.abs(y-p.y)>1.65||Math.abs(x-p.x)>5||Math.abs(z-p.z)>5)continue;
   const d=[x-p.x,z-p.z],f=[p.dx,p.dz],h=[-f[1],f[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
   let gap=99,dx=0,dz=0;
   for(const axis of [u,v,f,h]){
    const q=dot(d,axis),depth=1.69*Math.abs(dot(f,axis))+.78*Math.abs(dot(h,axis))+1.36*Math.abs(dot(u,axis))+.73*Math.abs(dot(v,axis))-Math.abs(q);
    if(depth<gap){gap=depth;const k=q<0?-1:1;dx=axis[0]*k;dz=axis[1]*k;}
    if(gap<=0)break;
   }
   if(gap>best.depth)best={depth:gap,x:dx,z:dz};
  }
  return best;
 }
 function blocksPoint(x,y,z){
  return contact(x,y,z,0).depth>.001;
 }

 return {toggle,status,update,blocksPoint,contact};
})();

const outsideTrees = [...D.t.filter((q) => !coreTrees.isCore(q)), ...EXPANSION.t].filter(p => !almendrosTrees.isPlaced(p));
const trunks = new T.InstancedMesh(
  new T.CylinderGeometry(0.13, 0.21, 2.2, 6),
  mat(0x695a40),
  outsideTrees.length
);
const leaves = new T.InstancedMesh(new T.IcosahedronGeometry(1.9, 1), mat(0x57754f), outsideTrees.length);
const tmp = new T.Object3D();
outsideTrees.forEach(([x, z], i) => {
  tmp.position.set(x, heightAt(x, z) + 1.1, z);
  tmp.updateMatrix();
  trunks.setMatrixAt(i, tmp.matrix);
  tmp.position.y = heightAt(x, z) + 3.0;
  tmp.updateMatrix();
  leaves.setMatrixAt(i, tmp.matrix);
});
trunks.castShadow = true;
leaves.castShadow = true;
leaves.receiveShadow = true;
outsideTrees.forEach((_, i) =>
  leaves.setColorAt(i, new T.Color().setHSL(0.23 + (i % 7) * 0.012, 0.29, 0.49 + (i % 5) * 0.043))
);
scene.add(trunks, leaves);
function prop(points, geometry, color, offset, baseY, orientation = 0) {
  if (!points.length) return;
  const m = new T.InstancedMesh(geometry, mat(color), points.length);
  m.castShadow = true;
  m.receiveShadow = true;
  points.forEach(([x, z], i) => {
    let min = Infinity,
      angle = 0;
    for (const [q] of nearby)
      for (let j = 1; j < q.length; j++) {
        const [a, b] = q[j - 1],
          [u, v] = q[j],
          dx = u - a,
          dz = v - b,
          len = dx * dx + dz * dz;
        if (!len) continue;
        const f = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / len)),
          d = (x - a - f * dx) ** 2 + (z - b - f * dz) ** 2;
        if (d < min) {
          min = d;
          angle = -Math.atan2(dz, dx);
        }
      }
    tmp.rotation.set(0, angle + orientation, 0);
    tmp.position.set(
      x + offset[0] * Math.cos(angle) + offset[1] * Math.sin(angle),
      baseY + heightAt(x, z),
      z - offset[0] * Math.sin(angle) + offset[1] * Math.cos(angle)
    );
    tmp.updateMatrix();
    m.setMatrixAt(i, tmp.matrix);
  });
  scene.add(m);
  return m;
}
const nearby = D.r.filter((a) => walk.has(a[2]));
const localBench = new Set(D.coreDetails.benches.map((a) => a[0].join(',')));
const benches = (D.street?.bench || []).filter((q) => !localBench.has(q.join(','))),
  lamps = D.street?.lamp || [];
prop(benches, new T.BoxGeometry(1.7, 0.095, 0.46), 0x926446, [0, 0], 0.48);
prop(benches, new T.BoxGeometry(1.7, 0.27, 0.09), 0xa47852, [0, 0.21], 0.77);
for (const x of [-0.57, 0.57]) prop(benches, new T.BoxGeometry(0.09, 0.6, 0.35), 0x454947, [x, 0.025], 0.3);
prop(lamps, new T.CylinderGeometry(0.052, 0.085, 5.3, 8), 0x555d5d, [0, 0], 2.65);
prop(lamps, new T.BoxGeometry(0.14, 0.1, 0.65), 0x555c60, [0, 0.255], 5.31);
const lampGlass = prop(lamps, new T.BoxGeometry(0.26, 0.08, 0.28), 0xffedce, [0, 0.53], 5.26);
const labels = [
  ...D.poi,
  ...EXPANSION.poi,
  ['A-3 · SALIDA 17 / RIVAS FUTURA', [1078.8, 1958.7]],
  ['M-823 · CRISTO DE RIVAS', outerBridges.cristoStart],
].map(([name, [x, z]]) => {
  const el = document.createElement('div');
  el.className = 'poi';
  el.textContent = name;
  $('#hud').append(el);
  return [el, new T.Vector3(x, 13 + heightAt(x, z), z)];
});
function pinLabels() {
  for (const [el, w] of labels) {
    const dist = cam.position.distanceTo(w);
    const p = w.clone().project(cam);
    el.hidden = dist > 185 || p.z < 0 || p.z > 1 || Math.abs(p.x) > 0.92 || Math.abs(p.y) > 0.7;
    if (!el.hidden) {
      el.style.left = ((p.x + 1) * innerWidth) / 2 + 'px';
      el.style.top = ((1 - p.y) * innerHeight) / 2 + 'px';
    }
  }
}
function inside(x, z, q) {
  let hit = false;
  for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
    const [a, b] = q[i],
      [c, d] = q[j];
    if (b > z != d > z && x < ((c - a) * (z - b)) / (d - b) + a) hit = !hit;
  }
  return hit;
}
function nearEdge(x, z, q) {
  for (let i = 0; i < q.length; i++) {
    const [a, b] = q[i],
      [c, d] = q[(i + 1) % q.length],
      dx = c - a,
      dz = d - b;
    const k = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1)));
    if ((x - a - k * dx) ** 2 + (z - b - k * dz) ** 2 < 0.24) return true;
  }
  return false;
}
const cell = 58,
  blockIndex = new Map();
for (const k of blocks) {
  for (let x = Math.floor((k.l - 0.5) / cell); x <= Math.floor((k.r + 0.5) / cell); x++)
    for (let z = Math.floor((k.t - 0.5) / cell); z <= Math.floor((k.b + 0.5) / cell); z++) {
      const id = x + ':' + z,
        B = blockIndex.get(id) || [];
      B.push(k);
      blockIndex.set(id, B);
    }
}
const waterBoundaries = [D.h2o?.lake, D.eco?.lagoon, D.bella?.water].filter(
  (q) => Array.isArray(q) && q.length >= 3 && q.every((p) => Array.isArray(p))
);
const waterBounds = waterBoundaries.map((q) => [
  q,
  Math.min(...q.map((p) => p[0])),
  Math.max(...q.map((p) => p[0])),
  Math.min(...q.map((p) => p[1])),
  Math.max(...q.map((p) => p[1])),
]);
function isWater(x, z) {
  for (const [q, a, b, c, d] of waterBounds)
    if (x >= a && x <= b && z >= c && z <= d && inside(x, z, q)) return true;
  return false;
}
function clear(x, z) {
  if (x < left || x > right || z < top || z > bottom || isWater(x, z)) return false;
  if (extraGroundObstacles.some(blocked => blocked(x, z))) return false;
  const around = blockIndex.get(Math.floor(x / cell) + ':' + Math.floor(z / cell)) || [];
  for (const k of around) {
    if (x < k.l - 0.49 || x > k.r + 0.49 || z < k.t - 0.49 || z > k.b + 0.49) continue;
    if (inside(x, z, k.q) || nearEdge(x, z, k.q)) return false;
  }
  return true;
}
const spawn = D.s.reduce((a, p) => [a[0] + p[0] / D.s.length, a[1] + p[1] / D.s.length], [0, 0]);
if (!clear(...spawn)) {
  outer: for (let r = 1; r < 40; r++)
    for (let i = 0; i < 16; i++) {
      const x = spawn[0] + Math.cos((i * Math.PI) / 8) * r,
        z = spawn[1] + Math.sin((i * Math.PI) / 8) * r;
      if (clear(x, z) && inside(x, z, D.s)) {
        spawn[0] = x;
        spawn[1] = z;
        break outer;
      }
    }
}
let walkLayer = 'ground',
  yaw = 2.43,
  pitch = -0.04,
  active = false,
  row = performance.now(),
  drag = null;
const keys = new Set();
function reset() {
  RivasInterior.flush();
  document.body.classList.remove('indoors');
  setDriving(false);
  walkLayer = 'ground';
  cam.position.set(spawn[0], heightAt(...spawn) + 1.72, spawn[1]);
  yaw = 2.43;
  pitch = -0.04;
}
let renderKey = '';
const photo=new T.PerspectiveCamera(54,1,.08,2300);
let cameraMode=false,cameraLens=1,cameraYaw=0,cameraPitch=0,cameraRes=0;
const lenses=[16,24,35,50,85],film=24;
let cameraUp=false,cameraDown=false,cameraTunnel=null;
function refreshPhotoLens(){
 photo.fov=2*Math.atan(film/(2*lenses[cameraLens]))*180/Math.PI;
 photo.updateProjectionMatrix();$('#lens').textContent=lenses[cameraLens]+' mm';renderKey='';
}
function setPhoto(flag){
 if(cameraMode===flag)return;
 if(flag){
  const from=RivasInterior.active?RivasInterior.cam:aerial?fly:cam,f=new T.Vector3();from.getWorldDirection(f);
  photo.position.copy(from.position);cameraYaw=Math.atan2(-f.x,-f.z);cameraPitch=Math.asin(clampN(f.y,-1,1));
  cameraTunnel=roadLayer.startsWith('tunnel')?roadLayer:walkLayer.startsWith('tunnel')?walkLayer:null;
  unlock();setMap(false);keys.clear();setAerial(false);
 }else{
  keys.clear();cameraUp=cameraDown=false;
  if(drivingCar)firstCarCam=true;
 }
 cameraMode=flag;document.body.classList.toggle('photoMode',flag);
 $('#photoBtn').setAttribute('aria-pressed',String(flag));$('#photoControls').hidden=!flag;
 refreshPhotoLens();
}
function photoLook(dx,dy){cameraYaw-=dx*.0023;cameraPitch=clampN(cameraPitch-dy*.0023,-1.47,1.47);}
function photoStep(dt){
 const key=(...codes)=>codes.some(k=>keys.has(k));
 const dz=Number(key('KeyW','ArrowUp'))-Number(key('KeyS','ArrowDown'));
 const dx=Number(key('KeyD','ArrowRight'))-Number(key('KeyA','ArrowLeft'));
 const dy=Number(cameraUp||key('KeyE'))-Number(cameraDown||key('KeyQ'));
 const norm=Math.hypot(dx,dy,dz);
 if(norm){
  const d=(key('ShiftLeft','ShiftRight')?24:8)*dt/norm,a=cameraYaw;
  const x=clampN(photo.position.x+d*(-Math.sin(a)*dz+Math.cos(a)*dx),left-12,right+12);
  const z=clampN(photo.position.z+d*(-Math.cos(a)*dz-Math.sin(a)*dx),top-12,bottom+12);
  let y=photo.position.y+dy*d;
  if(RivasInterior.active){
   if(!RivasInterior.allowed(x,z)){photo.rotation.set(cameraPitch,cameraYaw,0,'YXZ');return;}
   y=clampN(y,.24,RivasInterior.yMax-.25);
  }else if(cameraTunnel){
   const lane=routeById[cameraTunnel],near=nearestRoute(lane,x,z);
   if(near.dist>lane.width*.5-.25||near.s<lane.start-3||near.s>lane.end+3){photo.rotation.set(cameraPitch,cameraYaw,0,'YXZ');return;}
   const floor=atRoute(lane,near.s,near.side).y,roof=Math.min(floor+4.46,heightAt(x,z)-.35);
   y=clampN(y,floor+.26,Math.max(floor+.30,roof));
  }else y=clampN(y,heightAt(x,z)+.30,heightAt(x,z)+290);
  photo.position.set(x,y,z);
 }
 photo.rotation.set(cameraPitch,cameraYaw,0,'YXZ');
}
function takePhoto(){
 if(!cameraMode)return;
 let resolution=Math.min(renderer.capabilities.maxTextureSize,1920);
 if(cameraRes)resolution=Math.min(renderer.capabilities.maxTextureSize,2560);
 const oldSize=renderer.getSize(new T.Vector2()),oldRatio=renderer.getPixelRatio(), oldAspect=photo.aspect;
 const aspect=Math.max(.65,innerWidth/innerHeight),w=aspect<1?Math.round(resolution*aspect):resolution,h=Math.round(w/aspect);
 const output=document.createElement('canvas');output.width=w;output.height=h;
 const ctx=output.getContext('2d');
 try{
  renderer.setPixelRatio(1);renderer.setSize(w,h,false);photo.aspect=w/h;photo.updateProjectionMatrix();
  sky.position.copy(photo.position);if(!RivasInterior.active&&southLandmarks&&photo.position.distanceToSquared(southLandmarks.waterCenter)<470*470)southLandmarks.renderWater(photo,performance.now());
  renderer.setRenderTarget(null);renderer.render(RivasInterior.active?RivasInterior.root:scene,photo);
  ctx.drawImage(renderer.domElement,0,0,w,h);
  ctx.font=Math.max(14,Math.round(w*.010))+'px system-ui';ctx.textBaseline='middle';
  const credit=RivasInterior.active?'Rivas · interior recreado, distribución aproximada':'© OpenStreetMap contributors · IGN España · D.G. Catastro (datos transformados)';const off=Math.max(9,Math.round(w*.008)),tw=ctx.measureText(credit).width,hh=off*2.35;
  ctx.fillStyle='#18221bce';ctx.fillRect(w-tw-off*3,h-hh-off,tw+off*2,hh);
  ctx.fillStyle='#fff9ea';ctx.fillText(credit,w-tw-off*2,h-off-hh*.48);
 }catch{announce('La captura no se pudo generar');return;}
 finally{renderer.setPixelRatio(oldRatio);renderer.setSize(oldSize.x,oldSize.y,false);photo.aspect=oldAspect;photo.updateProjectionMatrix();renderKey='';}
 output.toBlob(blob=>{
  if(!blob){announce('La captura no se pudo guardar');return;}
  const href=URL.createObjectURL(blob),a=document.createElement('a');a.href=href;a.download='Rivas_'+lenses[cameraLens]+'mm_'+Date.now()+'.jpg';
  a.click();setTimeout(()=>URL.revokeObjectURL(href),30000);announce('Captura guardada');
 },'image/jpeg',.92);
}

/* Simplified public interior vignettes; proportions are approximate. */
const RivasInterior=(()=>{
 const defs={
  lorca:{title:'Federico García Lorca',zone:'Patio central',doors:[[10.8,-14.5],[17.4,-5.7]],reach:11.0,exitYaw:Math.PI*.50},
  metro:{title:'Metro Rivas-Urbanizaciones',zone:'Vestíbulo público',doors:[[-27.9,-1318.1]],reach:10.4,exitYaw:Math.PI*.61},
  futura:{title:'Metro Rivas Futura',zone:'Vestíbulo y dos andenes',doors:[D.h2o.futuraDoor],reach:6.5,exitYaw:Math.PI*.82},
  rivas:{title:'Rivas Centro',zone:'Galería comercial',doors:municipal?.doors?.map(d=>d.point)||[[12.65,-43.40],[20.7,-118.30]],reach:2.55,exitYaw:Math.PI*.98},
  bambu:{title:'Bambú',zone:'Boceto del antiguo local · distribución sin verificar',doors:[[-13.68,-51.10]],reach:5.7,exitYaw:Math.PI*1.12},
  h2o:{title:'H2O',zone:'Galería junto al lago',doors:[[1721.6,1950.5],[1717.4,2015.9]],reach:11.8,exitYaw:Math.PI*.53}
 };
 const roomCam=new T.PerspectiveCamera(61,1,.08,125);
 const cache=new Map();let current=null,worldExit=null,worldExitKind=null,near=null,roomYaw=0,roomPitch=0,serial=0;
 const props={box:new T.BoxGeometry(1,1,1),cylinder:new T.CylinderGeometry(.5,.5,1,24)};
 const ui=$('#doorAction'), placard=$('#interiorTag');
 const white=0xd9d4c8, cream=0xc9c3b4, grey=0x8e9694, glass=0x627c84, charcoal=0x363f42,red=0x88332a;
 const rgba=(v)=>new T.Color(v);
 function box(x,y,z,w,h,d,m,root,ry=0){
  const n=new T.Mesh(props.box,m);n.position.set(x,y,z);n.scale.set(w,h,d);n.rotation.y=ry;root.add(n);return n;
 }
 function pole(x,y,z,r,h,m,root){
  const n=new T.Mesh(props.cylinder,m);n.position.set(x,y,z);n.scale.set(r*2,h,r*2);root.add(n);return n;
 }
 function rod(a,b,w,m,root){
  const p=new T.Vector3(...a),q=new T.Vector3(...b),v=q.clone().sub(p);
  const object=new T.Mesh(props.box,m);object.scale.set(w,v.length(),w);object.position.copy(p.add(q).multiplyScalar(.5));
  object.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());root.add(object);return object;
 }
 const M=new Map();
 function m(color,rough=.77,metal=0){const k=[color,rough,metal].join(':');if(!M.has(k))M.set(k,new T.MeshStandardMaterial({color,roughness:rough,metalness:metal}));return M.get(k);}
 function lit(hex,i=.55){return new T.MeshStandardMaterial({color:hex,emissive:hex,emissiveIntensity:i,roughness:.62});}
 function tile(x,z,w,d,tint,edge=.035){
  const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');
  g.fillStyle=tint;g.fillRect(0,0,64,64);g.strokeStyle='rgba(16,24,26,.17)';g.lineWidth=2;g.strokeRect(1,1,62,62);
  for(let i=0;i<48;i++){const a=(i*41)%64,b=(i*29+6)%64;g.fillStyle='rgba(255,255,255,.07)';g.fillRect(a,b,1.1,1.1);}
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(w/1.05,d/1.05);tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  const mat=new T.MeshStandardMaterial({map:tex,color:0xffffff,roughness:.49,metalness:.07});
  return root=>box(x,-edge,z,w,edge*2,d,mat,root);
 }
 function materialText(text,{bg='#173e54',fg='#ffffff',size=114}={}){
  const c=document.createElement('canvas');c.width=1024;c.height=192;
  const g=c.getContext('2d');
  if(bg){g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);}
  g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.font='800 '+size+'px system-ui';g.fillText(text,512,96,974);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
  return new T.MeshBasicMaterial({map:t,side:T.DoubleSide,transparent:!bg,alphaTest:bg?0:.1});
 }
 function sign(text,x,y,z,w,h,root,opts,angle=0){const n=new T.Mesh(new T.PlaneGeometry(w,h),materialText(text,opts));n.position.set(x,y,z);n.rotation.y=angle;root.add(n);return n;}
 function light(x,y,z,K,p,r,root){const n=new T.PointLight(K,p,r,1.55);n.position.set(x,y,z);root.add(n);}
 function strip(x,y,z,w,d,K,root){return box(x,y,z,w,.032,d,lit(K,.87),root);}
 function wall(x,y,z,w,h,d,root,c=white){box(x,y,z,w,h,d,m(c),root);}
 function bench(x,z,w,axis,root){
  box(x,.49,z,w,.09,.55,m(0x9b7758),root,axis);
  for(const u of [-.36,.36]){
   const n=Math.sin(axis),p=Math.cos(axis);box(x+p*w*u,.24,z-n*w*u,.08,.51,.49,m(0x454947),root,axis);
  }
 }
 function frameDiv(x,z,height,w,root,angle=0){
  const nx=Math.cos(angle),nz=-Math.sin(angle);
  for(let i=0;i<4;i++){const k=(i/3-.5)*w;box(x+nx*k,height*.5,z+nz*k,.055,height,.072,m(0xa6b2b0,.42,.18),root,angle);}
  box(x,height-.06,z,w,.06,.085,m(0x9fa9a9,.41,.13),root,angle);
 }
 function exhibit(txt,x,z,root,angle=0,color=0x2d3b48){
  box(x,.95,z,1.05,1.87,.13,m(0xd7d1c4),root,angle);
  const a=Math.sin(angle)*.079,b=Math.cos(angle)*.079;
  box(x+a,1.17,z+b,.81,.76,.024,m(color),root,angle);
  sign(txt,x+a*1.17,.69,z+b*1.17,.73,.11,root.snapshot||root,{bg:null,fg:'#555146',size:84},angle);
 }
 function base(kind){
  const root=new T.Scene();root.background=new T.Color(0x202723);root.fog=new T.Fog(0x202723,27,73);
  root.add(new T.HemisphereLight(0xfff9ed,0xe3dbce,2.0));const sun=new T.DirectionalLight(0xfff7e6,1.03);sun.position.set(-5,12,3);root.add(sun);
  return {root,solid:[],zone:[],start:[0,-2.7],kind,roof:6,lookYaw:0};
 }
 function lorca(){
  const o=base('lorca'),r=o.root;o.zone=[[-2.65,2.65,-7,.45],[-7.45,7.45,-22,-5.7],[-2.28,2.28,-25.1,-21.6]];o.roof=8.5;
  tile(0,-12.1,16.3,25.9,'#bdb9ac')(r);tile(0,-3.3,5.6,7.7,'#c8c0b1')(r);
  wall(-2.75,1.65,-3.0,.13,3.3,6.45,r);wall(2.75,1.65,-3.0,.13,3.3,6.45,r);
  wall(0,3.26,-3.0,5.55,.14,6.45,r,cream);strip(0,3.13,-2.95,2.67,.17,0xfaf0d7,r);
  sign('PATIO CENTRAL',0,2.83,-5.51,3.3,.33,r,{bg:null,fg:'#4a4b41',size:92});
  sign('SALIDA A LA PLAZA',0,2.66,-.24,2.85,.32,r,{bg:'#355d58',fg:'#f0f3db',size:94},Math.PI);
  wall(0,2.1,1.12,5.65,4.24,.15,r,glass);frameDiv(0,1.02,3.0,5.5,r);
  for(const x of [-7.62,7.62])wall(x,3.52,-13.9,.19,7.06,16.3,r,white);
  for(const x of [-5.0,5.0]){
   for(const z of [-8.15,-11.63,-15.10,-18.48,-21.32]){
    pole(x,1.53,z,.23,3.10,m(0xe4ddca,.67),r);
    o.solid.push([x-.20,x+.20,z-.20,z+.20]);
   }
   wall(x*1.27,3.19,-14.1,2.52,.40,15.48,r,cream);
   wall(x,3.38,-14.1,.10,.26,15.48,r,cream);
   for(let z=-21.7;z<-6.46;z+=.29)wall(x,3.71,z,.040,.67,.043,r,0x697471);
   wall(x,4.05,-14.1,.068,.07,15.46,r,0x747d77);
   for(let j=0;j<7;j++){
    const z=-20.8+j*2.12;
    wall(x*1.49,4.83,z,.038,1.17,1.91,r,glass);
    wall(x*1.48,4.82,z+.88,.07,1.22,.04,r,0xa7ab9c);
   }
   box(x*.91,3.06,-13.6,.15,.040,9.7,lit(0xfaf0de,.7),r);
  }
  wall(0,6.0,-22.37,15.05,5.75,.14,r,0xd1c9b9);
  wall(0,6.0,-5.90,15.1,5.71,.14,r,0xd1c9b9);
  for(const z of [-22.25,-6.02]){
   wall(0,4.92,z,7.77,1.55,.09,r,0x596f75);
   for(let x=-3.9;x<=3.9;x+=1.3)wall(x,4.91,z+(z<-10?.055:-.055),.058,1.55,.08,r,grey);
  }
  wall(0,3.2,-22.3,15.05,.40,1.24,r);wall(-5.09,2.1,-22.26,4.65,4.23,.14,r);wall(5.09,2.1,-22.26,4.65,4.23,.14,r);
  wall(0,2.12,-25.19,4.78,4.32,.19,r,glass);
  wall(0,3.2,-24.12,4.65,.43,2.02,r);
  // Pitched public atrium skylight, steel ties and gallery glazing.
  const skirt=m(0xd3cabb), skylight=new T.MeshBasicMaterial({color:0xbfcfd1,side:T.DoubleSide});
  for(const x of [-5.19,5.19]){
   const sign=Math.sign(x),a=[x,6.58,-21.78],b=[x,6.58,-6.12],c=[0,8.35,-6.12],d=[0,8.35,-21.78];
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...a,...c,...d],3));g.computeVertexNormals();
   r.add(new T.Mesh(g,skylight));
   for(let z=-21.78;z<-5.8;z+=2.21)rod([x,6.56,z],[0,8.34,z],.085,skirt,r);
   for(let j=0;j<=4;j++){const v=j/4;rod([x*v,8.34-1.78*v,-21.78],[x*v,8.34-1.78*v,-6.12],.052,m(grey,.45,.16),r);}
   pole(x*1.41,3.54,-20.47,.077,6.98,m(red,.62),r);
   pole(x*1.41,3.54,-7.28,.077,6.98,m(red,.62),r);
  }
  for(const k of [[-5.8,-10.9,.3],[5.8,-14.66,-.3],[-5.8,-18.4,.15],[5.8,-9.6,-.26]])exhibit('MUESTRA',k[0],k[1],r,k[2],k[0]<0?0x677e65:0x735969);
  bench(-3.3,-17.5,2.18,Math.PI/2,r);bench(3.1,-10.9,1.92,Math.PI/2,r);
  sign('FEDERICO GARCÍA LORCA',0,2.35,-24.96,4.0,.42,r,{bg:'#f2ece1',fg:'#4a4840',size:75});
  light(0,7.52,-12.6,0xe8f0fc,52,22,r);light(2.8,3.3,-19.7,0xfcebd0,8,7.5,r);
  return o;
 }
 function metro(){
  const o=base('metro'),r=o.root;o.zone=[[-8.75,8.75,-13.2,1.05]];o.roof=6.9;
  tile(0,-7.1,19.65,16.45,'#9b9686')(r);
  const A=0xae7054;
  for(const x of [-9.1,9.1]){
   wall(x,1.63,-7.2,.26,3.25,15.77,r,A);
   wall(x-.15*Math.sign(x),.46,-7.2,.065,.91,15.63,r,0x263e60);
   wall(x,3.72,-7.2,.18,.91,15.77,r,glass);
   for(let z=-14.3;z<=.8;z+=1.75)wall(x,3.71,z,.21,.92,.07,r,grey);
   wall(x,4.32,-7.2,.28,.21,15.80,r,cream);
  }
  wall(0,1.66,1.30,18.55,3.34,.16,r,glass);frameDiv(0,1.2,3.24,18.4,r);
  wall(0,2.45,-14.8,18.6,4.92,.17,r,A);
  wall(0,4.30,-14.56,18.7,.26,.63,r,cream);
  // The actual lobby has a freestanding lift volume, represented without service doors.
  box(5.1,2.52,-10.03,2.27,5.04,2.45,m(0x677d79,.41,.13),r);
  box(5.1,1.31,-8.78,1.56,2.62,.054,m(0x566967,.37,.13),r);
  frameDiv(5.1,-8.74,2.65,1.57,r);
  o.solid.push([3.93,6.27,-11.27,-8.80]);

  for(let k=0;k<15;k++){
   const x=(k-7)*1.31,y=4.33+1.55*Math.cos(x/10.25*Math.PI*.5);
   wall(x,y,-7.05,1.37,.155,16.2,r,0xb7b5ab);
   if(k%3===0)strip(x,y-.11,-7.08,.085,14.4,0xe9ebdc,r);
  }
  // Visitors can approach the public barrier, not go past it to platforms.
  for(let i=0;i<7;i++){
   const x=(i-3)*1.50,z=-11.77;
   box(x,.52,z,.29,1.04,1.12,m(0x879293,.38,.29),r);box(x,.92,z+.12,.30,.15,.74,m(0x4c5556,.42,.25),r);
   box(x,.90,z+.52,.16,.041,.19,lit(0x84b98b,.38),r);
   box(x+.37,.64,z,.46,.49,.034,m(0x4a747d,.32,.12),r);
  }
  for(let i=0;i<3;i++){
   const x=-7.55,z=-4.85-i*1.21;
   box(x,1.06,z,.55,2.09,.98,m(0x717977),r);
   box(x+.29,1.32,z,.037,.50,.53,lit(0xd1decb,.26),r);
   o.solid.push([x-.3,x+.34,z-.5,z+.5]);
  }
  box(5.8,1.33,-5.8,4.05,2.67,1.58,m(0xa9aba0),r);
  box(5.8,2.16,-5.01,3.79,.92,.046,m(0x616d6e,.43,.19),r);
  o.solid.push([3.70,7.9,-6.62,-4.96]);
  bench(7.7,-8.7,2.24,Math.PI/2,r);
  sign('Rivas Urbanizaciones',0,3.82,-11.42,7.38,.55,r,{bg:'#234767',size:102});
  sign('L9',-3.98,3.82,-11.43,.68,.55,r,{bg:'#852f78',size:137});
  sign('ACCESO A ANDENES',.1,2.68,-13.64,4.95,.36,r,{bg:'#1d2c34',size:89});
  sign('SALIDA',0,2.99,1.08,2.55,.37,r,{bg:'#315b51',size:109},Math.PI);
  light(0,4.59,-4.9,0xf4f2df,20,16,r);light(0,4.59,-10.1,0xecf5e5,16,14,r);
  return o;
 }
 function h2o(){
  const o=base('h2o'),r=o.root;o.zone=[[-12.6,12.6,-32.8,1.05]];o.roof=10.6;
  tile(0,-16,26.5,35.6,'#a8a398')(r);
  wall(0,.01,-15.2,2.65,.028,31.9,r,0xb7a7a5);
  for(const x of [-13.0,13.0]){
   wall(x,5.3,-16,.24,10.6,35.1,r,0xaaa79e);
   for(let z=-32;z<=-5;z+=4.10){
    const d=Math.sign(x);
    box(x-d*.48,1.81,z,.10,3.6,3.72,m(0x415157,.37,.11),r);
    const y=1.89+(.18*Math.sin(z*1.7)), width=2.91;
    box(x-d*.57,y,z,.06,2.33,width,m(Math.sin(z*.39+d)>0?0x626e64:0x5f5e54,.45,.07),r);
    box(x-d*.67,y+1.07,z,.17,.065,width*.97,lit(0xfde5bd,.55),r);
    box(x-d*.57,3.65,z,.13,.32,3.85,m(0x72817e),r);
    const word=['MODA','GALERÍA','DISEÑO','OCIO','RESTAURACIÓN'];
    sign(word[(Math.round(-z*10)+4)%word.length],x-d*.64,3.65,z,2.30,.233,r,{bg:null,fg:'#eee9e0',size:112},d===1?-Math.PI/2:Math.PI/2);
   }
   wall(x*.79,4.2,-18.3,5.5,.36,30.1,r,0xd4cdc1);
   const inner=x*.59;
   wall(inner,4.8,-18.3,.065,.09,30.1,r,0x9ba6a2);
   for(let z=-32.7;z<-3.3;z+=.61)wall(inner,4.53,z,.033,.58,.035,r,0x8b9b99);
   for(let j=0;j<5;j++)pole(x*.78,2.1,-6.5-j*5.45,.19,4.2,m(0xc9c8bb),r);
  }
  // Lights and glass establish a broad concourse without asserting current tenant layouts.
  for(const x of [-6.0,0.0,6.0])strip(x,9.67,-15.6,.32,33.5,0xecefe6,r);
  for(let z=-30;z<-1;z+=5.40)wall(0,9.71,z,25.1,.18,.12,r,0xb8b8b2);
  for(const x of [-9.04,9.04])wall(x,10.03,-16,7.5,.38,35.0,r,0x899490);
  const canopy=new T.MeshBasicMaterial({color:0xb1c3c6,side:T.DoubleSide});
  for(const x of [-5.0,5.0]){
   const g=new T.BufferGeometry(),a=[x,9.86,-33.5],b=[x,9.86,1.0],c=[0,11.38,1.0],d=[0,11.38,-33.5];
   g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...a,...c,...d],3));g.computeVertexNormals();r.add(new T.Mesh(g,canopy));
   for(let z=-33.3;z<1.5;z+=3.9)rod([x,9.84,z],[0,11.38,z],.085,m(0xe1e4d7),r);
  }
  wall(0,8.52,-33.5,26.4,6.08,.27,r,0x92a19d);
  wall(0,9.58,1.5,26.4,1.5,.24,r,0x9eaead);
  wall(0,4.77,1.5,26.4,9.58,.22,r,glass);frameDiv(0,1.34,8.83,25.7,r);
  for(let y=1.5;y<=8.7;y+=1.54)wall(0,y,1.34,25.7,.044,.08,r,grey);
  wall(0,2.12,-33.5,25.8,4.34,.42,r,0xb4b3a5);
  wall(0,5.70,-33.5,25.8,2.9,.25,r,0x6d8789);
  for(const k of [[-5.6,-8.8],[5.7,-13.2],[-5.6,-22.5],[5.8,-26.2]]){
   const [x,z]=k;
   const planter=pole(x,.34,z,.72,.68,m(0x9c9b8e),r);planter.scale.z*=1.24;
   pole(x,.88,z,.09,1.13,m(0x524f3a),r);
   const n=new T.Mesh(new T.IcosahedronGeometry(.73,1),m(0x517149));n.position.set(x,1.49,z);n.scale.set(1,1.15,1);r.add(n);
   o.solid.push([x-.63,x+.63,z-.8,z+.8]);
  }
  bench(-4.3,-16,2.7,Math.PI/2,r);bench(4.3,-21,2.8,Math.PI/2,r);
  sign('H2O',0,6.32,-31.4,5.6,1.44,r,{bg:null,fg:'#f2f1e7',size:15e1});
  sign('GALERÍA · LAGO',0,3.99,-26.75,7.2,.51,r,{bg:'#477577',size:94});
  sign('SALIDA AL LAGO',0,3.26,1.31,5.4,.41,r,{bg:'#486c59',size:90},Math.PI);
  for(const z of [-5.4,-15.8,-26.1])light(0,6.8,z,0xe5f2e9,48,20,r);
  return o;
 }
  function rivasGallery(){
  const o=base('rivas'),r=o.root,upper=3.48,well=[-4.94,4.94,-23.25,-6.8],railColor=0x869994;
  o.zone=[[-10.25,10.25,-35.15,1.08]];o.roof=8.5;o.link={kind:'bambu',x:8.38,z:-17.1,r:2.1,h:0};
  const stairs={a:-2.42,b:2.42,n:-31.8,s:-23.25,yn:upper};
  o.stair=stairs;o.upperVoid=well;
  tile(0,-16.9,21.10,37.18,'#8a8b81')(r);
  const ceiling=m(0x404a4e,.52,.18);
  box(0,7.89,-17.05,21.0,.29,37.4,ceiling,r);
  for(const z of [-32.2,-26.5,-21,-15.7,-9.6,-4.2]){
   wall(0,7.56,z,21.13,.28,.14,r,0x939d9d);
   strip(0,7.48,z,10.8,.22,0xe5f1ed,r);
  }
  for(const x of [-10.41,10.41]){
   wall(x,3.98,-17.10,.23,7.98,37.2,r,0xc3c5bf);
   for(let j=0;j<8;j++){
    const z=-1.42-j*4.43, s=Math.sign(x),l=x-.19*s;
    for(const y of [0,upper]){
     const skip=y===0&&x>0&&z<-14.3&&z>-19.9;
     if(!skip){
      wall(l,y+1.43,z,.08,2.85,3.92,r,j%2?0x4a696a:0x5c7067);
      wall(l-s*.07,y+1.46,z,.059,2.74,.043,r,0x858c83);
      wall(l-s*.088,y+2.77,z,.093,.092,3.94,r,0xa0aaa2);
      wall(l-s*.086,y+2.89,z,.17,.052,3.20,r,0xf6e2b6);
      if(j%3===0)sign(['GALERÍA','SERVICIOS','LOCALES'][j%3],l-s*.103,y+3.00,z,2.70,.22,r,{bg:'#434f50',size:82},-s*Math.PI/2);
     }
    }
   }
   for(const z of [-33.9,-26.65,-19.58,-12.49,-5.30,.64]){
    pole(x*.64,2.95,z,.16,5.90,m(0xb7bfbb,.43,.20),r);
    o.solid.push([x*.64-.15,x*.64+.15,z-.15,z+.15]);
   }
  }
  for(const x of [-7.75,7.75]){
   const deck=tile(x,-15.03,5.55,33.42,'#b7b4a7');deck(r);r.children.at(-1).position.y+=upper;
   wall(x,upper-.18,-15.03,5.55,.31,33.40,r,0x9ba5a4);
  }
  for(const [z,len] of [[-2.95,7.72],[-33.12,2.54]]){
   tile(0,z,10.24,len,'#b3b0a7')(r);r.children.at(-1).position.y+=upper;
   wall(0,upper-.16,z,10.41,.29,len,r,0x9ba5a4);
  }
  const railGlass=new T.MeshStandardMaterial({color:0x91c1be,roughness:.19,metalness:.10,transparent:true,opacity:.27,depthWrite:false,side:T.DoubleSide});
  for(const x of [-4.94,4.94]){
   box(x,upper+.52,-15.12,.029,.87,16.42,railGlass,r);
   box(x,upper+1.04,-15.12,.086,.07,16.43,m(railColor,.32,.49),r);
   for(let z=-23.0;z<=-6.9;z+=.84)box(x,upper+.50,z,.056,1.0,.047,m(railColor,.42,.35),r);
   wall(x,upper-.20,-15.1,.10,.41,16.4,r,0xa3aca9);
   for(let z=-22.5;z<-7;z+=1.55){
    const vent=pole(x-(Math.sign(x)*.06),upper-.18,z,.09,.028,m(0x485c5d,.41,.30),r);
    vent.rotation.z=Math.PI/2;
   }
  }
  box(0,upper+.52,-6.81,9.91,.85,.031,railGlass,r);wall(0,upper+1.01,-6.81,9.9,.072,.089,r,railColor);
  const steps=18,dz=(stairs.n-stairs.s)/steps,cStep=m(0x9a9f98,.48,.12);
  for(let i=0;i<steps;i++){
   const h=(i+1)*upper/steps,z=stairs.s+(i+.5)*dz;
   box(0,h*.5,z,4.89,h,-dz+.018,cStep,r);
   box(0,h+.011,z-dz*.43,4.83,.028,.083,m(0x515b59,.62),r);
  }
  for(const x of [stairs.a,stairs.b]){
   rod([x,.92,stairs.s],[x,upper+.92,stairs.n],.085,m(railColor,.44,.32),r);
   for(let k=0;k<=7;k++)wall(x,.51+k/7*upper,stairs.s+k/7*(stairs.n-stairs.s),.065,1.02,.051,r,railColor);
  }
  for(const x of [-3.62,3.62])wall(x,upper-.16,-27.51,2.34,.33,8.57,r,0x9fa7a5);
  wall(0,4.20,-35.39,21,8.4,.22,r,0xb4bbb5);
  wall(0,3.92,1.27,21,7.84,.18,r,glass);frameDiv(0,1.16,7.6,20.80,r);
  sign('RIVAS CENTRO',0,6.42,-35.18,7.12,.48,r,{bg:null,fg:'#324947',size:122});
  sign('GALERÍA ALTA',0,upper+2.46,-34.96,4.63,.32,r,{bg:'#556362',size:94});
  sign('SALIDA A LA PLAZA',0,2.72,1.12,4.63,.36,r,{bg:'#435d56',size:87},Math.PI);
  const bX=10.14,bZ=-17.12;
  wall(bX,1.53,bZ,.12,3.12,3.91,r,0x262b29);
  wall(bX-.072,2.53,bZ,.090,.065,3.68,r,0x767654);
  sign('BAMBÚ',bX-.136,2.72,bZ,2.83,.46,r,{bg:'#282c26',fg:'#f0d99e',size:132},-Math.PI/2);
  sign('B-27',bX-.141,1.97,bZ+1.21,.64,.18,r,{bg:null,fg:'#ccd1ba',size:92},-Math.PI/2);
  light(8.7,2.93,-17.1,0xe1b270,17,6,r);
  bench(-6.47,-11.72,2.17,Math.PI/2,r);bench(6.39,-22.3,2.12,Math.PI/2,r);
  for(const z of [-5.4,-12.95,-22.18,-29.65])light(0,6.85,z,0xf4f8e9,51,14,r);
  return o;
 }
 function bambuOld(){
  const o=base('bambu'),r=o.root;o.zone=[[-6.2,6.2,-17.74,1.2]];o.roof=4.15;
  o.link={kind:'rivas',x:0,z:.18,r:1.55,h:0};o.start=[0,-2.14];
  r.background=new T.Color(0x100d17);r.fog=new T.Fog(0x100d17,15,34);r.children[0].intensity=.24;r.children[1].intensity=.08;
  tile(0,-8.22,13.2,19.5,'#464246')(r);
  for(const x of [-6.48,6.48]){wall(x,2.08,-8.38,.22,4.20,19.55,r,0x171b1b);}
  for(const z of [-18.12,1.42])wall(0,2.08,z,13.42,4.2,.22,r,0x202221);
  wall(0,4.19,-8.2,13.42,.25,19.72,r,0x181b1c);
  for(const z of [-16.12,-12.67,-9.10,-5.60,-2.14]){
   wall(0,3.87,z,12.77,.16,.12,r,0x39393a);
   for(const x of [-4.51,4.51])strip(x,3.79,z,.48,.12,x<0?0xd760ab:0x73c0cd,r);
  }
  const bamboo=m(0xb1884a,.76),node=m(0x8c6438,.81);
  for(const x of [-6.26,6.26])for(let i=0;i<44;i++){
   const z=.9-i*.418,h=3.52+(i%7)*.043;
   const o=pole(x,h*.5,z,.042+(i%3)*.008,h,bamboo,r);o.rotation.z=(i%5-2)*.048;
   for(let j=1;j<=6;j++)pole(x,h*j/7,z,.050,.055,node,r);
  }
  // Old Rivas Centro bar: lighting, bamboo and the panda motif, not a measured floor plan.
  const stageY=.35;
  box(0,stageY*.5,-16.62,7.72,stageY,2.62,m(0x424044),r);o.solid.push([-3.8,3.8,-17.8,-15.4]);
  box(0,.99,-16.10,3.2,1.28,.84,m(0x28282d),r);
  const display=lit(0x80557e,.92);
  box(0,2.61,-18.0,6.42,1.89,.054,display,r);
  sign('BAMBÚ',0,2.82,-17.963,5.42,.78,r,{bg:null,fg:'#fff0cd',size:145});
  sign('RIVAS',0,2.19,-17.957,3.30,.37,r,{bg:null,fg:'#ffe0e7',size:122});
  for(const x of [-3.85,3.85]){
   box(x,1.78,-17.46,.60,2.51,.45,m(0x151617),r);
   strip(x,2.81,-17.19,.33,.06,0x776a94,r);
  }
  box(4.91,.59,-8.9,1.41,1.18,8.21,m(0x4e3e3a),r);
  box(4.87,1.22,-8.9,1.65,.12,8.46,m(0x9d7958,.46),r);
  box(4.12,.91,-8.9,.045,.051,8.12,lit(0xbc66a1,.54),r);
  o.solid.push([4.04,6.20,-13.31,-4.63]);
  for(let i=0;i<17;i++)pole(5.96,1.50+(i%3)*.30,-12.67+i*.42,.067+(i%3)*.017,.25,m([0x626e48,0x7d4a36,0x547775][i%3]),r);
  const pandaCanvas=document.createElement('canvas');pandaCanvas.width=pandaCanvas.height=256;
  const g=pandaCanvas.getContext('2d');
  function oval(x,y,rX,rY,col,a=0){g.beginPath();g.ellipse(x,y,rX,rY,a,0,Math.PI*2);g.fillStyle=col;g.fill();}
  oval(71,73,28,30,'#171920');oval(185,73,28,30,'#171920');oval(128,133,91,75,'#efe3d5');oval(92,131,19,23,'#191821',.40);oval(165,131,19,23,'#191821',-.40);oval(129,153,13,9,'#171920');oval(91,127,4,5,'#f9eee2');oval(166,127,4,5,'#f9eee2');
  const tx=new T.CanvasTexture(pandaCanvas);tx.colorSpace=T.SRGBColorSpace;
  const pl=new T.Mesh(new T.PlaneGeometry(1.34,1.34),new T.MeshBasicMaterial({map:tx,alphaTest:.1,transparent:true,side:T.DoubleSide}));pl.position.set(-6.105,2.4,-7.2);pl.rotation.y=Math.PI/2;r.add(pl);
  for(const z of [-12.64,-8.67,-4.31]){
   box(-5.41,.34,z,1.36,.68,1.72,m(0x523d50),r);o.solid.push([-6.08,-4.73,z-.80,z+.80]);
   strip(-5.40,.703,z,1.33,1.66,0x4e3e54,r);
  }
  sign('GALERÍA',0,2.78,1.265,3.0,.40,r,{bg:'#425a50',size:104},Math.PI);
  light(2.85,3.11,-2.86,0x7797d5,11,9,r);light(-4.42,3.12,-8.01,0xef5098,21,13,r);
  light(3.12,3.12,-10.65,0xa75eab,23,11,r);light(-2.01,3.53,-16.05,0xb1468b,29,15,r);
  light(2.76,3.13,-13.95,0x629cc7,24,12,r);
  return o;
 }

 // The architects describe a common vestibule and stepped section. The 115 m
 // platform length is from the opening report. This scene is a stylized,
 // independent approximation: connections are walkable, not surveyed or boardable.
 // https://landinez-rey.com/portfolio/estacion_metro_landinezrey/
 // https://vialibre-ffe.com/noticias.asp?not=2193
 function futura(){
  const o=base('futura'),r=o.root,drop=5.1;
  o.zone=[[-9.9,9.9,-12,1],[-9.65,-4.65,-25,-10],[4.65,9.65,-25,-10],
   [-9.65,-4.65,-138.8,-23],[4.65,9.65,-138.8,-23]];
  o.floor=(x,z)=>Math.abs(x)>4.65?-drop*clampN((-z-12)/12,0,1):0;
  tile(0,-5.5,20,13,'#b8b8ad')(r);
  wall(0,4.0,-5.5,20,.16,13,r,0xb7c0bf);
  for(const x of [-10,10])wall(x,2,-5.5,.20,4.0,13,r,0x697b7d);
  wall(0,1.9,1.15,20,3.8,.18,r,glass);frameDiv(0,1.04,3.6,18,r);
  wall(0,1.85,-12.06,9.2,3.7,.18,r,0x707c7c);
  for(let n=0;n<6;n++)strip((n-2.5)*3.2,3.88,-5.5,.12,11,0xf4f3df,r);
  sign('RIVAS FUTURA · LÍNEA 9',0,2.77,-11.94,7.88,.59,r,{bg:'#76236d'});
  for(const side of [-1,1]){
   const x=side*7.15,direction=side<0?'PUERTA DE ARGANDA':'ARGANDA DEL REY';
   sign('↓ '+direction,x,2.70,-11.75,4.56,.40,r,{bg:'#76236d',size:90});
   const steps=34;
   for(let j=0;j<steps;j++){
    const z=-12-(j+.5)*12/steps,y=-drop*(j+1)/steps;
    wall(x,y-.10,z,5.00,.20,12/steps+.015,r,j%2?0xa9aba8:0xb8bab5);
    wall(x,y+.008,z+.15,4.99,.016,.045,r,0x686f70);
   }
   for(const e of [x-2.58,x+2.58]){
    wall(e,-1.7,-18,.16,4.5,12,r,0x9ca49f);
    rod([e,.91,-11.97],[e,.91-drop,-24.03],.06,m(0x5d686a,.48,.26),r);
   }
   const plate=tile(x,-81.5,5,115,'#a8aca9');plate(r);r.children.at(-1).position.y-=drop;
   wall(side*9.74,-drop+1.93,-81.5,.17,3.88,115,r,0xaab8b6);
   wall(x,-drop+3.99,-81.5,5.0,.13,115,r,0xb7c6c5);
   wall(x,-drop+1.82,-139.08,5.1,3.64,.15,r,0x526265);
   const inner=side*4.74;
   wall(inner,-drop+.013,-81.5,.16,.026,115,r,0xe3b344);
   for(let k=0;k<8;k++){
    const z=-31-k*14;
    strip(x,-drop+3.88,z,3.84,.12,0xf1f6e8,r);
    sign('RIVAS FUTURA · '+direction,side*9.63,-drop+2.46,z,5.0,.47,r,{bg:'#76236d',size:81},-side*Math.PI/2);
    box(side*9.2,-drop+.45,z,0.65,.16,2.40,m(0x8b9b9d,.49,.21),r);
    o.solid.push([side*9.2-.34,side*9.2+.34,z-1.21,z+1.21]);
   }
  }
  wall(0,-drop-1.01,-83.5,9.22,.19,119,r,0x666762);
  for(const x of [-3.9,-2.455,2.455,3.9])wall(x,-drop-.85,-83.5,.069,.086,119,r,0x757c7c);
  for(let j=0;j<120;j++)for(const x of [-3.1775,3.1775])wall(x,-drop-.94,-24-j,2.54,.08,.23,r,0x858980);
  wall(0,-drop+4.0,-83.5,9.32,.25,119,r,0x8a9493);
  return o;
 }
 const factories={lorca,metro,futura,h2o,rivas:rivasGallery,bambu:bambuOld};
 function allowed(o,x,z,r=.26) {
  return o.zone.some(([a,b,c,d])=>x>a+r&&x<b-r&&z>c+r&&z<d-r)
   && !o.solid.some(([a,b,c,d])=>x>a-r&&x<b+r&&z>c-r&&z<d+r);
 }
 function innerLink(){
  const p=roomCam.position,d=current?.link;
  return d&&Math.hypot(p.x-d.x,p.z-d.z)<d.r&&Math.abs(p.y-1.67-d.h)<.72?d.kind:null;
 }
 function currentPosition(id,from=null){
  const d=defs[id];if(!cache.has(id)){const o=factories[id]();o.label=d.title+' / '+d.zone;cache.set(id,o);}
  current=cache.get(id);roomYaw=current.lookYaw;roomPitch=.04;serial++;
  const start=from==='bambu'&&id==='rivas'?[7.73,-17.10]:current.start;
  if(from==='bambu'&&id==='rivas')roomYaw=Math.PI*.5;
  roomCam.position.set(start[0],1.67,start[1]);keys.clear();mark();renderKey='';
 }
 function mark(){
  const show=!!current||!!near;
  ui.hidden=!show;placard.hidden=!current;
  if(current){
   const link=innerLink();ui.textContent=link?'IR A '+defs[link].title:'SALIR';
   placard.textContent=current.label+(current.stair?(roomCam.position.y>3.9?' · planta alta':' · planta baja'):'')+' · interior aproximado';
  }
  else if(near)ui.textContent='ENTRAR · '+defs[near.kind].title;
 }
 function updateNear(){
  if(!active||mapLarge||aerial||cameraMode||drivingCar){near=null;mark();return;}
  if(current){mark();return;}
  if(walkLayer!=='ground'){near=null;mark();return;}
  const pos=cam.position;let best=null,dd=Infinity;
  for(const [kind,d] of Object.entries(defs))for(const point of d.doors){
   const dist=Math.hypot(pos.x-point[0],pos.z-point[1]);
   if(dist<d.reach&&dist<dd){best={kind,point};dd=dist;}
  }
  near=best;mark();
 }
 function toggle(forceOutside=false){
  if(cameraMode||!active||drivingCar)return false;
  if(current){
   const link=forceOutside?null:innerLink();
   if(link){currentPosition(link,current.kind);return true;}
   const id=worldExitKind||current.kind, p=worldExit;current=null;keys.clear();serial++;
   cam.position.set(p.x,p.y,p.z);yaw=id==='rivas'?((municipal.doors.find(d=>Math.hypot(p.x-d.point[0],p.z-d.point[1])<4)||municipal.doors[0]).yaw+Math.PI):defs[id].exitYaw;pitch=-.035;walkLayer='ground';renderKey='';
   announce('De vuelta al exterior');updateNear();return true;
  }
  updateNear();if(!near)return false;
  const id=near.kind;worldExit=cam.position.clone();worldExitKind=id;currentPosition(id);
  unlock();setMap(false);setAerial(false);keys.clear();RivasAudio.reset();mark();renderKey='';
  return true;
 }
 function feetAt(o,x,z,y,pad=.25){
  if(!allowed(o,x,z,pad))return null;
  if(o.floor){const h=o.floor(x,z);return Math.abs(y-h)<.60?h:null;}
  if(!o.stair)return 0;
  const {a,b,n,s,yn}=o.stair, [u,v,w,j]=o.upperVoid;
  const on=x>a+pad&&x<b-pad&&z>=n&&z<=s;
  if(on){const h=yn*Math.round((s-z)/(s-n)*18)/18;return Math.abs(y-h)<.60?h:null;}
  if(y>yn*.65){
   if(x>u-pad&&x<v+pad&&z>w-pad&&z<j+pad)return null;
   if(y>yn-.44&&(z<n+.50||z>=s+pad||x<a-pad||x>b+pad))return yn;
  }
  return y<.6?0:null;
 }
 function move(dt){
  if(!current)return;
  const k=(...s)=>s.some(t=>keys.has(t));
  if(k('ArrowLeft'))roomYaw+=dt*1.7;if(k('ArrowRight'))roomYaw-=dt*1.7;
  const f=Number(k('KeyW','ArrowUp'))-Number(k('KeyS','ArrowDown')), r=Number(k('KeyD'))-Number(k('KeyA'));
  if(f||r){
   const speed=(k('ShiftLeft','ShiftRight')?5.4:3.58)*dt/Math.hypot(f,r),p=roomCam.position;
   const x=p.x+(-f*Math.sin(roomYaw)+r*Math.cos(roomYaw))*speed,z=p.z+(-f*Math.cos(roomYaw)-r*Math.sin(roomYaw))*speed;
   const baseY=p.y-1.67;
   const full=feetAt(current,x,z,baseY);
   if(full!==null){p.set(x,full+1.67,z);}
   else{
    const X=feetAt(current,x,p.z,p.y-1.67);if(X!==null){p.x=x;p.y=X+1.67;}
    const Z=feetAt(current,p.x,z,p.y-1.67);if(Z!==null){p.z=z;p.y=Z+1.67;}
   }
  }
  roomCam.rotation.set(roomPitch,roomYaw,0,'YXZ');
 }
 function look(dx,dy){roomYaw-=dx*.0023;roomPitch=clampN(roomPitch-dy*.0023,-1.23,1.23);}
 let portalIndex=-1;
 function visitNext(){
  if(!active||cameraMode||current)return false;
  const ids=['lorca','metro','h2o','rivas','bambu'];portalIndex=(portalIndex+1)%ids.length;
  return visitKind(ids[portalIndex]);
 }
 function visitKind(kind){
  if(!active||cameraMode||current||!defs[kind])return false;
  const def=defs[kind],q=def.doors[0];
  if(!god){setGoal(q);return true;}
  const point=landing(...q);
  if(!point){announce('No hay suelo libre junto a esta entrada');return false;}
  setDriving(false);walkLayer='ground';unlock();keys.clear();setMap(false);setAerial(false);
  cam.position.set(point[0],heightAt(...point)+1.72,point[1]);yaw=kind==='rivas'?municipal.doors[0].yaw:def.exitYaw+Math.PI;pitch=-.035;facility=kind==='lorca'?'culture':kind;
  updateNear();announce(def.title+' · pulsa E para entrar');return true;
 }
 function flush(){
  if(!current)return;
  current=null;near=null;serial++;keys.clear();renderKey='';mark();
 }
 return Object.freeze({get active(){return !!current},get root(){return current?.root},get name(){return current?.kind||null},get serial(){return serial},get yMax(){return current?.roof||4},get near(){return near?.kind||null},cam:roomCam,updateNear,toggle,move,look,flush,visitNext,visitKind,allowed:(x,z)=>current&&allowed(current,x,z,.17)});
})();

reset();
function fit() {
  renderKey = '';
  renderer.setSize(innerWidth, innerHeight, false);
  for (const camera of [cam, fly, photo, RivasInterior.cam]) {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  }
}
addEventListener('resize', fit);
fit();
function look(dx, dy) {
  if (cameraMode) {
    photoLook(dx, dy);
    return;
  }
  if (RivasInterior.active) {
    RivasInterior.look(dx, dy);
    return;
  }
  yaw -= dx * 0.0023;
  pitch = Math.max(-1.25, Math.min(1.25, pitch - dy * 0.0023));
}
$('#enter').addEventListener('click', () => {
  active = true;
  $('#start').hidden = true;
  void RivasAudio.unlock();
});
$('#enterDrive').disabled=false;
$('#enterDrive').addEventListener('click',()=>{
  $('#enter').click();
  $('#rcParking').click();
});
document.addEventListener('keydown', (e) => {
  if (e.code === 'KeyL' && active && !touch && !mapLarge && !aerial && !drivingCar) {
    try {
      canvas.requestPointerLock?.()?.catch(() => {});
    } catch {}
  }
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  keys.add(e.code);
  if (e.code === 'KeyR' && !cameraMode) reset();
});
document.addEventListener('keyup', (e) => keys.delete(e.code));
addEventListener('blur', () => keys.clear());
canvas.addEventListener('pointerdown', (e) => {
  if (!active || mapLarge || aerial || (drivingCar && !cameraMode)) return;
  drag = [e.pointerId, e.clientX, e.clientY];
  canvas.setPointerCapture?.(e.pointerId);
});
canvas.addEventListener('pointerup', () => (drag = null));
canvas.addEventListener('pointercancel', () => (drag = null));
document.addEventListener('pointermove', (e) => {
  if (!active || mapLarge || aerial || (drivingCar && !cameraMode)) return;
  if (document.pointerLockElement === canvas) {
    look(e.movementX || 0, e.movementY || 0);
    return;
  }
  if (drag?.[0] === e.pointerId) {
    look(e.clientX - drag[1], e.clientY - drag[2]);
    drag = [e.pointerId, e.clientX, e.clientY];
  }
});
for (const b of document.querySelectorAll('.pad button')) {
  const k = b.dataset.key;
  b.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (k === 'reset') reset();
    else keys.add(k);
    b.setPointerCapture(e.pointerId);
  });
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'])
    b.addEventListener(event, () => keys.delete(k));
}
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
const mapEl = $('#map'),
  mapBox = $('.map');
const size = mapEl.width,
  originMap = {
    x: (left + right) * 0.5,
    z: (top + bottom) * 0.5,
    scale: (size - 28) / Math.max(right - left, bottom - top),
  };
let mapView = { ...originMap };
const X = (x) => (x - mapView.x) * mapView.scale + size * 0.5,
  Z = (z) => (z - mapView.z) * mapView.scale + size * 0.5;
function playerXZ() {
  const p = drivingCar ? carPos : cam.position;
  return [p.x, p.z];
}
function updateMapView() {
  const [x, z] = playerXZ(),
    scale = size / 290,
    r = (size / scale) * 0.5;
  mapView = mapLarge
    ? { ...originMap }
    : { x: clampN(x, left + r, right - r), z: clampN(z, top + r, bottom - r), scale };
}
const mapBase = document.createElement('canvas'),
  MAP_HI = 3;
mapBase.width = mapBase.height = size * MAP_HI;
{
  const g = mapBase.getContext('2d');
  g.scale(MAP_HI, MAP_HI);
  const trace = (q, close = false) => {
    g.beginPath();
    q.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z))));
    if (close) g.closePath();
  };
  g.fillStyle = '#19231e';
  g.fillRect(0, 0, size, size);
  g.fillStyle = '#25382a';
  g.fillRect(X(left), Z(top), X(right) - X(left), Z(bottom) - Z(top));
  g.beginPath();
  g.rect(X(left), Z(top), X(right) - X(left), Z(bottom) - Z(top));
  g.clip();
  g.fillStyle = '#4b684a';
  for (const q of D.p) {
    trace(q, true);
    g.fill();
  }
  g.lineJoin = 'round';
  g.lineCap = 'round';
  for (const [q, w, type] of D.r) {
    g.strokeStyle = walk.has(type) ? '#6a806e' : '#8fa08e';
    g.lineWidth = Math.max(0.31, w * 0.18);
    trace(q);
    g.stroke();
  }
  g.fillStyle = '#b4a58c';
  for (const [q] of D.b) {
    trace(q, true);
    g.fill();
  }
  g.fillStyle = '#e2bc7c';
  trace(D.s, true);
  g.fill();
}
function mapBasePaint(g) {
  const s = mapView.scale / originMap.scale;
  const tx = size * 0.5 + (originMap.x - mapView.x) * mapView.scale - s * size * 0.5;
  const tz = size * 0.5 + (originMap.z - mapView.z) * mapView.scale - s * size * 0.5;
  g.drawImage(mapBase, tx, tz, size * s, size * s);
}
const router = RivasWaypoints.create([
  ...D.r,
  [D.interchange.overA3.q, D.interchange.overA3.width, 'secondary'],
]);
let navMode = false,
  destination = null,
  lastNav = null,
  solution = null;
const routeHud=$('#routeHud'),routeArrow=$('#routeArrow'),routeText=$('#routeText');
function clearRouteHud(){routeHud.hidden=true;}
function updateRouteHud(){
  if(!active||!destination||!solution||cityMap.active||commerce.isOpen||cameraMode||garage.on||
     aerial||mapLarge||RivasInterior.active||document.body.classList.contains('metro-riding')){
    clearRouteHud();return;
  }
  const pos=playerXZ(),points=solution.followRoad||solution.points;
  let next=destination;
  // Skip nearby points, but never aim far past an intersection.
  const gap=drivingCar?18:7;
  for(const p of points){
    if(Math.hypot(p[0]-pos[0],p[1]-pos[1])>=gap){next=p;break;}
  }
  const course=Math.atan2(next[0]-pos[0],pos[1]-next[1]);
  const relative=course+(drivingCar?carYaw:yaw);
  routeArrow.style.transform='rotate('+relative+'rad)';
  const km=solution.distance/1000;
  const length=km>=1?km.toFixed(1).replace('.',',')+' km':Math.round(solution.distance/5)*5+' m';
  const prefix=solution.hudLabel||(solution.kind==='road'?'Ruta aprox.':'En línea recta');
  const label=prefix+' · '+length;
  if(routeText.textContent!==label)routeText.textContent=label;
  routeHud.hidden=false;
}
function refreshMapNote() {
  if (navMode) {
    note.textContent = 'Pulsa el mapa para marcar una ruta';
    return;
  }
  if (destination && solution) {
    const distance = Math.round(solution.distance / 10) * 10;
    note.textContent =
      (solution.kind === 'road' ? 'Ruta aprox. · ' : 'Referencia directa · ') +
      (distance >= 1000 ? (distance / 1000).toFixed(1) + ' km' : distance + ' m');
    return;
  }
  note.textContent = god ? 'Pulsa para teletransportarte' : 'Teletransporte desactivado';
}
function setNav(flag) {
  navMode = flag;
  $('#route').setAttribute('aria-pressed', String(flag));
  mapBox.dataset.route = String(flag);
  refreshMapNote();
  if (flag && !mapLarge) setMap(true);
}
function setGoal(p) {
  guidedBambu.reset();
  destination = p;
  solution = null;
  lastNav = null;
  setNav(false);
  setMap(false);
  announce('Destino marcado');
}
function clearGoal() {
  guidedBambu.reset();
  destination = null;
  solution = null;
  clearRouteHud();
  lastNav = null;
  setNav(false);
  refreshMapNote();
}
function updateNavigation() {
  if (guidedBambu.update()) return;
  if (!destination) return;
  const [x, z] = playerXZ(),
    mode = drivingCar ? 'drive' : 'walk';
  if (Math.hypot(x - destination[0], z - destination[1]) < 7) {
    clearGoal();
    announce('Has llegado');
    return;
  }
  if (!lastNav || Math.hypot(x - lastNav.x, z - lastNav.z) > 15 || lastNav.mode !== mode) {
    lastNav = { x, z, mode };
    solution = router.route([x, z], destination, { mode });
    refreshMapNote();
  }
}
function drawRoute(g) {
  if (!destination) return;
  const stroke = (pts, color, width, dots) => {
    if (pts.length < 2) return;
    g.beginPath();
    pts.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z))));
    g.strokeStyle = color;
    g.lineWidth = width;
    g.setLineDash(dots);
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.stroke();
    g.setLineDash([]);
  };
  if (solution?.kind === 'road') {
    stroke(solution.road, '#172a21cb', 9, []);
    stroke(solution.road, '#85e2bc', 5.2, []);
    for (const path of solution.connectors) stroke(path, '#e1efd3', 3, [5, 7]);
  } else if (solution) stroke(solution.points, '#efca86', 3.3, [6, 9]);
  const [x, z] = destination;
  g.fillStyle = '#86eac1';
  g.beginPath();
  g.arc(X(x), Z(z), 7.2, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#172822';
  g.lineWidth = 2;
  g.stroke();
}
let god = true,
  mapLarge = false,
  aerial = false,
  jump = null,
  noticeTimer = 0,
  mode = 0,
  night = false,
  showOrtho = false;
const lightModes = [
  {
    label: 'ATARDECER',
    pos: [-310, 265, 215],
    c: 0xffdbad,
    i: 2.4,
    a: 1.6,
    sky: 0xffefd7,
    ground: 0x899093,
    fog: 0xb6c4cd,
    ex: 1.03,
  },
  {
    label: 'DÍA',
    pos: [150, 450, -270],
    c: 0xfff0d7,
    i: 2.45,
    a: 1.65,
    sky: 0xd9ecff,
    ground: 0xa69c83,
    fog: 0xb9cbd7,
    ex: 1.04,
  },
  {
    label: 'NOCHE',
    pos: [-280, 335, -160],
    c: 0x7394ff,
    i: 0.35,
    a: 0.68,
    sky: 0x7696db,
    ground: 0x6a6279,
    fog: 0x202c44,
    ex: 1.12,
  },
  {
    label: 'LUZ DORADA',
    pos: [-355, 117, 246],
    c: 0xffc586,
    i: 3.20,
    a: 1.36,
    sky: 0xccdcff,
    ground: 0xa08c75,
    fog: 0xd8ae88,
    ex: 1.02,
  },
];
function lighting(next) {
  mode = ((next % lightModes.length) + lightModes.length) % lightModes.length;
  const v = lightModes[mode];
  night = mode === 2;
  controls.night.value = Number(night);
  metalSculpture.emissiveIntensity = night ? 0.7 : 0.025;
  sky.material.uniforms.lightDir.value.set(...v.pos).normalize();
  sky.material.uniforms.nightSky.value = Number(night);
  sky.material.uniforms.daySky.value = Number(mode === 1);
  sky.material.uniforms.amberSky.value = Number(mode === 3);
  sun.position.set(
    v.pos[0] + sun.target.position.x,
    v.pos[1] + sun.target.position.y,
    v.pos[2] + sun.target.position.z
  );
  sun.color.setHex(v.c);
  sun.intensity = v.i;
  ambient.intensity = v.a;
  ambient.color.setHex(v.sky);
  ambient.groundColor.setHex(v.ground);
  scene.fog.color.setHex(v.fog);
  renderer.toneMappingExposure = v.ex;
  if (lampGlass) {
    lampGlass.material.emissive.setHex(night ? 0xffab59 : 0x000000);
    lampGlass.material.emissiveIntensity = night ? 1.7 : 0;
  }
  renderer.shadowMap.needsUpdate = true;
  $('#lighting').textContent = v.label;
}
function toggleOrtho() {
  if (!orthoReady) return;
  showOrtho = !showOrtho;
  $('#ortho').setAttribute('aria-pressed', String(showOrtho));
  if (showOrtho && !mapLarge) setMap(true);
  else minimap();
}
function orthoPaint(g) {
  const [e0, n0, ex, nx, ez, nz] = H.georef,
    det = ex * nz - ez * nx;
  const [L, S, R, N] = D.orthoExtent;
  function xy(e, n) {
    const de = e - e0,
      dn = n - n0;
    return [X((de * nz - dn * ez) / det), Z((dn * ex - de * nx) / det)];
  }
  const a = xy(L, N),
    b = xy(R, N),
    c = xy(L, S);
  g.save();
  g.setTransform(
    (b[0] - a[0]) / orthoImg.width,
    (b[1] - a[1]) / orthoImg.width,
    (c[0] - a[0]) / orthoImg.height,
    (c[1] - a[1]) / orthoImg.height,
    a[0],
    a[1]
  );
  g.drawImage(orthoImg, 0, 0);
  g.restore();
}
const note = $('.mapnote'),
  msg = $('#notice');
/* Coarse municipality overview. Never spawn the player outside the terrain/road detail rectangle. */
const cityMap=(()=>{
 const d=CITYWIDE,btn=$('#citywide'),tiles=document.createElement('canvas');tiles.width=d.cols;tiles.height=d.rows;
 const g=tiles.getContext('2d'),im=g.createImageData(d.cols,d.rows),h=atob(d.h),mask=atob(d.mask);let pos=0,above=0;
 for(let j=0;j<d.rows;j++){
  let previous=above;
  for(let i=0;i<d.cols;i++){
   let f=0,k=0,v;do{v=h.charCodeAt(pos++);f|=(v&127)<<k;k+=7;}while(v&128);
   previous+=(f>>>1)^-(f&1);if(i===0)above=previous;
   const n=j*d.cols+i,px=n*4,t=Math.max(0,Math.min(1,(previous*.1-520)/179));
   if((mask.charCodeAt(n>>3)>>(n&7))&1)im.data.set([Math.round(35+104*t),Math.round(64+72*t),Math.round(53+41*t),255],px);
  }
 }
 g.putImageData(im,0,0);
 const [l,t,w,hgt]=[d.x0,d.z0,(d.cols-1)*d.step,(d.rows-1)*d.step],S=(size-48)/Math.max(w,hgt),cx=(size-S*w)/2,cy=(size-S*hgt)/2;
 const screen=(x,z)=>[cx+(x-l)*S,cy+(z-t)*S];
 const plot=g=>{
  g.fillStyle='#192823';g.fillRect(0,0,size,size);
  g.drawImage(tiles,cx-d.step*S*.5,cy-d.step*S*.5,d.cols*d.step*S,d.rows*d.step*S);
  for(const q of d.rings){
   g.beginPath();q.forEach(([x,z],i)=>{const a=screen(x,z);i?g.lineTo(...a):g.moveTo(...a);});g.closePath();g.strokeStyle='#c9d8bd';g.lineWidth=1.4;g.stroke();
  }
  const [a,b]=screen(left,top),[c,e]=screen(right,bottom);
  g.fillStyle='#eed89b22';g.fillRect(a,b,c-a,e-b);g.strokeStyle='#ffe0a3';g.lineWidth=3.1;g.strokeRect(a,b,c-a,e-b);
  g.fillStyle='#fbefda';g.font='800 16px system-ui';g.fillText('RIVAS / RELIEVE MUNICIPAL',14,20);
  g.font='800 11px system-ui';g.fillText('RECUADRO DORADO: ZONA JUGABLE',14,size-20);
  g.fillStyle='#adc4b0';g.fillText('IGN / OSM · MDT, MUESTRA DE 50 M',14,size-6);
  g.fillStyle='#fbefda';g.fillText('N ↑',size-32,21);
  const [x,z]=playerXZ(),[i,j]=screen(x,z);g.fillStyle='#ffcb6e';g.beginPath();g.arc(i,j,5.2,0,Math.PI*2);g.fill();
 };
 let active=false;
 const set=on=>{active=on;btn.setAttribute('aria-pressed',String(on));if(on){setMap(true);note.textContent='Pulsa la zona jugable para ir o marcar una ruta';}else refreshMapNote();};
 btn.addEventListener('click',()=>set(!active));
 function pick(px,pz){return [l+(px-cx)/S,t+(pz-cy)/S];}
 return {get active(){return active;},set,plot,pick};
})();

function announce(text) {
  msg.textContent = text;
  msg.hidden = false;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => (msg.hidden = true), 2900);
}
function setGod(flag) {
  god = flag;
  mapBox.dataset.god = String(flag);
  $('#god').setAttribute('aria-pressed', String(flag));
  refreshMapNote();
}
function unlock() {
  if (document.pointerLockElement === canvas) document.exitPointerLock?.();
  drag = null;
}
function setMap(flag) {
  if (flag) unlock();
  if (!flag && cityMap.active) cityMap.set(false);
  mapLarge = flag;
  mapBox.classList.toggle('large', flag);
  const b = $('#expand');
  b.setAttribute('aria-expanded', String(flag));
  b.textContent = flag ? '×' : '⛶';
  b.setAttribute('aria-label', flag ? 'Cerrar mapa ampliado' : 'Ampliar mapa');
  minimap();
}
function setAerial(flag) {
  if (flag) unlock();
  aerial = flag;
  document.body.classList.toggle('aerial', flag);
  $('#aerial').setAttribute('aria-pressed', String(flag));
}
function landing(x, z, forCar = false) {
  if (!Number.isFinite(x) || !Number.isFinite(z) || x < left || x > right || z < top || z > bottom)
    return null;
  if (
    clear(x, z) &&
    !outsideCut(x, z) &&
    !mallCourtyard.contains(x, z, 0.5) &&
    (!forCar || !noCarStair(x, z, 1.0))
  )
    return [x, z];
  for (let rad = 0.75; rad <= 55; rad += 0.75) {
    const n = Math.max(12, Math.ceil(rad * 5));
    for (let i = 0; i < n; i++) {
      const t = (2 * Math.PI * i) / n,
        px = x + Math.cos(t) * rad,
        pz = z + Math.sin(t) * rad;
      if (
        clear(px, pz) &&
        !outsideCut(px, pz) &&
        !mallCourtyard.contains(px, pz, 0.5) &&
        (!forCar || !noCarStair(px, pz, 1.0))
      )
        return [px, pz];
    }
  }
  return null;
}
/* Searchable offline layer: [OSM id,name,key,subtype,[x,z]]. */
const commerce=(()=>{
 const trigger=$('#commerce'), el=document.createElement('dialog');
 const fold=s=>String(s??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/['’‘ʼ]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
 const cats={
  food:['Restauración','#ffd485',/^(cafe|bar|restaurant|fast_food|pub|ice_cream|nightclub|bakery|pastry)$/,'restaurante restaurante cafeteria bar comida tapas'],
  road:['Motor','#f6a98a',/^(car|car_repair|car_parts|fuel|motorcycle.*)$/,'gasolinera taller vehiculo coche motor'],
  health:['Salud y cuidado','#cbb6ff',/^(pharmacy|doctors|dentist|clinic|beauty|optician|veterinary|hairdresser)$/,'farmacia clinica medico peluqueria estetica'],
  sport:['Deporte y ocio','#9ccbff',/^(sports_centre|fitness_centre|bowling_alley|cinema|sports)$/,'deporte gimnasio cine polideportivo'],
  retail:['Tiendas','#88e0c3',/never/,'tienda compras comercio'],
  other:['Servicios y alojamiento','#e0e0b5',/never/,'empresa local oficinas hotel servicios']
 };
 // Preserve the actual subtype as a search term without turning the field into a status assertion.
 const words={restaurant:'Restaurante',fast_food:'Comida rápida',cafe:'Cafetería',bar:'Bar',fuel:'Gasolinera',car_repair:'Taller',pharmacy:'Farmacia',dentist:'Dentista',hairdresser:'Peluquería',supermarket:'Supermercado',variety_store:'Bazar',convenience:'Alimentación',stationery:'Papelería',cinema:'Cine',sports_centre:'Polideportivo',fitness_centre:'Gimnasio',hotel:'Hotel',bakery:'Panadería',bicycle:'Bicicletas',car:'Concesionario',photo:'Fotografía',florist:'Floristería',clothes:'Moda',books:'Librería',pet:'Mascotas',bank:'Banco'};
 const all=COMMERCE.map(([id,n,key,sub,p])=>{const c=Object.keys(cats).find(k=>cats[k][2].test(sub))??(key==='shop'?'retail':'other');return{id,n,p,c,sub,tag:words[sub]||cats[c][0],q:fold([n,sub,words[sub],cats[c][0],cats[c][3]].join(' '))};});
 const osmall=D.b.filter(b=>b[2]==='h2o'||b[2]==='mall');
 const css=document.createElement('style');css.textContent=`
 .directory{width:min(580px,calc(100vw - 20px));max-width:none;max-height:85dvh;margin:auto;padding:16px;border:1px solid #769481;border-radius:12px;background:#1a2a23;color:#f8efd9;font:500 14px system-ui;box-shadow:0 12px 55px #000b;overflow:auto;touch-action:pan-y}.directory::backdrop{background:#07120ccb}.directory form{display:grid;gap:12px}.directory h2,.directory p{margin:0}.directory h2{font-size:23px}.directory header,.directory .options{display:flex;align-items:center;justify-content:space-between;gap:10px}.directory input,.directory select,.directory button{min-height:44px;border:1px solid #698071;border-radius:6px;padding:8px 10px;background:#233b30;color:#f8efd9;font:inherit}.directory input{width:100%;font-size:16px}.directory button{cursor:pointer}.directory :focus-visible{outline:2px solid #ffd485;outline-offset:2px}.directory [data-close]{min-width:44px;font-size:23px}.directory small{color:#dbe5d6}.directory ul{margin:0;padding:0;list-style:none;display:grid;gap:6px}.directory li button{position:relative;text-align:left;width:100%;display:grid;gap:3px;padding-left:28px}.directory li button::before{content:"";position:absolute;left:8px;top:15px;width:10px;height:10px;border-radius:50%;background:var(--pin)}.directory a{color:#b6e4cc}.directory label{display:grid;gap:4px}.directory [aria-pressed=true]{background:#ffd485;color:#14251e}.commerce-open{touch-action:auto!important}`;
 document.head.append(css);el.className='directory';el.setAttribute('aria-labelledby','dir-title');
 el.innerHTML='<form method="dialog"><header><h2 id="dir-title">Comercios del mapa</h2><button type="button" data-close aria-label="Cerrar comercios">×</button></header><p data-intro></p><label>Nombre o actividad<input type="search" inputmode="search" placeholder="Ej. TEDi, farmacia o gasolinera" autocomplete="off"></label><div class="options"><select aria-label="Filtrar por actividad"><option value="">Todas las actividades</option></select><button data-dots type="button" aria-pressed="false">Puntos en el mapa: no</button></div><p data-count role="status"></p><ul aria-label="Resultados del mapa"></ul><button data-more type="button" hidden>Ver más resultados</button><small>Posición aproximada. El pin no indica la puerta exacta ni confirma que el negocio siga abierto. <a target="_blank" rel="noopener" href="https://www.openstreetmap.org/copyright/es">© OpenStreetMap</a> · <a target="_blank" rel="noopener" href="https://todoenrivas.rivasciudad.es/">Directorio municipal completo de participantes</a></small></form>';
 document.body.append(el);
 const get=s=>el.querySelector(s),field=get('input'),filter=get('select'),list=get('ul'),more=get('[data-more]'),dots=get('[data-dots]');
 for(const [id,[name]] of Object.entries(cats)){const o=document.createElement('option');o.value=id;o.textContent=name;filter.append(o);}
 let shown=false,matching=all,limit=60;
 function draw(reset=true){
  if(reset)limit=60;
  const [x,z]=playerXZ(),q=fold(field.value),terms=q?q.split(' '):[];
  const byName=n=>n===q?0:n.startsWith(q)?1:2,d=r=>(r.p[0]-x)**2+(r.p[1]-z)**2;
  matching=all.filter(r=>(!filter.value||r.c===filter.value)&&terms.every(w=>r.q.includes(w))).sort((a,b)=>byName(fold(a.n))-byName(fold(b.n))||d(a)-d(b)||a.n.localeCompare(b.n,'es'));list.replaceChildren();
  get('[data-count]').textContent=matching.length+' resultados'+(matching.length>limit?' · '+limit+' visibles':'');
  for(const a of matching.slice(0,limit)){
   const li=document.createElement('li'),b=document.createElement('button'),n=document.createElement('strong'),meta=document.createElement('small');
   n.textContent=a.n;b.type='button';b.dataset.id=a.id;b.style.setProperty('--pin',cats[a.c][1]);
   const m=Math.sqrt(d(a));meta.textContent=a.tag+' · '+(m>=1000?(m/1000).toFixed(1)+' km':Math.round(m/5)*5+' m');
   b.append(n,meta);li.append(b);list.append(li);b.addEventListener('click',()=>pick(a));
  }
  more.hidden=matching.length<=limit;
 }
 const mallExit=mall=>mall?.[2]==='h2o'?southLandmarks?.visitH2O:mall?.[2]==='mall'?municipal?.doors?.[0]?.pause:null;
 function pick(a){
  if(!a)return false;if(el.open)el.close();
  const mall=osmall.find(b=>inside(...a.p,b[0])),target=mallExit(mall)??a.p;
  let p=landing(...target);
  if(!p){announce(a.n+' · no hay suelo libre próximo');return true;}
  if(navMode||!god){setGoal(p);return true;}
  if(!mall){
   const [x,z]=target,d=Math.atan2(p[1]-z,p[0]-x);
   outer:for(const r of [12,16,24,32])for(const ang of [0,.45,-.45,1.1,-1.1,2.1,-2.1,Math.PI]){
    const a=x+r*Math.cos(d+ang),b=z+r*Math.sin(d+ang);
    if(clear(a,b)&&!outsideCut(a,b)){p=[a,b];break outer;}
   }
  }
  RivasInterior.flush();setDriving(false);walkLayer='ground';unlock();keys.clear();setMap(false);setAerial(false);
  cam.position.set(p[0],heightAt(...p)+1.72,p[1]);yaw=Math.atan2(p[0]-a.p[0],p[1]-a.p[1]);pitch=.038;facility='commerce';
  announce(a.n+(mall?' · acceso al centro comercial':' · ubicación aproximada'));return true;
 }
 trigger.addEventListener('click',()=>{
  if(!active||cameraMode||el.open)return;keys.clear();unlock();
  get('[data-intro]').textContent=god&&!navMode?'Elige un sitio para acercarte a su exterior.':'Elige un sitio para marcar una ruta aproximada.';
  draw();document.body.classList.add('commerce-open');el.showModal();(touch?get('[data-close]'):field).focus({preventScroll:true});
 });
 el.addEventListener('close',()=>document.body.classList.remove('commerce-open'));get('[data-close]').onclick=()=>el.close();
 el.addEventListener('click',e=>{if(e.target===el)el.close();});
 for(const name of ['keydown','keyup','keypress'])el.addEventListener(name,e=>{e.stopPropagation();if(name==='keydown'&&e.key==='Escape'){e.preventDefault();el.close();}});
 get('form').addEventListener('submit',e=>{e.preventDefault();if(field.value.trim()&&matching.length)pick(matching[0]);});
 field.addEventListener('input',()=>draw());filter.addEventListener('change',()=>draw());more.onclick=()=>{limit+=60;draw(false);};
 dots.onclick=()=>{shown=!shown;dots.setAttribute('aria-pressed',String(shown));dots.textContent='Puntos en el mapa: '+(shown?'sí':'no');};
 function paint(g,X,Z,w){
  if(!shown)return;g.save();
  for(const [k,[,color]] of Object.entries(cats)){
   g.beginPath();g.strokeStyle='#16261a';g.fillStyle=color;g.lineWidth=.88;
   for(const r of matching){if(r.c!==k)continue;const x=X(r.p[0]),z=Z(r.p[1]);if(x<0||x>w||z<0||z>w)continue;g.moveTo(x+2.55,z);g.arc(x,z,2.55,0,Math.PI*2);}
   g.fill();g.stroke();
  }
  g.restore();
 }
 function tap(px,pz,X,Z,r){
  if(!shown)return false;let choice=null,dd=r*r;
  for(const a of matching){const d=(px-X(a.p[0]))**2+(pz-Z(a.p[1]))**2;if(d<dd){dd=d;choice=a;}}
  return pick(choice);
 }
 return {get isOpen(){return el.open;},count:all.length,paint,tap};
})();

mapEl.addEventListener('click', (e) => {
  if (!active) return;
  updateMapView();
  const r = mapEl.getBoundingClientRect(),
    nx = (e.clientX - r.left) / r.width,
    nz = (e.clientY - r.top) / r.height;
  const cityOverview = cityMap.active;
  if (cityOverview) cityMap.set(false);
  if (!cityOverview && commerce.tap(nx * size, nz * size, X, Z, Math.max(7, (8 * size) / r.width))) return;
  const [x, z] = cityOverview
    ? cityMap.pick(nx * size, nz * size)
    : [mapView.x + ((nx - 0.5) * size) / mapView.scale, mapView.z + ((nz - 0.5) * size) / mapView.scale];
  if (x < left || x > right || z < top || z > bottom) {
    announce('Ese punto queda fuera de este sector');
    return;
  }
  if (navMode || !god) {
    setGoal([x, z]);
    return;
  }
  const point = landing(x, z, drivingCar);
  if (!point) {
    announce('No hay suelo libre cerca de ese punto');
    return;
  }
  unlock();
  keys.clear();
  setMap(false);
  setAerial(false);
  if (drivingCar) surfaceDestination(point);
  walkLayer = 'ground';
  const y = (!drivingCar ? clarinSteps.at(...point) : null) ?? heightAt(...point);
  cam.position.set(point[0], y + 1.72, point[1]);
  jump = { at: performance.now(), point };
  const distance = Math.hypot(point[0] - x, point[1] - z);
  announce(distance > 0.05 ? 'Punto ocupado · aterrizaje en suelo libre' : 'Teletransporte completado');
});
$('#god').addEventListener('click', () => setGod(!god));
// Exclusive, hand-checked Futura–Rivas Centro itinerary; no change to global OSM routing.
const guidedBambu = (() => {
  const start=[1845.7988,1485.0006], turn=[156.26,-52.97], stopStation=72.0;
  // W36073641 then W894686341, in the mapped one-way roundabout direction.
  const ring=[[156.26,-52.97],[159.83,-56.54],[162.08,-61.05],[162.77,-66.04],[161.84,-71],[159.37,-75.4],[155.63,-78.79],[151.01,-80.81],[146.21,-81.29],[141.49,-80.27],[137.31,-77.88],[134.05,-74.32],[132.03,-69.94],[131.45,-65.16],[132.34,-60.44],[134.63,-56.21],[138.1,-52.86],[140.77,-51.3]];
  const foot=[[-52.05,-38.7],[-55.90,-35.28],[-45.56,-24.76],[-30.5,-25.5],[-21.5,-37],[-13.68,-48.50]];
  const P=(s,v=0)=>{const a=parking.sample(s);return [a.x-a.dz*v,a.z+a.dx*v];};
  const baySide=s=>3.85*clampN((97-s)/24,0,1);
  const walkOut=s=>{const q=[];for(let i=Math.min(77,s);i>1;i-=2)q.push(P(i,1.81));return [...q,...foot];};
  const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  let phase=null, itinerary=null, index=0, lastPhase=null, pedestrian=null;
  function geometry(){
    if(itinerary)return itinerary;
    const external=router.route(start,[140.16,-51.68],{mode:'drive'}).points;
    const hit=external.findIndex(p=>dist(p,turn)<.1);
    if(hit<0)return null;
    const inner=[];for(let s=parking.near(140.77,-51.3).s-.5;s>stopStation;s-=.95)inner.push(P(s,baySide(s)));
    return itinerary=[...external.slice(0,hit),...ring,...inner,P(stopStation,baySide(stopStation))];
  }
  function reset(){phase=null;lastPhase=null;index=0;pedestrian=null;}
  function begin(){
    const at=playerXZ();
    if(phase){reset();return false;}
    if(dist(at,start)>135||!geometry())return false;
    phase=drivingCar?'drive':'approach';setGod(false);setMap(false);setAerial(false);
    update();return true;
  }
  function draw(q,label){
    let best=index,d=Infinity;
    for(let i=Math.max(0,index-2);i<Math.min(q.length,index+18);i++){
      const gap=dist(playerXZ(),q[i]);if(gap<d){best=i;d=gap;}
    }
    index=Math.max(index,best);
    const road=[playerXZ(),...q.slice(Math.max(0,index-1))],end=q.at(-1);
    let meters=0;for(let i=1;i<road.length;i++)meters+=dist(road[i-1],road[i]);
    destination=end;solution={kind:'road',points:road,connectors:[],road,distance:meters,roadDistance:meters,followRoad:q.slice(index),hudLabel:phase==='foot'?'A pie a Bambú':phase==='ready'?'Detén el coche':phase==='drive'?'Parking de Rivas Centro':'Acceso de Futura'};
    if(lastPhase!==phase){announce(label);lastPhase=phase;}
    note.textContent=label+' · '+Math.round(meters)+' m';
  }
  function update(){
    if(!phase)return false;
    const now=playerXZ();
    if(phase==='approach'){
      if(drivingCar&&dist(now,start)<34){phase='drive';index=0;}
      else {const p=router.route(now,start,{mode:'walk'});draw(p?.points||[start],'Futura · ve al acceso de Concepción Arenal y sube con C');return true;}
    }
    if(phase==='drive'){
      const p=parking.near(...now),atBay=p.s<80&&p.s>62&&p.side>2.8;
      if(!drivingCar&&walkLayer==='parking'&&atBay){phase='foot';index=0;pedestrian=walkOut(p.s);}
      else if(drivingCar&&roadLayer==='parking'&&atBay){
        phase='ready';index=0;
      }else {
        draw(geometry(),drivingCar?'Rivas Centro · entra por el parking este desde Fundición':'Sube al coche con C para seguir hacia Rivas Centro');return true;
      }
    }
    if(phase==='ready'){
      if(!drivingCar){phase='foot';index=0;pedestrian=walkOut(parking.near(...now).s);}
      else {draw([P(stopStation,baySide(stopStation))],'Arcén interior · detén el coche y pulsa C');return true;}
    }
    if(phase==='foot'){
      if(dist(now,foot.at(-1))<2.8&&walkLayer==='ground'){
        reset();destination=null;solution=null;lastNav=null;refreshMapNote();announce('Bambú · pulsa E para entrar');return true;
      }
      draw(pedestrian||foot,'A pie hacia Bambú · conexión del prototipo');return true;
    }
    return true;
  }
  return {begin,update,reset,geometry,foot,spawn:start,ring};
})();
$('#routeBambu').addEventListener('click', () => {
  if (!active) return;
  if (guidedBambu.begin()) return;
  const target = drivingCar ? [140.8, -52.7] : [-22.09, -28.96];
  setGoal(target);
  announce(
    drivingCar
      ? 'Ruta al parking de Rivas Centro · acceso este'
      : 'Ruta a la plaza de Bambú · continúa a pie hasta la puerta'
  );
});
$('#route').addEventListener('click', (e) => {
  if (e.shiftKey || (destination && !navMode)) {
    clearGoal();
    announce('Ruta borrada');
  } else setNav(!navMode);
});
$('#expand').addEventListener('click', () => setMap(!mapLarge));
$('#aerial').addEventListener('click', () => setAerial(!aerial));
let facadeIndex = -1,
  facility = null,
  urbanSpot = 0;
const urbanPlaces = EXPANSION.poi.slice(0, 4),
  shortDistrict = ['LA LUNA', 'URBANIZACIONES', 'PUEBLO', 'MIGUEL RÍOS'];
const urbanJump = $('#urbanJump'),
  hudTitle = $('.tag strong');
function urbanVisit(i = urbanSpot) {
  if (!active || !urbanPlaces[i]) return;
  const [name, p] = urbanPlaces[i],
    q = landing(...p, drivingCar);
  if (!god) {
    setGoal(p);
    announce('Ruta a ' + name);
  } else if (q) {
    unlock();
    keys.clear();
    RivasInterior.flush();
    setAerial(false);
    setMap(false);
    walkLayer = 'ground';
    facility = 'urban' + i;
    const near = EXPANSION.r
      .filter(([r, w, c]) => r[0] && r.length > 1 && w >= 4 && projected(r[0], p) < 0.1)
      .sort((a, b) => (a[2] === 'tertiary' ? -1 : 1))[0]?.[0];
    const d = near ? directionForJump(near[0], near[1]) : 0;
    if (drivingCar) {
      surfaceDestination(q);
      carYaw = d;
      clearMotion();
    }
    cam.position.set(q[0], heightAt(...q) + 1.72, q[1]);
    yaw = d;
    pitch = -0.045;
    announce(name);
  } else {
    announce('No hay suelo libre cerca de ese punto');
    return;
  }
  urbanSpot = (i + 1) % urbanPlaces.length;
  urbanJump.textContent = 'BARRIOS · ' + shortDistrict[urbanSpot];
}
function directionForJump(a, b) {
  return forwardYaw(b[0] - a[0], b[1] - a[1]);
}
urbanJump.addEventListener('click', () => urbanVisit());

if(venusResidence)featured.venus3={e:venusResidence.edge,u:venusResidence.edge.L*.55};
if(apoloResidential)featured.apolo3={e:apoloResidential.view,u:apoloResidential.view.L*.52};
if(minervaResidence)featured.minerva1={e:minervaResidence.front,u:minervaResidence.front.L*.44};
const facadeDestinations=[
  ['hall','Ayuntamiento'],
  ['culture','Federico García Lorca'],
  ['mall','Rivas Centro'],
  ['bambu','Bambú · B-27'],
  ['mcd','McDonald’s · Calle Industria'],
  ['venus3','Pablo Iglesias · Venus'],
  ['apolo3','Pablo Iglesias · Apolo'],
  ['minerva1','Pablo Iglesias · Minerva'],
];
function faceTour(){
  facadeIndex=(facadeIndex+1)%facadeDestinations.length;
  return visitFacade(facadeDestinations[facadeIndex][0]);
}
function visitFacade(id) {
  if(!active||cameraMode||RivasInterior.active)return false;
  const name=facadeDestinations.find(([key])=>key===id)?.[1];
  const k=featured[id];
  if(!k?.e||!name)return false;
  const e=k.e,u=k.u??e.L*.48,[ex,ez]=localPt(e,u);
  const ideal = id === 'hall' ? 26 : id === 'mall' ? 19 : id === 'bambu' ? 13 : id === 'mcd' ? 24 : /^(venus3|apolo3|minerva1)$/.test(id) ? 10 : 17;
  let best = null,
    low = Infinity;
  for (const d of [ideal, ideal - 4, ideal + 4, ideal - 8, ideal + 8])
    for (const shift of [0, -5, 5, -10, 10, -16, 16, -22, 22]) {
      const q = localPt(e, u + shift, d);
      if (!clear(...q)) continue;
      const [x, z] = q;
      let score = Math.abs(d - ideal) * 0.55 + Math.abs(shift) * 0.28;
      if (D.t.some(([t, g]) => (t - x) ** 2 + (g - z) ** 2 < 18)) score += 22;
      if (id === 'mcd' && D.b.some(([b, _, __, ___, kind]) => kind === 'canopy' && inside(x, z, b)))
        score += 40;
      for (const delta of [-e.L * 0.25, -e.L * 0.13, 0, e.L * 0.13, e.L * 0.25]) {
        const [tx, tz] = localPt(e, u + delta, 0.24);
        for (let j = 1; j <= 9; j++) {
          const f = j / 10,
            px = mixR(x, tx, f),
            pz = mixR(z, tz, f);
          if (!clear(px, pz) || D.t.some(([t, g]) => (t - px) ** 2 + (g - pz) ** 2 < 2.6)) {
            score += delta === 0 ? 19 : 7;
            break;
          }
        }
      }
      if (score < low) {
        low = score;
        best = q;
      }
    }
  const point =
    id === 'hall'
      ? landing(-5.4, 10.5) || best || spawn
      : id === 'culture'
        ? landing(-5.4, 3.8) || best || spawn
        : best || landing(...localPt(e, u, ideal)) || spawn;
  if(!god){
    setGoal(point);
    announce(name+' · destino marcado');
    return true;
  }
  clearGoal();
  setDriving(false);
  walkLayer = 'ground';
  unlock();
  keys.clear();
  setMap(false);
  setAerial(false);
  cam.position.set(point[0], heightAt(...point) + 1.72, point[1]);
  yaw =
    id === 'culture'
      ? Math.atan2(point[0] - 23.2, point[1] + 8.2)
      : id === 'hall'
        ? Math.atan2(point[0] - 35.2, point[1] - 27)
        : Math.atan2(point[0] - ex, point[1] - ez);
  pitch = id === 'culture' ? 0.115 : 0.055;
  facility = id;
  announce(name);
  return true;
}
function visitPiruli() {
  setDriving(false);
  walkLayer = 'ground';
  unlock();
  keys.clear();
  setMap(false);
  setAerial(false);
  const pos = landing(-151, 87) || spawn,
    [x, z] = junction.center;
  cam.position.set(pos[0], heightAt(...pos) + 1.72, pos[1]);
  yaw = Math.atan2(pos[0] - x, pos[1] - z);
  pitch = 0.25;
  facility = 'piruli';
  announce('La Espiral · Rivas Oeste');
}
function visitMetro() {
  if (!metroExterior) return;
  const q = metroExterior.loc,
    look = metroExterior.front;
  if (!god) {
    setGoal(q);
    return;
  }
  const pos = landing(...q) || q;
  setDriving(false);
  walkLayer = 'ground';
  unlock();
  keys.clear();
  setMap(false);
  setAerial(false);
  cam.position.set(pos[0], heightAt(...pos) + 1.72, pos[1]);
  yaw = Math.atan2(pos[0] - look[0], pos[1] - look[1]);
  pitch = 0.055;
  facility = 'metro';
  announce('Metro Rivas-Urbanizaciones · Línea 9');
}
function visitSouth(id) {
  if (!southLandmarks) return;
  const isLift = id === 'futuraLift',
    isLake = id === 'h2o';
  const q = isLake
    ? southLandmarks.visitH2O
    : isLift
      ? southLandmarks.visitFuturaLift || [1851.2, 1468.7]
      : southLandmarks.visitFutura;
  const look = isLake
    ? southLandmarks.h2oLooking
    : isLift
      ? southLandmarks.futuraLiftLooking || [1857.2, 1466.1]
      : southLandmarks.futuraLooking;
  if (!god) {
    setGoal(q);
    return;
  }
  const p = landing(...q);
  if (!p) {
    announce('No hay suelo libre para la visita');
    return;
  }
  setDriving(false);
  walkLayer = 'ground';
  unlock();
  keys.clear();
  setMap(false);
  setAerial(false);
  cam.position.set(
    p[0],
    (isLake ? heightAt(...p) : (southLandmarks.walkingY(...p) ?? heightAt(...p))) + 1.72,
    p[1]
  );
  yaw = Math.atan2(p[0] - look[0], p[1] - look[1]);
  pitch = 0.035;
  facility = id;
  announce(
    isLake
      ? 'H2O · orilla del lago'
      : isLift
        ? 'Rivas Futura · ascensor exterior de Marie Curie'
        : 'Rivas Futura · acceso de Concepción Arenal'
  );
}
$('#h2o').addEventListener('click', () => visitSouth('h2o'));
$('#futura').addEventListener('click', () => visitSouth('futura'));
$('#futuraLift').addEventListener('click', () => visitSouth('futuraLift'));
$('#viaductFutura').addEventListener('click', () => {
  if (!active) return;
  const r = futuraViaduct.r,
    p = atRoute(r, 0, 8.48),
    start = [p.x - p.dx * 2.7, p.z - p.dz * 2.7];
  if (!god) {
    setGoal(start);
    return;
  }
  unlock();
  keys.clear();
  RivasInterior.flush();
  setAerial(false);
  setMap(false);
  riding(start, forwardYaw(p.dx, p.dz));
  roadLayer = 'ground';
  walkLayer = 'ground';
  facility = 'viaductFutura';
  announce('Viaducto de Aurelio Álvarez · Rivas Futura');
});
function visitCivic(id) {
  if (!municipal) return;
  const q = id === 'hallBridge' ? municipal.bridgeVisit : municipal.mallVisit;
  const look = id === 'hallBridge' ? hallEnd : [52.2, -105.0];
  if (!god) {
    setGoal(q);
    return;
  }
  const p = landing(...q);
  if (!p) {
    announce('Acércate a la calle junto al acceso');
    return;
  }
  setDriving(false);
  walkLayer = 'ground';
  unlock();
  keys.clear();
  setMap(false);
  setAerial(false);
  cam.position.set(p[0], heightAt(...p) + 1.72, p[1]);
  yaw = Math.atan2(p[0] - look[0], p[1] - look[1]);
  pitch = 0.036;
  facility = id;
  announce(id === 'hallBridge' ? 'Pasarela sur · Ayuntamiento' : 'Rivas Centro · fachada norte');
}
$('#hallWalk').addEventListener('click', () => visitCivic('hallBridge'));
$('#northStairs').addEventListener('click', () => {
  const a = fundLow[2],
    b = fundHigh[2],
    l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const q = [a[0] - ((b[0] - a[0]) * 2.2) / l, a[1] - ((b[1] - a[1]) * 2.2) / l];
  if (!god) {
    setGoal(q);
    return;
  }
  const p = landing(...q);
  if (!p) return;
  setDriving(false);
  walkLayer = 'ground';
  unlock();
  keys.clear();
  setMap(false);
  setAerial(false);
  cam.position.set(p[0], heightAt(...p) + 1.72, p[1]);
  yaw = Math.atan2(p[0] - b[0], p[1] - b[1]);
  pitch = 0.035;
  facility = 'fundicion';
  announce('Fundición · escalinata frente a la rotonda');
});
$('#bellavista').addEventListener('click', () => {
  if (!bellavistaSite) return;
  const q = bellavistaSite.visit,
    l = bellavistaSite.look;
  if (!god) {
    setGoal(q);
    return;
  }
  const p = landing(...q);
  if (!p) return;
  setDriving(false);
  RivasInterior.flush();
  walkLayer = 'ground';
  unlock();
  keys.clear();
  setMap(false);
  setAerial(false);
  cam.position.set(p[0], heightAt(...p) + 1.72, p[1]);
  yaw = Math.atan2(p[0] - l[0], p[1] - l[1]);
  pitch = 0.043;
  facility = 'bellavista';
  announce('Parque Bellavista · sendero y mirador');
});
$('#bellaBridge').addEventListener('click', () => {
  if (!bellaBridge) return;
  const q = bellaBridge.axis(-0.048);
  if (!god) {
    setGoal(q);
    return;
  }
  const p = landing(...q);
  if (!p) return;
  setDriving(false);
  RivasInterior.flush();
  walkLayer = 'ground';
  unlock();
  keys.clear();
  setMap(false);
  setAerial(false);
  cam.position.set(p[0], heightAt(...p) + 1.72, p[1]);
  yaw = Math.atan2(-bellaBridge.ux, -bellaBridge.uz);
  pitch = 0.035;
  facility = 'bellaBridge';
  announce('Pasarela del parque Bellavista');
});
$('#santaMonica').addEventListener('click', () => {
  if (!active) return;
  const q = santaMonicaSite?.visit || [1172.4, -572.5],
    look = santaMonicaSite?.entrance || [1177.9, -570.2];
  if (!god) {
    setGoal(q);
    return;
  }
  const p = landing(...q);
  if (!p) return;
  setDriving(false);
  RivasInterior.flush();
  walkLayer = 'ground';
  unlock();
  keys.clear();
  setMap(false);
  setAerial(false);
  cam.position.set(p[0], heightAt(...p) + 1.72, p[1]);
  yaw = Math.atan2(p[0] - look[0], p[1] - look[1]);
  pitch = 0.005;
  facility = 'santaMonica';
  announce('Centro de Salud Santa Mónica · calle Acacias');
});
$('#school').addEventListener('click', () => {
  if (!schoolSite) return;
  const q = schoolSite.muralVisit;
  if (!god) {
    setGoal(q);
    return;
  }
  const p = landing(...q);
  if (!p) return;
  setDriving(false);
  walkLayer = 'ground';
  unlock();
  keys.clear();
  setMap(false);
  setAerial(false);
  const l = schoolSite.muralLook;
  cam.position.set(p[0], heightAt(...p) + 1.72, p[1]);
  yaw = Math.atan2(p[0] - l[0], p[1] - l[1]);
  pitch = 0.074;
  facility = 'school';
  announce('CEIP La Escuela · exterior');
});
$('#sports').addEventListener('click', () => {
  if (!cerroSports) return;
  const q = cerroSports.entrance;
  if (!god) {
    setGoal(q);
    return;
  }
  const p = landing(...q);
  if (!p) return;
  setDriving(false);
  walkLayer = 'ground';
  unlock();
  keys.clear();
  setMap(false);
  setAerial(false);
  cam.position.set(p[0], heightAt(...p) + 1.72, p[1]);
  yaw = Math.atan2(p[0] - 107, p[1] + 244);
  pitch = 0.035;
  facility = 'sports';
  announce('Polideportivo Cerro del Telégrafo');
});
$('#eco').addEventListener('click', () => {
  if (!ecoSite) return;
  const q = ecoSite.preview;
  if (!god) {
    setGoal(q);
    return;
  }
  const p = landing(...q);
  if (!p) return;
  setDriving(false);
  walkLayer = 'ground';
  unlock();
  keys.clear();
  setMap(false);
  setAerial(false);
  cam.position.set(p[0], heightAt(...p) + 1.72, p[1]);
  yaw = Math.atan2(p[0] + 52, p[1] - 111);
  pitch = 0.065;
  facility = 'eco';
  announce('Plaza Ecópolis · exterior');
});

$('#piruliWalk').addEventListener('click', () => {
  const q = pedP(-4.06);
  if (!god) {
    setGoal(q);
    return;
  }
  const p = landing(...q);
  if (!p) return;
  setDriving(false);
  walkLayer = 'ground';
  unlock();
  keys.clear();
  setMap(false);
  setAerial(false);
  cam.position.set(p[0], heightAt(...p) + 1.72, p[1]);
  yaw = Math.atan2(-pedDx, -pedDz);
  pitch = 0.045;
  facility = 'piruliWalk';
  announce('Pasarela peatonal de la entrada');
});
$('#mallNorth').addEventListener('click', () => visitCivic('mallNorth'));
$('#metro').addEventListener('click', visitMetro);
$('#metroPueblo').addEventListener('click',()=>{
 const q=puebloMetroSite.loc,look=puebloMetroSite.door;
 if(!god){setGoal(q);return;}
 unlock();keys.clear();setMap(false);setAerial(false);
 setDriving(false);walkLayer='ground';carTrack=null;
 cam.position.set(q[0],heightAt(...q)+1.72,q[1]);
 yaw=Math.atan2(q[0]-look[0],q[1]-look[1]);pitch=.035;
 facility='metroPueblo';announce('Metro Rivas Vaciamadrid · acceso Wenceslao García');
});
window.metroPuebloInfo=()=>puebloMetroSite.stats();
$('#facadeTour').addEventListener('click', faceTour);
$('#lorcaFacade').addEventListener('click', () => visitFacade('culture'));
$('#rcParking').addEventListener('click', () => {
  if (!active || cameraMode) return;
  const q = parking.sample(0);
  if (!god) {
    setGoal([q.x, q.z]);
    return;
  }
  unlock();
  keys.clear();
  RivasInterior.flush();
  setAerial(false);
  setMap(false);
  riding([q.x - q.dx * 3.8, q.z - q.dz * 3.8], forwardYaw(q.dx, q.dz));
  roadLayer = 'ground';
  walkLayer = 'ground';
  facility = 'rcParking';
  announce('Parking Rivas Centro · sigue la rampa oeste');
});
$('#westLoop').addEventListener('click', () => {
  if (!active || cameraMode || !oeste) return;
  const q = oeste.loop,
    index = 1,
    p = q[index],
    before = q[index - 1],
    after = q[index + 1],
    dx = after[0] - before[0],
    dz = after[1] - before[1],
    l = Math.hypot(dx, dz) || 1;
  const start = [p[0] - (dz / l) * 1.52, p[1] + (dx / l) * 1.52];
  if (!god) {
    setGoal(start);
    return;
  }
  unlock();
  keys.clear();
  RivasInterior.flush();
  setAerial(false);
  setMap(false);
  riding(start, forwardYaw(dx, dz));
  roadLayer = 'ground';
  walkLayer = 'ground';
  facility = 'westLoop';
  announce('Rivas Oeste · desde el ramal, sigue la curva y cruza el puente');
});
$('#piruli').addEventListener('click', visitPiruli);
$('#lower').addEventListener('click', jumpTunnel);
$('#bridge').addEventListener('click', jumpBridge);
$('#bridgeNorth').addEventListener('click', () => {
  if (!active) return;
  const r = outerBridges.shape,
    p = atRoute(r, 0, -1.6),
    start = [p.x - p.dx * 3.35, p.z - p.dz * 3.35];
  if (!god) {
    setGoal(start);
    return;
  }
  unlock();
  keys.clear();
  RivasInterior.flush();
  setAerial(false);
  setMap(false);
  riding(start, forwardYaw(p.dx, p.dz));
  roadLayer = 'ground';
  walkLayer = 'ground';
  facility = 'bridgeNorth';
  announce('Puente norte · accede por tu carril');
});

const grimeyApron=[391.5,734],grimeyStageBtn=$('#grimeyStage');
$('#grimeyVisit').addEventListener('click',()=>{
 if(!active||cameraMode||!grimeyFactory.facade)return;
 if(!god){setGoal(grimeyApron);announce('Destino · Grimey Factory');return;}
 const q=landing(...grimeyApron,false);
 if(!q){announce('Visita Grimey con el punto del mapa');return;}
 unlock();keys.clear();RivasInterior.flush();setAerial(false);setMap(false);
 setDriving(false);footJump.reset();walkLayer='ground';facility='grimey';
 cam.position.set(q[0],heightAt(...q)+1.72,q[1]);
 yaw=forwardYaw(404-q[0],738-q[1]);pitch=-.045;
 announce('Grimey Factory · Cincel 2');
});
function grimeyStageUI(){
 const [x,z]=playerXZ(),near=Math.hypot(x-405,z-723)<65;
 grimeyStageBtn.hidden=!(near&&grimeyYard?.eventAvailable&&!drivingCar&&!aerial&&!mapLarge&&!cameraMode&&!RivasInterior.active);
}
grimeyStageBtn.addEventListener('click',()=>{
 if(grimeyStageBtn.hidden||!grimeyYard?.eventAvailable)return;
 const on=grimeyYard.toggleEvent();
 grimeyStageBtn.setAttribute('aria-pressed',String(on));grimeyStageBtn.textContent=on?'RECOGER TARIMA':'MONTAR TARIMA';
 renderer.shadowMap.needsUpdate=true;
 announce(on?'Tarima montada · ambiente de evento':'Patio sin tarima');
});
$('#carToggle').addEventListener('click', toggleCar);
$('#carMode').addEventListener('click', cycleCarMode);
$('#lighting').addEventListener('click', () => lighting(mode + 1));
const qualityBtn = $('#quality'),
  more = $('#moreControls');
function describeQuality() {
  qualityBtn.textContent = performanceMode ? 'FLUIDEZ' : 'CALIDAD';
  qualityBtn.dataset.perf = String(performanceMode);
  qualityBtn.setAttribute('aria-pressed', String(!performanceMode));
}
qualityBtn.addEventListener('click', () => {
  performanceMode = !performanceMode;
  describeQuality();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, performanceMode ? 0.86 : 1.4));
  const target = performanceMode ? 1024 : 2048;
  sun.shadow.map?.dispose();
  sun.shadow.map = null;
  sun.shadow.mapSize.set(target, target);
  sun.shadow.needsUpdate = true;
  renderer.shadowMap.needsUpdate = true;
  fit();
  announce(
    performanceMode
      ? 'Fluidez · resolución y sombras más ligeras'
      : 'Calidad · más nitidez y detalle en sombras'
  );
});
describeQuality();
more.addEventListener('click', () => {
  const on = more.parentNode.classList.toggle('expanded');
  more.setAttribute('aria-expanded', String(on));
  more.textContent = on ? 'MENOS' : 'MÁS';
});
$('#ortho').addEventListener('click', toggleOrtho);
lighting(0);
let trafficOn = true;
function trafficControl() {
  trafficOn = AmbientTraffic.toggle(!trafficOn);
  $('#traffic').setAttribute('aria-pressed', String(trafficOn));
  $('#traffic').textContent = trafficOn ? 'TRÁFICO' : 'SIN TRÁFICO';
  renderKey = '';
}
$('#photoBtn').addEventListener('click', () => setPhoto(!cameraMode));
$('#photoClose').addEventListener('click', () => setPhoto(false));
$('#lens').addEventListener('click', () => {
  cameraLens = (cameraLens + 1) % lenses.length;
  refreshPhotoLens();
});
$('#capture').addEventListener('click', takePhoto);
$('#photoResolution').addEventListener('click', () => {
  cameraRes = 1 - cameraRes;
  $('#photoResolution').setAttribute('aria-pressed', String(!!cameraRes));
  $('#photoResolution').textContent = cameraRes ? 'QHD' : 'HD';
});
for (const [id, up] of [
  ['heightUp', true],
  ['heightDown', false],
]) {
  const el = $('#' + id);
  el.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    el.setPointerCapture?.(e.pointerId);
    if (up) cameraUp = true;
    else cameraDown = true;
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
    el.addEventListener(type, () => {
      if (up) cameraUp = false;
      else cameraDown = false;
    });
}
$('#traffic').addEventListener('click', trafficControl);
$('#portals').addEventListener('click', () => RivasInterior.visitNext());
$('#mallDoor').addEventListener('click', () => RivasInterior.visitKind('rivas'));
$('#bambuDoor').addEventListener('click', () => RivasInterior.visitKind('bambu'));
$('#doorAction').addEventListener('click', () => {
  RivasInterior.toggle();
  document.body.classList.toggle('indoors', RivasInterior.active);
});
$('#carView').textContent='CÁMARA · '+driveViews[vehicleView].name;
$('#carView').addEventListener('click',()=>{if(drivingCar&&!garage.on)nextVehicleView();});
$('#carLights').addEventListener('click',()=>{if(drivingCar&&!garage.on)vehicleFX.toggleLights();});
$('#carDoor').addEventListener('click',e=>{if(drivingCar&&!garage.on)vehicleFX.toggleDoor(e.shiftKey?1:0);});
document.addEventListener('keydown', (e) => {
  if (!active || e.repeat || garage.on) return;
  if (e.code === 'KeyE' && garage.near()) {
    e.preventDefault();
    garage.open();
    return;
  }
  if (e.code === 'KeyP') {
    e.preventDefault();
    setPhoto(!cameraMode);
    return;
  }
  if (cameraMode) {
    if (e.code === 'Escape') {
      e.preventDefault();
      setPhoto(false);
    }
    if (e.code === 'Enter') {
      e.preventDefault();
      takePhoto();
    }
    if (e.code === 'KeyZ') {
      cameraLens = (cameraLens + 1) % lenses.length;
      refreshPhotoLens();
    }
    return;
  }
  if (e.code === 'KeyE' || (RivasInterior.active && e.code === 'Escape')) {
    if (RivasInterior.toggle(e.code === 'Escape')) {
      document.body.classList.toggle('indoors', RivasInterior.active);
      return;
    }
  }
  if (RivasInterior.active) return;
  if(drivingCar&&!mapLarge&&!aerial&&e.code==='KeyQ'){e.preventDefault();nextVehicleView();return;}
  if (drivingCar && !mapLarge && !aerial && ['KeyY','KeyZ'].includes(e.code)) {
    e.preventDefault();
    if(e.code==='KeyY')vehicleFX.toggleLights(); else vehicleFX.toggleDoor(e.shiftKey?1:0);
    return;
  }
  if (e.code === 'KeyI') trafficControl();
  if (e.code === 'KeyO') RivasInterior.visitNext();
  if (e.code === 'KeyG') setGod(!god);
  if (e.code === 'KeyM') setMap(!mapLarge);
  if (e.code === 'KeyN') setNav(!navMode);
  if (e.code === 'Delete' && destination) clearGoal();
  if (e.code === 'KeyV') setAerial(!aerial);
  if (e.code === 'KeyT') lighting(mode + 1);
  if (e.code === 'KeyF') faceTour();
  if (e.code === 'KeyK') visitMetro();
  if (e.code === 'KeyH') visitCivic('hallBridge');
  if (e.code === 'KeyJ') visitSouth('h2o');
  if (e.code === 'KeyC') toggleCar();
  if (e.code === 'KeyX') cycleCarMode();
  if (e.code === 'KeyU') jumpTunnel();
  if (e.code === 'KeyB') jumpBridge();
  if (e.code === 'Escape' && mapLarge) setMap(false);
  else if (e.code === 'Escape' && aerial) setAerial(false);
  if (e.code === 'KeyR') {
    facility = null;
    clearGoal();
    jump = null;
    setMap(false);
    setAerial(false);
  }
});
/* Sólo tramos con firme verificado en el juego, no rutas propuestas. */
const cycleTraces = [covibarCycleway.samples, almendrosCycleway.samples, junkalCycleway.samples, ...levanteCycleway.runs.map(r=>r.samples)];
function cycleMapLabelClearance() {
  return cycleTraces.filter(p=>p.length>1).map(p=>{
    const xx=p.map(([x])=>X(x)), zz=p.map(([,z])=>Z(z));
    return [Math.min(...xx)-4,Math.min(...zz)-4,Math.max(...xx)-Math.min(...xx)+8,Math.max(...zz)-Math.min(...zz)+8];
  });
}
function paintCycleMap(g) {
  g.save();
  g.lineCap = 'round';
  g.lineJoin = 'round';
  for (const [wide, color] of [[5,'#183c3d'],[2.2,'#83ecdf']]) {
    g.strokeStyle = color;
    g.lineWidth = wide;
    for (const points of cycleTraces) {
      let prev = null;
      g.beginPath();
      for (const p of points) {
        const [x,z] = p;
        if (!prev || Math.hypot(x-prev[0],z-prev[1])>2) g.moveTo(X(x),Z(z));
        else g.lineTo(X(x),Z(z));
        prev=p;
      }
      g.stroke();
    }
  }
  if (mapLarge) {
    g.font='800 14px system-ui';
    const label='Tramos bici modelados', width=g.measureText(label).width+29;
    const x=size-width-10;
    g.fillStyle='#19231ef0'; g.fillRect(x,10,width,25);
    g.fillStyle='#83ecdf'; g.fillRect(x+6,21,10,3); g.fillText(label,x+22,27);
  }
  g.restore();
}
function minimap() {
  const g = ctxMap;
  if (cityMap.active) {
    cityMap.plot(g);
    return;
  }
  updateMapView();
  updateNavigation();
  g.fillStyle = '#19231e';
  g.fillRect(0, 0, size, size);
  mapBasePaint(g);
  if (showOrtho && orthoReady) {
    g.save();
    g.beginPath();
    g.rect(X(left), Z(top), X(right) - X(left), Z(bottom) - Z(top));
    g.clip();
    orthoPaint(g);
    g.fillStyle = '#141e1538';
    g.fillRect(0, 0, size, size);
    g.restore();
    g.fillStyle = '#fff3d4';
    g.font = '800 16px system-ui';
    g.fillText('PNOA · IGN', 10, size - 11);
  }
  g.fillStyle = '#f8efd9';
  g.font = '800 22px system-ui';
  g.fillText('N ↑', 14, 30);
  paintCycleMap(g);
  commerce.paint(g, X, Z, size);
  garage.marker(g, X, Z);
  drawRoute(g);
  if (mapLarge) {
    const loc = [['Plaza de la Constitución', spawn], ...D.poi, ...(clarinSteps.axis.length ? [['Escalinata de Clarín', clarinSteps.axis[0]]] : [])],
      boxes = cycleMapLabelClearance();
    g.font = '800 14px system-ui';
    for (const [label, [px, pz]] of loc) {
      const x = X(px),
        z = Z(pz),
        w = g.measureText(label).width + 14;
      let tx = Math.min(size - w - 3, Math.max(3, x + 12)),
        ty = z - 24;
      for (const [dx, dy] of [
        [12, -28],
        [12, 10],
        [-w - 12, -28],
        [-w - 12, 10],
        [12, -53],
        [12, 33],
        [-w - 12, -53],
        [-w - 12, 33],
      ]) {
        const l = Math.max(3, Math.min(size - w - 3, x + dx)),
          t = Math.max(3, Math.min(size - 24, z + dy));
        if (!boxes.some((b) => l < b[0] + b[2] + 3 && b[0] < l + w + 3 && t < b[1] + (b[3] ?? 24) && b[1] < t + 24)) {
          tx = l;
          ty = t;
          break;
        }
      }
      boxes.push([tx, ty, w]);
      g.beginPath();
      g.moveTo(x, z);
      g.lineTo(Math.max(tx, Math.min(tx + w, x)), ty + 10);
      g.lineWidth = 1.6;
      g.strokeStyle = '#ffdc8d';
      g.stroke();
      g.fillStyle = '#ffdc8d';
      g.beginPath();
      g.arc(x, z, 3.8, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#14201bf2';
      g.fillRect(tx, ty, w, 20);
      g.fillStyle = '#fff0c8';
      g.fillText(label, tx + 7, ty + 14);
    }
  }
  const now = performance.now();
  if (jump && now - jump.at < 900) {
    const [x, z] = jump.point,
      t = (now - jump.at) / 900;
    g.strokeStyle = 'rgba(255,221,148,' + (1 - t) + ')';
    g.lineWidth = 4;
    g.beginPath();
    g.arc(X(x), Z(z), 10 + 22 * t, 0, 2 * Math.PI);
    g.stroke();
  }
  const loc = drivingCar ? carPos : cam.position,
    heading = drivingCar ? carYaw : yaw;
  const x = X(loc.x),
    z = Z(loc.z);
  g.strokeStyle = '#ffdc8d';
  g.lineWidth = 4.8;
  g.beginPath();
  g.moveTo(x, z);
  g.lineTo(x - Math.sin(heading) * 26, z - Math.cos(heading) * 26);
  g.stroke();
  g.fillStyle = '#ffdc8d';
  g.beginPath();
  g.arc(x, z, 10, 0, Math.PI * 2);
  g.fill();
}
const positionHud = $('#positionHud');
const localLonScale = 111320 * Math.cos((D.origin[1] * Math.PI) / 180);
function currentCoordinates() {
  const [x, z] = playerXZ(),
    layer = drivingCar ? roadLayer : walkLayer,
    lat = D.origin[1] - z / 111132,
    lon = D.origin[0] + x / localLonScale;
  const y = drivingCar ? carPos.y : cam.position.y - 1.72;
  const level =
    layer === 'mallPatio'
      ? 'PATIO −1'
      : layer === 'parking'
        ? 'PARKING −1'
        : layer.startsWith('tunnel') || layer === puebloLevels.id
          ? 'PASO INFERIOR'
          : layer === 'bridge' ||
              layer.startsWith('metroBridge') ||
              layer.startsWith('outerBridge') ||
              layer === futuraViaduct.id ||
              layer.startsWith('entry17')
            ? 'PUENTE'
            : layer === 'ground'
              ? 'CALLE'
              : 'PASARELA';
  return { x, z, lat, lon, height: H.origin + y, level };
}
let lastHudAt = 0;
function updatePositionHud(now) {
  if (now - lastHudAt < 130) return;
  lastHudAt = now;
  updateRouteHud();
  const p = currentCoordinates();
  const out = p.x < D.oldBounds[0] || p.z < D.oldBounds[1] || p.x > D.oldBounds[2] || p.z > D.oldBounds[3];
  const closest = out
    ? [...urbanPlaces, ...EXPANSION.landmarks].reduce(
        (best, row) => (projected(row[1], [p.x, p.z]) < projected(best[1], [p.x, p.z]) ? row : best),
        urbanPlaces[0]
      )
    : null;
  const clinic = santaMonicaSite?.entrance && projected(santaMonicaSite.entrance, [p.x, p.z]) < 56;
  const nextTitle = clinic
    ? 'Centro de Salud Santa Mónica'
    : closest
      ? String(closest[0]).split(' / ')[0]
      : 'Plaza de la Constitución';
  if (hudTitle.textContent !== nextTitle) hudTitle.textContent = nextTitle;
  positionHud.textContent =
    p.lat.toFixed(5) + ' / ' + p.lon.toFixed(5) + ' · ' + p.height.toFixed(1) + ' m · ' + p.level;
}
/* Fictional tuning bay in the playable underground parking. All presets are local to the game. */
const garage=(()=>{
 const key='rivas.v58.garage',id=$('#garage'),panel=$('#garagePanel'),hint=$('#garageHint'),area=$('#garageControls'),view=new T.PerspectiveCamera(54,1,.08,1800);
 const sets={
  motor:{label:'Motor / caja',values:[['Serie',1],['Sport',1.18],['Rally',1.31]]},
  tire:{label:'Neumáticos',values:[['Calle',1],['Adherencia',1.11],['Derrape',.90]]},
  brakes:{label:'Frenos',values:[['Serie',0],['Sport',1],['Pista',2]]},
  spring:{label:'Suspensión',values:[['Serie',[170,23,0]],['Firme',[225,28,-.056]],['Confort',[132,19,.028]]]},
  body:{label:'Pintura',values:[['Original',null],['Rojo clásico',0xb23732],['Azul noche',0x214669],['Verde botella',0x26554a],['Blanco perla',0xe8e5d6],['Amarillo rally',0xf0a322],['Gris grafito',0x404550]]},
  wheel:{label:'Llantas',values:[['Plata',0xafb7ba],['Grafito',0x40484c],['Bronce',0xa9744d]]}
 };
 Object.assign(sets,{
  skirt:{label:'Faldones',values:[['Sin faldones',0],['Sport',1],['Circuito',2]]},
  wing:{label:'Alerón',values:[['De serie',0],['Labio',1],['Ala alta',2]]},
  neon:{label:'Neón inferior',values:[['Apagado',0],['Turquesa',0x2bf7dc],['Ámbar',0xff8c31],['Violeta',0xa960ff],['Rojo',0xff324d]]}
 });
 const aesthetic=new Set(['body','wheel','skirt','wing','neon']),dressCache=new WeakMap();
 function dress(m,f){
  let q=dressCache.get(m);
  if(!q){
   const {width:w,length:l,wheelbase:b,hood,tail}=m.spec;
   const trim=new T.MeshStandardMaterial({color:0x20262d,roughness:.43,metalness:.26});
   const pale=new T.MeshStandardMaterial({color:0x9c9b97,roughness:.43,metalness:.65});
   const skirts=[null,new T.Group(),new T.Group()],wings=[null,new T.Group(),new T.Group()],tubes=new T.Group();
   function part(g,mat,x,y,z,W,H,D,r=0){const p=new T.Mesh(new T.BoxGeometry(W,H,D),mat);p.position.set(x,y,z);p.rotation.x=r;p.castShadow=true;p.receiveShadow=true;g.add(p);return p;}
   for(let v=1;v<3;v++){
    const sk=skirts[v],wing=wings[v],big=v===2;
    const y=hood>1?.37:.16;
    sk.name='Faldones '+v;wing.name='Alerón '+v;
    for(const s of [-1,1]){
     part(sk,trim,s*w*.478,y,.012,big?.171:.109,big?.107:.072,b*.52);
     part(sk,m.body,s*w*.536,y+.029,.012,.025,.023,b*.485);
     if(big)part(sk,trim,s*w*.492,y+.055,-b*.225,.078,.147,.152,-.32);
    }
    part(sk,trim,0,y+.016,-l*.478,w*(big?.897:.83),.049,big?.186:.127);
    const h=tail+(big?.247:.034)+(m.spec.name==='Brava 2.0'&&big?.35:0),z=l*.455;
    if(big){
     for(const s of [-1,1]){
      const pillar=m.spec.name==='Brava 2.0'?.40:.23;
      part(wing,trim,s*w*.283,h-pillar*.49,z-.055,.051,pillar,.145,.27);
      part(wing,pale,s*w*.283,h-pillar+.013,z-.078,.095,.023,.163);
      part(wing,trim,s*w*.451,h,z,.024,.098,.261,.071);
     }
    }
    part(wing,trim,0,h,z,w*(big?.912:.76),big?.049:.044,big?.244:.159,-.118);
    part(wing,m.body,0,h+.014,z+(big?.12:.071),w*(big?.846:.713),.018,.027,-.11);
    sk.userData.cosmetic=wing.userData.cosmetic=true;m.shell.add(sk,wing);
   }
   const wire=new T.MeshBasicMaterial({color:0xffffff});
   for(const s of [-1,1]){const p=part(tubes,wire,s*w*.417,.111,0,.027,.023,b*.54);p.castShadow=false;}
   m.shell.add(tubes);
   const glowMat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{tint:{value:new T.Color()}},vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 tint;varying vec2 p;void main(){vec2 q=abs(p*2.-1.);float a=(1.-smoothstep(.19,1.,q.x))*(1.-smoothstep(.38,1.,q.y));gl_FragColor=vec4(tint,a*.42);}'});
   const glow=new T.Mesh(new T.PlaneGeometry(w*2.08,l*.99),glowMat);glow.rotation.x=-Math.PI*.5;glow.position.y=.044;glow.renderOrder=4;glow.name='Neón inferior';m.group.add(glow);
   q={skirts,wings,tubes,glow,wire};dressCache.set(m,q);
  }
  for(const [list,i] of [[q.skirts,f.skirt],[q.wings,f.wing]])list.forEach((v,j)=>{if(v)v.visible=j===i;});
  m.stockWing?.forEach(part=>{part.visible=f.wing===0;});
  const color=sets.neon.values[f.neon][1];q.glow.visible=q.tubes.visible=!!color;
  if(color){q.glow.material.uniforms.tint.value.setHex(color);q.wire.color.setHex(color);}
 }
 const defaults=()=>Object.fromEntries(Object.keys(sets).map(k=>[k,0]));
 const fleet=Object.fromEntries(Object.keys(playerModelSpecs).map(k=>[k,defaults()]));
 let selected='hatch', page='parts';
 try{
  const p=JSON.parse(localStorage.getItem(key)||'null');
  if(Object.hasOwn(fleet,p?.selected))selected=p.selected;
  if(p){
   for(const [id,c] of Object.entries(fleet))for(const k in sets)if(Number.isInteger(p.fleet?.[id]?.[k])&&sets[k].values[p.fleet[id][k]])c[k]=p.fleet[id][k];
  }else{
   const old=JSON.parse(localStorage.getItem('rivas.v26.garage')||'null');
   if(old)for(const k of ['body','wheel','motor','tire','spring']){
    const i=old[k]+(k==='body'?1:0);if(Number.isInteger(i)&&sets[k].values[i])fleet.hatch[k]=i;
   }
  }
 }catch{}
 const speed=()=>Math.abs(carSpeed),data=k=>sets[k].values[fleet[selected][k]][1];
 const photoLight=new T.PointLight(0xffedcd,12,10,2);photoLight.visible=false;scene.add(photoLight);
 function paint(){
  const m=loadVehicle(selected),tint=data('body')??m.spec.defaultPaint;
  m.body.color.setHex(tint);m.doorPaint.color.setHex(tint);m.rim.color.setHex(data('wheel'));dress(m,fleet[selected]);
  renderer.shadowMap.needsUpdate=true;
 }
 function save(){try{localStorage.setItem(key,JSON.stringify({selected,fleet}));}catch{}}
 function render(){
  const choices=fleet[selected];
  area.replaceChildren();
  const cars=document.createElement('div');cars.className='vehicle-fleet';cars.setAttribute('aria-label','Seleccionar coche');
  for(const [k,s] of Object.entries(playerModelSpecs)){
   const b=document.createElement('button');b.type='button';b.dataset.model=k;
   b.setAttribute('aria-pressed',String(k===selected));
   b.style.setProperty('--swatch','#'+s.defaultPaint.toString(16).padStart(6,'0'));
   const main=document.createElement('strong'),sub=document.createElement('small');main.textContent=s.name;sub.textContent=s.kind.split(' · ')[0];b.append(main,sub);cars.append(b);
   b.onclick=()=>{if(k!==selected){selected=k;paint();clearMotion();save();}render();area.querySelector('[data-model="'+k+'"]')?.focus();};
  }
  area.append(cars);
  const tabs=document.createElement('div');tabs.className='garage-tabs';
  for(const [k,label] of [['parts','Puesta a punto'],['style','Estética']]){
   const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.page=k;
   b.setAttribute('aria-pressed',String(k===page));b.onclick=()=>{page=k;render();area.querySelector('[data-page="'+k+'"]')?.focus();};tabs.append(b);
  }
  area.append(tabs);
  for(const [k,v] of Object.entries(sets)){
   if(aesthetic.has(k)!==(page==='style'))continue;
   const wrap=document.createElement('fieldset'),lb=document.createElement('legend');lb.textContent=v.label;wrap.append(lb);
   v.values.forEach(([label,color],i)=>{
    const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.kind=k;b.dataset.choice=i;
    b.setAttribute('aria-pressed',String(i===choices[k]));
    if(k==='body'||k==='wheel'||k==='neon')b.style.setProperty('--swatch','#'+(color??carModel.spec.defaultPaint).toString(16).padStart(6,'0'));
    b.onclick=()=>{choices[k]=i;paint();save();render();area.querySelector('[data-kind="'+k+'"][data-choice="'+i+'"]')?.focus();};wrap.append(b);
   });
   area.append(wrap);
  }
  const car=playerModelSpecs[selected];
  $('#garageSpecs').textContent=car.kind+' · '+car.tip;
  $('#garageBalance').textContent='Motor '+sets.motor.values[choices.motor][0]+'  /  Frenos '+sets.brakes.values[choices.brakes][0]+'  /  '+sets.tire.values[choices.tire][0]+'  /  '+sets.spring.values[choices.spring][0];
 }
 const station=127,axis=parking.sample(station),Y=parking.floor(station),X=axis.x-axis.dz*3.1,Z=axis.z+axis.dx*3.1;
 function install(){
  const o=new T.Group();o.position.set(X,Y+.016,Z);o.rotation.y=forwardYaw(axis.dx,axis.dz);scene.add(o);
  function box(x,y,z,w,h,d,m){
   const b=new T.Mesh(new T.BoxGeometry(w,h,d),typeof m==='number'?mat(m):m);b.position.set(x,y,z);o.add(b);
  }
  const lamp=new T.MeshStandardMaterial({color:0xe6ffe9,emissive:0x9fe0be,emissiveIntensity:1.55});
  const yellow=0xf5c671,dark=0x20342b;
  box(0,.01,0,3.8,.018,6.35,0x40584b);
  for(const x of [-1.96,1.96])box(x,.025,0,.085,.025,6.5,yellow);
  for(const z of [-3.24,3.24])box(0,.026,z,3.95,.024,.085,yellow);
  box(0,3.03,-2.8,3.83,.24,.18,dark);box(0,2.88,-1.9,3.45,.055,.12,lamp);
  for(const x of [-1.77,1.77])box(x,3.0,0,.11,.08,5.25,lamp);
  const c=document.createElement('canvas');c.width=640;c.height=100;
  const g=c.getContext('2d');g.fillStyle='#153127';g.fillRect(0,0,640,100);g.fillStyle='#ffdc90';g.font='800 44px system-ui';g.textAlign='center';g.fillText('TALLER · RIVAS CENTRO',320,61);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
  const sign=new T.Mesh(new T.PlaneGeometry(3.66,.57),new T.MeshBasicMaterial({map:t,side:T.FrontSide}));
  sign.position.set(0,2.60,-2.66);o.add(sign);
 }
 function near(){return drivingCar&&roadLayer==='parking'&&Math.hypot(carPos.x-X,carPos.z-Z)<4.0;}
 function open(){
  if(!active)return;
  if(!near()){if(roadLayer!=='parking'){const q=parking.sample(0);setGoal([q.x,q.z]);}announce(roadLayer==='parking'?'Taller a '+Math.round(Math.hypot(carPos.x-X,carPos.z-Z))+' m · sigue el rombo del mapa.':'Taller · conduce hasta el parking de Rivas Centro.');return;}
  if(speed()>.6){announce('Para el coche en el cajón para abrir el taller.');return;}
  setMap(false);setAerial(false);keys.clear();clearMotion();panel.showModal();document.body.classList.add('tuning');render();
 }
 function close(){if(panel.open)panel.close();keys.clear();document.body.classList.remove('tuning');}
 panel.addEventListener('close',()=>{keys.clear();document.body.classList.remove('tuning');});
 panel.addEventListener('cancel',e=>{e.preventDefault();close();});
 id.addEventListener('click',open);$('#closeGarage').addEventListener('click',close);
 $('#resetGarage').addEventListener('click',()=>{fleet[selected]=defaults();paint();save();render();});
 let last=null;
 function ui(){
  const n=near(),ready=n&&speed()<=.6;
  if(last!==ready){id.classList.toggle('ready',ready);last=ready;}
  hint.hidden=!ready||panel.open||mapLarge||aerial||cameraMode;photoLight.visible=panel.open;
 }
 function camera(){
  const f=-Math.sin(carYaw),z=-Math.cos(carYaw),side=Math.cos(carYaw),sideZ=-Math.sin(carYaw);
  const W=innerWidth,H=innerHeight,m=W<=550;
  view.setViewOffset(W,H,m?0:Math.round(W*.16),m?Math.round(H*.18):0,W,H);
  const orient=page==='style'?-1:1;
  view.position.set(carPos.x+f*3.75*orient+side*3.05,carPos.y+2.31,carPos.z+z*3.75*orient+sideZ*3.05);
  photoLight.position.set(carPos.x+f*2.28*orient+side*1.25,carPos.y+2.75,carPos.z+z*2.28*orient+sideZ*1.25);
  view.lookAt(carPos.x,carPos.y+.74,carPos.z);return view;
 }
 const tuneCache=new Map();
 function tuning(){
  const c=fleet[selected],hash=[selected,c.motor,c.tire,c.brakes,c.spring].join(':');
  if(tuneCache.has(hash))return tuneCache.get(hash);
  const [spring,damping,drop]=data('spring'),t={model:selected,engine:data('motor'),motor:c.motor,motorName:sets.motor.values[c.motor][0],traction:data('tire'),spring,damping,drop,brakes:c.brakes,suspension:c.spring===1?2:0};
  tuneCache.set(hash,t);return t;
 }
 function marker(g,Xp,Zp){
  if(roadLayer!=='parking')return;
  const x=Xp(X),z=Zp(Z);
  if(x<12||z<12||x>size-12||z>size-12)return;
  g.fillStyle='#ffce7b';g.beginPath();g.moveTo(x,z-8);g.lineTo(x+8,z);g.lineTo(x,z+8);g.lineTo(x-8,z);g.closePath();g.fill();
  g.font='800 16px system-ui';g.fillStyle='#d5f1dc';g.fillText('Taller',x+11,z-8);
 }
 paint();install();
 return {near,ui,open,close,camera,tuning,marker,point:{x:X,z:Z,y:Y,station},get on(){return panel.open;},get setup(){return {model:selected,...fleet[selected]};}};
})();

$('#garageHint').addEventListener('click', () => garage.open());
let tick = 0,
  carAccumulator = 0,
  muted = false;
$('#sound').addEventListener('click', () => {
  muted = !muted;
  RivasAudio.setMuted(muted);
  $('#sound').setAttribute('aria-pressed', String(!muted));
  $('#sound').textContent = muted ? 'SONIDO OFF' : 'SONIDO ON';
  if (!muted) void RivasAudio.unlock();
});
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
      if(!nav)continue;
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
function setSwitchState(el,on){const s=String(on);if(el.getAttribute('aria-pressed')!==s)el.setAttribute('aria-pressed',s);}
function frame(now) {
  if (active) {
    updatePositionHud(now);
    garage.ui();
    if(tick%8===0)grimeyStageUI();
    if(drivingCar){
      setSwitchState($('#carLights'),vehicleFX.status.signal);
      setSwitchState($('#carDoor'),vehicleFX.status.door[0]>.5);
    }
  }
  const dt = Math.max(0, Math.min(0.1, (now - row) / 1000));
  row = now;
  RivasPad.update(active && !garage.on && !commerce.isOpen && !mapLarge && !aerial && !cameraMode);
  if (
    active &&
    !garage.on &&
    !commerce.isOpen &&
    !mapLarge &&
    !aerial &&
    !cameraMode &&
    !RivasInterior.active &&
    drivingCar
  ) {
    carAccumulator = Math.min(0.1, carAccumulator + dt);
    while (carAccumulator >= 1 / 120) {
      carStep(1 / 120);
      carAccumulator -= 1 / 120;
    }
  } else {carAccumulator = 0;vehicleFX.tick(dt);}
  if (
    active &&
    !garage.on &&
    !commerce.isOpen &&
    !mapLarge &&
    !aerial &&
    !cameraMode &&
    !RivasInterior.active &&
    !drivingCar
  ) {
    stepFoot(dt);
  } else if(drivingCar||RivasInterior.active) {
    if(footJump.airborne)footJump.reset();
  }
  if (cameraMode) photoStep(dt);
  else if (RivasInterior.active) RivasInterior.move(dt);
  if (tick % 8 === 0) RivasInterior.updateNear();
  RivasAudio.update({
    dt,
    driving: drivingCar && active && !mapLarge && !aerial && !cameraMode && !RivasInterior.active,
    speed: carSpeed,
    gear: physics.gear,
    rpm: physics.rpm,
    throttle: drivingInputs().throttle,
    slip: slipMps,
    insideTunnel:
      (!!carTrack && atRoute(carTrack.r, carTrack.s).covered) ||
      (roadLayer === puebloLevels.id &&
        atRoute(puebloLevels.r, nearestRoute(puebloLevels.r, carPos.x, carPos.z).s).covered),
    surface: lastSurface,
    hand: drivingInputs().hand,
  });
  if (!drivingCar) cam.rotation.set(pitch, yaw, 0, 'YXZ');
  if (aerial) {
    const district =
      typeof facility === 'string' && facility.startsWith('urban')
        ? urbanPlaces[Number(facility.slice(5))]?.[1]
        : null;
    const west =
      facility === 'piruli' ||
      facility === 'westLoop' ||
      facility === 'piruliWalk' ||
      carTrack ||
      roadLayer === 'bridge';
    if (west) {
      fly.position.set(-490, 68, 470);
      fly.lookAt(-221, 8, 66);
    } else if (facility === 'h2o' || (playerXZ()[0] > 1500 && playerXZ()[1] > 1710)) {
      fly.position.set(1566, 152, 1767);
      fly.lookAt(1745, -34, 1978);
    } else if (district) {
      const [x, z] = district,
        y = heightAt(x, z);
      fly.position.set(x - 104, y + 107, z + 125);
      fly.lookAt(x, y + 3, z);
    } else if (facility === 'futura' || facility === 'futuraLift') {
      fly.position.set(1764, 110, 1349);
      fly.lookAt(1915, -21, 1507);
    } else if (facility === 'metro') {
      fly.position.set(89, 210, -1140);
      fly.lookAt(-29, heightAt(-29, -1300), -1300);
    } else {
      fly.position.set(145, 285, 240);
      fly.lookAt(-12, heightAt(-12, -12), -12);
    }
  }
  scene.fog.density = aerial ? (night ? 0.0013 : mode===3?.00112:.00076) : night ? 0.0023 : mode===3?.00173:.0015;
  const insideNow = RivasInterior.active;
  const view = garage.on
    ? garage.camera()
    : cameraMode
      ? photo
      : insideNow
        ? RivasInterior.cam
        : aerial
          ? fly
          : cam;
  const shadowX = Math.round((aerial || cameraMode ? view.position.x : playerXZ()[0]) / 340) * 340;
  const shadowZ = Math.round((aerial || cameraMode ? view.position.z : playerXZ()[1]) / 340) * 340;
  if (!insideNow && (shadowX !== sun.target.position.x || shadowZ !== sun.target.position.z)) {
    const y = heightAt(shadowX, shadowZ);
    sun.target.position.set(shadowX, y, shadowZ);
    const v = lightModes[mode].pos;
    sun.position.set(shadowX + v[0], y + v[1], shadowZ + v[2]);
    renderer.shadowMap.needsUpdate = true;
  }
  const animateWater =
    !insideNow &&
    southLandmarks &&
    !mapLarge &&
    view.position.distanceToSquared(southLandmarks.waterCenter) < 470 * 470;
  const actor = drivingCar ? carPos : { x: cam.position.x, y: cam.position.y - 1.72, z: cam.position.z };
  const trafficMoves =
    !insideNow && AmbientTraffic.update(dt, view, actor, { live: active && !mapLarge && !cameraMode, night });
  const pedestriansMove = !insideNow && coreStreet.plazaPaving?.tickPedestrians(active && !mapLarge ? dt : 0, view.position);
  const trainMoves = !insideNow && metroSurface?.update(active && !mapLarge ? dt : 0, view.position);
  const fx = vehicleFX.status;
  const stamp = [
    RivasInterior.serial,
    grimeyYard?.event,
    animateWater || trafficMoves || trainMoves || pedestriansMove ? (now / 32) | 0 : 0,
    view.position.x,
    view.position.y,
    view.position.z,
    view.rotation.x,
    view.rotation.y,
    view.rotation.z,
    mode,
    drivingCar,
    carPos.x,
    carPos.z,
    carYaw,
    chassisPitch,
    chassisRoll,
    fx.signal,fx.braking,...fx.door,fx.live?(now/24)|0:-1,
  ].join('/');
  if (stamp !== renderKey || (!insideNow && renderer.shadowMap.needsUpdate)) {
    renderKey = stamp;
    if (insideNow) renderer.render(RivasInterior.root, view);
    else {
      sky.position.copy(view.position);
      if (animateWater) southLandmarks.renderWater(view, now);
      renderer.render(scene, view);
    }
  }
  if (tick++ % 5 === 0) {
    minimap();
    pinLabels();
  }
  requestAnimationFrame(frame);
}
for (const [id, p, U, V, ident] of [
  ['pk19Madrid', [2048.55, 2975.9], [1975.22, 2899.44], [2078.39, 3007.02], 'puebloDesdeMadrid'],
  ['pk19Valencia', [2421.08, 3335.91], [2530.9, 3449.44], [2391.88, 3305.69], 'puebloDesdeValencia'],
]) {
  const button = document.querySelector('#' + id);
  if (!button) continue;
  button.addEventListener('click', () => {
    if (!active) return;
    const dx = V[0] - U[0],
      dz = V[1] - U[1],
      t = clampN(((p[0] - U[0]) * dx + (p[1] - U[1]) * dz) / (dx * dx + dz * dz), 0, 1);
    const approach = [U[0] + t * dx, U[1] + t * dz];
    if (!god) {
      setGoal(approach);
      return;
    }
    unlock();
    keys.clear();
    RivasInterior.flush();
    setAerial(false);
    setMap(false);
    carTrack = null;
    riding(approach, forwardYaw(dx, dz));
    roadLayer = 'ground';
    walkLayer = 'ground';
    facility = ident;
    announce('A-3 · sigue el desvío de la salida 19 hacia Rivas Este');
  });
}
$('#cristoEntrance').addEventListener('click', () => {
  if (!active) return;
  const start = outerBridges.cristoStart;
  if (!start) return;
  if (!god) {
    setGoal(start);
    return;
  }
  unlock();
  keys.clear();
  RivasInterior.flush();
  setAerial(false);
  setMap(false);
  carTrack = null;
  riding(start, outerBridges.cristoYaw);
  roadLayer = 'ground';
  walkLayer = 'ground';
  facility = 'cristoEntrance';
  announce('M-823 · sigue hacia Paseo de las Provincias');
});
for (const [i, id] of ['pk17Madrid', 'pk17Valencia'].entries())
  $('#' + id).addEventListener('click', () => {
    if (!active) return;
    const start = entry17.starts[i];
    if (!start) return;
    if (!god) {
      setGoal(start.point);
      return;
    }
    unlock();
    keys.clear();
    RivasInterior.flush();
    setAerial(false);
    setMap(false);
    carTrack = null;
    riding(start.point, start.yaw);
    roadLayer = 'ground';
    walkLayer = 'ground';
    facility = id;
    announce(start.title + ' · toma el desvío de Futura');
  });
  if (mobileEdition) {
/* Compact HUD for the dedicated mobile build. Reuses all original buttons and handlers. */
if(touch){
 const hud=$('#hud'),bar=$('.viewbar'),pad=$('.pad'),car=$('#carToggle');
 const make=(tag,cls,label='')=>{const el=document.createElement(tag);if(cls)el.className=cls;if(label)el.textContent=label;return el;};
 const btn=(cls,label)=>{const b=make('button',cls,label);b.type='button';return b;};
 const quick=make('div','mobile-quick'),toggle=btn('mobile-menu-toggle','☰ Menú');
 toggle.setAttribute('aria-controls','mobileMenu');toggle.setAttribute('aria-expanded','false');
 quick.append(car,toggle);hud.append(quick);
 const overlay=make('section','mobile-menu');overlay.id='mobileMenu';overlay.hidden=true;
 overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-labelledby','mobileMenuTitle');
 const panel=make('div','mobile-menu-panel'),head=make('header','mobile-menu-head'),name=make('h2','','Rivas City'),close=btn('mobile-menu-close','Cerrar ×');
 name.id='mobileMenuTitle';head.append(name,close);panel.append(head);overlay.append(panel);hud.append(overlay);
 const scroll=make('div','mobile-menu-scroll');
 const tabs=make('div','mobile-menu-tabs'),actions=btn('','Opciones'),mapTab=btn('','Mapa');
 tabs.append(actions,mapTab);panel.append(tabs,scroll);
 const mapBox=$('.map'),mapSlot=make('div','mobile-map-slot');
 const credits=$('.credits'),position=$('#positionHud');
 mapSlot.append(mapBox);scroll.append(position,bar,mapSlot,credits);
 const sections=[
  ['Desplazarse',['routeBambu','urbanJump','cristoEntrance','westLoop','pk17Madrid','pk17Valencia','pk19Madrid','pk19Valencia','lower','bridge','bridgeNorth']],
  ['Rivas Centro',['mallNorth','mallDoor','lorcaFacade','hallWalk','northStairs','bambuDoor','rcParking']],
  ['Metro',['metro','metroPueblo','futura','viaductFutura','futuraLift']],
  ['Explorar',['grimeyVisit','commerce','facadeTour','portals','bellavista','bellaBridge','piruli','piruliWalk','h2o','santaMonica','school','sports','eco']],
  ['Ajustes',['lighting','quality','sound','traffic','carMode','garage','photoBtn','aerial','citywide']]
 ];
 for(const [label,ids] of sections){
  const detail=make('details','mobile-group'),summary=make('summary','',label),grid=make('div','mobile-grid');
  for(const id of ids){const el=$('#'+id);if(el)grid.append(el);}
  detail.append(summary,grid);bar.append(detail);
 }
 const rest=Array.from(bar.children).filter(el=>el.tagName==='BUTTON'&&el.id!=='moreControls');
 if(rest.length){const other=make('details','mobile-group');other.append(make('summary','','Más opciones'),...rest);bar.append(other);}
 bar.querySelector('details').open=true;
 const resetBtn=btn('mobile-reset','Volver a la plaza');bar.append(resetBtn);
 const left=make('div','mobile-steering'),right=make('div','mobile-pedals');
 left.append(pad.querySelector('[data-key="KeyA"]'),pad.querySelector('[data-key="KeyD"]'));
 const up=pad.querySelector('[data-key="KeyW"]'),down=pad.querySelector('[data-key="KeyS"]'),brake=$('#brake');
 right.append(brake,down,up);pad.append(left,right);
 pad.querySelector('[data-key="reset"]').hidden=true;
 // Surface labels stay accessible in both orientations and switch between walking/driving.
 const labels=[[left.children[0],'Ir a la izquierda','Girar a la izquierda'],[left.children[1],'Ir a la derecha','Girar a la derecha'],[up,'Avanzar','Acelerar'],[down,'Retroceder','Frenar o marcha atrás']];
 const syncPad=()=>{
  const moving=drivingCar&&!cameraMode;
  for(const [el,walk,drive] of labels)el.setAttribute('aria-label',moving?drive:walk);
  up.textContent=moving?'GAS':'▲';down.textContent=moving?'REV':'▼';brake.textContent='✦';
 };
 new MutationObserver(syncPad).observe(document.body,{attributes:true,attributeFilter:['class']});
 syncPad();
 function group(which){
  const isMap=which==='map';
  actions.setAttribute('aria-pressed',String(!isMap));mapTab.setAttribute('aria-pressed',String(isMap));
  bar.hidden=isMap;mapSlot.hidden=!isMap;
  if(!isMap&&mapLarge)setMap(false);
  scroll.scrollTop=0;
 }
 function show(on,part){
  if(on){keys.clear();unlock();group(part||'actions');}
  else {if(mapLarge)setMap(false);keys.clear();}
  overlay.hidden=!on;toggle.setAttribute('aria-expanded',String(on));
  document.body.classList.toggle('mobile-menu-open',on);
  (on?close:toggle).focus({preventScroll:true});
 }
 toggle.addEventListener('click',()=>show(overlay.hidden));
 close.addEventListener('click',()=>show(false));
 overlay.addEventListener('click',e=>{if(e.target===overlay)show(false);});
 overlay.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();show(false);}
  if(e.key==='Tab'){
   const f=[...overlay.querySelectorAll('button:not(:disabled),summary,a[href],canvas[tabindex]')].filter(el=>el.getClientRects().length);
   if(f.length&&(e.shiftKey?document.activeElement===f[0]:document.activeElement===f.at(-1))){e.preventDefault();(e.shiftKey?f.at(-1):f[0]).focus();}
  }
 });
 actions.addEventListener('click',()=>group('actions'));mapTab.addEventListener('click',()=>group('map'));
 bar.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b||b.id==='moreControls')return;
  if(b.id==='citywide'){group('map');return;}
  if(['lighting','quality','sound','traffic','carMode'].includes(b.id))return;
  show(false);
 });
 resetBtn.addEventListener('click',()=>{reset();facility=null;clearGoal();jump=null;setMap(false);setAerial(false);});
 $('#map').addEventListener('click',()=>{if(!navMode&&god&&jump&&performance.now()-jump.at<200)show(false);});
 document.body.classList.add('mobile-edition');
}

}
  window.rivasPk19Audit = () => puebloLevels.audit;
  window.rivasStatus = (probe = null) => ({
    coordinates: currentCoordinates(),
    heading: yaw,
    controller: { axes: {...RivasPad.input}, vehicleInput: drivingInputs() },
    roundabouts: cityRoundabouts.count,
    roads3d: urbanRoads,
    outerBridge: outerBridges.stats,
    entry17: entry17.stats,
    futuraViaduct: {
      seen: true,
      id: futuraViaduct.id,
      length: futuraViaduct.r.end - futuraViaduct.r.start,
      width: futuraViaduct.r.width,
    },
    santaMonica: santaMonicaSite,
    expansion: {
      buildings: expansionBuildings,
      terrainTiles: expandedTerrainTiles,
      extent: D.bounds,
      miguelRios: miguelRiosSite,
    },
    espiralIsland: piruliIsland ?? null,
    metroSurface: metroSurface?.stat(),
    mallPatio: mallPatioMesh,
    urbanSurfaces: {
      ...urbanCover,
      curbs: curbGrid.lists.length,
      mapped: curbGrid.explicit,
      inferred: curbGrid.derived,
      lowered: curbGrid.lowered,
    },
    garage: {
      open: garage.on,
      near: garage.near(),
      point: garage.point,
      setup: garage.setup,
      tuning: garage.tuning(),
    },
    municipalityOverview: cityMap.active,
    collision: { ...collisionAudit },
    terrainTiles,
    parkingLength: parkingMesh?.length ?? 0,
    bellavistaTrees: bellavistaSite?.treeCount ?? 0,
    bellavista: !!bellavistaSite,
    highwayPaint,
    rails: {
      shifted: railAudit.shifted,
      skipped: railAudit.skipped,
      kept: railAudit.kept,
      generated: railAudit.generated,
    },
    westPlants: oesteDetalles?.plants || 0,
    mcStreet: !!mcStreet,
    oeste: oeste?.ways || 0,
    piruliLandmark: !!piruliLandmark,
    commerceCount: commerce.count,
    gradeTiles,
    sportGrades: sportGrades.length,
    cerroSports,
    pilar: !!pilarBardem,
    school: !!schoolSite,
    storefronts: Object.keys(signedStores).length,
    motorways: D.motorways?.length || 0,
    performanceMode,
    eco: !!ecoSite,
    ecoPond: ecoSite?.lagoon.length ?? 0,
    coreRoads: D.coreRoadSurvey?.roads.length || 0,
    coreStreet,
    coreTrees: { count: coreTrees.count, estimates: coreTrees.estimates, styles: coreTrees.styles },
    roofTiers: Object.keys(D.roofTiers || {}).length,
    coreFloors: Object.values(D.coreFacade).filter((r) => r[0]).length,
    interior: RivasInterior.name,
    doorNear: RivasInterior.near,
    indoorPos: RivasInterior.active ? RivasInterior.cam.position.toArray() : null,
    photoMode: cameraMode,
    focal: lenses[cameraLens],
    traffic: AmbientTraffic.status(),
    map: {
      center: [mapView.x, mapView.z],
      scale: mapView.scale,
      size,
      goal: destination,
      route: solution?.kind || null,
      routeMeters: solution?.distance || null,
    },
    lorca: localLorca,
    probeWalkable: probe ? clear(...probe) : null,
    active,
    god,
    mapLarge,
    aerial,
    night,
    ortho: showOrtho,
    orthoReady,
    height: heightAt(cam.position.x, cam.position.z),
    elevation: H.origin + heightAt(cam.position.x, cam.position.z),
    reliefRange: H.rangeM,
    pos: cam.position.toArray(),
    spawn: [...spawn],
    clearAtSpawn: clear(...spawn),
    facadeCount: D.b.filter((a) => a[4] && a[4] !== 'canopy').length,
    facility,
    driving: drivingCar,
    carPos: carPos.toArray(),
    carYaw,
    slip: slipMps,
    physics: {
      mode: carMode,
      gear: physics.gear + 1,
      motor: garage.tuning().motorName,
      steer: physics.steer,
      slipR: physics.slipR,
      yawRate: physics.yawRate,
      grip: physics.grip,
      surface: lastSurface,
      suspension: wheels.map((w) => w.userData.y - w.userData.base),
      model: carModelId,
      chase:driveViews[vehicleView].name,
      cameraPosition:cam.position.toArray(),
      lightMode:lightModes[mode].label,
      airborne:carAir?{verticalSpeed:carAir.vy,time:carAir.time,height:carPos.y-carAir.ground}:null,
      effects: vehicleFX.status,
    },
    roadLayer,
    walkLayer,
    walkingAir:{active:footJump.airborne,vy:footJump.vertical,impact:footJump.impact},
    speed: carSpeed,
    tunnel: carTrack ? { distance: carTrack.s, covered: atRoute(carTrack.r, carTrack.s).covered } : null,
    grimey:grimeyYard?{rear:grimeyYard.rear,hoop:grimeyYard.hoop,mural:grimeyYard.mural,stageAvailable:grimeyYard.eventAvailable,stage:grimeyYard.event}:null,
    buildingCount: D.b.length,
    ways: D.r.length,
    labels: D.poi.length,
  });
  requestAnimationFrame(frame);
})();

};

async function readDataset(name) {
  const response = await fetch(new URL(`./datos/${name}.json`, document.baseURI));
  if (!response.ok) throw new Error(`No se pudo cargar ${name} (HTTP ${response.status})`);
  return response.json();
}

(async () => {
  const button = document.querySelector('#enter');
  button.disabled = true;
  try {
    let commerce;
    [D, RELIEF, CITYWIDE, URBAN_COVER, EXPANSION, ELEVATION, TRAFFIC, commerce] =
      await Promise.all(['sector', 'relief', 'citywide', 'urban_cover', 'expansion',
        'elevation', 'traffic', 'mapped_shops'].map(readDataset));

    ORTHO = './media/' + (mobileEdition ? 'pnoa-mobile.jpg' : 'pnoa.jpg');
    D.oldBounds = [...D.bounds];
    D.bounds = EXPANSION.bounds;
    D.r.push(...EXPANSION.r);
    button.disabled = false;
    loadGame(commerce);
  } catch (error) {
    button.disabled = true;
    document.querySelector('#help').textContent =
      'No se pudo cargar el mapa. Recarga la página o prueba en un navegador con WebGL.';
    console.error(error);
  }
})();
