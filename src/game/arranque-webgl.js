(() => {
  'use strict';
  const extraGroundObstacles = [];
  const $ = (s) => document.querySelector(s),
    touch = matchMedia('(pointer:coarse)').matches;
  if (touch) document.body.classList.add('touch');
  /*AUDIO*/
  /*WAYPOINTS*/
  const T = THREE,
    canvas = $('#view'),
    ctxMap = $('#map').getContext('2d');
  let renderer,
    performanceMode = touch;
  try {
    renderer = new T.WebGLRenderer({ canvas, antialias: !touch, powerPreference: 'high-performance' });
  } catch (e) {
    $('#help').textContent =
      'Este navegador no permite WebGL. Abre el archivo en Brave o Chrome en el ordenador.';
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
