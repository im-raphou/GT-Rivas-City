const municipal=(()=>{
 const around=D.coreDetails;
 const old=D.b.find(b=>b[3]==='658268332'),annex=D.b.find(b=>b[2]==='hall'),mall=D.b.find(b=>b[2]==='mall');
 if(!old||!annex||!mall)return null;
 const colors={terra:0xa25a42,terraLight:0xb97962,stone:0xc9c3aa,limestone:0xc7c8bb,soffit:0x777e77,glass:0x5c767a,shadowGlass:0x384a51,rail:0x687977,silver:0xb1b5b0,darkMetal:0x555d60,intermediate:0x8d9596};
 const brickTextures=(()=>{
  const c=document.createElement('canvas');c.width=512;c.height=256;
  const g=c.getContext('2d');g.fillStyle='#695b50';g.fillRect(0,0,512,256);
  for(let y=0;y<8;y++)for(let x=-1;x<8;x++){
   const h=Math.floor(hashF(y*13+x+16)*24),xx=x*64+(y%2?32:0);
   g.fillStyle=`rgb(${154+h},${92+h},${68+h})`;g.fillRect(xx+1,y*32+1,62,30);
   for(let i=0;i<36;i++){g.fillStyle=hashF(i+x*y+.5)>.5?'#94817229':'#2d1f1a26';g.fillRect(xx+3+hashF(i*.527+x)*58,y*32+3+hashF(i+y*.918)*25,2+i%3,1);}
  }
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return tex;
 })();
 function brick(e,u,y,n,w,h){
  const copy=brickTextures.clone();copy.repeat.set(w/2.06,h/.69);copy.needsUpdate=true;
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:copy,roughness:.92,color:0xe9ddd2}));
  const [x,z]=localPt(e,u,n);m.position.set(x,y,z);m.rotation.y=Math.atan2(e.nx,e.nz);
  m.receiveShadow=true;scene.add(m);
 }
 const roll=(q)=>Math.sign(q.reduce((s,[x,z],i)=>{const [u,v]=q[(i+1)%q.length];return s+x*v-z*u;},0));
 function E(a,b,normal=1){const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);
  return {a,b,L,dx:dx/L,dz:dz/L,nx:dz/L*normal,nz:-dx/L*normal};}
 const edges=q=>q.map((p,i)=>E(p,q[(i+1)%q.length],roll(q)));
 const P=(p,y)=>[p[0],y,p[1]];
 function from(arr,c){if(!arr.length)return null;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(arr,3));g.computeVertexNormals();const obj=new T.Mesh(g,mat(c));obj.castShadow=true;obj.receiveShadow=true;scene.add(obj);return obj;}
 function fill(q,y,c){const a=[],tri=T.ShapeUtils.triangulateShape(q.map(([x,z])=>new T.Vector2(x,z)),[]);
  for(const u of tri)for(const i of u){a.push(...P(q[i],typeof y==='function'?y(q[i]):y));}return from(a,c);}
 function rail(e,lo,hi,y,n,c=colors.rail){
  edgeBox(c,e,(lo+hi)/2,y+.92,n,hi-lo,.069,.061);
  edgeBox(c,e,(lo+hi)/2,y+.13,n,hi-lo,.037,.045);
  for(let u=lo+.08;u<=hi;u+=.247)edgeBox(c,e,u,y+.51,n,.037,.84,.042);
 }
 function podium(q,top,c){
  fill(q,top,c);
  for(const e of edges(q)){
   const mid=localPt(e,e.L*.5),g=heightAt(...mid)-.16,y=(top+g)*.5;
   if(top>g)edgeBox(c,e,e.L*.5,y,0,e.L,top-g,.15);
  }
 }
 function wall(e,u,y,n,w,h,c){edgeBox(c,e,u,y,n,w,h,.14);}
 function window(e,u,y,n,w,h,panes=3,c=colors.glass){
  wall(e,u,y,n-.038,w+.14,h+.14,colors.silver);
  edgeBox(c,e,u,y,n+.043,w,h,.09);
  for(let j=1;j<panes;j++)edgeBox(colors.rail,e,u+w*(j/panes-.5),y,n+.102,.045,h,.066);
  edgeBox(0x9ea9a7,e,u,y-h*.20,n+.11,w,.049,.044);
 }
 function shell(q,base,roof,wallC,roofC,portal=null){
  const es=edges(q);fill(q,roof,roofC);
  for(const e of es){
   const under=Math.min(base-.20,heightAt(...localPt(e,e.L*.5))-.31);
   if(portal&&e.i===undefined&&es.indexOf(e)===portal.index){
    const U=e.L*portal.u,low=Math.max(.10,U-2.0),hi=Math.min(e.L-.10,U+2.0),lintel=1.22;
    wall(e,low*.5,(roof+under)*.5,-.06,low+.02,roof-under,wallC);
    wall(e,(hi+e.L)*.5,(roof+under)*.5,-.06,e.L-hi+.02,roof-under,wallC);
    wall(e,(low+hi)*.5,(roof+lintel)*.5,-.06,hi-low+.03,roof-lintel,wallC);
    brick(e,low*.5,(roof+under)*.5,.018,Math.max(.09,low-.03),roof-under-.03);
    brick(e,(hi+e.L)*.5,(roof+under)*.5,.018,Math.max(.09,e.L-hi-.03),roof-under-.03);
    brick(e,(low+hi)*.5,(roof+lintel)*.5,.018,hi-low-.02,roof-lintel-.03);
   }else wall(e,e.L*.5,(roof+under)*.5,-.06,e.L,roof-under,wallC);
   edgeBox(roofC,e,e.L*.5,roof-.08,.09,e.L,.16,.29);
  }
  return es;
 }
 function narrowGable(q,y,rise){
  const unit=(a,b,t)=>[mixR(a[0],b[0],t),mixR(a[1],b[1],t)];
  const p=unit(q[0],q[3],.50),r=unit(q[1],q[2],.50);
  const a=P(q[0],y),b=P(q[1],y),c=P(q[2],y),d=P(q[3],y),j=P(p,y+rise),k=P(r,y+rise);
  from([...a,...b,...k,...a,...k,...j],0xa1674e);
  from([...c,...d,...j,...c,...j,...k],0x945b46);
  from([...a,...j,...d,...b,...c,...k],0x974f3d);
  const e=E(p,r);edgeBox(0x87523f,e,e.L*.5,y+rise+.02,0,e.L,.09,.19);
 }
 function keepCollision(q,kind){const xx=q.map(p=>p[0]),zz=q.map(p=>p[1]);blocks.push({q,l:Math.min(...xx),r:Math.max(...xx),t:Math.min(...zz),b:Math.max(...zz),kind});}
 function label(text,e,u,y,n,w,h,bg=null,fg='#323630'){sign(text,e,u,y,n,w,h,fg,bg);}
 // West: 2006 administrative annex. It is not the clock-tower building.
 const a=annex[0], b0=-2.30,wallT=b0+10.98;
 keepCollision(a,'hall');
 const deckGroups814=new Map();let deckCount814=0;
 function deckQuad814(id,arr,c){
  const key=id+':'+c;
  let g=deckGroups814.get(key);if(!g){g={id,c,p:[]};deckGroups814.set(key,g);}
  g.p.push(...arr);deckCount814++;
 }
 // The stair, separate front plinth and the street-level south connection all remain distinct.
 for(const d of coreDecks){
  const e=E(d.a,d.b), N=d.steps||Math.max(3,Math.ceil(e.L/1.32));
  for(let i=0;i<N;i++){
   const k=i/N,j=(i+1)/N,u=e.L*(i+.50)/N;
   const f=d.steps?k:(i+.5)/N;
   const yy=mixR(d.ya,d.yb,f);
   if(d.steps){
    const base=heightAt(...localPt(e,u))-.11;
    const h=d.id==='hallNorth'?Math.max(.15,yy-base):.210;
    edgeBox(d.id==='hallNorth'?0xa4a69e:colors.stone,e,u,yy-h*.5,0,e.L/N+.062,h,d.width);
    if(d.id==='hallNorth'){
     edgeBox(0xddd4bd,e,u-e.L/N*.47,yy+.005,0,.057,.024,d.width+.035);
     if(i===0||i===N-1)for(let k=0;k<8;k++)edgeBox(0xa0824f,e,u,yy+.013,(k-3.5)*d.width/8,.120,.015,1.08);
     if(i%2===0)for(const v of [-5.98,-2.14,2.14,5.98])edgeBox(colors.rail,e,u,yy+.45,v,.051,.90,.056);
    }
   }else{
    const p0=e.L*k,p1=e.L*j,loY=mixR(d.ya,d.yb,k),hiY=mixR(d.ya,d.yb,j),w=d.width*.5;
    const a=localPt(e,p0,-w),b=localPt(e,p1,-w),c=localPt(e,p1,w),z=localPt(e,p0,w);
    deckQuad814(d.id,[...P(a,loY),...P(b,hiY),...P(c,hiY),...P(a,loY),...P(c,hiY),...P(z,loY)],colors.limestone);
    if(d.id==='hallSouth'||d.id==='piruliWalk'){
     for(const side of [-w,w]){
      const A=localPt(e,p0,side),B=localPt(e,p1,side);
      deckQuad814(d.id,[...P(A,loY),...P(B,hiY),...P(B,hiY-.37),...P(A,loY),...P(B,hiY-.37),...P(A,loY-.37)],colors.soffit);
      const points=[localPt(e,p0,side),localPt(e,p1,side)];
      const axis=new T.Vector3(points[1][0]-points[0][0],hiY-loY,points[1][1]-points[0][1]),[rx,rz]=localPt(e,u,side);
      const hand=new T.Mesh(new T.BoxGeometry(axis.length()+.018,.067,.068),mat(colors.rail));
      hand.position.set(rx,(loY+hiY)*.5+1.02,rz);hand.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),axis.normalize());scene.add(hand);
      edgeBox(colors.rail,e,u,yy+.13,side,e.L/N+.03,.045,.045);
      for(let j=1;j<=4;j++)edgeBox(colors.rail,e,p0+(p1-p0)*j/5,mixR(loY,hiY,j/5)+.52,side,.031,.89,.032);
      edgeBox(colors.rail,e,p0,loY+.52,side,.058,.98,.060);
     }
    }else if(i>2){
     const under=heightAt(...localPt(e,u))-.12,depth=yy-under;
     if(depth>.15)edgeBox(colors.stone,e,u,under+depth*.5,0,e.L/N+.08,depth,d.width-.07);
     if(i%2===0)for(const s of [-w,w])edgeBox(colors.rail,e,u,yy+.37,s,.054,.65,.063);
    }
   }
  }
  if(d.id==='hallNorth'){
   for(const v of [-5.98,-2.14,2.14,5.98])for(let i=0;i<8;i++){
    const u=e.L*(i+.50)/8;const delta=(d.yb-d.ya)/8;
    const xx=e.L/8,slant=Math.hypot(xx,delta);
    const [x,z]=localPt(e,u,v),geo=new T.BoxGeometry(slant+.03,.062,.060);
    const R=new T.Mesh(geo,mat(colors.rail));R.position.set(x,mixR(d.ya,d.yb,u/e.L)+.89,z);
    const target=new T.Vector3(e.dx,delta/xx,e.dz).normalize();R.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),target);R.castShadow=true;scene.add(R);
   }
   continue;
  }
  if(d.id==='hallSouth'&&!d.join){
   const [x,z]=localPt(e,e.L*.51),g=heightAt(x,z),top=mixR(d.ya,d.yb,.51)-.33;
   if(top>g+.15)recordBox(colors.stone,x,(top+g)/2,z,.49,top-g,.70,-Math.atan2(e.dz,e.dx));
   if(rearThreshold.index>=0){
    // Part of the mapped path is beneath the overhang. Its end is not the first outline hit.
    const u=e.L*rearThreshold.t+1.62,span=e.L-u+.30;
    for(const n of [-1,1]){
     edgeBox(0x696963,e,u+span*.5,d.yb+1.10,n*1.35,span,2.25,.17);
     edgeBox(0xa6a194,e,u+span*.5,d.yb+.18,n*1.30,span,.17,.12);
     for(const m of [.15,.54,.91])edgeBox(0xdcd0a5,e,u+span*m,d.yb+2.47,n*.82,1.30,.041,.067);
    }
    edgeBox(0x827f74,e,u+span*.5,d.yb+2.69,0,span,.24,2.87);
    const rear=E(localPt(e,e.L+.03,-1.34),localPt(e,e.L+.03,1.34));
    const k=rear.L*.5,y0=d.yb;
    window(rear,k,y0+1.22,0,2.45,2.44,2,0x354849);
    edgeBox(colors.limestone,rear,k,y0+2.56,.095,2.65,.22,.21);
    edgeBox(colors.rail,rear,k-.16,y0+1.10,.10,.26,.041,.048);
    edgeBox(colors.rail,rear,k+.16,y0+1.10,.10,.26,.041,.048);
   }
  }
 }
 for(const [key,g] of deckGroups814){
  const m=from(g.p,g.c);m.name='Superficies municipales · '+key;
 }
 globalThis.rivasDeckBatch814={source:deckCount814,meshes:deckGroups814.size,vertices:deckCount814*6,keys:[...deckGroups814].map(([key,g])=>({key,vertices:g.p.length/3}))};
 // East: original Alcaldía's L, pale entrance core, colonnade, clock and open terrace.
 const o=old[0],Y=heightAt(31.37,16.9),oE=shell(o,Y-.19,Y+8.08,0xa57058,0x946753);
 keepCollision(o,'alcaldia');
 const main=E([31.16,16.21],[22.18,45.60],1);
 main.nx=-.96;main.nz=-.29;
 const L=main.L;
 // Shallow terracotta ridges follow the proportions in the civic reference.
 narrowGable([[29.98,20.28],[24.75,35.04],[33.74,38.52],[38.49,23.44]],Y+8.08,.96);
 narrowGable([[25.25,36.73],[22.40,45.52],[30.13,48.76],[33.08,39.95]],Y+8.08,.62);
 for(const [x,z] of D.civicRoof.hvac_hall){
  recordBox(0x969990,x,wallT+.43,z,1.23,.86,.88,-.39);
  recordBox(0x616e70,x,wallT+.886,z,1.04,.04,.62,-.39);
 }
 // Public front facing the square (photo reference: town hall from the west).
 // The clerestory is a slim ribbon above a tall continuous curtain wall, not
 // a second row of uniform floor-height windows.
 const glazing={panels:0,clerestory:0};
 for(let j=0;j<7;j++){
  const u=(j+.44)*L/7;
  edgeBox(colors.limestone,main,u,Y+1.24,1.37,.54,2.62,.52);
  if(j>0)window(main,u+.78,Y+1.02,.16,.79,1.79,1,0x405257);
 }
 brick(main,L*.54,Y+5.73,.18,L*.90,4.27);
 const longStart=L*.13,longEnd=L*.974,span=longEnd-longStart;
 edgeBox(0x5c6867,main,(longStart+longEnd)*.5,Y+4.25,.25,span,1.89,.112);
 const widths=[1.0,1.25,1.10,.77,1.24,1.02,1.17,.82,1.02,.86,1.13,1.02],sum=widths.reduce((a,b)=>a+b,0);
 const colorsPane=[0x577a86,0x4a6978,0x468396,0x496d75,0x578492,0x306d8a,0x527783,0x476d7e,0x58849a,0x5b8595,0x416b7a,0x507987];
 let tab=longStart;
 for(let j=0;j<widths.length;j++){
  const w=span*widths[j]/sum,u=tab+w*.5;
  edgeBox(colorsPane[j],main,u,Y+4.24,.317,w-.064,1.77,.056);
  if(j%4!==2)edgeBox(0xa6b2ac,main,u,Y+4.09+(j%3)*.10,.355,w,.047,.061);
  edgeBox(0xa5afa9,main,tab,Y+4.25,.36,.065,1.89,.064);
  glazing.panels++;tab+=w;
 }
 for(const v of [3.30,5.19])edgeBox(colors.frame||0xa1aca7,main,(longStart+longEnd)*.5,Y+v,.359,span+.06,.078,.073);
 for(let j=0;j<10;j++){
  const w=L*.74/10,u=L*.20+(j+.50)*w;
  edgeBox(j%3?0x718992:0x5a707a,main,u,Y+6.96,.29,w-.042,.31,.095);
  edgeBox(0x7d8178,main,u-w*.5,Y+6.96,.343,.039,.34,.06);
  glazing.clerestory++;
 }
 edgeBox(colors.limestone,main,L*.51,Y+2.94,1.02,L+.36,.69,2.67);
 edgeBox(colors.terra,main,L*.51,Y+7.62,.28,L+.35,.58,.62);
 const clockAt=[32.57,19.37],clockHeight=15.4;
 const frontNormal=[-.925,-.38], along=[.38,-.925], tx=clockAt[0]+frontNormal[0]*1.98,tz=clockAt[1]+frontNormal[1]*1.98;
 const tower=E([tx-along[0]*2.29,tz-along[1]*2.29],[tx+along[0]*2.29,tz+along[1]*2.29],1);
 const tc=tower.L*.5;
 edgeBox(colors.limestone,tower,tc,Y+clockHeight/2,-1.98,4.58,clockHeight,3.98);
 edgeBox(colors.soffit,tower,tc,Y+clockHeight+.10,-1.98,4.72,.16,4.15);
 addClock(tower,tc,Y+11.72,.10);
 const towerReturn=E(localPt(tower,0,-3.97),localPt(tower,0,.01));
 addClock(towerReturn,towerReturn.L*.50,Y+11.72,.075);
 edgeBox(0x525e60,tower,tc,Y+3.40,.33,1.86,.70,.70);
 edgeBox(colors.limestone,tower,tc,Y+2.98,.37,2.03,.15,.78);
 window(tower,tc,Y+4.18,.073,1.45,1.38,2,0x55787f);
 for(let i=0;i<3;i++){const u=tc+(i-1)*.52;edgeBox(0x8e928a,tower,u,Y+4.69,.67,.029,1.83,.036);edgeBox(i===1?0xcdb747:0xa4322d,tower,u+.14,Y+5.05,.68,.29,.54,.042);}
 label('RIVAS VACIAMADRID',main,L*.56,Y+3.02,2.39,L*.31,.31,null,'#323a36');
 label('Ayuntamiento  ·  Alcaldía',main,L*.56,Y+2.68,2.39,L*.26,.20,null,'#39423b');
 // Mall: grey industrial/metal skin, recessed dark glazing on its street fronts.
 const mq=mall[0], mE=edges(mq), M=heightAt(15,-43)-.15, mH=M+9.98;
 shell(mq,M-1.2,mH,0xa0a8a6,0xa6a59a);keepCollision(mq,'mall');
 const mainSides=new Set([1,2,3,4,6,7,8,9,10,12,13,14,18,19,20,36,37,38,39,40,41]);
 for(let i=0;i<mE.length;i++){
  const e=mE[i],L=e.L;if(L<3.8)continue;
  const u=L*.5;
  edgeBox(i%3===0?0xa6aaa6:0x979e9f,e,u,M+6.88,.17,L-.09,4.91,.24);
  edgeBox(0x676f6f,e,u,M+4.30,.30,L-.05,.36,.33);
  for(let n=1;n<Math.floor(L/2.1);n++){
   edgeBox(0x758080,e,n*2.1,M+6.96,.29,.028,4.62,.041);
  }
  if(mainSides.has(i)){
   const ground=heightAt(...localPt(e,u,.1));
   window(e,u,ground+1.83,.24,L*.95,3.0,Math.max(2,Math.round(L/1.75)),colors.shadowGlass);
   edgeBox(colors.darkMetal,e,u,ground+3.80,.97,L,.28,1.83);
  }
 }
 // Plaza access and Bambú remain on the south-west frontage.
 const oldB=mE[2], bu=oldB.L-3.85,[bx,bz]=localPt(oldB,bu,.14),by=heightAt(bx,bz)+.05;
 edgeBox(0x25292a,oldB,bu,by+1.55,.47,7.15,3.10,.36);
 edgeBox(0x3a4242,oldB,bu,by+1.24,.68,2.52,2.27,.065);
 label('BAMBÚ',oldB,bu,by+2.59,.70,5.08,.64,null,'#f3d9a3');
 label('B-27',oldB,bu+2.6,by+1.62,.707,.71,.25,null,'#d4d7cf');
 featured.bambu={e:{...oldB},u:bu,l:bx,r:bx,t:bz,b:bz,cy:by};
 const plazaE=mE[3],eu=plazaE.L-.025;
 const Ndoor=E([18.86,-116.75],[24.93,-114.43],1),Pdoor=E([9.84,-45.42],[15.51,-43.05],-1);
 function vestibule(e,u,base,w,north=false){
  const pale=0x9ca5a3,metal=0x485153,curb=0xb6b8ad,glass=0x547179;
  const z=.24,W=w;
  wall(e,u,base+1.57,z+.02,W+.34,3.18,metal);
  window(e,u,base+1.61,z+.13,W,2.88,4,glass);
  edgeBox(0x69787c,e,u,base+.073,z+.29,W+.37,.11,.93);
  edgeBox(pale,e,u,base+2.85,z+.29,W,.070,.078);
  edgeBox(0x3e4749,e,u,base+3.19,z+.27,W+.30,.247,.31);
  for(const k of [-.50,0,.50]){
   edgeBox(0x8c9795,e,u+k*W,base+1.60,z+.27,.064,2.88,.085);
   if(k!==0)edgeBox(metal,e,u+k*W,base+1.57,z+.03,.21,3.19,.67);
  }
  for(const f of [-.25,.25]){
   edgeBox(0xb9c7c2,e,u+W*f,base+1.39,z+.28,W*.48,.034,.033);
   edgeBox(pale,e,u+W*f,base+1.06,z+.29,.61,.039,.037);
  }
  edgeBox(curb,e,u,base-.035,z+.46,W+.58,.096,1.22);
  if(!north){
   edgeBox(0x525d61,e,u,base+3.70,1.18,W+2.8,.26,2.44);
   edgeBox(pale,e,u,base+3.78,2.26,W+2.76,.115,.087);
   label('Rivas Centro',e,u,base+3.49,2.42,W+.25,.40,null,'#f1ede0');
   // A narrow line of dark concrete marks the threshold; it isn't a car ramp.
   edgeBox(0x777d78,e,u,base+.042,1.05,W+.625,.080,.64);
  }
  const q=localPt(e,u,.83),pause=localPt(e,u,4.52);
  return {point:q,pause,yaw:Math.atan2(e.nx,e.nz)};
 }
 const pBase=heightAt(12.19,-42.85)+.02,pDoor=vestibule(Pdoor,Pdoor.L*.50,pBase,5.48);
 const nBase=heightAt(21.3,-118.92)+.03,nDoor=vestibule(Ndoor,Ndoor.L*.48,nBase,6.70,true);
 // North-west mast-and-stay canopy and its separate silver sign tower, on a higher grade.
 const canopy=[[-1.7,-131.7],[49.9,-106.7],[38.8,-84.4],[-14,-104.2]],northTop=heightAt(20,-115)+7.03;
 const capFace=E(canopy[0],canopy[1]),capSides=edges(canopy),nY=heightAt(20,-115)+.2;
 fill(canopy,northTop,0x565e5f);fill(canopy,northTop-.30,0x42494a);
 for(const e of capSides)edgeBox(colors.darkMetal,e,e.L*.5,northTop-.15,0,e.L,.35,.27);
 function stay(a,b,w,color){
  const A=new T.Vector3(...a),B=new T.Vector3(...b),dir=B.clone().sub(A);
  const x=new T.Mesh(new T.BoxGeometry(w,dir.length(),w),mat(color));x.position.copy(A.add(B).multiplyScalar(.50));
  x.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());scene.add(x);
 }
 for(let i=0;i<6;i++){
  const u=(i+.52)*capFace.L/6,[x,z]=localPt(capFace,u,-7.2),top=northTop+4.32;
  recordBox(0x596467,x,(top+northTop)*.5,z,.12,top-northTop,.14,-Math.atan2(capFace.dz,capFace.dx));
  for(const d of [-3.02,3.02]){
   const [x0,z0]=localPt(capFace,u+d,-.57);
   stay([x0,northTop+.10,z0],[x,top-.10,z],.029,0x646e6f);
  }
 }
 // The broad terrace includes structural columns, small kiosks and seating before the lobby.
 for(const u of [capFace.L*.26,capFace.L*.74]){
  const [x,z]=localPt(capFace,u,-2.62),y=heightAt(x,z);
  edgeBox(0x4f5657,capFace,u,(y+northTop-.27)*.5,-2.62,.31,northTop-y-.27,.32);
 }
 const kt=localPt(capFace,capFace.L*.22,.82),kg=heightAt(...kt);
 edgeBox(0x838981,capFace,capFace.L*.22,kg+1.39,.82,8.2,2.78,4.73);
 edgeBox(0xb0b8b8,capFace,capFace.L*.22,kg+2.74,.82,9.12,.34,5.34);
 window(capFace,capFace.L*.22,kg+1.45,3.18,7.26,1.70,5,0x5e7274);
 const tq=D.civicRoof.tower,te=edges(tq),Nt=northTop+5.25;
 shell(tq,nY,Nt,0x87979e,0x8c999d);keepCollision(tq,'mallSign');
 const photoName=document.createElement('canvas');photoName.width=1024;photoName.height=480;
 const pg=photoName.getContext('2d');pg.textAlign='center';pg.textBaseline='middle';
 pg.font='900 215px system-ui';pg.fillStyle='#f8f6ee';pg.fillText('Rivas',512,151,945);
 pg.font='460 166px system-ui';pg.fillText('centro',512,365,905);
 pg.beginPath();pg.moveTo(430,219);pg.lineTo(533,54);pg.lineTo(595,32);pg.lineTo(525,195);pg.closePath();
 const grad=pg.createLinearGradient(439,200,580,40);grad.addColorStop(0,'#e8862d');grad.addColorStop(1,'#e9bd57');pg.fillStyle=grad;pg.fill();
 for(const e of te){
  mural(photoName,e,e.L*.50,Nt-2.77,.018,e.L*.87,2.38);
  edgeBox(0x9ca5a6,e,e.L*.5,nY+.17,.075,e.L,.34,.19);
 }
 // Skylight rows and service modules are placed from the aerial image.
 for(const [x,z] of D.civicRoof.large_lights){
  recordBox(0x666d6a,x,mH+.13,z,2.48,.29,1.46,-.39);
  recordBox(0xa6b8bf,x,mH+.31,z,2.11,.07,1.03,-.39);
 }
 for(const [x,z] of D.civicRoof.small_lights)recordBox(0x95a3a4,x,mH+.17,z,1.80,.34,1.36,-.39);
 for(const [x,z] of D.civicRoof.hvac_mall){
  recordBox(0x888d85,x,mH+.50,z,2.24,1.0,1.71,-.39);
  recordBox(0x566367,x,mH+1.013,z,1.84,.045,1.29,-.39);
 }
 for(const [x,z] of D.civicRoof.solar){
  const angle=-.39;
  recordBox(0x303f43,x,mH+.20,z,5.25,.36,3.8,angle);
  const co=Math.cos(angle),si=Math.sin(angle);
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const xx=x+co*i*1.59+si*j*1.16,zz=z-si*i*1.59+co*j*1.16;
   recordBox((i+j)%2?0x42545b:0x3e4c56,xx,mH+.402,zz,1.49,.044,1.05,angle);
  }
 }
  const Eentry=mE[19],Eground=heightAt(112.94,-51.14);
 window(Eentry,Eentry.L*.54,Eground+2.34,.30,Math.min(11.9,Eentry.L*.79),4.45,7,0x4c6066);
 // The Fundición stair fans around the forecourt shown in the PNOA and the municipal photographs.
 const fundFront=[],fundTread=[],fundNose=[],fundWall=[],fundPave=[];
 for(let j=0;j<fundN;j++){
  const low=fundLow.map((p,i)=>fundMix(p,fundHigh[i],j/fundN)),high=fundLow.map((p,i)=>fundMix(p,fundHigh[i],(j+1)/fundN));
  const y=fundStart+(fundY-fundStart)*(j+1)/fundN,y0=fundStart+(fundY-fundStart)*j/fundN;
  for(let i=1;i<low.length;i++){
   const a=low[i-1],b=low[i],c=high[i],d=high[i-1];
   fundTread.push(...P(a,y),...P(b,y),...P(c,y),...P(a,y),...P(c,y),...P(d,y));
   fundFront.push(...P(a,y0),...P(b,y0),...P(b,y),...P(a,y0),...P(b,y),...P(a,y));
   const e=E(a,b);edgeBox(0xbab9ad,e,e.L*.5,y+.006,-.013,e.L,.036,.085);
  }
 }
 // World-aligned joints stay continuous across the triangulated forecourt.
 // Material and joint dimensions are interpretations, not a paving survey.
 function fundFinish(o,name,dx,dz,brickW,brickD,bevel,seed){
  if(!o)return;
  o.name='Fundición · '+name;o.material=o.material.clone();
  o.material.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec2 tileWorld;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntileWorld=position.xz;');
   shader.fragmentShader='varying vec2 tileWorld;\nfloat tileNoise(vec2 p){return fract(sin(dot(p,vec2(67.287,129.053)))*43758.5453); }\n'+shader.fragmentShader
    .replace('#include <color_fragment>',`#include <color_fragment>
      vec2 q=vec2(dot(tileWorld,vec2(${dx},${dz})),dot(tileWorld,vec2(${-dz},${dx})));
      vec2 tiled=q/vec2(${brickW},${brickD});tiled.x+=${seed===0?'mod(floor(tiled.y),2.)*.5':'0.'};
      vec2 cell=floor(tiled),edge=min(fract(tiled),1.-fract(tiled));
      vec2 fw=max(fwidth(tiled),vec2(.0001));
      float coverage=max(fw.x,fw.y);
      float joint=1.-min(smoothstep(${bevel},${bevel}+fw.x,edge.x),smoothstep(${bevel},${bevel}+fw.y,edge.y));
      float fade=1.-smoothstep(.19,.62,coverage);
      float grain=(tileNoise(floor(tileWorld*24.))-.5)*(1.-smoothstep(.12,.28,coverage));
      diffuseColor.rgb*=1.+fade*(.085*(tileNoise(cell+vec2(${seed}.0,1.))-.5)-.275*joint)+.10*grain;
     `);
  };
  o.material.customProgramCacheKey=()=> 'fund-pavement-'+name;
 }
 fundFinish(from(fundTread,0xaeaca2),'huellas de la escalinata',.953,.303,1.32,.37,.017,3);
 from(fundFront,0x737b77);
 fundFinish(from(fundLanding.tri.flat(2),0xb9b2a7),'encuentro con la acera',.953,.303,.56,.27,.030,0);
 const TT=T.ShapeUtils.triangulateShape(fundDeck.map(p=>new T.Vector2(...p)),[]);
 function apronTess(a,b,c,depth=0){
  if(depth<6&&Math.max(projected(a,b),projected(b,c),projected(c,a))>2.25){
   const ab=fundMix(a,b,.5),bc=fundMix(b,c,.5),ca=fundMix(c,a,.5);
   apronTess(a,ab,ca,depth+1);apronTess(ab,b,bc,depth+1);apronTess(ca,bc,c,depth+1);apronTess(ab,bc,ca,depth+1);
  }else for(const v of [a,b,c])fundPave.push(...P(v,fundDeckSurface(...v)));
 }
 for(const f of TT)apronTess(...f.map(i=>fundDeck[i]));
 fundFinish(from(fundPave,0xb1aaa0),'adoquín de la explanada',.953,.303,.56,.27,.030,0);
 const westWall=fundDeck.slice(0,7);
 for(let i=1;i<westWall.length;i++){
  const e=E(westWall[i-1],westWall[i]),[x,z]=localPt(e,e.L/2),base=heightAt(x,z)-.39;
  const peak=Math.max(fundY,heightAt(x,z)+.13);
  if(i<5)continue;
  edgeBox(0x5c6664,e,e.L*.5,(peak+base)/2,0,e.L+.02,peak-base,.27);
  edgeBox(0x969b8e,e,e.L*.5,peak+.08,0,e.L+.07,.14,.41);
  rail(e,.0,e.L,peak,0,0x8e9993);
 }
 for(const i of [1,2,3]){
  const a=fundLow[i],b=fundHigh[i];
  stay([...P(a,fundStart+.93)],[...P(b,fundY+.93)],.060,0x86958e);
  for(const t of [0,.45,.91]){
   const [x,z]=fundMix(a,b,t),y=mixR(fundStart,fundY,t);
   recordBox(0x83918b,x,y+.46,z,.059,.92,.061);
  }
 }
 // Roundabout opposite the stair. Its planted island is not the parking loop to the east.
 const rc=[18.60,-202.10],rr=13.62,roundQ=Array.from({length:48},(_,i)=>[rc[0]+rr*Math.cos(i*Math.PI/24),rc[1]+rr*Math.sin(i*Math.PI/24)]);
 fill(roundQ,p=>heightAt(...p)+.12,0x77865a);
 for(const e of edges(roundQ))edgeBox(0xb8b59f,e,e.L*.5,heightAt(...localPt(e,e.L*.5))+.09,0,e.L+.04,.20,.25);
 const walkQ=[[10.4,-206.0],[15.2,-210.8],[22.1,-210.5],[26.8,-205.6],[27.2,-200.7],[23.3,-197.2],[15.7,-197.0],[11.3,-198.8]];
 fill(walkQ,a=>heightAt(...a)+.140,0xb7b5a0);
 for(let i=0;i<33;i++){
  const a=i/33*2*Math.PI,r=rr-1.6-hashF(i+139)*2.9,x=rc[0]+r*Math.cos(a),z=rc[1]+r*Math.sin(a),s=.51+hashF(i+33)*.46;
  const bush=new T.Mesh(new T.IcosahedronGeometry(s,1),mat(i%3?0x566744:0x75814b));bush.position.set(x,heightAt(x,z)+.39,z);bush.scale.y=.57;bush.castShadow=true;scene.add(bush);
 }
 // North crossing street furniture, based on the municipal Fundición photo.
 function civicSignal(x,z,sign,angle){
  const y=heightAt(x,z),axis=[Math.cos(angle),Math.sin(angle)];
  const pole=new T.Mesh(new T.CylinderGeometry(.082,.122,5.01,12),mat(0x687777));
  pole.position.set(x,y+2.50,z);pole.castShadow=true;scene.add(pole);
  const pts=[];
  for(let i=0;i<=12;i++){
   const t=i/12,k=sign*2.39*t, rise=.75*Math.sin(t*Math.PI*.71);
   pts.push(new T.Vector3(x+axis[0]*k,y+4.66+rise,z+axis[1]*k));
  }
  const curve=new T.CatmullRomCurve3(pts),g=new T.TubeGeometry(curve,16,.061,7,false);
  const arm=new T.Mesh(g,mat(0x697778));arm.castShadow=true;scene.add(arm);
  const p=pts.at(-1),end=[p.x+axis[0]*.08*sign,p.z+axis[1]*.08*sign];
  const e=E([p.x-axis[0]*.20,p.z-axis[1]*.20],[end[0]+axis[0]*.20,end[1]+axis[1]*.20],sign);
  edgeBox(0x333e3e,e,e.L*.5,p.y-.16,0,.25,.72,.24);
  for(let j=0;j<3;j++){
   const Y=p.y+.067-j*.21;
   edgeBox(0x262b2b,e,e.L*.5,Y,.132,.163,.161,.040);
   edgeBox([0x71352f,0x77653c,0x426347][j],e,e.L*.5,Y,.161,.114,.104,.022);
  }
  edgeBox(0x778477,e,e.L*.5,y+1.12,-.07,.084,.151,.078);
 }
 civicSignal(39.15,-147.70,1,-.60);
 civicSignal(54.02,-156.54,-1,-.57);
 const fenceNorth=E([38.4,-152.1],[44.20,-148.40]);
 for(let u=.25;u<fenceNorth.L;u+=1.36){
  const [x,z]=localPt(fenceNorth,u),y0=heightAt(x,z);
  edgeBox(colors.rail,fenceNorth,u,y0+.39,0,.049,.79,.05);
  if(u+1.36<fenceNorth.L){
   edgeBox(colors.rail,fenceNorth,u+.67,y0+.72,0,1.35,.052,.054);
   edgeBox(colors.rail,fenceNorth,u+.67,y0+.19,0,1.35,.043,.045);
  }
 }
 const Bguide=[[-55.65,76.26],[22.0,-144.4]],Fguide=[[-9.65,9.36],[ -10.86,-31.0]];
 featured.hall={e:main,u:14,l:25,r:47,t:11,b:46,cy:Y};
 featured.mall={e:plazaE,u:plazaE.L*.81,l:-32,r:138,t:-127,b:-3,cy:M};
 return {alcaldiaArt:{clockFaces:2,flags:3,panels:glazing.panels,clerestory:glazing.clerestory},annex:a,alcaldia:o,mall:mq,doors:[pDoor,nDoor],abbey:clockAt,bridgeVisit:Bguide[0],mallVisit:Bguide[1],frontVisit:Fguide[0],mallPlazaVisit:Fguide[1],clock:clockAt};
})();
