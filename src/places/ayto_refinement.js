// Ayuntamiento de Rivas: administrative annex vs. old Alcaldía.
// Explicitly modelled from the supplied façade references and IGN PNOA (0.2 m).
// This is an exterior art pass; shared deck trajectories and terrain sampling are left intact.
const aytoRefinement=(()=>{
 const q=D.b.find(b=>b[3]==='266311885')?.[0];
 if(!q||q.length<15)return null;
 const colors={terra:0xb26b52,terraB:0x9f583f,terracap:0xa46550,band:0x815e52,rail:0x747e7b,gl:0x4c6a73,
  frame:0x9eaca8,concrete:0xb5b7ad,pale:0xc2c3b9,blueWall:0x8e9da1,baseBlue:0x57767b,bottom:0x65818a,roof:0xa4a296,
  slab:0x777e7a,shadow:0x434d4f,railGlass:0x547c80,roofSolar:0x273b4d};
 const highBase=-2.30,H=8.68,lowY=1.56,corner=[-55.45,51.94];
 const tall=[...q.slice(0,10),corner,q[13],q[14]];
 const bridge=D.coreDetails.hallBridge, dx=bridge[1][0]-bridge[0][0], dz=bridge[1][1]-bridge[0][1], Len=Math.hypot(dx,dz);
 const side=([x,z])=>((x-bridge[0][0])*dz-(z-bridge[0][1])*dx)/Len;
 // Limit the low wing to the west of the existing pedestrian bridge: the OSM
 // envelope also includes its recessed undercroft, not just solid walls.
 const raw=[q[12],q[13],corner,q[9],q[10],q[11]],stone=[];
 for(let i=0;i<raw.length;i++){
  const a=raw[i], b=raw[(i+1)%raw.length], sa=side(a)-1.78,sb=side(b)-1.78;
  if(sa>=0)stone.push(a);
  if((sa>=0)!=(sb>=0)){const t=sa/(sa-sb);stone.push([mixR(a[0],b[0],t),mixR(a[1],b[1],t)]);}
 }
 function edge(a,b,normal=1){
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;
  return {a,b,L,dx,dz,nx:dz*normal,nz:-dx*normal};
 }
 function es(poly){
  const sign=Math.sign(poly.reduce((s,[x,z],i)=>{const [u,v]=poly[(i+1)%poly.length];return s+x*v-z*u;},0))||1;
  return poly.map((p,i)=>({...edge(p,poly[(i+1)%poly.length],sign),i}));
 }
 const xyz=(p,y)=>[p[0],y,p[1]];
 function plate(poly,y,c){
  const tri=T.ShapeUtils.triangulateShape(poly.map(([x,z])=>new T.Vector2(x,z)),[]);
  const list=tri.flatMap(t=>t.flatMap(i=>xyz(poly[i],y)));
  return customGeometry(list,mat(c));
 }
 function customGeometry(list,m){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(list,3));g.computeVertexNormals();
  const mesh=new T.Mesh(g,m);mesh.receiveShadow=mesh.castShadow=true;scene.add(mesh);return mesh;
 }
 function skin(e,n,y0,y1,c,depth=.115,a=.0,b=e.L){
  if(b-a>.013&&y1-y0>.013)edgeBox(c,e,(a+b)*.5,(y0+y1)*.5,n,b-a,y1-y0,depth);
 }
 const panelYs=[[2.56,4.14],[5.60,7.36]];
 const bluePanels=[0x4e6971,0x597781,0x567078,0x637b7e,0x506770];
 function lightGlazing(e,a,b,y0,y1,nameColor=bluePanels){
  const N=Math.max(2,Math.floor((b-a)/1.69)),w=(b-a)/N;
  skin(e,.02,y0,y1,colors.shadow,.16,a,b);
  for(let i=0;i<N;i++){
   const k=a+i*w, col=nameColor[i%nameColor.length];
   skin(e,.125,y0+.054,y1-.061,col,.070,k+.075,k+w-.054);
   edgeBox(0x9aa9a5,e,k,y0+(y1-y0)/2,.183,.059,y1-y0,.068);
   if(y1-y0>.84)skin(e,.187,y0+(y1-y0)*.39,y0+(y1-y0)*.39+.049,colors.frame,.050,k,k+w);
  }
  edgeBox(colors.frame,e,b,(y0+y1)/2,.183,.059,y1-y0,.068);
 }
 const panelColors=[0xa25039,0xa8583c,0xaf5b41,0xa5553c,0xb26246,0xab553d,0xa75138];
 let panelTiles=0, ventSlots=0, referenceBands=0;
 function tileBand(e,start,end,y0,y1,salt){
  const n=Math.max(2,Math.round((y1-y0)/.226)),h=(y1-y0)/n,w=1.28;
  for(let j=0;j<n;j++){
   const off=(j%3)*w*.36;
   for(let x=start-off,k=0;x<end;x+=w,k++){
    const a=Math.max(start,x)+.008,b=Math.min(end,x+w)-.008;
    skin(e,.142,y0+j*h+.008,y0+(j+1)*h-.008,panelColors[Math.floor(hashF(k*7.7+j*19.1+salt)*panelColors.length)],.057,a,b);
    if(b-a>.013)panelTiles++;
   }
  }
 }
 function louvres(e,a,b,y0,y1,visibleRows){
  lightGlazing(e,a,b,y0,y1);
  const N=visibleRows||Math.max(3,Math.round((y1-y0)/.245));
  for(let j=0;j<N;j++){
   const y=y0+(y1-y0)*(j+.47)/N;
   skin(e,.325,y,y+.068,0x964e38,.265,a-.035,b+.025);
   skin(e,.471,y+.05,y+.067,0xb37056,.031,a-.02,b+.01);
  }
  for(let u=a+.39;u<b;u+=2.76)
   edgeBox(0x596668,e,u,(y0+y1)/2,.239,.038,y1-y0,.066);
  if(visibleRows)referenceBands++;
 }
 function ventStrip(e,a,b,y){
  const w=.074;
  skin(e,.173,y-.037,y+.211,0x99533a,.022,a,b);
  for(let u=a+.031;u<b-.04;u+=w){
   skin(e,.197,y,y+.172,0x603329,.017,u,u+.026);
   ventSlots++;
  }
 }
 function ornament(e,u,y,n,w,h,format){
  const c=document.createElement('canvas');c.width=1024;c.height=340;
  const g=c.getContext('2d');g.textBaseline='top';
  const fg=format==='terracotta'?'#3e2d25':'#333e41';
  g.fillStyle=format==='terracotta'?'#e7d8c3':'#a35c48';
  if(format!=='terracotta'){g.beginPath();g.moveTo(20,46);g.lineTo(170,69);g.lineTo(92,313);g.closePath();g.fill();}
  g.fillStyle=format==='terracotta'?'#efe0cc':'#ece9da';
  const X=format==='terracotta'?79:95,Y=111;
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4,b=a+.26;
   g.beginPath();g.moveTo(X+13*Math.cos(a+.12),Y+13*Math.sin(a+.12));g.lineTo(X+42*Math.cos(a),Y+42*Math.sin(a));
   g.lineTo(X+43*Math.cos(b),Y+43*Math.sin(b));g.closePath();g.fill();
  }
  g.beginPath();g.arc(X,Y,16,0,Math.PI*2);g.fill();
  g.fillStyle=fg;g.font='800 79px system-ui';g.fillText('RIVAS VACIAMADRID',174,60,824);
  g.font='550 64px system-ui';g.fillText('Ayuntamiento',175,146,810);
  g.fillText('Servicios Administrativos',175,215,810);
  mural(c,e,u,y,n,w,h);
 }
 const front=es(tall);
 plate(tall,H-.11,colors.roof);
 for(const e of front){
  const n=e.i,local=Math.min(highBase,heightAt(...e.a),heightAt(...e.b),heightAt(...localPt(e,e.L*.5)))-.25;
  const courtyard=[0,1,2,3,4,5].includes(n),rear=[6,7,8,9,10].includes(n),lowCoarse=Math.min(-2.9,local);
  if(!courtyard&&!rear){skin(e,-.044,lowCoarse,1.58,colors.shadow);}
  else if(courtyard&&e.L>3)lightGlazing(e,.09,e.L-.10,lowCoarse,1.55);
  else if(rear&&e.L>2.6){
   if(n===9){
    const u=e.L*.29651, half=1.79;
    if(u-half>.35)lightGlazing(e,.11,u-half,lowCoarse,1.42,[0x485c5d,0x637b79,0x4b6162]);
    if(u+half<e.L-.35)lightGlazing(e,u+half,e.L-.10,lowCoarse,1.42,[0x485c5d,0x637b79,0x4b6162]);
   }else lightGlazing(e,.11,e.L-.10,lowCoarse,1.42,[0x485c5d,0x637b79,0x4b6162]);
   // Rear walk crosses beneath the overhang, no fake wall at its endpoint.
  }
  for(const [a,b] of [[1.50,2.52],[4.12,5.61],[7.34,H-.055]])skin(e,.033,a,b,n%4?colors.terra:colors.terraB,.19);
  for(const [a,b] of [[1.57,2.44],[4.19,5.53],[7.41,H-.10]])
   tileBand(e,.038,e.L-.039,a,b,n*7.1+a);
  if([1,2,8,9,10,11,12].includes(n)&&e.L>7){
   ventStrip(e,e.L*.15,e.L*.59,4.35);
   if(n===11||n===1)ventStrip(e,e.L*.67,e.L*.90,4.35);
  }
  for(const [a,b] of panelYs){
   if(e.L>10){
    const cuts=n===1?[[.12,e.L*.89],[e.L*.92,e.L-.09]]:
     n===8||n===9?[[.10,e.L*.62],[e.L*.665,e.L-.10]]:[[.12,e.L-.12]];
    for(const [l,h] of cuts)louvres(e,l,h,a,b,n===11||n===12?6:0);
   }else if(e.L>2.2&&[0,2,3,5,7,8,10,11,12].includes(n))louvres(e,.16,e.L-.16,a,b);
   else skin(e,.054,a,b,colors.terra,.13);
  }
  skin(e,.068,H-.10,H+.13,colors.terracap,.28);
  skin(e,-.51,H+.11,H+.43,colors.pale,.13);
  if(courtyard&&e.L>7)for(let k=.47;k<e.L-.35;k+=5.92){
   const [x,z]=localPt(e,k,.63),b=Math.min(heightAt(x,z),highBase)-.10;
   const g=new T.CylinderGeometry(.153,.166,1.59-b,12),o=new T.Mesh(g,mat(0xb9bdb2));
   o.position.set(x,(1.59+b)*.5,z);o.castShadow=o.receiveShadow=true;scene.add(o);
  }
 }
 ornament(front[1],front[1].L*.65,2.02,.246,6.70,1.45,'terracotta');
 // Reflected blue glazing is still readable in the shaded lower facade.
 // Subtle emissive bias only on panes; one mesh per shade, no injected lights.
 const lower=new Map();
 function lowerQuad(col,e,a,b,y0,y1,n){
  if(!lower.has(col))lower.set(col,[]);
  const A=xyz(localPt(e,a,n),y0),B=xyz(localPt(e,b,n),y0),
   C=xyz(localPt(e,b,n),y1),D=xyz(localPt(e,a,n),y1);
  lower.get(col).push(...A,...B,...C,...A,...C,...D);
 }
 for(const i of [1,2,4,5]){
  const e=front[i];if(e.L<3.0)continue;
  const lo=Math.min(-2.81,heightAt(...e.a)-.12,heightAt(...e.b)-.12);
  const K=Math.max(2,Math.round(e.L/1.82));
  for(let k=0;k<K;k++){
   const a=k*e.L/K+.055,b=(k+1)*e.L/K-.055;
   const palette=[0x4e696b,0x58808d,0x607a7d,0x4c6066,0x658383];
   lowerQuad(palette[(i+k)%5],e,a,b,lo+.14,-.96,.237);
   lowerQuad(palette[(i+k+1)%5],e,a,b,-.90,1.43,.237);
   lowerQuad(0x9ca8a1,e,a-.031,a+.016,lo+.02,1.49,.249);
   lowerQuad(0x94a29d,e,a,b,-.946,-.89,.250);
   lowerQuad(0x879697,e,a,b,.42,.465,.250);
  }
 }
 for(const [col,verts] of lower){
  const m=new T.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.42,roughness:.52,metalness:.1,side:T.DoubleSide});
  const o=customGeometry(verts,m);o.castShadow=false;
 }
 // Broad blue-grey low wing; masonry/drip line above a ribbed teal translucent ribbon.
 plate(stone,lowY,0xaaa18d);
 const low=es(stone);
 for(const e of low){
  const lo=Math.min(heightAt(...localPt(e,e.L*.5)),heightAt(...e.a),heightAt(...e.b))-1.4;
  skin(e,-.025,lo,lowY,colors.blueWall,.17);
  skin(e,.095,lo+.014,lowY-1.10,colors.baseBlue,.080);
  for(let u=.16;u<e.L-.13;u+=.227)skin(e,.152,lo+.06,lowY-1.16,0x67848a,.038,u,u+.024);
  for(let y=lowY-1.02;y<lowY-.18;y+=.353)
   skin(e,.069,y,y+.024,0x7d8e91,.036,.03,e.L-.027);
  skin(e,.086,lowY-.089,lowY+.035,0xb6b8ad,.18);
 }
 const nameFace=low.filter(e=>e.L>6&&e.nz>.36).sort((a,b)=>a.L*.18+localPt(a,a.L/2)[1]-(b.L*.18+localPt(b,b.L/2)[1])).at(-1)||low[4];
 // Courses on the masonry carrying the municipal wordmark, set back from the text.
 const stoneColors=[0xa2ada9,0xadb8b1,0x9ca9a8,0xaab5b1,0xa5afa9,0xb2b9b1];
 let stoneTiles=0;
 for(let j=0;j<4;j++){
  const y=lowY-2.37+j*.575,offset=(j%2)*.49;
  for(let u=-offset,k=0;u<nameFace.L;u+=1.02,k++){
   const a=Math.max(.07,u)+.011,b=Math.min(nameFace.L-.07,u+1.02)-.011;
   skin(nameFace,.179,y+.008,y+.567,stoneColors[Math.floor(hashF(k*3.23+j*7.9)*stoneColors.length)],.046,a,b);
   if(b-a>.013)stoneTiles++;
  }
 }
 ornament(nameFace,nameFace.L*.33,lowY-.72,.225,Math.min(nameFace.L*.80,8.15),1.48,'stone');
 // Low wing to the right of the south entry, whose mural is a six-colour geometric design.
 const muralE=edge([-42.34,61.78],[-21.45,70.15],-1),mY=.23,mW=muralE.L;
 skin(muralE,-.20,-2.62,mY,0x668285,.31);
 skin(muralE,-.07,mY-1.22,mY+.08,0x3e4c4e,.22);
 skin(muralE,-.18,mY+.055,mY+.32,0xc0baaa,1.82);
 const muralCanvas=document.createElement('canvas');muralCanvas.width=1024;muralCanvas.height=144;
 const ctx=muralCanvas.getContext('2d');
 const pal=[['#d6c686','#b9ac77','#e0d39d'],['#cfb987','#ba8f71','#d9af91'],['#bd8da1','#b07e95','#aa929f'],['#8d8ba5','#aa91aa','#7e86a2'],['#6f9fae','#70aeb8','#7091a8']];
 for(let i=0;i<5;i++){
  const x=106+i*203,o=70,R=70;
  const points=Array.from({length:6},(_,j)=>[x+R*Math.cos(Math.PI*j/3),o+R*Math.sin(Math.PI*j/3)]);
  for(let j=0;j<3;j++){
   ctx.beginPath();ctx.moveTo(x,o);
   for(let v=0;v<=2;v++)ctx.lineTo(...points[(2*j+v)%6]);
   ctx.closePath();ctx.fillStyle=pal[i][j];ctx.fill();
  }
 }
 mural(muralCanvas,muralE,mW*.52,mY-.56,.077,mW*.90,1.22);
 // Narrow visual trench beside the low west wing: geometry traces the real path,
 // preserving the existing hallSouth gameplay deck. A low stone cap keeps it legible.
 const trench=edge([-84.55,63.72],[-70.75,31.12]), trenchN=trench.L;
 const trenchSurface=[],count=Math.ceil(trenchN/.38);
 function trenchVertex(u,v){
  const q=localPt(trench,u,v);return xyz(q,heightAt(...q)+.037);
 }
 for(let i=0;i<count;i++)for(let j=0;j<6;j++){
  const a=trenchN*i/count,b=trenchN*(i+1)/count,v=(j/6-.5)*2.32,w=((j+1)/6-.5)*2.32;
  const A=trenchVertex(a,v),B=trenchVertex(a,w),C=trenchVertex(b,w),D=trenchVertex(b,v);
  // terrain-conforming finish; no new collider, no change to walking level.
  trenchSurface.push(...A,...C,...B,...A,...D,...C);
 }
 const trenchFinish=customGeometry(trenchSurface,new T.MeshStandardMaterial({color:0x758482,roughness:.95,side:T.DoubleSide}));
 trenchFinish.castShadow=false;trenchFinish.name='Pavimento de la rampa de Servicios';
 for(let i=0;i<19;i++){
  const u=(i+.5)*trenchN/19,w=trenchN/19+.026;
  for(const s of [-1,1]){
   const h=heightAt(...localPt(trench,u,s*1.38));
   edgeBox(0xc0c0b4,trench,u,h+.135,s*1.29,w,.33,.23);
   if(s===-1&&i>1)edgeBox(0x8b9591,trench,u,h+.52,s*1.28,w,.042,.044);
  }
 }
 // The translucent public fronts of the existing hallFront bridge; same width and slope.
 const frontDeck=coreDecks.find(d=>d.id==='hallFront');
 const deckEdge=edge(frontDeck.a,frontDeck.b);
 const glassM=new T.MeshStandardMaterial({color:0x699895,transparent:true,opacity:.35,roughness:.36,side:T.DoubleSide,depthWrite:false});
 const glassVerts=[];
 for(const n of [-2.64,2.64])for(let i=0;i<18;i++){
  const u=deckEdge.L*i/18,f=deckEdge.L*(i+1)/18,y=mixR(frontDeck.ya,frontDeck.yb,i/18),yy=mixR(frontDeck.ya,frontDeck.yb,(i+1)/18);
  const a=xyz(localPt(deckEdge,u,n),y+.14),b=xyz(localPt(deckEdge,f,n),yy+.14),c=xyz(localPt(deckEdge,f,n),yy+.82),d=xyz(localPt(deckEdge,u,n),y+.82);
  glassVerts.push(...a,...b,...c,...a,...c,...d);
  edgeBox(0x849b98,deckEdge,u,y+.51,n,.052,.85,.063);
 }
 const barrier=customGeometry(glassVerts,glassM);barrier.castShadow=false;barrier.renderOrder=2;
 // Keep the solar rows around the rooftop plant instead of colouring the whole roof.
 function arrayAt(e,u,n,xx,zz){
  const p=localPt(e,u,n),angle=-Math.atan2(e.dz,e.dx);
  recordBox(colors.roofSolar,p[0],H+.132,p[1],xx,.095,zz,angle);
  const cols=Math.floor(xx/.94);
  for(let k=0;k<=cols;k++)edgeBox(0x657584,e,u+(k/cols-.5)*xx,H+.188,n,.017,.024,zz);
  edgeBox(0x627381,e,u,H+.191,n,xx,.026,.046);
 }
 const f=front[1];
 for(const n of [-1.83,-4.71])for(const u of [3.61,10.67,17.74])arrayAt(f,u,n,6.64,2.42);
 for(const n of [-18.81,-21.69])for(const u of [4.11,11.44,18.79])arrayAt(f,u,n,6.82,2.46);
 for(const u of [1.32,3.54,5.81])for(const n of [-7.5,-11.1,-14.5])arrayAt(f,u,n,1.9,2.95);
 for(const [u,n,w,h,d] of [[f.L*.56,-10.65,7,1.30,5.12],[f.L*.74,-10.93,2.37,1.45,3.5],[f.L*.53,-15,6.90,.73,1.8]]){
  const [x,z]=localPt(f,u,n);recordBox(0x9ca5a3,x,H+h*.5,z,w,h,d,-Math.atan2(f.dz,f.dx));
  recordBox(0xc0b8a8,x,H+h+.045,z,w,.089,d,-Math.atan2(f.dz,f.dx));
 }
 // Long concrete benches and bicycle loops outside the administrative glass.
 const court=edge([-31.70,8.82],[-16.12,15.64]);
 for(const [u,n] of [[3.31,.0],[9.52,.38],[14.12,-.41]]){
  const y=heightAt(...localPt(court,u,n));
  edgeBox(0xaaaead,court,u,y+.427,n,3.10,.22,.555);
  for(const k of [-1.22,1.22])edgeBox(0x8f9692,court,u+k,y+.26,n,.30,.43,.48);
 }
 const bike=edge([-33.4,16.9],[-29.07,18.68]);
 for(let i=0;i<7;i++){
  const u=.31+i*.62,[x,z]=localPt(bike,u,.22),y=heightAt(x,z);
  for(const k of [-.21,.21])edgeBox(0x939c98,bike,u+k,y+.27,.22,.045,.58,.051);
  edgeBox(0xa6aeaa,bike,u,y+.56,.22,.45,.045,.056);
 }
 return {annex:'266311885',clockBuilding:'658268332',mainWall:true,lowSiac:true,frontDeck:frontDeck.width,westSlit:trenchN,trenchTriangles:trenchSurface.length/9,facadeArt:{panelTiles,ventSlots,referenceBands,stoneTiles}};
})();
