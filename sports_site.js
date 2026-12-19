// Polideportivo exterior. Geometry from OSM 28344769 / PNOA, hand-modelled from
// municipal equipment photo and stadium photo (reference only; no imported images):
// Latest stand reference: https://www.rivasciudad.es/wp-content/uploads/2026/08/photo_2026-08-06_11-02-04.jpg
// https://www.rivasciudad.es/equipamiento/polideportivo-cerro-del-telegrafo/
// https://www.rivasciudad.es/noticias/deporte/2024/02/09/el-polideportivo-del-cerro-del-telegrafo-tiene-otra-luz/862600221869/
const cerroSports = (()=>{
 const ids=['665712995','665713005','665714719','665714720','671056171'];
 const polys=Object.fromEntries(D.b.filter(r=>ids.includes(r[3])).map(r=>[r[3],r[0]]));
 if(ids.some(id=>!polys[id]))return null;
 const colors={sand:0xb6a184,plaster:0xe9e5d8,brick:0x9e6654,brick2:0xb87a64,metal:0x3f4b47,deck:0xadada5,
               white:0xe9e9d8,glass:0x54747f,dark:0x29312a,blue:0x507c9f,track:0xa94a32,grass:0x476d44};
 const areas=new Map();
 function tri(c,a,b,d){
  if(!areas.has(c))areas.set(c,[]);
  areas.get(c).push(...a,...b,...d);
 }
 function quad(c,a,b,d,e){tri(c,a,b,d);tri(c,a,d,e);}
 function interp(a,b,t){return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];}
 function edges(q){
  const dir=Math.sign(q.reduce((s,[x,z],i)=>{const [u,v]=q[(i+1)%q.length];return s+x*v-z*u;},0))||1;
  return q.map((a,i)=>{const b=q[(i+1)%q.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;return {a,b,L,dx,dz,nx:dz*dir,nz:-dx*dir};});
 }
 function link(c,a,b,w,h=w){
  const av=new T.Vector3(...a),bv=new T.Vector3(...b),v=bv.clone().sub(av),L=v.length();
  if(L<.01)return;
  const obj=new T.Object3D();
  obj.position.copy(av).lerp(bv,.5);obj.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),v.normalize());
  obj.scale.set(L,h,w);obj.updateMatrix();
  if(!links.has(c))links.set(c,[]);links.get(c).push(obj.matrix);
 }
 const links=new Map();
 const world=([x,z],dy)=>[x,heightAt(x,z)+dy,z];
 const flat=([x,z],y)=>[x,y,z];
 const rect=(q,u,v)=>interp(interp(q[0],q[1],u),interp(q[3],q[2],u),v);
 function paved(q,c,lift=.12){
  const n=Math.max(2,Math.ceil(Math.hypot(q[1][0]-q[0][0],q[1][1]-q[0][1])/4));
  const m=Math.max(2,Math.ceil(Math.hypot(q[3][0]-q[0][0],q[3][1]-q[0][1])/4));
  for(let i=0;i<n;i++)for(let j=0;j<m;j++)quad(c,...[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([u,v])=>world(rect(q,u/n,v/m),lift)));
 }
 function stripe(a,b,w,c=colors.white,lift=.145){
  const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);if(L<.03)return;
  const n=Math.ceil(L/3),nx=-dz/L*w*.5,nz=dx/L*w*.5;
  for(let i=0;i<n;i++){
   const p=interp(a,b,i/n),q=interp(a,b,(i+1)/n);
   quad(c,...[[p[0]+nx,p[1]+nz],[q[0]+nx,q[1]+nz],[q[0]-nx,q[1]-nz],[p[0]-nx,p[1]-nz]].map(k=>world(k,lift)));
  }
 }
 function wall(c,e,top){
  quad(c,world(e.a,-.08),world(e.b,-.08),flat(e.b,top),flat(e.a,top));
 }
 function collision(q){
  const d=datumOf(q);blocks.push({q,l:d.l,r:d.r,t:d.t,b:d.b,kind:'sports'});
 }
 function hall(q,skate){
  const es=edges(q), y=datumOf(q).cy, e=es[1],top=y+(skate?5.90:8.2);
  for(const k of es){
   wall(skate?colors.sand:colors.brick,k,top);
   edgeBox(skate?colors.deck:colors.brick2,k,k.L/2,top-.43,.02,k.L,.68,.22);
   if(k===e||k===es[2]){
    for(let i=0;i<Math.floor(k.L/3);i++){
     const u=(i+.65)*k.L/Math.floor(k.L/3);
     edgeBox(colors.glass,k,u,top-1.6,.08,1.96,.79,.090);
     edgeBox(colors.deck,k,u,top-2.02,.13,2.06,.08,.08);
    }
   }
  }
  const ridgeA=interp(q[0],q[1],.5),ridgeB=interp(q[3],q[2],.5);
  const rise=skate?2.45:1.55, roof=skate?0xc1c5bd:0xa57665;
  quad(roof,flat(q[0],top),flat(ridgeA,top+rise),flat(ridgeB,top+rise),flat(q[3],top));
  quad(roof,flat(ridgeA,top+rise),flat(q[1],top),flat(q[2],top),flat(ridgeB,top+rise));
  for(const [k,r] of [[es[0],ridgeA],[es[2],ridgeB]])tri(skate?colors.sand:colors.brick,flat(k.a,top),flat(k.b,top),flat(r,top+rise));
  for(let i=1;i<34;i++){
   const f=i/34, r=interp(ridgeA,ridgeB,f);
   link(skate?0xa9aea8:0x986857,flat(interp(q[0],q[3],f),top+.025),flat(r,top+rise+.025),.055,.046);
   link(skate?0xa9aea8:0x986857,flat(interp(q[1],q[2],f),top+.025),flat(r,top+rise+.025),.055,.046);
  }
  const entrance=skate?es[2]:es[1],u=entrance.L*.58;
  const gz=heightAt(...localPt(entrance,u));
  edgeBox(colors.dark,entrance,u,gz+1.34,.075,4.42,2.62,.12);
  for(const du of [-2.2,-1.08,0,1.08,2.2])edgeBox(colors.deck,entrance,u+du,gz+1.36,.18,.06,2.64,.09);
  for(const du of [-1.57,-.53,.53,1.57])edgeBox(colors.glass,entrance,u+du,gz+1.37,.14,.95,2.5,.07);
  sign(skate?'CENTRO DE PATINAJE':'PABELLÓN CUBIERTO',entrance,u,gz+3.46,.17,Math.min(14,entrance.L*.6),.74,'#f1eadc');
  collision(q);
 }
 hall(polys['665712995'],false);hall(polys['665713005'],true);

 // Main west portal, approximate photo proportions centred on OSM entrance n2081150951.
 const a=[62.8,-238.8],b=[62.8,-217.0],mid=interp(a,b,.5);
 const entrance={a,b,L:21.8,dx:0,dz:1,nx:-1,nz:0};
 const y=heightAt(...mid),high=y+4.0, gate=8.6;
 edgeBox(colors.plaster,entrance,entrance.L/2,high,0,entrance.L+.22,.22,4.15);
 for(const u of [.07,entrance.L-.07]){
  const l=heightAt(...localPt(entrance,u));
  edgeBox(colors.plaster,entrance,u,(high+l)/2,0,.26,high-l,4.07);
 }
 for(const u of [3.4,18.1]){
  const low=heightAt(...localPt(entrance,u,-.8));
  edgeBox(colors.sand,entrance,u,low+1.08,-.80,6.1,2.16,.41);
  for(let j=0;j<7;j++)edgeBox(0x9e8d70,entrance,u,low+.25+.28*j,-.58,6.05,.022,.028);
 }
 for(const u of [7.05,13.55,19.5]){
  const low=heightAt(...localPt(entrance,u,0));
  edgeBox(colors.metal,entrance,u,(high+low)*.5,0,.14,high-low,.14);
 }
 sign('POLIDEPORTIVO',entrance,18.1,y+1.65,-.55,4.82,.38,'#342c23');
 sign('CERRO DEL TELÉGRAFO',entrance,18.1,y+1.22,-.55,5.08,.42,'#342c23');
 for(const u of [2.4,5.4,8.4,11.4,14.4,17.4,20.4]){
  const z=heightAt(...localPt(entrance,u,3.8));
  edgeBox(colors.metal,entrance,u,z+.44,3.8,.096,.88,.096);
 }

 const tennis=[
  [[114.57,-198.32],[128.06,-211.31],[154.02,-184.21],[140.54,-171.48]],
  [[128.06,-211.31],[141.44,-224.20],[167.48,-196.13],[154.02,-184.21]],
  [[141.44,-224.20],[154.65,-236.82],[181.08,-208.08],[167.48,-196.13]],
  [[154.65,-236.82],[168.95,-249.92],[195.36,-220.89],[181.08,-208.08]],
  [[168.95,-249.92],[182.99,-262.65],[209.40,-233.62],[195.36,-220.89]]
 ];
 const mux=[
  [[169.89,-325.09],[147.85,-304.87],[178.03,-272.96],[200.47,-293.18]],
  [[142.68,-299.92],[122.03,-279.70],[151.02,-247.00],[173.07,-267.01]]
 ];
 function court(q,ten){
  paved(q,ten?0x687d8b:0x66869a);
  const uv=(a,b)=>rect(q,a,b);
  const inset=(u0,u1,v0,v1)=>[uv(u0,v0),uv(u1,v0),uv(u1,v1),uv(u0,v1)];
  if(ten)paved(inset(.145,.855,.173,.827),colors.blue,.133);
  const sk=(a,b,w=.08)=>stripe(uv(...a),uv(...b),w);
  const a=ten?.20:.09,b=1-a,c=ten?.18:.10,d=1-c;
  for(const [p,r] of [[[a,c],[b,c]],[[a,d],[b,d]],[[a,c],[a,d]],[[b,c],[b,d]]])sk(p,r);
  if(ten){
   for(const u of [.28,.72])sk([u,c],[u,d]);
   for(const v of [.33,.67])sk([.28,v],[.72,v]);
   sk([.5,.33],[.5,.67]);
   const u=uv(.16,.5),v=uv(.84,.5);
   link(colors.white,world(u,1.04),world(v,1.04),.038,.052);
   const  n=28;
   for(let i=0;i<=n;i++){const p=interp(u,v,i/n);link(0x333f48,world(p,.17),world(p,.98),.009);}
  }else{
   sk([.09,.5],[.91,.5],.115);
   const o=uv(.5,.5),rr=1.82;for(let i=0;i<24;i++){
    const pt=t=>[o[0]+rr*Math.cos(t),o[1]+rr*Math.sin(t)];
    stripe(pt(i*Math.PI/12),pt((i+1)*Math.PI/12),.10);
   }
   for(const t of [.09,.91]){
    const p=uv(.50,t),u=uv(.45,t),v=uv(.55,t);
    link(colors.white,world(u,2.65),world(v,2.65),.058);
    link(colors.metal,world(p,.14),world(p,2.7),.08);
   }
  }
  for(const e of edges(q)){
   const n=Math.ceil(e.L/3.5);
   for(let i=0;i<n;i++){
    const u=localPt(e,(i+.02)*e.L/n,0),v=localPt(e,(i+1)*e.L/n,0);
    for(const dy of [.22,2.75])link(colors.metal,world(u,dy),world(v,dy),.028);
    link(colors.metal,world(u,.12),world(u,2.80),.058);
    // Sparse wires visually suggest mesh without transparent surfaces or shimmer.
    if(!performanceMode)for(let j=1;j<=7;j++){
     const x=interp(u,v,j/8);link(0x677675,world(x,.22),world(x,2.75),.013);
    }
   }
  }
 }
 tennis.forEach(q=>court(q,true));mux.forEach(q=>court(q,false));

 const field=[[350.36,-399.77],[403.29,-431.75],[456.08,-344.67],[403.15,-312.70]];
 const field2=[[197.75,-340.03],[265.71,-355.45],[288.95,-253.38],[220.99,-237.96]];
 function football(q){
  for(let v=0;v<12;v++){
   const a=v/12,b=(v+1)/12;
   paved([rect(q,0,a),rect(q,1,a),rect(q,1,b),rect(q,0,b)],v%2===0?0x4c7148:0x54784b,.122);
  }
  const sk=(a,b)=>stripe(rect(q,...a),rect(q,...b),.134);
  const lines=[[[.025,.018],[.975,.018]],[[.025,.982],[.975,.982]],[[.025,.018],[.025,.982]],[[.975,.018],[.975,.982]],[[.025,.50],[.975,.50]]];
  for(const t of [.018,.982]){
   const d=t<.5?1:-1;
   for(const [u,v] of [[.19,.166],[.35,.055]]){
    lines.push([[u,t],[u,t+d*v]],[[1-u,t],[1-u,t+d*v]],[[u,t+d*v],[1-u,t+d*v]]);
   }
   const a=rect(q,.438,t),b=rect(q,.562,t),c=rect(q,.438,t-.017*d),e=rect(q,.562,t-.017*d);
   for(const p of [a,b])link(colors.white,world(p,.12),world(p,2.55),.09);
   link(colors.white,world(a,2.55),world(b,2.55),.09);
   link(0x9ba78e,world(c,1.92),world(e,1.92),.045);
   for(let i=0;i<=20;i++){const p=interp(a,b,i/20),r=interp(c,e,i/20);link(0xa6af98,world(p,2.50),world(r,.12),.016);}
  }
  for(const [a,b] of lines)sk(a,b);
  const [x,z]=rect(q,.5,.5);const pt=t=>[x+9.15*Math.sin(t),z+9.15*Math.cos(t)];
  for(let i=0;i<40;i++)stripe(pt(i*Math.PI/20),pt((i+1)*Math.PI/20),.13);
 }
 football(field);football(field2);
 // The municipal stadium has eight lanes and 400 m on the first measured lane.
 // The mapped terrace extends approx. 177 x 94 m in the field axes; fit the oval
 // to that envelope without stretching the independent football field or road.
 const edge=edges(field),baseCenter=rect(field,.5,.5),u=[edge[0].dx,edge[0].dz],v=[edge[1].dx,edge[1].dz];
 const shift=-1.60,center=[baseCenter[0]+u[0]*shift,baseCenter[1]+u[1]*shift];
 const straight=86.6,half=straight*.5,laneW=1.22,lanes=8,meas=(400-2*straight)/(2*Math.PI),innerR=meas-.30,outerR=innerR+lanes*laneW;
 function ring(rad){
  const p=[];
  for(const d of [1,-1])for(let i=0;i<=52;i++){
   const a=d===1?i*Math.PI/52:(i+52)*Math.PI/52;
   const x=rad*Math.cos(a),z=d*half+rad*Math.sin(a);
   p.push([center[0]+x*u[0]+z*v[0],center[1]+x*u[1]+z*v[1]]);
  }
  return p;
 }
 const inner=ring(innerR),outer=ring(outerR);
 for(let i=0;i<outer.length;i++){
  const j=(i+1)%outer.length;
  for(let k=0;k<lanes;k++){
   const f=k/lanes,g=(k+1)/lanes;
   const C=k%2?0xa76657:colors.track;
   quad(C,...[interp(inner[i],outer[i],f),interp(inner[j],outer[j],f),
    interp(inner[j],outer[j],g),interp(inner[i],outer[i],g)].map(p=>world(p,.126)));
  }
 }
 for(let k=0;k<=lanes;k++){
  const rr=ring(innerR+.018+laneW*k);
  for(let i=0;i<rr.length;i++)stripe(rr[i],rr[(i+1)%rr.length],.077,0xe9d7bb,.154);
 }
 // The finish crosses the full lane bank of the straight, not the inner football pitch.
 const at=(a,b)=>[center[0]+a*u[0]+b*v[0],center[1]+a*u[1]+b*v[1]];
 stripe(at(-innerR,-half+14.2),at(-outerR,-half+14.2),.118,0xf5ebd6,.158);
 for(let j=0;j<lanes;j++){
  const a=-innerR-laneW*(j+.22),b=a-laneW*.56;
  for(const p of [-half+16.1,-half+16.7])stripe(at(a,p),at(b,p),.065,0xe7d9bb,.156);
 }
 function stadiumStand(){
  const a=[334.31,-381.48],b=[381.75,-302.75],L=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L,k={a,b,L,dx,dz,nx:dz,nz:-dx};
  const Pt=(u,v)=>localPt(k,u,v),p=(u,v,y)=>flat(Pt(u,v),y);
  const Y=heightAt(...Pt(L*.50,5.4)),front=1.95,rear=-9.2,lo=-.22,roof=Y+7.82;
  const concrete=0xc4c3ba,tread=0x9ca5af,seat=0x426e9c,wood=0x674936,red=0x72332f;
  const box=(c,u,y,v,w,h,d)=>edgeBox(c,k,u,y,v,w,h,d);
  const railing=(u0,u1,v,y,c=red)=>{
   box(c,(u0+u1)/2,y+.91,v,u1-u0,.058,.068);box(c,(u0+u1)/2,y+.13,v,u1-u0,.049,.043);
   for(let u=u0;u<u1;u+=1.75)box(c,u,y+.48,v,.062,.97,.058);
  };
  function plane(c,u0,u1,v0,v1,y0,y1){
   quad(c,p(u0,v0,y0),p(u1,v0,y0),p(u1,v1,y1),p(u0,v1,y1));
  }
  plane(0xb7bdbe,lo,L+.22,rear,front,roof-.55,roof+.12);
  plane(wood,lo,L+.22,rear,front,roof-.72,roof-.052);
  box(0xe4e4df,L/2,roof+.015,front,L+.44,.255,.20);box(0x9da5a9,L/2,roof-.63,rear,L+.44,.24,.20);
  const bays=14,span=L/bays;
  for(let i=0;i<=bays;i++){
   const u=Math.min(L-.39,Math.max(.39,span*i)),columnTop=roof-.59,lower=Y+3.26;
   box(0xb6b8b7,u,(columnTop+lower)/2,-8.23,.43,columnTop-lower,.44);
   link(0x4e3b32,p(u,rear,roof-.72),p(u,front,roof-.05),.185,.27);
   if(i<bays){
    const U=u+.34,w=span-.81;
    for(const v of [-7.40,-4.82,-2.16]){const y=roof-.58+(v-rear)*.060;box(0x523b32,U+w*.5,y-.23,v,w,.19,.15);}
    const S=roof-.18;plane(0x607382,U,U+w,-7.95,-6.12,S+.61,S+.18);
    link(0xc0c6c5,p(U,-7.95,S+.62),p(U+w,-7.95,S+.62),.041);
    link(0x777e81,p(U,-7.95,roof-.45),p(U,-7.95,S+.60),.044);
    link(0x777e81,p(U+w,-7.95,roof-.45),p(U+w,-7.95,S+.60),.044);
   }
  }
  box(concrete,L/2,Y+.91,-3.48,L,1.88,10.48);box(0xcfcfc6,L/2,Y+1.83,1.66,L,.45,.43);
  box(0xa6a7a4,L/2,Y+3.0,-8.33,L,.54,.30);
  for(let u=2.2;u<L-2;u+=4.68){box(0x746e64,u,Y+.52,1.79,1.10,.66,.095);box(0x604341,u+.82,Y+.73,1.79,.69,1.18,.098);}
  railing(.55,L-.55,2.4,Y+.02);railing(.55,L-.55,1.73,Y+2.03);
  const rows=6,run=1.23,rise=.285,bottom=Y+1.86,gaps=[1.05,L*.24,L*.48,L*.72,L-1.05];
  for(let row=0;row<rows;row++){
   const v=.65-row*run,y=bottom+row*rise;
   box(row%2?0xa9adb0:tread,L*.5,(Y+1.77+y)*.5,v,L,Math.max(.18,y-(Y+1.77)),run+.02);
   box(0xc0c2c0,L*.5,y+.016,v+.55,L,.041,.14);
   for(let U=2.15;U<L-1.35;U+=.62){
    if(gaps.some(g=>Math.abs(g-U)<.83))continue;
    box(row%2?0x5279a5:seat,U,y+.27,v-.16,.48,.105,.38);box(row%2?0x4d729e:0x3e658f,U,y+.43,v-.34,.48,.30,.080);
   }
   for(const g of gaps)box(0xbcc0bf,g,y+.10,v+.31,1.29,.115,.39);
  }
  for(const sgn of [1,-1]){
   const u=sgn===1?.71:L-.71;
   for(let j=0;j<10;j++){const y=Y+j*.18,v=3.12-j*.296;box(0xb7b8b0,u,(Y-.02+y)*.5,v,1.42,Math.max(.14,y-Y+.08),.31);}
   link(red,p(u+.66,3.35,Y+.84),p(u+.66,.16,Y+2.67),.056);
  }
  const dug=(u)=>{
   const y=heightAt(...Pt(u,20.05))+.06,w=7.65,v=20;
   box(0x294e89,u,y+.12,v,w,.23,1.69);
   for(let i=0;i<7;i++){const s=u+(i-3)*.95;box(0x4490c3,s,y+.44,v+.05,.72,.12,.43);box(0x4182b3,s,y+.68,v-.18,.72,.43,.09);}
   const arc=[[v-.87,.19],[v-.87,1.23],[v-.61,1.61],[v-.13,1.79],[v+.39,1.82],[v+.77,1.67]];
   for(let i=0;i<arc.length-1;i++){
    const [v0,h0]=arc[i],[v1,h1]=arc[i+1];plane(i%2?0xa4b8c5:0xb6cbd3,u-w/2,u+w/2,v0,v1,y+h0,y+h1);
    for(let j=0;j<=7;j++){const s=u-w/2+w*j/7;link(0x38414d,p(s,v0,y+h0),p(s,v1,y+h1),.072);}
   }
  };
  dug(L*.32);dug(L*.64);
  sign('ESTADIO DE ATLETISMO CIUDAD DE RIVAS',k,L*.57,roof+.51,front+.18,27,.56,'#24314a');
  return {mainRows:rows,sideRows:0,mainLength:+L.toFixed(2),covered:true,blueSeats:true,blueDugouts:2,estimated:true};
 }
 function lowerPitchShelter(q){
  const k=edges(q).sort((a,b)=>b.L-a.L)[0],y=heightAt(...localPt(k,k.L/2));
  edgeBox(0xb5b8b4,k,k.L*.5,y+2.84,-1.37,k.L,.17,3.05);
  for(let u=.48;u<k.L;u+=4.94)edgeBox(0x7d8781,k,u,y+1.32,-2.40,.15,2.64,.18);
  for(let i=0;i<2;i++)edgeBox(0x8e979e,k,k.L*.5,y+.19+i*.29,-1.7-i*.59,k.L-.6,.27,.54);
 }
 const stadStand=stadiumStand();
 lowerPitchShelter(polys['671056171']);
 // Long pale paddel canopy on the avenue side as mapped by OSM 665714709.
 const pq=[[478.87,-340.85],[492.13,-348.67],[424.80,-464.23],[410.14,-455.0]];
 const pe=edges(pq)[1], pad=datumOf(pq).cy+5.30;
 paved(pq,0x557992);
 edgeBox(0xd5d5c9,pe,pe.L*.5,pad,-7.62,pe.L,.26,15.6);
 for(let j=0;j<21;j++){
  const u=j*pe.L/20;
  for(const v of [-.25,-14.5]){
   const low=heightAt(...localPt(pe,u,v));edgeBox(0x646c62,pe,u,(pad+low)*.5,v,.14,Math.max(.5,pad-low),.17);
  }
  edgeBox(0xb9bdb1,pe,u,pad-.18,-7.4,.15,.13,14.5);
 }
 const gym=polys['665714720'],gg=datumOf(gym), gymTop=gg.cy+3.95;
 for(const e of edges(gym))wall(0xa5aaa0,e,gymTop);
 for(const [a,b,c] of T.ShapeUtils.triangulateShape(gym.map(([x,z])=>new T.Vector2(x,z)),[]))tri(0xb5b7ad,...[gym[a],gym[b],gym[c]].map(p=>flat(p,gymTop)));
 collision(gym);
 for(const [x,z] of [[346,-416],[423,-451],[486,-343],[391,-298],[196,-342],[277,-247]]){
  const y=heightAt(x,z);
  for(const d of [-.38,.38])link(0x656960,[x+d,y,z],[x+d*.63,y+15,z],.085);
  for(let i=0;i<10;i++)link(0x696b61,[x-.35,y+i*1.5,z],[x+.34,y+(i+.95)*1.5,z],.051);
  recordBox(0x5d665f,x,y+14.9,z,1.95,.16,.13);
  for(const a of [-.67,0,.67])recordBox(0xe4dfc8,x+a,y+15.0,z-.13,.31,.31,.24);
 }
 for(const [c,vertices] of areas){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.computeVertexNormals();
  const m=new T.Mesh(g,mat(c));m.receiveShadow=true;m.castShadow=[colors.brick,colors.sand,0xa57665,0xc1c5bd,0xa5aaa0,0xb5b7ad].includes(c);scene.add(m);
 }
 for(const [c, arr] of links){
  const m=new T.InstancedMesh(new T.BoxGeometry(1,1,1),mat(c),arr.length);arr.forEach((v,i)=>m.setMatrixAt(i,v));
  m.receiveShadow=true;scene.add(m);
 }
 return {entrance:[56,-227.5],tennis:tennis.length,courts:mux.length,pitches:2,canopies:4,stands:stadStand,track:{meters:Math.round(2*straight+2*Math.PI*(innerR+.30)),lanes,footprint:[outerR*2,straight+outerR*2]}};
})();
