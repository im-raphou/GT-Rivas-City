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
