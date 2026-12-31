/* One locally controlled figure. cam remains the on-foot movement origin. */
const walkerView=(()=>{
 const view=new T.PerspectiveCamera(67,1,.1,mobileLite?750:1800), root=new T.Group();
 root.name='Jugador · a pie';root.visible=false;scene.add(root);
 const denim=new T.MeshStandardMaterial({color:0x263244,roughness:.89});
 const jacket=new T.MeshStandardMaterial({color:0x198481,roughness:.84});
 const warm=new T.MeshStandardMaterial({color:0xc58767,roughness:.95});
 const dark=new T.MeshStandardMaterial({color:0x23252b,roughness:.94});
 const light=new T.MeshStandardMaterial({color:0xe6e1d6,roughness:.88});
 const shape=new T.BoxGeometry(1,1,1),sphere=new T.SphereGeometry(1,12,8),trunk=new T.CylinderGeometry(.27,.20,.53,8);
 function part(parent,material,geo,x,y,z,w=1,h=1,d=1){
  const m=new T.Mesh(geo,material);m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=true;parent.add(m);return m;
 }
 part(root,jacket,trunk,0,1.14,0,1,1,.66);
 part(root,denim,shape,0,.86,0,.32,.19,.27);
 part(root,warm,sphere,0,1.51,-.015,.103,.139,.108);
 part(root,dark,sphere,0,1.60,.014,.105,.07,.111);
 part(root,jacket,sphere,0,1.36,.137,.14,.12,.083);
 const limbs=[];
 for(const sign of [-1,1]){
  const arm=new T.Group(),leg=new T.Group(),shin=new T.Group();
  arm.position.set(sign*.259,1.311,0);leg.position.set(sign*.099,.833,0);shin.position.y=-.365;
  root.add(arm,leg);leg.add(shin);
  part(arm,jacket,shape,0,-.196,0,.135,.44,.144);
  part(arm,warm,sphere,0,-.432,0,.054,.078,.056);
  part(leg,denim,shape,0,-.187,0,.145,.384,.172);
  part(shin,denim,shape,0,-.191,0,.124,.395,.139);
  part(shin,dark,shape,0,-.414,-.060,.147,.105,.259);
  part(shin,light,shape,0,-.466,-.06,.15,.025,.26);
  limbs.push({arm,leg,shin,sign});
 }
 let enabled=false,phase=0,swing=0,previous=null;
 const p=new T.Vector3(),lookAt=new T.Vector3();
 function select(on){
  enabled=on;
  $('#footView').setAttribute('aria-pressed',String(on));
  $('#footView').textContent=on?'VISTA · 3.ª':'VISTA · 1.ª';
  renderKey='';
 }
 function camera(dt,visible,showBody){
  root.visible=false;root.scale.set(1,1,1);root.rotation.x=root.rotation.z=0;for(const {arm} of limbs)arm.rotation.z=0;
  if(!visible){previous=null;swing=0;return cam;}
  const x=cam.position.x,y=cam.position.y-1.72,z=cam.position.z;
  const delta=previous?Math.hypot(x-previous[0],z-previous[1]):0;previous=[x,z];
  const move=delta<.95&&dt>.001?Math.min(8.3,delta/dt):0;
  swing=mixR(swing,Math.min(move/5,1.0),1-Math.exp(-dt*12));phase+=delta<.95?delta*3.2:0;
  root.position.set(x,y,z);root.rotation.y=yaw;
  for(const {arm,leg,shin,sign} of limbs){
   const f=Math.sin(phase)*swing*sign;
   arm.rotation.x=footJump.airborne?-.36:-f*.54;
   leg.rotation.x=footJump.airborne?-.32*sign:f*.57;
   shin.rotation.x=footJump.airborne?.52:Math.max(0,-f*.78);
  }
  if(showBody){root.visible=true;return cam;}
  if(!enabled)return cam;
  // Limit the boom to the same walkable side of barriers. First person if the wall is too close.
  const floor=footJump.airborne?footJump.ground:y;
  const sx=Math.sin(yaw),sz=Math.cos(yaw);
  let length=0,boomY=floor;
  for(let d=.28;d<=4.2;d+=.22){
   const a=x+sx*d,b=z+sz*d;
   const nav=navigation(a,b,walkLayer,floor,.27,[x,z]);
   if(!nav||nav.layer!==walkLayer||parkedBlocks(a,nav.y,b,walkLayer))break;
   length=d;boomY=nav.y;
  }
  if(length<.88)return cam;
  const elev=walkLayer==='parking'?1.94:2.06+length*.22;
  p.set(x+sx*length,Math.max(y,boomY)+elev,z+sz*length);
  lookAt.set(x-sx*.76,y+1.25+Math.sin(pitch)*1.3,z-sz*.76);
  view.position.copy(p);view.lookAt(lookAt);root.visible=true;
  return view;
 }
 function transferPose(x,y,z,heading,seated,crouch,walk,moving,side){
 root.visible=true;root.position.set(x,y,z);root.rotation.set(moving?-.15*Math.sin(Math.PI*seated):0,heading,moving?side*.18*(1-seated):0,'YXZ');
 root.scale.set(1,1-.27*seated-.10*crouch,1);
 for(const {arm,leg,shin,sign} of limbs){
   const f=walk*sign;
   arm.rotation.x=mixR(-f*.60,-.82,seated)-.30*crouch;
   arm.rotation.z=sign*(.09+.15*crouch);
   leg.rotation.x=mixR(f*.58,-1.05,seated)-.30*crouch;
   shin.rotation.x=mixR(Math.max(0,-f*.78)+crouch*.85,1.27,seated);
 }
 }
 return {camera,select,view,transferPose,get enabled(){return enabled;}};
})();
$('#footView').addEventListener('click',()=>{if(!drivingCar&&!RivasInterior.active&&!cameraMode)walkerView.select(!walkerView.enabled);});
