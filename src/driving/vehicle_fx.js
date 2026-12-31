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
 let requested=null,door=[0,0],target=[0,0],model=null,signal=false,emitting=0,beacon=false,beaconTime=0,beaconMaterials=null,beaconSource=null;let utilityTarget=false,utilityProgress=0,utilityYaw=0,utilityYawTarget=0,utilitySpin=1,utilityRig=null,utilityGroups=[],utilityPanel=null,utilityAdjust=null,utilityUI=[],utilityReadout=null;const utilityQ=new T.Quaternion(),utilityYQ=new T.Quaternion(),utilityY=new T.Vector3(0,1,0),utilityX=new T.Vector3(1,0,0);
 const utilityLabels={support:'Estabilizadores',lift:'Elevación de escalera',extend:'Extensión telescópica',mast:'Mástil',carriage:'Horquillas',bed:'Plataforma / caja',crane:'Brazo de grúa',chute:'Canaleta',roof:'Techo desplegable',slideDoor:'Puerta corredera',leftDoor:'Puerta trasera izquierda',rightDoor:'Puerta trasera derecha',shutter:'Persiana',bin:'Elevador de contenedor',tail:'Plataforma elevadora',tailHeight:'Altura de plataforma',busDoor:'Puertas de acceso del autobús',busRearDoor:'Puerta trasera del autobús',towSlide:'Desplazamiento de plataforma',serviceAwning:'Toldo lateral',serviceCounter:'Mostrador abatible'};
 function utilityKey(p){const n=p.name;
  if(n.includes('Outrigger'))return 'support';if(n.includes('Ladder_Base'))return 'lift';if(n.includes('Ladder_Middle')||n.includes('Ladder_Fly'))return 'extend';
  if(n.includes('Mast_Inner'))return 'mast';if(n.includes('Carriage'))return 'carriage';if(n.includes('Bed'))return 'bed';if(n.includes('CraneArm'))return 'crane';if(n.includes('Chute'))return 'chute';if(n.includes('PopRoof'))return 'roof';if(n.includes('SlideDoor'))return 'slideDoor';if(n.includes('RearDoorLeft'))return 'leftDoor';if(n.includes('RearDoorRight'))return 'rightDoor';if(n.includes('RollerShutter'))return 'shutter';if(n.includes('BinLift'))return 'bin';if(n.includes('TowSlide'))return 'towSlide';if(n.includes('TailLiftHeight'))return 'tailHeight';if(n.includes('TailLift'))return 'tail';if(n.includes('BusDoorFrontLeaf'))return 'busDoor';if(n.includes('BusRearDoor'))return 'busRearDoor';if(n.includes('ServiceAwning'))return 'serviceAwning';if(n.includes('ServiceCounter'))return 'serviceCounter';return n;
 }
 function utilityAllowed(limit=.35){return !!(model?.utility?.length&&drivingCar&&!garage.on&&Math.abs(carSpeed)<=limit&&roadLayer==='ground'&&!carAir&&!carRollover);}
 function utilityGroup(key){return utilityGroups.find(g=>g.key===key);}
 function utilityGoal(key,v){
  if(!utilityAllowed()){announce('Para el vehículo sobre terreno firme para ajustar el equipo.');return false;}
  const g=utilityGroup(key);if(!g)return false;v=Math.max(0,Math.min(1,Number(v)||0));g.target=v;
  if(model.spec.utilityType==='ladder'){
   const a=utilityGroup('support'),b=utilityGroup('lift'),c=utilityGroup('extend');
   if(key==='support'&&v<.99){b.target=0;c.target=0;utilityYawTarget=0;}
   if(key==='lift'){if(v>.001)a.target=1;if(v<.35){c.target=0;utilityYawTarget=0;}}
   if(key==='extend'&&v>.001){a.target=1;b.target=Math.max(b.target,.40);}
  }
  if(model.spec.utilityType==='boxlift'){
   const t=utilityGroup('tail'),h=utilityGroup('tailHeight'),r=utilityGroup('shutter');
   if((key==='tailHeight'||key==='shutter')&&v>.001)t.target=1;
   if(key==='tail'&&v<.99){h.target=0;r.target=0;}
  }
  if(model.spec.utilityType==='tow'){
   const slide=utilityGroup('towSlide'),bed=utilityGroup('bed');
   if(key==='bed'&&v>.001)slide.target=1;
   if(key==='towSlide'&&v<.99){bed.target=0;utilitySpin=0;}
  }
  if(model.spec.utilityType==='serviceWindow'){const a=utilityGroup('serviceAwning'),c=utilityGroup('serviceCounter');if(key==='serviceCounter'&&v>.001)a.target=Math.max(a.target,.85);if(key==='serviceAwning'&&v<.85)c.target=0;}
  refreshUtilityGoals();return true;
 }
 function utilityRotate(v){if(!utilityAllowed()||model.spec.utilityType!=='ladder')return false;utilityYawTarget=Math.max(-1,Math.min(1,Number(v)||0));if(Math.abs(utilityYawTarget)>.001){utilityGroup('support').target=1;utilityGroup('lift').target=Math.max(.4,utilityGroup('lift').target);}refreshUtilityGoals();return true;}
 function utilityAll(v){for(const g of utilityGroups)g.target=v;if(v===0){utilityYawTarget=0;if(model?.spec?.utilityType==='tow')utilitySpin=0;}refreshUtilityGoals();}
 function refreshUtilityGoals(){utilityTarget=utilityGroups.some(g=>g.target>.003)||Math.abs(utilityYawTarget)>.003||(model?.spec?.utilityType==='tow'&&utilitySpin!==0);for(const ui of utilityUI){if(ui.key==='yaw')ui.input.value=String(Math.round(utilityYawTarget*90));else if(ui.key==='spin')ui.input.value=String(utilitySpin);else{const g=utilityGroup(ui.key);if(g)ui.input.value=String(Math.round(g.target*100));}}}
 function closeUtilityUI(){if(utilityPanel)utilityPanel.hidden=true;if(utilityAdjust)utilityAdjust.setAttribute('aria-expanded','false');}
 function createUtilityUI(){
  if(utilityPanel)return;
  const anchor=document.getElementById('carUtility');if(!anchor)return;
  utilityAdjust=document.createElement('button');utilityAdjust.type='button';utilityAdjust.id='carUtilityAdjust';utilityAdjust.textContent='AJUSTAR';utilityAdjust.title='Control individual de articulaciones';utilityAdjust.hidden=true;utilityAdjust.style.display='none';utilityAdjust.setAttribute('aria-expanded','false');anchor.after(utilityAdjust);
  utilityPanel=document.createElement('section');utilityPanel.id='utilityPanel506';utilityPanel.hidden=true;utilityPanel.setAttribute('aria-label','Controles individuales del equipo');
  Object.assign(utilityPanel.style,{position:'fixed',zIndex:'75',right:'12px',bottom:'max(72px, env(safe-area-inset-bottom))',width:'min(300px, calc(100vw - 24px))',maxHeight:'min(62vh,360px)',overflowY:'auto',boxSizing:'border-box',background:'rgba(19,31,37,.97)',color:'#f4f4ef',padding:'12px',border:'1px solid #76929c',borderRadius:'10px',boxShadow:'0 6px 24px #0007',font:'600 12px system-ui',touchAction:'pan-y'});
  document.body.append(utilityPanel);utilityPanel.addEventListener("keydown",e=>{e.stopPropagation();if(e.code==="Escape")closeUtilityUI();});utilityPanel.addEventListener("keyup",e=>e.stopPropagation());
  utilityAdjust.addEventListener('click',()=>{if(utilityPanel.hidden){if(!utilityAllowed()){announce('Para el vehículo sobre terreno firme para ajustar el equipo.');return;}utilityPanel.hidden=false;utilityAdjust.setAttribute('aria-expanded','true');refreshUtilityGoals();}else closeUtilityUI();});
 }
 function buildUtilityUI(m){
  createUtilityUI();if(!utilityPanel||!utilityAdjust)return;
  closeUtilityUI();utilityPanel.replaceChildren();utilityUI=[];const available=!!(m?.utility?.length&&m.spec?.utilityType);
  utilityAdjust.hidden=!available;utilityAdjust.style.display=available?'':'none';
  if(!available)return;
  const head=document.createElement('div');Object.assign(head.style,{display:'flex',justifyContent:'space-between',alignItems:'center',gap:'8px',marginBottom:'7px'});
  const name=document.createElement('strong');name.textContent='EQUIPO · CONTROL MANUAL';const close=document.createElement('button');close.type='button';close.textContent='×';close.setAttribute('aria-label','Cerrar equipo');close.style.fontSize='20px';close.onclick=closeUtilityUI;head.append(name,close);utilityPanel.append(head);
  utilityReadout=document.createElement('div');utilityReadout.textContent='Vehículo parado · modo trabajo';utilityReadout.style.color='#aac7cf';utilityReadout.style.marginBottom='8px';utilityPanel.append(utilityReadout);
  for(const g of utilityGroups){
   const label=document.createElement('label'),title=document.createElement('span'),value=document.createElement('output'),input=document.createElement('input');title.textContent=(g.key==='tail'&&m.spec.utilityType==='boxlift'||g.key==='bed'&&m.spec.utilityType==='tow')?'Inclinación de plataforma':utilityLabels[g.key]||g.key;value.textContent='0%';
   Object.assign(label.style,{display:'grid',gridTemplateColumns:'1fr auto',gap:'3px 8px',margin:'8px 0'});input.type='range';input.min='0';input.max='100';input.step='5';input.value='0';input.dataset.utilityAxis=g.key;input.setAttribute('aria-label',title.textContent);Object.assign(input.style,{gridColumn:'1 / -1',width:'100%',accentColor:'#5ed1c0',touchAction:'pan-x'});label.append(title,value,input);utilityPanel.append(label);
   input.addEventListener('input',()=>{if(!utilityGoal(g.key,Number(input.value)/100))refreshUtilityGoals();});utilityUI.push({key:g.key,input,value});
  }
  if(m.spec.utilityType==='ladder'){
   const label=document.createElement('label'),title=document.createElement('span'),value=document.createElement('output'),input=document.createElement('input');title.textContent='Giro de escalera';value.textContent='0°';Object.assign(label.style,{display:'grid',gridTemplateColumns:'1fr auto',gap:'3px 8px',margin:'8px 0'});input.type='range';input.min='-90';input.max='90';input.step='5';input.value='0';input.dataset.utilityAxis='yaw';input.setAttribute('aria-label',title.textContent);Object.assign(input.style,{gridColumn:'1 / -1',width:'100%',accentColor:'#5ed1c0',touchAction:'pan-x'});label.append(title,value,input);utilityPanel.append(label);input.addEventListener('input',()=>{if(!utilityRotate(Number(input.value)/90))refreshUtilityGoals();});utilityUI.push({key:'yaw',input,value});
  }
  if(m.utility.some(p=>p.spinAxis)){
   const label=document.createElement('label'),input=document.createElement('select'),value=document.createElement('output');const tow=m.spec.utilityType==='tow';label.textContent=tow?'Cabrestante ':'Tambor ';input.dataset.utilityAxis='spin';input.setAttribute('aria-label',tow?'Giro de cabrestante':'Giro de tambor');for(const [v,t] of (tow?[[1,'Recoger'],[0,'Parado'],[-1,'Soltar']]:[[1,'Mezcla'],[0,'Parado'],[-1,'Descarga inversa']])){const o=document.createElement('option');o.value=String(v);o.textContent=t;input.append(o);}input.value=String(utilitySpin);input.onchange=()=>{if(model?.spec?.utilityType==='tow'&&!utilityAllowed()){refreshUtilityGoals();return;}utilitySpin=Number(input.value);refreshUtilityGoals();};label.append(input,value);utilityPanel.append(label);utilityUI.push({key:'spin',input,value});
  }
  const actions=document.createElement('div');Object.assign(actions.style,{display:'flex',gap:'8px',marginTop:'8px'});for(const [v,t] of [[1,'DESPLEGAR TODO'],[0,'RECOGER TODO']]){const b=document.createElement('button');b.type='button';b.textContent=t;b.dataset.utilityAll=String(v);b.style.flex='1';b.onclick=()=>{if(v===0||utilityAllowed())utilityAll(v);};actions.append(b);}utilityPanel.append(actions);
 }
 function stowUtility(m){const fabric=m?.group?.getObjectByName("popRoofFabric");if(fabric){fabric.scale.y=.001;fabric.visible=false;}for(const p of m?.utility||[]){p.node.position.copy(p.base);p.node.quaternion.copy(p.baseQ);p.spinAngle=0;for(const slat of p.rollingParts||[]){slat.node.position.copy(slat.base);slat.node.quaternion.copy(slat.baseQ);}}updateTailLinkage508(m,false);}
 function createTailLinkage508(m){
  if(m.spec.utilityType!=='boxlift'||m.utilityLinkage508||!m.utility?.length)return;
  const tail=m.utility.find(p=>p.name==='utility_TailLift'),body=tail?.node.parent?.parent;if(!body)return;
  // Schematic visible connecting linkage between the modeled rear frame and
  // the platform hinge. Decorative only, not a physical hydraulic load model.
  const group=new T.Group();group.name='Tail platform · articulated support';group.visible=false;body.add(group);
  const geom=new T.CylinderGeometry(.047,.047,1,7),outerMat=new T.MeshStandardMaterial({color:0x39464d,metalness:.65,roughness:.43}),innerMat=new T.MeshStandardMaterial({color:0xa3aeb0,metalness:.7,roughness:.34});
  const links=[-.68,.68].map(x=>{const outer=new T.Mesh(geom,outerMat),inner=new T.Mesh(geom,innerMat);group.add(outer,inner);inner.scale.x=inner.scale.z=.66;return{x,outer,inner}});
  m.utilityLinkage508={group,tail,links,a:new T.Vector3(),b:new T.Vector3(),d:new T.Vector3(),mid:new T.Vector3(),end:new T.Vector3()};
 }
 function updateTailLinkage508(m,visible){
  const k=m?.utilityLinkage508;if(!k)return;k.group.visible=visible;if(!visible)return;
  const place=(mesh,a,b)=>{k.d.subVectors(b,a);const len=k.d.length();if(len<.002){mesh.visible=false;return;}mesh.visible=true;mesh.position.copy(k.mid.copy(a).lerp(b,.5));mesh.quaternion.setFromUnitVectors(utilityY,k.d.multiplyScalar(1/len));mesh.scale.y=len;};
  for(const p of k.links){k.a.set(p.x,.69,3.54);const hinge=k.tail.node.position,slide=k.tail.node.parent.position;k.b.set(p.x+hinge.x+slide.x,hinge.y+slide.y,hinge.z+slide.z);
   // Overlapping paired members remain connected over the full lift stroke.
   place(p.outer,k.a,k.end.copy(k.a).lerp(k.b,.64));
   place(p.inner,k.end.copy(k.a).lerp(k.b,.43),k.b);
  }
 }
 function configureUtility(m){
  if(utilityRig===m.utility)return;utilityRig=m.utility;utilityGroups=[];utilityYaw=utilityYawTarget=0;utilitySpin=m.spec.utilityType==='tow'?0:1;utilityTarget=false;utilityProgress=0;
  for(const p of m.utility||[]){if(p.spinAxis)continue;const key=utilityKey(p);let g=utilityGroup(key);if(!g){g={key,target:0,current:0,parts:[]};utilityGroups.push(g);}g.parts.push(p);}
  createTailLinkage508(m);buildUtilityUI(m);
 }
 function setModel(m){if(model!==m){stowUtility(model);utilityRig=null;utilityTarget=false;utilityProgress=0;}const act=document.getElementById('carUtility');if(act)act.hidden=!m.spec?.utilityType||!m.utility?.length;while(contact.length<m.wheels.length){const p=new T.Mesh(patch,contactMaterial);p.renderOrder=2;p.visible=false;scene.add(p);contact.push(p);}if(model!==m){beacon=false;beaconTime=0;}model=m;configureUtility(m);beaconMaterials=null;beaconSource=null;const b=document.getElementById("carBeacon");if(b)b.hidden=!m.spec?.beacon;const n=Math.max(2,m.doors?.length||2);door=Array(n).fill(0);target=Array(n).fill(0);const fixed=!!m.spec?.bike||m.externalDoorRig===false;const front=document.getElementById('carDoor');if(front)front.hidden=fixed;for(const id of ['carDoorRearLeft','carDoorRearRight']){const el=document.getElementById(id);if(el)el.hidden=fixed||n<4;} }
 function toggleUtility(){if(!model?.utility?.length||!drivingCar||garage.on)return;if(utilityTarget){utilityAll(0);announce('Recogiendo equipo');return;}if(!utilityAllowed()){announce('Equipo de trabajo: para el vehículo sobre terreno firme.');return;}utilityAll(1);announce('Desplegando equipo de trabajo');}
 function tickUtility(dt){
  if(!model?.utility?.length)return;
  const allowed=utilityAllowed(.55);
  if(!allowed){if(utilityTarget)utilityAll(0);closeUtilityUI();}
  for(const p of model.utility)if(p.spinAxis&&drivingCar&&!garage.on&&utilitySpin&&(model.spec.utilityType!=='tow'||allowed)){
   p.spinAngle=(p.spinAngle+dt*p.spinRate*utilitySpin)%(Math.PI*2);p.node.quaternion.copy(p.baseQ).multiply(utilityQ.setFromAxisAngle(p.spinAxis,p.spinAngle));
  }
  const step=(v,t,rate)=>v+Math.sign(t-v)*Math.min(Math.abs(t-v),rate*Math.max(0,dt));
  const ladder=model.spec.utilityType==='ladder',support=utilityGroup('support'),lift=utilityGroup('lift'),extend=utilityGroup('extend'),boxlift=model.spec.utilityType==='boxlift',tail=utilityGroup('tail'),tailHeight=utilityGroup('tailHeight'),shutter=utilityGroup('shutter'),tow=model.spec.utilityType==='tow',towSlide=utilityGroup('towSlide'),towBed=utilityGroup('bed'),serviceWindow=model.spec.utilityType==='serviceWindow',serviceAwning=utilityGroup('serviceAwning'),serviceCounter=utilityGroup('serviceCounter');
  if(ladder){
   // Geometry-derived sequential interlock, not a physical load or structural simulation.
   const yawGoal=support.current>.97&&lift.current>=.34?utilityYawTarget:0;
   utilityYaw=step(utilityYaw,yawGoal,.55);
  }
  for(const g of utilityGroups){
   let goal=g.target;
   if(ladder){
    if(g===support&&goal<.99&&(lift.current>.01||extend.current>.01||Math.abs(utilityYaw)>.01))goal=1;
    if(g===lift){if(goal>g.current&&support.current<.97)goal=g.current;if(goal<.35&&(extend.current>.01||Math.abs(utilityYaw)>.01))goal=Math.max(.35,g.current);}
    if(g===extend&&goal>g.current&&(support.current<.97||lift.current<.34))goal=g.current;
   }
   if(boxlift){
    if(g===tail&&goal<.99&&(tailHeight.current>.01||shutter.current>.01))goal=1;
    if((g===tailHeight||g===shutter)&&goal>g.current&&tail.current<.985)goal=g.current;
   }
   if(tow){
    if(g===towSlide&&goal<.99&&towBed.current>.01)goal=1;
    if(g===towBed&&goal>g.current&&towSlide.current<.985)goal=g.current;
   }
   if(serviceWindow){if(g===serviceAwning&&goal<.85&&serviceCounter.current>.01)goal=Math.max(.85,g.current);if(g===serviceCounter&&goal>g.current&&serviceAwning.current<.845)goal=g.current;}
   const old=g.current;g.current=step(g.current,goal,g.key==='extend'?.32:g.key==='shutter'&&boxlift?.45:g.key==='towSlide'?.44:.65);
   if(old===g.current&&!(ladder&&g===lift))continue;
   for(const p of g.parts){
    let t=g.current;if(ladder&&g===extend)t=p.name.includes('Ladder_Middle')?Math.min(1,t*2):Math.max(0,t*2-1);
    const smooth=t*t*(3-2*t);
    p.node.position.copy(p.base);p.node.quaternion.copy(p.baseQ);
    if(p.rollingParts){
     // Individual original slats move up the vertical track then around a
     // quarter-circle into the roof. Nothing clips upward through the roof.
     const travel=smooth*2.25,corner=3.10,R=.135;
     for(const slat of p.rollingParts){
      const along=slat.base.y+travel-corner,angle=Math.min(Math.PI*.5,Math.max(0,along/R));
      slat.node.position.copy(slat.base);
      if(along<=0)slat.node.position.y+=travel;
      else{slat.node.position.y=corner+R*Math.sin(angle);slat.node.position.z-=R*(1-Math.cos(angle))+Math.max(0,along-R*Math.PI*.5);}
      slat.node.quaternion.copy(slat.baseQ).multiply(utilityQ.setFromAxisAngle(utilityX,-angle));
     }
    }else if(p.slide)p.node.position.addScaledVector(p.slide,smooth);
    if(ladder&&g===lift)p.node.quaternion.premultiply(utilityYQ.setFromAxisAngle(utilityY,utilityYaw*Math.PI*.5));
    if(p.axis)p.node.quaternion.multiply(utilityQ.setFromAxisAngle(p.axis,p.angle*smooth));
   }
  }
  if(boxlift)updateTailLinkage508(model,tail.current>.01||tailHeight.current>.01);
  const fabric=model.group?.getObjectByName("popRoofFabric"),roof=utilityGroup('roof');if(fabric&&roof){const t=roof.current*roof.current*(3-2*roof.current);fabric.scale.y=Math.max(.001,t);fabric.visible=t>.003;}
  utilityProgress=Math.max(0,Math.abs(utilityYaw),...utilityGroups.map(g=>g.current));
  if(utilityPanel&&!utilityPanel.hidden){
   for(const ui of utilityUI){const g=utilityGroup(ui.key);const value=ui.key==='yaw'?Math.round(utilityYaw*90)+'°':ui.key==='spin'?'':Math.round((g?.current||0)*100)+'%';if(ui.value.textContent!==value)ui.value.textContent=value;}
   const t=utilityProgress>.003?'Equipo desplegado · conducción bloqueada':'Equipo recogido · vehículo libre';if(utilityReadout&&utilityReadout.textContent!==t)utilityReadout.textContent=t;
  }
 }
 function toggleBeacon(){if(!model?.spec?.beacon)return;beacon=!beacon;beaconTime=0;announce(beacon?'Luces de servicio encendidas':'Luces de servicio apagadas');}
 function tickBeacon(dt){const type=model?.spec?.beacon;if(!type)return;beaconTime+=dt;const source=model.externalMaterial404;if(source!==beaconSource){beaconSource=source;beaconMaterials=(source||[]).flatMap(m=>{const n=m.name||'';let color=/vin_(?:Em_Red|Glow_PoliceRed|Halo_Red|Lamp_Dome_Red)$/.test(n)?0xff2020:/vin_(?:Em_Blue|Glow_PoliceBlue|Halo_Blue)$/.test(n)?0x3377ff:/vin_(?:Beacon|Lamp_Dome_Amber)$/.test(n)?0xffa51b:null;return color!==null&&m.emissive?[{m,color}]:[]});}const active=beacon&&drivingCar&&(type!=='school'||Math.abs(carSpeed)<.5),phase=beaconTime%.8,red=phase<.16||phase>.24&&phase<.36,blue=phase>.40&&phase<.56||phase>.64&&phase<.76;for(const {m,color} of beaconMaterials||[]){const hot=active&&(color===0x3377ff?blue:color===0xffa51b?(red||blue):red);m.emissive.setHex(color);m.emissiveIntensity=hot?3.5:.025;}}
 function toggleLights(){requested=!(requested??signal);announce(requested?'Faros encendidos':'Faros apagados');}
 function toggleDoor(i=0){
  if(model?.externalDoorRig===false){announce(model.spec.bike?'Esta moto no tiene puertas.':'Puertas fijas en este modelo.');return;}if(i>=target.length)return;
  if(!drivingCar||Math.abs(carSpeed)>.7){announce('Para el coche para abrir la puerta.');return;}
  target[i]=target[i]>.5?0:1;
 }
 function toggleAllDoors(){if(model?.externalDoorRig===false){announce(model.spec.bike?'Esta moto no tiene puertas.':'Puertas fijas en este modelo.');return;}if(!drivingCar||Math.abs(carSpeed)>.7)return;const open=target.every(x=>x<.5);target.fill(open?1:0);}
 function doorsClosed(){return target.every(t=>t===0)&&door.every(x=>x<.045);}
 function tick(dt,info={}){
  if(!model)return;tickBeacon(dt);tickUtility(dt);
  const moving=drivingCar&&Math.abs(carSpeed)>.85,brake=!!info.brake;
  if(moving)target.fill(0);
  for(let i=0;i<target.length;i++){door[i]+=(target[i]-door[i])*Math.min(1,dt*9);model.setDoor(i,door[i]);}
  signal=requested??(mode===2||roadLayer==='parking'||roadLayer.startsWith('tunnel'));
  model.setSignals(signal,brake);
  light.visible=drivingCar&&signal&&!aerial;
  const fx=-Math.sin(carYaw),fz=-Math.cos(carYaw),rx=Math.cos(carYaw),rz=-Math.sin(carYaw);
  for(let i=0;i<contact.length;i++){
   const p=contact[i],w=model.wheels[i]?.userData;p.visible=drivingCar&&!carRollover&&!!w;
   if(p.visible){
    const x=carPos.x+rx*w.x-fx*w.z,z=carPos.z+rz*w.x-fz*w.z,y=yAtWheel(x,z);
    if(Math.abs(y-carPos.y)>.54){p.visible=false;continue;}
    p.position.set(x,y+.040,z);p.rotation.y=carYaw;const narrow=model.spec.bike||model.spec.riderVehicle;p.scale.set(model.spec.drumVehicle?model.spec.tire/.32:narrow?.45:1,1,model.spec.drumVehicle?.5:narrow?.62:1);
   }
  }
  if(light.visible){
   light.position.set(carPos.x+fx*1.72,carPos.y+.83,carPos.z+fz*1.72);
   light.target.position.set(carPos.x+fx*26,carPos.y+.02,carPos.z+fz*26);
  }
  const drift=drivingCar&&!!info.drift,burn=drivingCar&&!!info.burnout;
  budget+=dt*(burn?26:drift?Math.min(34,7+slipMps*6):0);
  while(budget>=1){
   budget--;const side=cursor%2===0?-1:1, xr=model.spec.bike?0:side*.73,zr=(burn&&info.frontDrive?1:-1)*model.spec.wheelbase*.46;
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
  stat={signal,braking:brake,emit:emitting,live,door:[...door],beacon,utility:{target:utilityTarget,progress:utilityProgress,locked:utilityTarget||utilityProgress>.003,axes:utilityGroups.map(g=>({key:g.key,target:g.target,current:g.current})),yaw:utilityYaw,yawTarget:utilityYawTarget,spinMode:utilitySpin,spin:(model?.utility||[]).filter(p=>p.spinAxis).map(p=>({name:p.name,angle:p.spinAngle}))}};
 }
 let stat={signal:false,braking:false,emit:0,live:0,door:[0,0],beacon:false};
 function transferDoor(i,value){
 if(!model||model.spec.bike||model.externalDoorRig===false||i<0||i>=door.length)return false;
 const v=clampN(value,0,1);door[i]=target[i]=v;model.setDoor(i,v);return true;
 }
 return {setModel,toggleBeacon,toggleUtility,toggleLights,toggleDoor,toggleAllDoors,doorsClosed,transferDoor,tick,get utilityLocked(){return utilityTarget||utilityProgress>.003;},get status(){return {...stat,door:[...stat.door]};}};
})();
