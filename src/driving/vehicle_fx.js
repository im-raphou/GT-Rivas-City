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
   const p=contact[i],w=model.wheels[i]?.userData;p.visible=drivingCar&&!carRollover&&!!w;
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
  const drift=drivingCar&&!!info.drift,burn=drivingCar&&!!info.burnout;
  budget+=dt*(burn?26:drift?Math.min(34,7+slipMps*6):0);
  while(budget>=1){
   budget--;const side=cursor%2===0?-1:1, xr=side*.73,zr=(burn&&info.frontDrive?1:-1)*model.spec.wheelbase*.46;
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
