/* Fictional tuning bay in the playable underground parking. All presets are local to the game. */
const garage=(()=>{
 const key='rivas.v26.garage',id=$('#garage'),panel=$('#garagePanel'),hint=$('#garageHint'),area=$('#garageControls'),view=new T.PerspectiveCamera(54,1,.08,1800);
 const sets={
  body:{label:'Pintura',values:[['Rojo clásico',0xb23732],['Azul noche',0x214669],['Verde botella',0x26554a],['Blanco perla',0xe8e5d6],['Amarillo rally',0xf0a322],['Gris grafito',0x404550]]},
  wheel:{label:'Llantas',values:[['Plata',0xafb7ba],['Grafito',0x40484c],['Bronce',0xa9744d]]},
  motor:{label:'Motor',values:[['Serie',1],['Sport',1.18],['Rally',1.31]]},
  tire:{label:'Neumáticos',values:[['Calle',1],['Adherencia',1.11],['Derrape',.90]]},
  spring:{label:'Suspensión',values:[['Serie',[170,23,0]],['Firme',[225,28,-.056]],['Confort',[132,19,.028]]]}
 };
 const choices=Object.fromEntries(Object.keys(sets).map(k=>[k,0]));
 try{const p=JSON.parse(localStorage.getItem(key)||'null');for(const k in sets)if(Number.isInteger(p?.[k])&&sets[k].values[p[k]])choices[k]=p[k];}catch{}
 const speed=()=>Math.abs(carSpeed),data=k=>sets[k].values[choices[k]][1];
 const photoLight=new T.PointLight(0xffedcd,12,10,2);photoLight.visible=false;scene.add(photoLight);
 function paint(){
  lacquer.color.setHex(data('body'));rim.color.setHex(data('wheel'));renderer.shadowMap.needsUpdate=true;
 }
 function save(){try{localStorage.setItem(key,JSON.stringify(choices));}catch{}}
 function render(){
  area.replaceChildren();
  for(const [k,v] of Object.entries(sets)){
   const wrap=document.createElement('fieldset'),lb=document.createElement('legend');lb.textContent=v.label;wrap.append(lb);
   v.values.forEach(([label,color],i)=>{
    const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.kind=k;b.dataset.choice=i;
    b.setAttribute('aria-pressed',String(i===choices[k]));
    if(k==='body'||k==='wheel')b.style.setProperty('--swatch','#'+color.toString(16).padStart(6,'0'));
    b.onclick=()=>{choices[k]=i;paint();save();render();area.querySelector('[data-kind="'+k+'"][data-choice="'+i+'"]')?.focus();};wrap.append(b);
   });
   area.append(wrap);
  }
  $('#garageSpecs').textContent=sets.motor.values[choices.motor][0]+' · '+sets.tire.values[choices.tire][0]+' · '+sets.spring.values[choices.spring][0];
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
  if(!near()){announce(roadLayer==='parking'?'Taller a '+Math.round(Math.hypot(carPos.x-X,carPos.z-Z))+' m · sigue el rombo del mapa.':'El taller está dentro del parking de Rivas Centro.');return;}
  if(speed()>.6){announce('Para el coche en el cajón para abrir el taller.');return;}
  setMap(false);setAerial(false);keys.clear();clearMotion();panel.showModal();document.body.classList.add('tuning');render();
 }
 function close(){if(panel.open)panel.close();keys.clear();document.body.classList.remove('tuning');}
 panel.addEventListener('close',()=>{keys.clear();document.body.classList.remove('tuning');});
 panel.addEventListener('cancel',e=>{e.preventDefault();close();});
 id.addEventListener('click',open);$('#closeGarage').addEventListener('click',close);
 $('#resetGarage').addEventListener('click',()=>{for(const k in choices)choices[k]=0;paint();save();render();});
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
  view.position.set(carPos.x+f*3.75+side*3.05,carPos.y+2.31,carPos.z+z*3.75+sideZ*3.05);
  photoLight.position.set(carPos.x+f*2.28+side*1.25,carPos.y+2.75,carPos.z+z*2.28+sideZ*1.25);
  view.lookAt(carPos.x,carPos.y+.74,carPos.z);return view;
 }
 function tuning(){const [spring,damping,drop]=data('spring');return {engine:data('motor'),motor:choices.motor,motorName:sets.motor.values[choices.motor][0],traction:data('tire'),spring,damping,drop};}
 function marker(g,Xp,Zp){
  if(roadLayer!=='parking')return;
  const x=Xp(X),z=Zp(Z);
  if(x<12||z<12||x>size-12||z>size-12)return;
  g.fillStyle='#ffce7b';g.beginPath();g.moveTo(x,z-8);g.lineTo(x+8,z);g.lineTo(x,z+8);g.lineTo(x-8,z);g.closePath();g.fill();
  g.font='800 16px system-ui';g.fillStyle='#d5f1dc';g.fillText('Taller',x+11,z-8);
 }
 paint();install();
 return {near,ui,open,close,camera,tuning,marker,point:{x:X,z:Z,y:Y,station},get on(){return panel.open;},get setup(){return {...choices};}};
})();
