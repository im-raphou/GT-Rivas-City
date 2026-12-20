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
 /*LOCAL_INTERIORS*/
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
