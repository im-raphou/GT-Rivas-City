return (async () => {
  'use strict';
  const extraGroundObstacles = [];
  const $ = (s) => document.querySelector(s),
    touch = matchMedia('(pointer:coarse)').matches;
  const mobileLite = document.documentElement.dataset.edicion === 'movil';
  const mobileStream=mobileLite&&globalThis.__RIVAS_BUILDING_MANIFEST__?.schema==='BLD1';
  const mobileRoadBake=mobileLite&&globalThis.__RIVAS_ROAD_MANIFEST__?.schema==='URB2';
  const collectSamples395=!mobileStream||globalThis.__RIVAS_QA===true||globalThis.__RIVAS_SAMPLES_BASELINE395__===true;
  const sampleAudit395={};const auditSamples395=globalThis.__RIVAS_SAMPLES_PROOF395__===true;function skippedSample395(key){if(auditSamples395)sampleAudit395[key]=(sampleAudit395[key]||0)+1;}

  // Small, render-only cache payloads can overlap world construction. Never
  // wait for a late network request: use the original deterministic survey.
  const crossPrefetch393=(()=>{
   const descriptors={"cross336":{"file":"cross393-cross336-3cc9292f87f9.bin","bytes":367601,"packedSha":"3cc9292f87f98462de2ca7e78c0ccfa0a44975fa5f6eb2255ba2783efc6dee23"},"cross340":{"file":"cross393-cross340-385b19c07601.bin","bytes":195970,"packedSha":"385b19c07601202f6481c8ebfaa00993e7e225ccc22d50dfed7a8ef9edfd74f8"}},entries=new Map(),audit={started:[],ready:[],missed:[],taken:[],failed:[]};let fired=false;
   function start(){if(fired||!mobileStream||globalThis.__RIVAS_QA===true||globalThis.__RIVAS_CROSS_BASELINE392__===true)return;fired=true;
    for(const [key,row] of Object.entries(descriptors)){const ctrl=new AbortController(),entry={ctrl,bytes:null,needed:true};entries.set(key,entry);audit.started.push({key,at:performance.now()});
     void fetch(new URL('assets/cross/'+row.file,document.baseURI),{credentials:'same-origin',priority:'low',signal:ctrl.signal}).then(response=>{if(!response.ok)throw Error('HTTP '+response.status);return response.arrayBuffer();}).then(bytes=>{if(!entry.needed)return;if(bytes.byteLength!==row.bytes)throw Error('Longitud de cruce precargado');entry.bytes=bytes;audit.ready.push({key,at:performance.now()});}).catch(e=>{if(entry.needed&&!ctrl.signal.aborted)audit.failed.push({key,error:String(e)});});
    }
   }
   function take(key){if(!Object.hasOwn(descriptors,key))return null;const entry=entries.get(key);if(!entry)return null;entry.needed=false;entries.delete(key);if(entry.bytes){const bytes=entry.bytes;entry.bytes=null;audit.taken.push({key,at:performance.now()});return bytes;}entry.ctrl.abort();audit.missed.push({key,at:performance.now()});return null;}
   return {start,take,audit};
  })();

  /* Staged visual admission: render the local street first, then fill the
   * surrounding neighbourhood. Physics and source mapping are always full. */
  const mobileEconomy403=mobileStream&&globalThis.__RIVAS_QA!==true&&new URLSearchParams(location.search).get('modo')==='ligero';
  const bootFarRadius403=far=>mobileEconomy403?Math.min(far,350):far;
  if(mobileEconomy403){const label=document.querySelector('#start .eyebrow');if(label)label.textContent+=' · MODO LIGERO';}
  const mobileBootStream383=mobileStream&&globalThis.__RIVAS_QA!==true&&globalThis.__RIVAS_BOOT_RADIUS_BASELINE383__!==true;
  let bootRadius383=mobileBootStream383?200:Infinity,bootRadiusStamp383=0;
  const bootStreamState383={enabled:mobileBootStream383,economy:mobileEconomy403,stage:mobileBootStream383?'critical':'full',stageAt:null,readySnapshot:null};
  const bootNearRadius383=near=>Math.min(near,bootRadius383);
/* Select the exact same near/hysteresis sector candidates without creating a
 * temporary object or evaluating hypot for rows already outside either axis.
 * Modes: 0 numeric row, 1 string tile, 2 core terrain, 3 preferred near green,
 * 4 road chunks (boot chunks already materialized). */
function sectorSelection586(rows,x,z,live,near,far,mode=0){
 const nearBase=bootNearRadius383(near),farBase=bootFarRadius403(far),greenNear=mode===3,list=[];
 for(const r of rows){
  if(mode===4&&r.boot)continue;
  const id=mode===2?r.d.id:mode===1?r.key:r.i;
  const n=greenNear?bootNearRadius383(r.near401??near):nearBase;
  const f=greenNear?bootFarRadius403(r.near401?600:far):farBase;
  let dx,dz;
  if(mode===2){const b=r.d;dx=Math.max(b.x0-x,0,x-b.x0-b.ww);dz=Math.max(b.z0-z,0,z-b.z0-b.hh);}
  else{const b=r.bounds;dx=Math.max(b[0]-x,0,x-b[3]);dz=Math.max(b[2]-z,0,z-b[5]);}
  if((dx>=n||dz>=n)&&(dx>=f||dz>=f||!live.has(id)))continue;
  const d=Math.hypot(dx,dz),isNear=d<n;
  if(isNear||live.has(id)&&d<f){
   if(mode===4)list.push({c:r,d});
   else list.push(greenNear?{r,d,isNear}:{r,d});
  }
 }
 if(mode===3)return list.sort((a,b)=>Number(b.isNear)-Number(a.isNear)||a.d-b.d||a.r.i-b.r.i);
 if(mode===2)return list.sort((a,b)=>a.d-b.d||a.r.d.id-b.r.d.id);
 if(mode===1)return list.sort((a,b)=>a.d-b.d||a.r.key.localeCompare(b.r.key));
 if(mode===4)return list.sort((a,b)=>a.d-b.d||a.c.i-b.c.i);
 return list.sort((a,b)=>a.d-b.d||a.r.i-b.r.i);
}

  function advanceMobileRadius383(){
   if(!mobileBootStream383||bootStreamState383.stage==='full'||bootStreamState383.stage==='economy')return;
   const now=performance.now();if(bootStreamState383.stageAt===null){bootStreamState383.stageAt=now;return;}
   const q=sectorGate365.stats();if(q.active||q.pending)return;
   if(mobileEconomy403&&bootStreamState383.stage==='critical'&&now-bootStreamState383.stageAt>=1600){bootRadius383=250;bootStreamState383.stage='economy';bootStreamState383.stageAt=now;bootRadiusStamp383++;performance.mark('rivas-stream-economy403');return;}
   if(bootStreamState383.stage==='critical'&&now-bootStreamState383.stageAt>=1600){bootRadius383=350;bootStreamState383.stage='middle';bootStreamState383.stageAt=now;bootRadiusStamp383++;performance.mark('rivas-stream-middle383');}
   else if(bootStreamState383.stage==='middle'&&now-bootStreamState383.stageAt>=1400){bootRadius383=Infinity;bootStreamState383.stage='full';bootStreamState383.stageAt=now;bootRadiusStamp383++;performance.mark('rivas-stream-full383');}
  }

  let streamedExpansionMaterials=null;
/* One bounded admission queue for every hosted sector loader. Limits concurrent
 * download/inflate/allocate work across asset kinds, rather than per subsystem. */
/*SECTOR_CODEC539*/
const sectorGate365=(()=>{let active=0,peak=0,seq=0;const limit=3,queue=[];
 const aborted=()=>new DOMException('Sector request cancelled','AbortError');
 function pump(){queue.sort((a,b)=>a.priority-b.priority||a.seq-b.seq);while(active<limit&&queue.length){const q=queue.shift();q.signal?.removeEventListener('abort',q.abort);if(q.signal?.aborted){q.reject(aborted());continue;}active++;peak=Math.max(peak,active);q.resolve(()=>{active--;pump();});}}
 function acquire(priority,signal){return new Promise((resolve,reject)=>{if(signal?.aborted){reject(aborted());return;}const q={priority,seq:seq++,signal,resolve,reject,abort:null};q.abort=()=>{const i=queue.indexOf(q);if(i>=0){queue.splice(i,1);reject(aborted());pump();}};signal?.addEventListener('abort',q.abort,{once:true});queue.push(q);pump();});}
 return {async run(priority,signal,task){const release=await acquire(priority,signal);try{if(signal?.aborted)throw aborted();return await task();}finally{release();}},stats:()=>({active,pending:queue.length,peak,limit})};
})();

  class DiscardBuildingBuffer{constructor(){this.length=0;}push(){return 0;}}

  const liteYield = async (label) => {
    if (!mobileLite) return;
    if (label) bootStage(label);
    // Let UI and browser housekeeping run between large construction stages.
    await new Promise(resolve=>setTimeout(resolve,0));
  };
  class LiteFloatChunks {
    constructor(){this.chunks=[];this.length=0;this.blockSize=8192;}
    push(...values){for(let i=0;i<values.length;i++){const j=this.length++,k=j%this.blockSize;if(k===0)this.chunks.push(new Float32Array(this.blockSize));this.chunks[this.chunks.length-1][k]=values[i];}return this.length;}
    take(){const out=new Float32Array(this.length);let at=0;for(const chunk of this.chunks){const n=Math.min(chunk.length,out.length-at);out.set(chunk.subarray(0,n),at);at+=n;}this.chunks.length=0;return out;}
  }
  const meshWriteArray=()=>mobileLite?new LiteFloatChunks():[];
  const buildingWriteArray=()=>mobileStream?new DiscardBuildingBuffer():meshWriteArray();
  const consumeFloat32=src=>src instanceof LiteFloatChunks?src.take():new Float32Array(src);
  const positionAttribute=src=>mobileLite?new T.BufferAttribute(consumeFloat32(src),3):new T.Float32BufferAttribute(src,3);
  if (touch) document.body.classList.add('touch');
  /*AUDIO*/
  /*WAYPOINTS*/
  const T = THREE,
    canvas = $('#view'),
    ctxMap = $('#map').getContext('2d');
/* Exact opaque grayscale masks baked offline at original resolutions. Their
 * shader uses only red; upload R8 rather than four identical color channels.
 * Rows are flipped offline to match the CanvasTexture WebGL upload. */
const bakedMask364=mobileLite&&mobileStream&&globalThis.__RIVAS_MASK_MANIFEST__?.schema==='MASK1'&&globalThis.__RIVAS_QA!==true;
let maskRaw364=null,maskMeta364=null;
if(bakedMask364){
 const m=globalThis.__RIVAS_MASK_MANIFEST__;if(!/^masks-[a-f0-9]{12}\.bin$/.test(m.filename)||m.raw>16*1024*1024||m.rows.length!==6)throw Error('Índice de máscaras incompatible');
 bootStage('Cargando máscaras de terreno…');const response=await fetch(new URL('assets/masks/'+m.filename,document.baseURI),{credentials:'same-origin'});if(!response.ok)throw Error('Máscaras HTTP '+response.status);const bytes=await response.arrayBuffer();if(bytes.byteLength!==m.bytes)throw Error('Tamaño de máscaras incompatible');
 maskRaw364=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',maskRaw364))).map(v=>v.toString(16).padStart(2,'0')).join('');if(maskRaw364.byteLength!==m.raw||sha!==m.sha)throw Error('Integridad de máscaras incompatible');maskMeta364=new Map(m.rows.map(r=>[r.name,r]));
}
function textureMask364(name){const r=maskMeta364.get(name);if(!r||!Number.isInteger(r.w)||!Number.isInteger(r.h)||r.w<1||r.h<1||r.bytes!==r.w*r.h||r.offset+r.bytes>maskRaw364.byteLength||r.flip!==true)throw Error('Máscara inválida '+name);const t=new T.DataTexture(new Uint8Array(maskRaw364,r.offset,r.bytes),r.w,r.h,T.RedFormat,T.UnsignedByteType);t.colorSpace=T.NoColorSpace;t.flipY=false;t.unpackAlignment=1;t.generateMipmaps=r.mip;t.minFilter=r.min;t.magFilter=r.mag;t.needsUpdate=true;return t;}

  let renderer,
    performanceMode = touch || mobileLite;
  try {
    renderer = new T.WebGLRenderer({ canvas, antialias: !touch, powerPreference: 'high-performance' });
  } catch (e) {
    $('#help').textContent =
      'Este navegador no permite WebGL. Abre el archivo en Brave o Chrome en el ordenador.';
    $('#enter').disabled = true;
    return;
  }
  if(mobileLite&&typeof bootPhase364==='function'){
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();bootPhase364('context','El navegador ha perdido los recursos gráficos.');});
  canvas.addEventListener('webglcontextrestored',()=>bootPhase364('first','Restaurando gráficos'));
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, performanceMode ? (mobileLite ? (mobileEconomy403?.55:.65) : .86) : 1.4));
  renderer.setClearColor(0xa6c0cb);
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.03;
  renderer.shadowMap.enabled = !mobileLite;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  const scene = new T.Scene();
  scene.fog = new T.FogExp2(0xb6c4cd, 0.0021);
  const cam = new T.PerspectiveCamera(68, 1, 0.1, mobileLite?750:1800);
  const fly = new T.PerspectiveCamera(44, 1, 1, mobileLite?1100:2100);
  const sky = new T.Mesh(
    new T.SphereGeometry(mobileLite?650:1600, 20, 12),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,depthTest:!mobileLite,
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
  if(mobileLite)sky.renderOrder=-1000;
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
