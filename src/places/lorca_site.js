// Built to the PNOA plan, with elevations estimated from public photographs.
const localLorca=(()=>{
 if(!featured.culture)return null;
 const q=featured.culture.q,west=featured.culture.edges[6],side=featured.culture.edges[2];
 const base=heightAt(15.27,-12.1),threshold=base+.92;
 const stone=0xd0c8b7, warm=0xa59484, terra=0xa36b51, terraDark=0x87523b, red=0x985140, redPipe=0x923c31,
       frames=0xb3b6b0, paleMetal=0x767d7b, glass=0x485d69, shadedGlass=0x566268, soffit=0x464747;
 const manual=(a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);return {a,b,dx:dx/L,dz:dz/L,nx:dz/L,nz:-dx/L,L};};
 const main=[q[0],q[1],q[2],q[3]], outer=main.map((v,i)=>manual(v,main[(i+1)%4]));
 const [leftCorner,roofNE,rightCorner,roofSW]=main;
 const plan=(e,u,n)=>localPt(e,u,n);
 function skin(c,poly){
  const tri=T.ShapeUtils.triangulateShape(poly.map(([x,z])=>new T.Vector2(x,z)),[]);
  const list=[];
  for(const it of tri)for(const i of it){const [x,z,y]=poly[i];list.push(x,y,z);}
  return skinTriangles(c,list);
 }
 function skinTriangles(c,list){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(list,3));g.computeVertexNormals();
  const m=new T.Mesh(g,mat(c));m.castShadow=true;m.receiveShadow=true;scene.add(m);return m;
 }
 const yY=(v,y)=>[v[0],v[1],y];
 function panel(e,u,width,y,height,offset,color,depth=.055){edgeBox(color,e,u,y,offset,width,height,depth);}
 // Hand-drawn repeat textures: no imagery from the public photograph is embedded.
 function tileCanvas(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;
  t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t;
 }
 const clay=tileCanvas(512,256,(g,w,h)=>{
  g.fillStyle='#857166';g.fillRect(0,0,w,h);
  for(let row=0;row<8;row++)for(let col=-1;col<8;col++){
   const x=col*64+(row%2)*32,y=row*32,n=Math.floor(hashF(row*19+col*13+2)*26);
   g.fillStyle=`rgb(${133+n},${63+n},${47+n})`;g.fillRect(x+1,y+1,62,29);
   g.fillStyle='#f7c0a23c';g.fillRect(x+2,y+2,59,1);
   g.fillStyle='#56332744';g.fillRect(x+2,y+28,59,1);
   for(let j=0;j<24;j++){
    const r=hashF(row*172+col*31+j*4.08);
    g.fillStyle=r>.49?'#efd1a938':'#3e2d262e';
    g.fillRect(x+3+r*56,y+3+hashF(j*.717+col*2.85+row)*24,1+j%4,1);
   }
  }
 });
 const mineral=tileCanvas(256,128,(g,w,h)=>{
  g.fillStyle='#c9bfb1';g.fillRect(0,0,w,h);
  for(let j=0;j<1800;j++){
   const r=hashF(j*4.875+11);g.fillStyle=r>.52?'#fff5de42':'#52453922';
   g.fillRect(r*w,hashF(j*2.361+23)*h,1+j%4,1+j%2);
  }
  for(let x=0;x<w;x+=64){g.fillStyle='#8c827342';g.fillRect(x,0,1.15,h);}
 });
 const glazing=tileCanvas(192,256,(g,w,h)=>{
  const grad=g.createLinearGradient(0,0,22,h);
  [[0,'#788c9a'],[.26,'#546a77'],[.56,'#424e53'],[.65,'#53605e'],[1,'#2d3634']].forEach(([a,b])=>grad.addColorStop(a,b));
  g.fillStyle=grad;g.fillRect(0,0,w,h);
  g.fillStyle='#b9ccce22';g.beginPath();g.moveTo(20,0);g.lineTo(56,0);g.lineTo(112,h);g.lineTo(91,h);g.closePath();g.fill();
  g.fillStyle='#d2c2a011';g.fillRect(0,h*.66,w,h*.36);
 });
 const finishCache=new Map();
 function finish(e,u,y,n,w,h,map,repeatX,repeatY,name,color=0xffffff,roughness=.91){
  const key=[map.id,repeatX,repeatY,color,roughness].join(':');
  let surface=finishCache.get(key);
  if(!surface){
   const tex=map.clone();tex.repeat.set(repeatX,repeatY);tex.needsUpdate=true;
   surface=new T.MeshStandardMaterial({map:tex,color,roughness,side:T.DoubleSide});
   finishCache.set(key,surface);
  }
  const mesh=new T.Mesh(new T.PlaneGeometry(w,h),surface);
  const [x,z]=plan(e,u,n);mesh.name='Lorca · '+name;mesh.position.set(x,y,z);mesh.rotation.y=Math.atan2(e.nx,e.nz);
  mesh.receiveShadow=true;scene.add(mesh);return mesh;
 }
 function window(e,u,width,y,height,offset,variant=0){
  panel(e,u,width+.13,y,height+.12,offset-.012,frames,.075);
  panel(e,u,width,y,height,offset+.027,variant?shadedGlass:glass,.043);
  panel(e,u,.039,y,height,offset+.057,paleMetal,.045);
  panel(e,u,width,.0+y-height*.1,.041,offset+.058,frames,.045);
 }
 function pole(e,u,offset,under,top,r,color){
  const [x,z]=plan(e,u,offset);const m=new T.Mesh(new T.CylinderGeometry(r,r,Math.max(.09,top-under),14),mat(color));
  m.position.set(x,(under+top)*.5,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);
 }
 // Main volume is a tiled ring, separate from the west entrance pavilion.
 for(let i=0;i<outer.length;i++){
  const e=outer[i],L=e.L,fc=threshold,bayCount=Math.round(L/2.75);
  const exitSide=i===2, westSide=i===3;
  const n=exitSide?-1.35:0;
  // Close the terrain-dependent foundation rather than letting this corner hover over the plaza.
  const skirt=[];
  for(let j=0;j<Math.ceil(L);j++){
   const k=Math.ceil(L),A=plan(e,L*j/k,n-.012),B=plan(e,L*(j+1)/k,n-.012);
   const v=[A[0],Math.min(fc-.10,heightAt(...A)-.22),A[1]],w=[B[0],Math.min(fc-.10,heightAt(...B)-.22),B[1]];
   skirt.push(...v,...w,B[0],fc+.10,B[1],...v,B[0],fc+.10,B[1],A[0],fc+.10,A[1]);
  }
  skinTriangles(i===2?warm:terraDark,skirt);
  panel(e,L*.50,L,fc+4.0,8.05,n-.11,terra,.24);
  finish(e,L*.50,fc+4.0,n+.016,L-.018,8.036,clay,L/1.94,8.036/.504,"ladrillo del volumen");
  panel(e,L*.5,L,fc+.18,.36,n+.02,warm,.12);
  for(const [dy,hh] of [[2.28,.17],[4.70,.22],[7.49,.20]])panel(e,L*.5,L,fc+dy,hh,n+.04,terraDark,.11);
  for(let k=0;k<bayCount;k++){
   const u=L*(k+.5)/bayCount,w=L/bayCount*.80;
   window(e,u,w,fc+6.53,1.26,n+.055,k%3===0);
   if(!exitSide)window(e,u,w*.95,fc+3.99,1.20,n+.062,k%3===2);
   if(!westSide||u>L*.64)window(e,u,w*.88,fc+1.23,1.35,n+.060,k%3===0);
  }
  if(exitSide){
   // Continuous south terrace: its shape comes from the aerial survey and photos.
   const u=L*.51,w=L*.97, deck=fc+2.72,cap=fc+6.52;
   panel(e,u,w,deck-.15,.42,1.14,stone,3.8);
   panel(e,u,w,cap,.29,1.14,0xa99c8b,4.0);
   panel(e,u,w,cap+.14,.22,1.14,stone,4.12);
   finish(e,u,cap+.13,3.206,w-.03,.21,mineral,w/3.32,1,'canto del porche lateral');
   for(let j=0;j<=10;j++){
    const u=L*(.055+.90*j/10);
    panel(e,u,.47,(fc+deck)*.5-0.18,deck-fc+.35,2.50,stone,.53);
    pole(e,u,2.50,deck+.04,cap-.10,.050,paleMetal);
    if(j<10)window(e,u+L*.045,L*.078,deck+1.34,2.14,-1.19,j%2);
   }
   // The reference shows an opaque pale concrete guard at the outer gallery edge.
   panel(e,u,w,deck+.405,.96,2.95,stone,.27);
   finish(e,u,deck+.405,3.09,w-.03,.94,mineral,w/3.32,1,'antepecho del porche lateral');
   panel(e,u,w,deck+.916,.079,2.95,0xb7aa9b,.33);
  }
 }
 // The broad white sign faces WEST (15.6 m), not the shorter south return.
 const cover=[[14.77,-22.16],[27.87,-21.95],[20.33,-4.91],[14.68,-5.08]];
 const capTop=threshold+5.62,capBottom=capTop-.98,wp=west.L*.50;
 skin(stone,cover.map(p=>yY(p,capTop)));
 skin(soffit,cover.map(p=>yY(p,capBottom)));
 for(let i=0;i<4;i++){
  const e=manual(cover[i],cover[(i+1)%4]);
  panel(e,e.L*.5,e.L,(capTop+capBottom)/2,capTop-capBottom,0,stone,.18);
  finish(e,e.L*.5,(capTop+capBottom)/2,.094,e.L-.012,capTop-capBottom-.016,mineral,e.L/3.32,1,'hormigón de marquesina');
 }
 // Painted steel posts rise visibly from the pale stone piers.
 for(let i=0;i<5;i++){
  const u=west.L*(.105+i*.198),l=-.91, y0=threshold-.13, y1=threshold+3.10;
  panel(west,u,.72,(y0+y1)/2,y1-y0,l,stone,.57);
  finish(west,u,(y0+y1)/2,l+.291,.71,y1-y0-.01,mineral,.72,2.4,'acabado de pilastra');
  pole(west,u,l,y1-.04,capBottom,.155,redPipe);
  panel(west,u,.73,y0+.10,.12,l+.001,0xb7afa4,.586);
 }
 for(let i=0;i<12;i++){
  const u=west.L*(.047+i*.082),v=-2.18;
  const width=west.L*.081,c=[0x9eaeb7,0x718189,0x879391,0xb8b8b2][i%4];
  panel(west,u,width,threshold+3.67,1.97,v,glass,.095);
  finish(west,u,threshold+3.67,v+.051,width,1.965,glazing,1,1,'vidrio alto',c,.38);
  panel(west,u,width,threshold+1.30,2.34,v,shadedGlass,.090);
  finish(west,u,threshold+1.30,v+.051,width,2.32,glazing,1,1,'vidrio de entrada',c,.42);
  if(i>=2&&i<=9){
   panel(west,u,width*.90,threshold+.257,.285,v+.056,0x3f4544,.022);
   panel(west,u,width*.92,threshold+2.107,.046,v+.056,frames,.027);
   if(i%2===0)panel(west,u+width*.21,.04,threshold+1.055,.33,v+.088,0xb4b3a5,.044);
  }
  panel(west,u,.05,threshold+2.43,4.53,v+.07,frames,.078);
 }
 panel(west,wp,west.L*.985,threshold+2.54,.065,-2.08,frames,.085);
 const returnS=manual([20.34,-5.32],[14.80,-5.28]), returnN=manual([14.92,-21.83],[27.60,-21.67]);
 [returnS,returnN].forEach(e=>{
  panel(e,e.L*.5,e.L*.98,threshold+2.36,4.6,-.49,glass,.09);
  finish(e,e.L*.5,threshold+3.46,-.440,e.L*.98,2.40,glazing,5,1,'retorno acristalado',0x88959c,.42);
  finish(e,e.L*.5,threshold+1.16,-.440,e.L*.98,2.18,glazing,5,1,'retorno acristalado bajo',0x727d7b,.43);
  panel(e,e.L*.5,e.L*.98,threshold+2.26,.058,-.406,frames,.055);
  for(let i=0;i<=5;i++)panel(e,e.L*(.04+i*.18),.058,threshold+2.36,4.60,-.41,frames,.09);
 });
 // Sign and stair landing extend across the entire facing side, not just the door.
 const nameEdge=manual(cover[3],cover[0]);
 sign('CENTRO CULTURAL FEDERICO GARCÍA LORCA',nameEdge,nameEdge.L*.50,capTop-.46,.105,nameEdge.L*.83,.71,'#332822');
 for(let i=0;i<5;i++){
  const size=.47+i*.31,y=threshold-i*.176-.12;
  panel(west,wp,west.L*1.03+i*.10,y,.243,.18+i*.22,stone,size);
 }
 const arrival=manual([21.3,-4.68],[14.5,-4.41]);
 for(let i=0;i<3;i++)panel(arrival,arrival.L/2,arrival.L+i*.17,threshold-.19-i*.18,.28,i*.28,stone,.53+i*.1);
 // Roof: four pitched terracotta wings around the recessed mechanical court.
 const edgeRoof=[[31.88,-34.13],[67.15,-19.05],[51.80,16.0],[15.86,2.20]];
 const well=[[30.74,-17.10],[59.54,-4.89],[53.86,5.79],[25.81,-6.56]];
 const ridge=well.map((p,i)=>[mixR(edgeRoof[i][0],p[0],.85),mixR(edgeRoof[i][1],p[1],.85)]);
 const roofY=threshold+8.05,ridgeY=roofY+1.45,wellY=roofY+.18;
 for(let i=0;i<4;i++){
  const j=(i+1)%4;
  skin(i%2?0xa66650:0xb2745d,[yY(edgeRoof[i],roofY),yY(edgeRoof[j],roofY),yY(ridge[j],ridgeY),yY(ridge[i],ridgeY)]);
  skin(0x966b59,[yY(ridge[i],ridgeY),yY(ridge[j],ridgeY),yY(well[j],wellY),yY(well[i],wellY)]);
  const e=manual(edgeRoof[i],edgeRoof[j]);panel(e,e.L*.5,e.L,roofY-.046,.115,0,terraDark,.36);
 }
 skin(0xa6a59c,well.map(p=>yY(p,wellY)));
 const roofS=manual(edgeRoof[2],edgeRoof[3]);
 for(let i=0;i<11;i++){
  const u=4.75+i*2.39,[x,z]=plan(roofS,u,-1.55);
  const solar=new T.Mesh(new T.BoxGeometry(2.12,.08,1.07),mat(0x303e48));
  solar.position.set(x,roofY+.29,z);solar.rotation.set(.19,-Math.atan2(roofS.dz,roofS.dx),0,'YXZ');
  solar.receiveShadow=true;scene.add(solar);
 }
 const roofGlass=[[39.87,-14.03],[46.14,-11.19],[41.81,-3.53],[36.30,-5.87]];
 const ridgeGlass=[[41.15,-11.96],[39.34,-5.32]];
 const glY=wellY+.05,pk=wellY+1.10;
 const gw=0x80999d;
 skin(gw,[yY(roofGlass[0],glY),yY(roofGlass[1],glY),yY(ridgeGlass[0],pk)]);
 skin(gw,[yY(roofGlass[1],glY),yY(roofGlass[2],glY),yY(ridgeGlass[1],pk),yY(ridgeGlass[0],pk)]);
 skin(0xa1b3b0,[yY(roofGlass[2],glY),yY(roofGlass[3],glY),yY(ridgeGlass[1],pk)]);
 skin(0x94a9a7,[yY(roofGlass[3],glY),yY(roofGlass[0],glY),yY(ridgeGlass[0],pk),yY(ridgeGlass[1],pk)]);
 for(const [x,z,w,d] of [[33.7,-13.6,2.2,2.3],[36.4,-13.25,1.45,1.7],[51.7,-7.5,1.44,2.2],[54.8,-7,1.8,2.3],[53.1,-3.65,2.1,1.65]]){
  recordBox(0xb9bdbb,x,wellY+.34,z,w,.73,d,.36);
 }
 return {source:'PNOA + OSM + portada Universidad Popular municipal 2024/25',threshold,west:[west.a,west.b],east:main[1],ring:edgeRoof,court:roofGlass};
})();
