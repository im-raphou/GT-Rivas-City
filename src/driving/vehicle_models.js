/* Coachbuilt, fictional street cars. Procedural geometry, metres, front at −Z. */
const playerModelSpecs={
 hatch:{name:'Brava 2.0',kind:'Compacto · tracción delantera',tip:'Ágil y fácil de colocar. Ideal para empezar.',defaultPaint:0x68849c,width:1.795,length:4.34,wheelbase:2.65,radius:.326,tire:.235,roof:1.445,cab:[-.94,-.385,.95,1.803],hood:.808,tail:.888,rim:.80,spokes:10},
 coupe:{name:'Sierra RS',kind:'Coupé clásico · propulsión',tip:'La zaga entra antes en el giro. Pide contravolante.',defaultPaint:0xd43b36,width:1.81,length:4.47,wheelbase:2.57,radius:.317,tire:.238,roof:1.33,cab:[-.99,-.42,.51,1.51],hood:.675,tail:.731,rim:.79,spokes:5},
 gt:{name:'Vértice GT',kind:'Gran turismo · asfalto',tip:'El más rápido en recta. Más estable y menos dócil en tierra.',defaultPaint:0x647881,width:1.852,length:4.542,wheelbase:2.45,radius:.34,tire:.245,roof:1.303,cab:[-.96,-.49,.25,1.62],hood:.74,tail:.79,rim:.84,spokes:7},
 kumo:{name:'Kumo R',kind:'Coupé noventero · tracción integral',tip:'Batalla larga, salida firme y zaga progresiva.',defaultPaint:0x56408c,width:1.82,length:4.67,wheelbase:2.72,radius:.325,tire:.246,roof:1.36,cab:[-.89,-.39,.68,1.58],hood:.755,tail:.804,rim:.78,spokes:6},
 regente:{name:'Regente V8',kind:'Berlina deportiva · tracción integral',tip:'Aplomado en recta; más masa al frenar y cambiar de dirección.',defaultPaint:0x273c44,width:1.903,length:4.983,wheelbase:2.982,radius:.355,tire:.279,roof:1.473,cab:[-.98,-.40,1.10,1.72],hood:.831,tail:.881,rim:.835,spokes:9},
 offroad:{name:'Cerro 4×4',kind:'Todoterreno · tracción integral',tip:'Pierde menos empuje fuera del asfalto. Más pesado al frenar.',defaultPaint:0x687a49,width:1.99,length:4.50,wheelbase:2.65,radius:.392,tire:.285,roof:1.91,cab:[-1.16,-.87,1.57,1.91],hood:1.045,tail:1.10,rim:.65,spokes:6}
};
if(globalThis.__RIVAS_VEHICLE_ASSETS__?.m4)playerModelSpecs.m4={name:'BMW M4 Competition',externalId:'m4',kind:'Coupé deportivo · propulsión',tip:'Modelo 3D real, pintura y llantas personalizables. Puertas fijas en esta primera versión.',defaultPaint:0x25658b,width:1.887,length:4.794,wheelbase:2.857,radius:.376,tire:.292,roof:1.424,cab:[-.99,-.42,.51,1.51],hood:.88,tail:1.05,rim:.80,spokes:10};
if(globalThis.__RIVAS_VEHICLE_ASSETS__?.x5)playerModelSpecs.x5={name:'BMW X5 G05',externalId:'x5',kind:'SUV · tracción integral',tip:'Modelo de BMW Car IT. Cuatro puertas separadas, pintura y llantas personalizables.',defaultPaint:0x39464d,width:2.004,length:4.934,wheelbase:2.996,radius:.376,tire:.275,roof:1.738,cab:[-1.11,-.72,1.42,1.94],hood:1.06,tail:1.20,rim:.78,spokes:10};
// Manifest models are data, not code. Each has verified dimensions and own handling.
for(const [id,asset] of Object.entries(globalThis.__RIVAS_VEHICLE_ASSETS__||{})){const x=asset?.playerSpec;if(!x||!asset.hero||!asset.phone||!asset.rig||!/^[-a-z0-9]+$/.test(id))continue;playerModelSpecs[id]={...x,externalId:id};}
function buildMotorcycleModel(spec){
 const group=new T.Group(),shell=new T.Group(),wheels=[],doors=[],stockWing=[];group.add(shell);group.name='Moto · '+spec.name;
 const mat=(color,roughness=.55,metalness=.2)=>new T.MeshStandardMaterial({color,roughness,metalness,envMap:vehicleFinish()});
 const body=new T.MeshPhysicalMaterial({color:spec.defaultPaint,roughness:.30,metalness:.55,clearcoat:1,envMap:vehicleFinish()}),rim=mat(0xafb7ba,.27,.68),rubber=mat(0x17181a,.91,0),black=mat(0x13181c),metal=mat(0x797b7c,.35,.65),lamp=mat(0xe3f6ff),rear=mat(0xd91023);lamp.emissive=new T.Color(0xc9ecff);rear.emissive=new T.Color(0xff1520);
 const box=(parent,w,h,d,m,x,y,z)=>{let o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.castShadow=o.receiveShadow=true;o.position.set(x,y,z);parent.add(o);return o;};
 const oval=(parent,w,h,d,m,x,y,z)=>{let o=new T.Mesh(new T.SphereGeometry(1,14,9),m);o.scale.set(w,h,d);o.castShadow=o.receiveShadow=true;o.position.set(x,y,z);parent.add(o);return o;};
 const rig=globalThis.__RIVAS_VEHICLE_ASSETS__?.[spec.externalId]?.rig,B=spec.wheelbase;
 oval(shell,.18,.18,.43,body,0,.62,0);box(shell,.22,.11,.44,black,0,.80,.25);box(shell,.13,.06,.10,lamp,0,.88,-.54);box(shell,.14,.05,.06,rear,0,.67,.67);
 for(const side of ['F','R']){const k=rig?.wheels?.[side],r=k?.radius||spec.radius,w=k?.width||spec.tire,steer=new T.Group(),spin=new T.Group();steer.position.set(0,r,side==='F'?-B/2:B/2);group.add(steer);steer.add(spin);for(const [radius,depth,material] of [[r,w,rubber],[r*.73,w+.007,rim]]){const a=new T.Mesh(new T.CylinderGeometry(radius,radius,depth,24),material);a.rotation.z=Math.PI/2;a.castShadow=a.receiveShadow=true;spin.add(a);}steer.userData={x:0,z:steer.position.z,spinner:spin,y:r,base:r,v:0,spin:0};wheels.push(steer);}
 const rider=new T.Group();rider.name='Piloto de moto';rider.visible=false;group.add(rider);const jacket=mat(0x22292c),jeans=mat(0x263244),helmet=mat(0x1b1f26,.22,.4),visor=mat(0x4c5f6b,.22,.5),glove=mat(0x13181c),boot=mat(0x202528),seat=rig?.seat||.78;
 // Arm and leg endpoints follow the individual source seat/handle, not a shared floating pose.
 const id=spec.externalId||'',style=spec.riderPose||(/dirtbike|aktttds200|yamahayz250|yamahadt125|kawasakikx300/.test(id)?'enduro':/harley|chopper/.test(id)?'cruiser':/yzf|ninja|s1000|racesport|kawasakiz1000/.test(id)?'sport':'standard');
 const shapes={enduro:{hip:.10,lean:.10,knee:-.10,peg:.08,height:.47},cruiser:{hip:.25,lean:-.015,knee:-.14,peg:-.37,height:.37},sport:{hip:.18,lean:.27,knee:.06,peg:.26,height:.36},standard:{hip:.15,lean:.07,knee:-.04,peg:.05,height:.43}},profile=shapes[style];
 const grip=rig?.handle?.length===3&&rig.handle.every(Number.isFinite)?rig.handle:[0,seat+.21,-.43],bar=Math.max(.22,Math.min(.36,spec.width*.34)),hip=[0,seat+.072,profile.hip],shoulder=[0,seat+.53-.15*profile.lean,profile.hip-profile.lean],mid=hip.map((x,k)=>(x+shoulder[k])*.5),head=[0,shoulder[1]+.18,shoulder[2]-.035];
 const limb=(name,a,b,w,material)=>{const d=new T.Vector3(...b).sub(new T.Vector3(...a));const o=oval(rider,w,Math.max(w,d.length()*.5+.026),w,material,...a.map((v,k)=>(v+b[k])*.5));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());o.name=name;return o;};
 limb('Torso',hip,shoulder,.155,jacket);oval(rider,.14,.10,.12,jeans,...hip);oval(rider,.115,.141,.122,helmet,...head);oval(rider,.093,.052,.095,visor,head[0],head[1],head[2]-.081);
 const hands=[],feet=[];
 for(const sign of [-1,1]){const hand=[sign*bar,grip[1],grip[2]],arm=[sign*.155,shoulder[1]-.035,shoulder[2]],elbow=[sign*(bar+.025),(arm[1]+hand[1])*.5-.045,(arm[2]+hand[2])*.5+.04],knee=[sign*.20,seat-.10,profile.knee],peg=[sign*.16,Math.max(.19,seat-profile.height),profile.peg],leg=[sign*.12,hip[1]-.025,hip[2]];limb('Brazo',arm,elbow,.058,jacket);limb('Antebrazo',elbow,hand,.047,jacket);oval(rider,.053,.045,.065,glove,...hand).name='Mano · '+sign;limb('Muslo',leg,knee,.078,jeans);limb('Pierna',knee,peg,.057,jeans);oval(rider,.068,.052,.115,boot,peg[0],peg[1]-.010,peg[2]-.05).name='Bota · '+sign;hands.push(hand);feet.push(peg);}
 rider.userData.posture={style,seat,grip,hands,feet};
 return {group,shell,body,doorPaint:body,rim,wheels,spec,doors,lamp,rear,stockWing,rider,externalDoorRig:false,setDoor(){},setSignals(on,braking){lamp.emissiveIntensity=on?1.82:.06;rear.emissiveIntensity=braking?2.45:.29;for(const mat of this.externalMaterial404||[]){const c=mat.userData?.rivasSignal;if(c==='front')mat.emissiveIntensity=lamp.emissiveIntensity;else if(c==='rear')mat.emissiveIntensity=rear.emissiveIntensity;}}};
}
function buildPlayerModel(id){
 const spec=playerModelSpecs[id]||playerModelSpecs.hatch;if(spec.bike)return buildMotorcycleModel(spec);
 const {width:W,length:L,wheelbase:B,radius:R,tire:TW,roof,cab,hood,tail}=spec;
 const [f0,f1,b1,b0]=cab,N=-L/2,E=L/2,X=W/2,hatch=id==='hatch',off=id==='offroad'||id==='x5',retro=id==='coupe',sport=id==='gt',kumo=id==='kumo',regente=id==='regente';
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
 if(spec.ownSteering&&spec.driverSeat){const [x,y,z]=spec.driverSeat,grip=M(0x171b21,.59,.22),hub=M(0x1b242c,.41,.13);const ring=add(shell,new T.TorusGeometry(.105,.014,8,24),grip,x,y-.04,z-.31);ring.rotation.x=-.23;add(shell,new T.BoxGeometry(.115,.058,.025),hub,x,y-.04,z-.31);}
 let driver=null;if(spec.driverSeat){const [x,y,z,hy,hz]=spec.driverSeat;driver=new T.Group();driver.name='Piloto sentado';driver.visible=false;shell.add(driver);const suit=M(spec.workerVehicle?0xe1e52c:0x282e37,.76,.04),gloves=M(0x171b21,.76,.04),helmet=M(spec.workerVehicle?0xe9bf20:0xdedbc8,.32,.27),visor=M(0x263e50,.13,.43);function oval(mat,x,y,z,sx,sy,sz){const o=add(driver,new T.SphereGeometry(1,12,8),mat,x,y,z);o.scale.set(sx,sy,sz);return o;}oval(suit,x,y,z,.16,.22,.11).rotation.x=.32;if(spec.workerVehicle){const skin=M(0xb78a69,.82,.02);oval(skin,x,hy-.018,hz,.10,.118,.10);oval(helmet,x,hy+.082,hz,.124,.062,.131);oval(helmet,x,hy+.037,hz-.009,.144,.012,.151);}else{oval(helmet,x,hy,hz,.111,.135,.117);oval(visor,x,hy+.014,hz-.09,.092,.057,.046);}const steering=new T.Group();steering.name='Brazos piloto';driver.add(steering);for(const d of [-1,1]){const arm=oval(suit,x+d*.135,y-.005,z-.17,.057,.145,.055);arm.rotation.x=-1.03;const hand=oval(gloves,x+d*.12,y-.04,z-.31,.045,.044,.065);steering.add(arm,hand);}driver.userData.arms=steering;if(spec.riderVehicle){const boots=M(0x171b21,.78,.08);for(const d of [-1,1]){oval(suit,x+d*.18,y-.18,z-.05,.083,.18,.088).rotation.x=.38;oval(suit,x+d*.22,y-.35,z+.045,.069,.17,.072).rotation.x=-.26;oval(boots,x+d*.23,y-.48,z-.035,.076,.064,.125);}}}
 return {group,shell,body,doorPaint,rim,wheels,spec,doors,lamp,rear,stockWing,driver,setDoor(i,open){const d=doors[i];if(d){const t=Math.max(0,Math.min(1,open));if(d.slide&&d.base){const eased=Math.min(1,t/.23);d.pivot.position.set(d.base.x+d.slide.x*eased,d.base.y+d.slide.y*t,d.base.z+d.slide.z*Math.max(0,(t-.15)/.85));}else if(d.axis)d.pivot.quaternion.setFromAxisAngle(d.axis,d.angle*t);else d.pivot.rotation.y=d.side*1.10*t;}},
  setSignals(on,braking){lamp.emissiveIntensity=on?1.82:.06;rear.emissiveIntensity=braking?2.45:.29;for(const mat of this.externalMaterial404||[]){const c=mat.userData?.rivasSignal;if(c==='front')mat.emissiveIntensity=lamp.emissiveIntensity;else if(c==='rear')mat.emissiveIntensity=rear.emissiveIntensity;}}};
}
