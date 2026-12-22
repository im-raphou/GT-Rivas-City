/* Private/LAN first: the same origin serves the game and its optional relay. */
const RivasOnline=(()=>{
  const button=$('#enterOnline'),status=$('#onlineStartStatus'),badge=$('#onlineState'),countEl=$('#onlineCount');
  const menu=$('#onlineMenu');
  const remoteRoot=new T.Group();remoteRoot.name='rivas-online-players';scene.add(remoteRoot);
  const visitors=new Map(),waiting=[];
  const endpoint=location.protocol==='http:'||location.protocol==='https:'
    ? (location.protocol==='https:'?'wss:':'ws:')+'//'+location.host+'/rivas-online' : null;
  let ws=null,id=null,capacity=16,total=0,want=false,joined=false,ever=false,attempt=0,timer=null,revision=0,message='';
  const angles=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
  function display(text){
    message=text;
    status.textContent=text;
    status.hidden=!text;
    badge.hidden=!want;
    countEl.textContent=joined?total+'/'+capacity+' · #'+id:(text||'Conectando…');
    menu.textContent=want?'SALIR ONLINE':'JUGAR ONLINE';
    menu.setAttribute('aria-pressed',String(want));
    button.disabled=want;
  }
  function block(parent,geo,mat,x,y,z){
    const part=new T.Mesh(geo,mat);part.position.set(x,y,z);parent.add(part);return part;
  }
  function mat(c,roughness=.76,metalness=.02){return new T.MeshStandardMaterial({color:c,roughness,metalness});}
  function tag(label){
    const c=document.createElement('canvas');c.width=128;c.height=48;
    const g=c.getContext('2d');g.fillStyle='#122930';g.beginPath();g.roundRect(2,2,124,44,12);g.fill();
    g.strokeStyle='#74f0e2';g.lineWidth=2;g.stroke();
    g.font='800 26px system-ui';g.fillStyle='#abfff5';g.textAlign='center';g.textBaseline='middle';g.fillText('#'+label,64,24);
    const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
    const s=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true}));s.scale.set(1.02,.38,1);return s;
  }
  function create(pid,p){
    const root=new T.Group(),body=new T.Group(),label=tag(pid);root.name='online-'+pid;
    root.add(body,label);
    const box=(parent,w,h,d,m,x,y,z)=>block(parent,new T.BoxGeometry(w,h,d),m,x,y,z);
    const paint=mat(p.kind==='car'?p.color:0x228982,.48,.21),black=mat(0x151d22),wheels=[];
    let front=null,back=null;
    if(p.kind==='car'){
      const s=playerModelSpecs[p.model],r=s.radius,w=s.width,l=s.length;
      const under=Math.max(.31,r*.91);
      const waist=(s.hood+s.tail)/2;
      const geom=new T.BoxGeometry(w*.96,waist-under,l*.96);
      // Chamfer the nose and tail, with different cabin length for each stock body.
      const a=geom.attributes.position;
      for(let i=0;i<a.count;i++){a.setX(i,a.getX(i)*(a.getY(i)<0?.91:1));a.setZ(i,a.getZ(i)*(a.getY(i)<0?.97:1));}
      geom.computeVertexNormals();
      block(body,geom,paint,0,(under+waist)/2,0);
      box(body,w*.86,.13,l*.99,black,0,under,-.015);
      const cabLen=s.cab[2]-s.cab[0],cabZ=(s.cab[2]+s.cab[0])/2;
      const greenGlass=mat(0x334a58,.23,.5);
      const cabin=new T.BoxGeometry(w*.84,s.roof-waist,cabLen);
      const v=cabin.attributes.position;
      for(let i=0;i<v.count;i++)if(v.getY(i)>0){v.setX(i,v.getX(i)*.83);v.setZ(i,v.getZ(i)*.72+.05);}
      cabin.computeVertexNormals();
      block(body,cabin,greenGlass,0,(s.roof+waist)/2-.035,cabZ);
      box(body,w*.68,.065,cabLen*.72,paint,0,s.roof-.03,cabZ+.05);
      front=new T.MeshStandardMaterial({color:0xc2e4ff,emissive:0xc2e4ff,emissiveIntensity:.1});
      back=new T.MeshStandardMaterial({color:0xc92742,emissive:0xee1737,emissiveIntensity:.2});
      const alloy=mat(0xb3b4bb,.34,.65);
      for(const side of [-1,1]){
        box(body,w*.23,.094,.035,front,side*w*.32,.7,-l*.478-.02);
        box(body,w*.22,.094,.035,back,side*w*.32,.7,l*.478+.02);
        for(const z of [-s.wheelbase/2,s.wheelbase/2]){
          const axle=new T.Group(),x=side*(w/2-s.tire*.38);axle.position.set(x,r,z);body.add(axle);wheels.push(axle);
          const tyre=block(axle,new T.CylinderGeometry(r,r,s.tire,14),black,0,0,0);tyre.rotation.z=Math.PI/2;
          const rim=block(axle,new T.CylinderGeometry(r*.66,r*.66,.034,12),alloy,side*s.tire*.51,0,0);rim.rotation.z=Math.PI/2;
          box(axle,.035,r*1.1,.08,black,side*s.tire*.54,0,0);
        }
      }
      label.position.y=s.roof+.43;
    }else{
      const skin=mat(0xbf876f);
      block(body,new T.CapsuleGeometry(.225,.52,3,8),paint,0,1.08,0);
      block(body,new T.SphereGeometry(.14,10,8),skin,0,1.63,0);
      for(const side of [-1,1]){
        box(body,.16,.53,.17,black,side*.12,.34,0);
        box(body,.12,.52,.13,paint,side*.255,1.04,0);
      }
      label.position.y=2.03;
    }
    root.position.set(p.x,p.y,p.z);root.rotation.y=p.yaw;
    remoteRoot.add(root);
    return {root,body,label,paint,wheels,front,back,kind:p.kind,model:p.model,target:p};
  }
  function drop(pid){
    const r=visitors.get(pid);if(!r)return;
    const geo=new Set(),mats=new Set();
    r.root.traverse(o=>{if(o.geometry)geo.add(o.geometry);if(o.material)mats.add(o.material);});
    r.root.removeFromParent();
    for(const g of geo)g.dispose();
    for(const m of mats){m.map?.dispose();m.dispose();}
    visitors.delete(pid);revision++;
  }
  function clear(){
    waiting.length=0;
    for(const pid of visitors.keys())drop(pid);
    total=0;id=null;
  }
  function stop(){
    want=false;joined=false;ever=false;attempt=0;
    clearTimeout(timer);
    const old=ws;ws=null;old?.close();
    clear();display('');
  }
  function failed(reason){
    clear();
    joined=false;
    if(!want)return;
    if(!ever||attempt>=4){want=false;display(reason);if(active)announce(reason+' Sigues jugando en solo.');return;}
    const delay=[600,1200,2400,4800][attempt++];
    display('Reconectando…');
    timer=setTimeout(connect,delay);
  }
  function connect(){
    let conn,ready=false;
    try{conn=new WebSocket(endpoint);}catch{failed('Servidor online no disponible');return;}
    ws=conn;
    const guard=setTimeout(()=>{
      if(ws===conn&&!ready){ws=null;conn.close();failed('No responde el servidor online');}
    },4800);
    conn.addEventListener('open',()=>conn.send(JSON.stringify({t:'join',v:1})));
    conn.addEventListener('close',()=>{
      clearTimeout(guard);
      if(ws!==conn)return;
      ws=null;failed('Servidor online no disponible o sala llena');
    });
    conn.addEventListener('message',e=>{
      if(ws!==conn||typeof e.data!=='string'||e.data.length>19000)return;
      let m;try{m=JSON.parse(e.data);}catch{return;}
      if(!ready&&m?.t==='welcome'&&Number.isSafeInteger(m.id)&&m.capacity===16){
        clearTimeout(guard);ready=true;joined=true;ever=true;attempt=0;id=m.id;capacity=m.capacity;total=1;
        display('');
        if(!active)$('#enterDrive').click();
        sendPose();
      }else if(ready&&m?.t==='frame'&&Array.isArray(m.players)&&m.players.length<=capacity){
        if(Number.isInteger(m.count)&&m.count>=1&&m.count<=capacity&&m.count!==total){total=m.count;display('');}
        waiting[0]=m.players;
      }
    });
  }
  function start(){
    if(want)return;
    if(!endpoint){display('Abre el juego desde el servidor para jugar online.');if(active)announce(message);return;}
    want=true;display('Conectando…');connect();
  }
  function sendPose(){
    if(!joined||!active||ws?.readyState!==WebSocket.OPEN||ws.bufferedAmount>4096)return;
    const pos=drivingCar?carPos:cam.position;
    const yaw0=drivingCar?carYaw:yaw;
    const quant=(x,f=100)=>Math.round(x*f)/f;
    const p={t:'pose',kind:drivingCar?'car':'foot',out:!RivasInterior.active,
      x:quant(pos.x),y:quant(pos.y-(drivingCar?0:1.72)),z:quant(pos.z),yaw:quant(Math.atan2(Math.sin(yaw0),Math.cos(yaw0)),1000)};
    if(drivingCar){
      const f=vehicleFX.status;
      Object.assign(p,{model:carModelId,color:carModel.body.color.getHex(),speed:Math.max(-35,Math.min(115,quant(carSpeed))),
        pitch:quant(chassisPitch,1000),roll:quant(chassisRoll,1000),lights:!!f.signal,brake:!!f.braking});
    }
    ws.send(JSON.stringify(p));
  }
  function receive(rows){
    const live=new Set();
    for(const entry of rows){
      if(!Array.isArray(entry))continue;
      const [pid,p]=entry;
      if(pid===id||!Number.isSafeInteger(pid)||!p||!['car','foot'].includes(p.kind)||![p.x,p.y,p.z,p.yaw].every(Number.isFinite))continue;
      if(p.kind==='car'&&(!Object.hasOwn(playerModelSpecs,p.model)||![p.speed,p.pitch,p.roll,p.color].every(Number.isFinite)))continue;
      live.add(pid);
      let r=visitors.get(pid);
      if(r&&(r.kind!==p.kind||r.model!==p.model)){drop(pid);r=null;}
      if(!r){r=create(pid,p);visitors.set(pid,r);revision++;}
      r.target=p;
    }
    for(const pid of visitors.keys())if(!live.has(pid))drop(pid);
  }
  function update(dt,view,inside){
    if(waiting.length)receive(waiting.pop());
    const alpha=1-Math.exp(-dt*13);
    for(const r of visitors.values()){
      const p=r.target,o=r.root;
      const dx=p.x-o.position.x,dy=p.y-o.position.y,dz=p.z-o.position.z,da=angles(o.rotation.y,p.yaw);
      const moving=Math.hypot(dx,dy,dz)>.002||Math.abs(da)>.002;
      if(dx*dx+dy*dy+dz*dz>1521){o.position.set(p.x,p.y,p.z);o.rotation.y=p.yaw;}
      else if(moving){o.position.x+=dx*alpha;o.position.y+=dy*alpha;o.position.z+=dz*alpha;o.rotation.y+=da*alpha;}
      const d=(view.position.x-p.x)**2+(view.position.z-p.z)**2;
      const visible=!inside&&d<800**2,labelVisible=d<75**2;
      if(o.visible!==visible||r.label.visible!==labelVisible){o.visible=visible;r.label.visible=labelVisible;revision++;}
      if(p.kind==='car'){
        const s=r.body.rotation;
        if(Math.abs(s.x-p.pitch)+Math.abs(s.z-p.roll)>.002){s.x+=(p.pitch-s.x)*alpha;s.z+=(p.roll-s.z)*alpha;if(visible)revision++;}
        if(visible&&moving&&Math.abs(p.speed)>.2)for(const w of r.wheels)w.rotation.x-=dt*p.speed/playerModelSpecs[p.model].radius;
        const li=p.lights?1.8:.1,br=p.brake?2.45:.2;
        if(r.front.emissiveIntensity!==li||r.back.emissiveIntensity!==br||r.paint.color.getHex()!==p.color){
          r.front.emissiveIntensity=li;r.back.emissiveIntensity=br;r.paint.color.setHex(p.color);if(visible)revision++;
        }
      }
      if(visible&&moving)revision++;
    }
    return revision;
  }
  function paintMap(g){
    if(!visitors.size)return;
    g.save();
    g.fillStyle='#76f3e7';g.strokeStyle='#102b32';g.lineWidth=3;
    g.font='800 12px system-ui';
    for(const [pid,r] of visitors){
      const x=X(r.root.position.x),z=Z(r.root.position.z);
      if(x<0||x>size||z<0||z>size)continue;
      g.beginPath();g.arc(x,z,5.5,0,2*Math.PI);g.fill();g.stroke();
      if(mapLarge){const label='#'+pid;g.strokeText(label,x+8,z-5);g.fillText(label,x+8,z-5);}
    }
    g.restore();
  }
  button.disabled=false;
  button.addEventListener('click',start);
  menu.addEventListener('click',()=>want?stop():start());
  for(const el of [$('#enter'),$('#enterDrive')])el.addEventListener('click',()=>{if(want&&!joined)stop();},{capture:true});
  $('#onlineLeave').addEventListener('click',stop);
  // Do not open a socket before choosing online. The timer only exists in a session.
  let poseTimer;
  function refreshClock(){if(want&&!poseTimer)poseTimer=setInterval(sendPose,100);}
  for(const el of [button,menu])el.addEventListener('click',refreshClock);
  function closeClock(){if(!want&&poseTimer){clearInterval(poseTimer);poseTimer=null;}}
  addEventListener('pagehide',()=>{stop();closeClock();});
  const diagnostic=()=>({connected:joined,id,total,capacity,peers:[...visitors].map(([pid,r])=>({
    id:pid,kind:r.kind,model:r.model,pos:r.root.position.toArray(),actual:[r.target.x,r.target.y,r.target.z],
    visible:r.root.visible,lights:r.front?.emissiveIntensity>1
  }))});
  return {update:(...args)=>{closeClock();return update(...args);},paintMap,diagnostic};
})();
