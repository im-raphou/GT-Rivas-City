/* Cincel 2: rear mass/roof and forecourt from mapped footprints + PNOA.
   Block Party reel confirms mesh over mural panels, open deck, DJ and lateral
   speakers. Position and size of furniture remain approximate. */
const grimeyYard=(()=>{
 const rear=D.b.find(b=>b[3]==='658571805'),canopy=D.b.find(b=>b[3]==='670998133');
 if(!rear||!canopy)return null;
 const site=new T.Group(),show=new T.Group();site.name='Grimey · nave y patio';show.name='Montaje temporal · Block Party';site.add(show);show.visible=false;scene.add(site);
 const tone=(color,roughness=.82,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide});
 const concrete=tone(0x989891),metal=tone(0xb7b9b4,.62,.22),dark=tone(0x343737,.78,.08),glass=tone(0x5e6f75,.41,.13),rail=tone(0xe4e1d9);
 function box(x,y,z,w,h,d,m,yaw=0,parent=site,cast=true){
  const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.rotation.y=yaw;o.castShadow=cast;o.receiveShadow=true;parent.add(o);return o;
 }
 function skin(q,y,m){
  const p=q.map(u=>new T.Vector2(...u)),v=[];
  for(const tri of T.ShapeUtils.triangulateShape(p,[]))for(const j of tri){
   const [x,z]=q[j];v.push(x,typeof y==='function'?y(x,z):y,z);
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.computeVertexNormals();
  const o=new T.Mesh(geo,m);o.receiveShadow=true;site.add(o);return o;
 }
 function line(x,z,X,Z,y,m,w=.05,h=.07,parent=site){
  const l=Math.hypot(X-x,Z-z);return box((X+x)/2,y,(Z+z)/2,l,h,w,m,-Math.atan2(Z-z,X-x),parent,false);
 }
 // Measured aerial direction, approximate covering material. The roof skin
 // stays on the original building polygon and does not obscure the shopfront.
 const q=rear[0],Y=datumOf(q).cy+rear[1],x0=416,z0=759,ang=.846,d=[Math.cos(ang),Math.sin(ang)],n=[d[1],-d[0]];
 const rim=tone(0x9ea29d,.66,.17),rib=tone(0xa6a9a4,.66,.20);
 skin(q,Y+.017,metal);
 for(let i=0;i<q.length;i++)line(...q[i],...q[(i+1)%q.length],Y-.035,rim,.11,.14);
 const trim=[],roofQ=q;
 for(let j=-29;j<31;j+=1.02){
  let run=null;
  for(let u=-37;u<=38.01;u+=.26){
   const x=x0+n[0]*j+d[0]*u,z=z0+n[1]*j+d[1]*u;
   if(fundInside(x,z,roofQ)){if(!run)run=[x,z];}
   else if(run){const X=x-d[0]*.35,Z=z-d[1]*.35;if(Math.hypot(X-run[0],Z-run[1])>.30)trim.push([...run,X,Z]);run=null;}
  }
 }
 if(trim.length){
  const ribs=new T.InstancedMesh(new T.BoxGeometry(1,.018,.036),rib,trim.length),o=new T.Object3D();
  trim.forEach(([x,z,X,Z],i)=>{o.position.set((x+X)*.5,Y+.027,(z+Z)*.5);o.rotation.y=-Math.atan2(Z-z,X-x);o.scale.x=Math.hypot(X-x,Z-z);o.updateMatrix();ribs.setMatrixAt(i,o.matrix);});
  ribs.receiveShadow=true;site.add(ribs);
 }
 const vents=[[402.66,748.80],[408.41,756.37],[414.93,763.55],[420.93,770.09]];
 for(const [x,z] of vents)if(fundInside(x,z,q)){
  box(x,Y+.16,z,2.4,.28,.51,rim,-ang);
  box(x,Y+.312,z,2.19,.042,.38,glass,-ang);
 }
 const cy=datumOf(canopy[0]).cy+canopy[1];
 skin(canopy[0],cy+.023,tone(0xbebdb0,.7,.15));
 for(let i=0;i<canopy[0].length;i++)line(...canopy[0][i],...canopy[0][(i+1)%canopy[0].length],cy-.025,rim,.085,.12);
 // Subtle 1 m pavement mesh conforms to the existing terrain instead of
 // flattening it. Outer geometry follows the visible north apron and excludes the road.
 const court=[[390,727],[394,710],[408,699],[422,720],[407,732],[395,741]];
 const rows=D.b.filter(([v])=>v.some(([x,z])=>x>374&&x<445&&z>684&&z<753));
 const safe=(x,z)=>fundInside(x,z,court)&&!curbGrid.carriageway(x,z)&&!rows.some(([v])=>fundInside(x,z,v));
 const mix=(A,B)=>A.map((v,i)=>(v+B[i])*.5),area=[];
 function sub(A,B,C,depth){
  if(depth>0){const ab=mix(A,B),bc=mix(B,C),ca=mix(C,A);sub(A,ab,ca,depth-1);sub(ab,B,bc,depth-1);sub(ca,bc,C,depth-1);sub(ab,bc,ca,depth-1);return;}
  if([A,B,C,mix(A,B),mix(B,C),mix(C,A)].every(u=>safe(...u)))area.push(A,B,C);
 }
 for(const ids of T.ShapeUtils.triangulateShape(court.map(u=>new T.Vector2(...u)),[]))sub(...ids.map(i=>court[i]),5);
 if(area.length){
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(area.flatMap(([x,z])=>[x,heightAt(x,z)+.041,z]),3));geo.computeVertexNormals();
  const o=new T.Mesh(geo,concrete);o.receiveShadow=true;site.add(o);
 }
 // Ground equipment must remain within the inferred apron and outside built footprints.
 const hoop=[404.86,714.72],hoopSafe=safe(...hoop);
 const hoopYaw=.53;
 const hoopPoint=(x,z,u,v)=>[x+u*Math.cos(hoopYaw)+v*Math.sin(hoopYaw),z-u*Math.sin(hoopYaw)+v*Math.cos(hoopYaw)];
 if(hoopSafe){
  const [x,z]=hoop,y=heightAt(x,z);
  const atHoop=(u,v,Y,w,h,d,m)=>{const [X,Z]=hoopPoint(x,z,u,v);return box(X,Y,Z,w,h,d,m,hoopYaw);};
  atHoop(0,0,y+.105,.60,.21,.56,dark);
  atHoop(0,0,y+1.69,.105,3.38,.105,rail);
  atHoop(-.32,0,y+3.26,.70,.077,.088,rail);
  atHoop(-.66,0,y+3.35,.087,.89,1.55,glass);
  atHoop(-.71,0,y+3.31,.025,.42,.69,rail);
  const ring=new T.Mesh(new T.TorusGeometry(.23,.023,7,20),tone(0xc15b33));
  const [rx,rz]=hoopPoint(x,z,-.92,0);
  ring.position.set(rx,y+3.04,rz);ring.rotation.x=-Math.PI*.5;site.add(ring);
  const cord=tone(0xe1dfd7);
  for(let k=0;k<8;k++){const a=k*Math.PI/4,b=a+Math.PI/8;
   const o=new T.Mesh(new T.CylinderGeometry(.008,.008,.42,4),cord);
   const v1=new T.Vector3(rx+.22*Math.cos(a),y+3.035,rz+.22*Math.sin(a)),v2=new T.Vector3(rx+.127*Math.cos(b),y+2.660,rz+.127*Math.sin(b));
   o.position.copy(v1).add(v2).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v1.sub(v2).normalize());site.add(o);
  }
 }
 // Geometry traced on IGN and matched to the owner's paint annotations;
 // panel heights, hardware and graffiti art are illustrative, not copied.
 const returns=[[[392.4,729.35],[395.2,719.98]],[[395.2,719.98],[398.85,705.2]],[[398.85,705.2],[399.7,702.35]]];
 const graffitiWall=[[399.7,702.35],[418.45,731.37]];
 const gateA=returns[0][0],gateB=[390.6,735.3],gateEnd=[389.38,739.36];
 const fenceRuns=[...returns.map(([a,b])=>({a,b,paint:false})),{a:graffitiWall[0],b:graffitiWall[1],paint:true},{a:gateB,b:gateEnd,paint:false,gate:true}];
 const wallMat=tone(0x9e9a90,.94),metalFence=tone(0x293d32,.72,.26),blueRail=tone(0x435f83,.66,.31);
 const capStone=tone(0xb7b2a1,.91);
 const stone=document.createElement('canvas');stone.width=256;stone.height=96;
 const st=stone.getContext('2d');st.fillStyle='#938e7d';st.fillRect(0,0,256,96);
 for(let j=0;j<3;j++)for(let i=-1;i<6;i++){
  const h=i*52+(j%2?26:0),v=j*32;const shades=['#c2bbab','#b4ab96','#c6bdab','#bcb29d'];
  st.fillStyle=shades[(i+5+j*3)%4];st.fillRect(h+1,v+2,49,26);
  for(let k=0;k<20;k++){st.fillStyle=k%2?'rgba(75,61,44,.16)':'rgba(248,238,218,.32)';
   st.fillRect(h+2+(k*37+i*7+125)%47,v+3+(k*17+j*7)%23,2+k%3,1+k%2);}
 }
 const stoneTex=new T.CanvasTexture(stone);stoneTex.colorSpace=T.SRGBColorSpace;
 const stoneWall=new T.MeshStandardMaterial({map:stoneTex,roughness:.98,side:T.DoubleSide});
 const gateShade=tone(0x272d2a,.56,.27);
 const art=document.createElement('canvas');art.width=1024;art.height=192;
 const g=art.getContext('2d');g.fillStyle='#77726b';g.fillRect(0,0,1024,192);
 for(let i=0;i<34;i++){
  const h=i*31,s=20*Math.sin(i*1.93);
  g.fillStyle=['#a65468','#58b5a7','#c2ad58','#455a83','#a0a8a1'][i%5];
  g.beginPath();g.moveTo(h-20,101+s);g.lineTo(h+20,19+s);g.lineTo(h+49,38+s);g.lineTo(h+11,111+s);g.closePath();g.fill();
 }
 g.lineWidth=5;g.strokeStyle='#cbc5ad';
 for(let i=0;i<5;i++){g.beginPath();g.moveTo(i*208,105);g.bezierCurveTo(i*208+140,19,i*208+65,10,i*208+214,91);g.stroke();}
 // Original second row of tags, separated by the dark joint of the mural.
 g.fillStyle='#514940';g.fillRect(0,125,1024,5);
 for(let j=0;j<44;j++){
  const x=j*24,y=156+Math.cos(j*2.7)*15;
  g.strokeStyle=['#86c5bd','#a9ae74','#d9997b','#8e7ab3','#d8cbb7'][j%5];g.lineWidth=5+j%4;
  g.beginPath();g.moveTo(x-3,y+22);g.lineTo(x+10,y-10);g.quadraticCurveTo(x+37,y-15,x+28,y+20);g.lineTo(x+49,y-3);g.stroke();
 }
 const paint=new T.CanvasTexture(art);paint.colorSpace=T.SRGBColorSpace;
 const wire=document.createElement('canvas');wire.width=256;wire.height=96;
 const wg=wire.getContext('2d');wg.strokeStyle='#344a3d';wg.lineWidth=2.3;
 for(let u=0;u<=256;u+=10){wg.beginPath();wg.moveTo(u,0);wg.lineTo(u,96);wg.stroke();}
 for(let u=7;u<96;u+=19){wg.beginPath();wg.moveTo(0,u);wg.lineTo(256,u);wg.stroke();}
 const tex=new T.CanvasTexture(wire);
 const fenceMat=new T.MeshStandardMaterial({map:tex,transparent:true,alphaTest:.32,side:T.DoubleSide});
 const blueWire=wire.cloneNode();blueWire.width=256;blueWire.height=96;
 const bctx=blueWire.getContext('2d');bctx.drawImage(wire,0,0);
 bctx.globalCompositeOperation='source-in';bctx.fillStyle='#485f86';bctx.fillRect(0,0,256,96);
 const railMesh=new T.MeshStandardMaterial({map:new T.CanvasTexture(blueWire),transparent:true,alphaTest:.32,side:T.DoubleSide});
 const paintedMat=new T.MeshStandardMaterial({map:paint,roughness:.91,side:T.DoubleSide});
 function quad(points,uv,mat,n){
  const g=new T.BufferGeometry(),ix=[0,1,2,0,2,3];
  g.setAttribute('position',new T.Float32BufferAttribute(ix.flatMap(i=>points[i]),3));
  g.setAttribute('uv',new T.Float32BufferAttribute(ix.flatMap(i=>uv[i]),2));g.computeVertexNormals();
  const o=new T.Mesh(g,mat);o.name=n;o.receiveShadow=true;site.add(o);
 }
 let fenceMetres=0,muralMetres=0;const collisions=[];
 for(const {a,b,paint:art,gate} of fenceRuns){
  const L=projected(a,b),parts=Math.ceil(L/2.1),ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;
  // Interior face of mural points into the forecourt (southwest).
  const nx=-uz,nz=ux, H=art?3.07:(gate?.60:.64),F=art?.89:1.15;
  const xy=(u,w=0)=>[a[0]+u*ux+w*nx,a[1]+u*uz+w*nz];
  for(let j=0;j<parts;j++){
   const u=L*j/parts, v=L*(j+1)/parts, A=xy(u),B=xy(v),M=xy((u+v)/2);
   if([A,B,M].some(p=>curbGrid.carriageway(...p)||rows.some(([q])=>fundInside(...p,q))))continue;
   const ya=heightAt(...A)-.04,yb=heightAt(...B)-.04;
   const point=(t,w,y)=>{const [x,z]=xy(t,w);return [x,y,z];};
   const P=(u,y,v,y2,w)=>[point(u,w,y),point(v,w,y2)];
   const uv=[[0,0],[1,0],[1,1],[0,1]],c=art?.24:.17;
   const mh=H+(gate?.16:0),topy=ya+mh,topY=yb+mh;
   for(const w of [-c,c]){
    quad([...P(u,ya,v,yb,w),...P(u,topy,v,topY,w).reverse()],uv,art?wallMat:stoneWall,art?'muro de contención':'murete de bloque');
   }
   quad([point(u,-c-.023,topy),point(v,-c-.023,topY),point(v,c+.023,topY),point(u,c+.023,topy)],uv,capStone,'albardilla');
   if(art){
    quad([...P(u,ya+.03,v,yb+.03,c+.012),...P(u,ya+H-.035,v,yb+H-.035,c+.012).reverse()],
      [[u/L,0],[v/L,0],[v/L,1],[u/L,1]],paintedMat,'grafiti lateral');
    muralMetres+=v-u;
   }
   const netBase=gate?ya+.12:topy,netEnd=gate?yb+.12:topY,netHeight=gate?1.80:F;
   quad([...P(u,netBase,v,netEnd,0),...P(u,netBase+netHeight,v,netEnd+netHeight,0).reverse()],uv,art?railMesh:fenceMat,art?'barandilla azul superior':gate?'hoja de portón recogida':'malla verde del cierre');
   const [x,z]=A, frame=art?blueRail:gate?gateShade:metalFence;
   box(x,netBase+netHeight*.51,z,gate?.086:.056,netHeight+.08,gate?.086:.056,frame,0,site,false);
   const beamY=(netBase+netEnd)*.5+netHeight;
   line(...A,...B,beamY,frame,gate?.055:.035,gate?.060:.042);
   collisions.push([A,B]);fenceMetres+=v-u;
  }
 }
 const gatePillars=[gateA,gateB];
 for(const [x,z] of gatePillars)if(!curbGrid.carriageway(x,z)){
  const y=heightAt(x,z);box(x,y+.97,z,.16,1.94,.18,gateShade);
 }
 // Portón representado abierto: su guía queda enrasada y no crea colisión.
 const midGate=fundMix(gateA,gateB,.5),gateOpen=!curbGrid.carriageway(...midGate);
 if(gateOpen){
  const gw=projected(gateA,gateB),nr=Math.ceil(gw/.53);
  for(let i=0;i<nr;i++){
   const aa=fundMix(gateA,gateB,i/nr),bb=fundMix(gateA,gateB,(i+1)/nr),m=fundMix(aa,bb,.5);
   if(!curbGrid.carriageway(...m))line(...aa,...bb,heightAt(...m)+.018,gateShade,.053,.019);
  }
 }
 // Markings on the apron near the mural (not inferred public-road markings).
 const parkingInk=tone(0xc9c5b7,.93);
 const [ab,bb]=graffitiWall,len=projected(ab,bb),nx=-(bb[1]-ab[1])/len,nz=(bb[0]-ab[0])/len;
 let parkingLines=0;
 for(let i=0;i<8;i++){
  const m=fundMix(ab,bb,(2.3+i*2.55)/len),x=m[0]+nx*1.03,z=m[1]+nz*1.03;
  if(Math.hypot(x-hoop[0],z-hoop[1])<2.8)continue;
  const pts=Array.from({length:10},(_,k)=>[x+nx*k*.42,z+nz*k*.42]);
  if(!pts.every(p=>safe(...p)))continue;
  for(let j=1;j<pts.length;j++){
   const a=pts[j-1],b=pts[j],c=fundMix(a,b,.5);
   line(...a,...b,heightAt(...c)+.055,parkingInk,.096,.008);
  }
  parkingLines++;
 }
 if(collisions.length)extraGroundObstacles.push((x,z)=>{
  if(x<386||x>420||z<701||z>741)return false;
  return collisions.some(([a,b])=>{
   const dx=b[0]-a[0],dz=b[1]-a[1],t=clampN(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz),0,1);
   return (x-a[0]-dx*t)**2+(z-a[1]-dz*t)**2<.24**2;
  });
 });
 const wallSafe=muralMetres>0;
 // The Block Party shows an open, unroofed deck. Keep the audience-facing
 // side open toward the shopfront; absolute position and dimensions are inferred.
 const stage=[400.9,722.8],stageYaw=.52,at=(u,v)=>[stage[0]+u*Math.cos(stageYaw)+v*Math.sin(stageYaw),stage[1]-u*Math.sin(stageYaw)+v*Math.cos(stageYaw)];
 const samples=[-2.9,0,2.9].flatMap(u=>[-1.85,0,1.85].map(v=>at(u,v)));
 const stageLocal=([x,z])=>{
  const dx=x-stage[0],dz=z-stage[1];
  return [dx*Math.cos(stageYaw)-dz*Math.sin(stageYaw),dx*Math.sin(stageYaw)+dz*Math.cos(stageYaw)];
 };
 const stageClear=p=>{const [u,v]=stageLocal(p);return Math.abs(u)>3.35||Math.abs(v)>2.25;};
 const stageSafe=samples.every(p=>safe(...p))&&stageClear(hoop)&&collisions.every(([a,b])=>{
  const n=Math.max(1,Math.ceil(projected(a,b)/.18));
  return Array.from({length:n+1},(_,i)=>fundMix(a,b,i/n)).every(stageClear);
 });
 if(stageSafe){
  const y=Math.max(...samples.map(p=>heightAt(...p)));
  const px=(u,v,Y,w,h,d,m)=>{const [x,z]=at(u,v);return box(x,Y,z,w,h,d,m,stageYaw,show);};
  const timber=tone(0x918075),black=tone(0x1c2425,.91),al=tone(0x959b97,.63,.3);
  const lens=new T.MeshStandardMaterial({color:0xc9f0ff,emissive:0x5dacca,emissiveIntensity:1.75});
  px(0,0,y+.34,5.75,.68,3.6,black);
  for(let i=0;i<5;i++)px(-2.288+i*1.144,0,y+.688,1.138,.033,3.60,timber);
  for(const sign of [-1,1]){
   px(sign*2.52,1.18,y+1.11,.59,.79,.51,black);
   px(sign*2.52,1.441,y+1.125,.51,.66,.012,dark);
   px(sign*2.48,-1.37,y+1.99,.062,2.58,.062,al);
   px(sign*2.48,-1.37,y+3.26,.25,.19,.23,black);
   px(sign*2.48,-1.24,y+3.26,.192,.133,.035,lens);
  }
  px(.80,-1.02,y+1.225,1.78,1.01,.57,black);
  px(.80,-1.02,y+1.756,1.62,.052,.47,dark);
  px(.80,-.99,y+1.787,.32,.044,.31,al);
  for(const u of [.25,1.35]){
   const [x,z]=at(u,-.99);
   const disk=new T.Mesh(new T.CylinderGeometry(.149,.149,.023,24),black);
   disk.position.set(x,y+1.798,z);show.add(disk);
  }
 }
 const setEvent=enabled=>{
  show.visible=Boolean(enabled)&&stageSafe;
  if(grimeyFactory?.lights)grimeyFactory.lights.visible=show.visible;
  return show.visible;
 };
 return {rear:true,canopy:true,vents:vents.length,roofRibs:trim.length,forecourtTriangles:area.length/3,hoop:hoopSafe,mural:wallSafe,eventAvailable:stageSafe,retainingHeight:3.07,gateWidth:projected(gateA,gateB),gateOpen,gateSpan:[gateA,gateB],parkingLines,fenceMetres,muralMetres,fenceRuns:collisions,setEvent,toggleEvent:()=>setEvent(!show.visible),get event(){return show.visible;}};
})();
