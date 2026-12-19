/* Exterior based on the public architect/muncipal file; no interior. */
const ecoSite=(()=>{
 const site=D.eco,rec=D.b.find(b=>b[3]==='658268328'),booth=D.b.find(b=>b[3]==='1347995818');
 if(!site||!rec)return null;
 const c={ochre:0xd9a819,mustard:0xcfa82a,gold:0xe9bb30,darkerGold:0xac821f,stone:0xb8b3a5,dark:0x172b33,steel:0x686f64,glass:0x547078,soil:0x897155,turf:0x7d8b54};
 const ps=(q,y)=>[q[0],y,q[1]];
 function edge(a,b,n=1){const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);return {a,b,L,dx:dx/L,dz:dz/L,nx:n*dz/L,nz:-n*dx/L};}
 function outline(q){const s=Math.sign(q.reduce((s,p,i)=>s+p[0]*q[(i+1)%q.length][1]-p[1]*q[(i+1)%q.length][0],0));return q.map((a,i)=>edge(a,q[(i+1)%q.length],s));}
 function skin(points,col,shadows=true){
  const g=new T.BufferGeometry(),a=[];for(let i=2;i<points.length;i++)a.push(...points[0],...points[i-1],...points[i]);
  g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.computeVertexNormals();
  const m=new T.Mesh(g,mat(col));m.castShadow=shadows;m.receiveShadow=true;scene.add(m);return m;
 }
 function fill(q,y,col){
  const g=new T.BufferGeometry(),a=[];
  for(const tuple of T.ShapeUtils.triangulateShape(q.map(([x,z])=>new T.Vector2(x,z)),[]))for(const i of tuple)a.push(...ps(q[i],typeof y==='function'?y(q[i]):y));
  g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.computeVertexNormals();
  const m=new T.Mesh(g,mat(col));m.receiveShadow=true;scene.add(m);
 }
 function collide(q){
  blocks.push({q,l:Math.min(...q.map(p=>p[0])),r:Math.max(...q.map(p=>p[0])),t:Math.min(...q.map(p=>p[1])),b:Math.max(...q.map(p=>p[1]))});
 }
 const beamGeo=new T.CylinderGeometry(.065,.065,1,7),yAxis=new T.Vector3(0,1,0),beams=[];
 function bar(a,b){beams.push([a,b]);}
 const Q=rec[0],F=outline(Q),Y=heightAt(-49,128),curb=Y+.08,H=Y+7.82;
 // North wall facing Calle del Electrodo: mustard panels over a low stone retaining base.
 const north=F[0];
 edgeBox(c.ochre,north,north.L*.5,Y+4.33,0,north.L,6.72,.24);
 edgeBox(c.stone,north,north.L*.5,Y+.43,.11,north.L,1.69,.31);
 for(let i=0;i<17;i++){
  const u=north.L*(.021+i*.058);
  edgeBox(i%3===0?0xc6a026:c.darkerGold,north,u,Y+4.45,.144,.026,6.29,.033);
  if(i%3===1&&i>1&&i<16){
   edgeBox(0x7f8266,north,u,Y+2.42,.172,1.10,1.22,.13);
   edgeBox(0x4d6366,north,u,Y+2.45,.266,.91,1.04,.045);
  }
  if(i%2===0)edgeBox(0xa6a491,north,u,Y+.71,.30,north.L*.049,.84,.16);
 }
 // Treat the visible park façade as a glass volume behind inclined yellow framing.
 const wings=[
  {a:[-95.60,101.95],b:[-37.8,99.67],c:[-37.15,112.30],d:[-94.55,113.60],bays:15},
  {a:[-37.80,99.67],b:[-13.90,98.78],c:[-12.72,130.3],d:[-37.28,131.02],bays:9}
 ];
 for(let k=0;k<wings.length;k++){
  const {a,b,c:C,d,bays}=wings[k],w=edge(d,C,-1);
  const x=(a,b,t)=>[mixR(a[0],b[0],t),mixR(a[1],b[1],t)];
  const roofY=H-.14*k,eave=Y+3.46;
  const cut=k?.71:.78,hiA=x(a,d,cut),hiB=x(b,C,cut);
  skin([ps(a,roofY),ps(b,roofY),ps(hiB,roofY-.16),ps(hiA,roofY-.16)],k?0xc2a75a:0xb6b4a1);
  const front=x(d,C,.5),gn=curb+1.50;
  for(let i=0;i<bays;i++){
   const j=i/bays,t=(i+1)/bays,xc=(i+.5)/bays;
   const p=x(d,C,j),q=x(d,C,t),hi=x(hiA,hiB,j),hj=x(hiA,hiB,t);
   const fabric=k?(i%4!==2):(i===1||i===5||i===10||i>=13);
   if(fabric)skin([ps(hi,roofY-.16),ps(hj,roofY-.16),ps(q,eave),ps(p,eave)],i%2===0?c.gold:c.mustard);
   else if(!k)skin([ps(hi,roofY-.16),ps(hj,roofY-.16),ps(q,eave+.38),ps(p,eave+.38)],i%2===0?0x293d41:0x344649);
   edgeBox(i%2?c.glass:0x46656c,w,w.L*xc,gn,.035,w.L/bays*.97,2.96,.14);
   const u=w.L*j;
   edgeBox(0xc5c1a8,w,u,gn,.145,.034,3.10,.070);
   bar(ps(hi,roofY-.15),ps(p,eave));bar(ps(p,eave),ps(x(d,C,xc),Y+.09));bar(ps(q,eave),ps(x(d,C,xc),Y+.09));
   if(k===0&&i%3===0)edgeBox(c.dark,w,w.L*xc,gn,.13,w.L/bays*.44,2.96,.06);
  }
  edgeBox(c.gold,w,w.L*.5,eave,.06,w.L,.10,.12);
  edgeBox(c.gold,w,w.L*.5,Y+.16,.15,w.L,.12,.19);
 }
 for(const i of [1,2,7,9,13]){
  const e=F[i],L=e.L,yy=i===1||i===13?5.8:3.3;
  edgeBox(i%2?c.gold:c.ochre,e,L*.5,Y+yy*.5,.02,L,yy,.13);
 }
 // Explicitly block the exterior envelope; no indoor access is modeled.
 collide(Q);
 // Adapt the small mapped station-side booth to a subdued utilities volume.
 if(booth){
  const p=booth[0],e=outline(p),B=heightAt(39.95,-130.61),h=2.70;
  fill(p,B+h,0x9a9b91);for(const q of e){edgeBox(0xb3b4a8,q,q.L*.5,B+h*.5,0,q.L,h,.17);
   edgeBox(0x8c9188,q,q.L*.5,B+h-.08,.09,q.L,.15,.25);}
  const x=e[2];edgeBox(0x777e76,x,x.L*.57,B+1.15,.10,1.02,2.22,.09);collide(p);
 }
 const pond=site.lagoon,pY=heightAt(-61,149)+.09;
 fill(pond,pY,0x57685e);collide(pond);
 const ring=outline(pond);
 for(const e of ring){
  if(e.L<.3)continue;
  const p=localPt(e,e.L*.5,.37),hi=heightAt(...p)+.12;
  edgeBox(0xa2977e,e,e.L*.5,Math.max(pY,hi)-.035,.13,e.L+.05,.14,.35);
  const m=Math.floor(e.L/1.65);
  for(let k=0;k<=m;k++){
   const u=e.L*k/Math.max(1,m), a=localPt(e,u,.48),y=heightAt(...a);
   edgeBox(c.darkerGold,e,u,y+.44,.48,.054,.88,.056);
  }
  edgeBox(c.mustard,e,e.L*.5,hi+.74,.48,e.L,.065,.060);
 }
 const Reed=new T.InstancedMesh(new T.ConeGeometry(.076,.94,4),mat(0xffffff),240),o=new T.Object3D();
 for(let i=0;i<240;i++){
  const a=hashF(i*2.7),b=hashF(i*5.7),x=-72+a*22,z=141+b*15;
  if(!inside(x,z,pond)){o.scale.setScalar(.0001);o.position.set(x,pY,z);}
  else{o.position.set(x,pY+.27,z);o.scale.set(1+.36*b,.79+.58*a,.96);}
  o.rotation.y=a*7;o.updateMatrix();Reed.setMatrixAt(i,o.matrix);Reed.setColorAt(i,new T.Color(i%3===0?0x879458:0x64774b));
 }
 Reed.castShadow=true;Reed.receiveShadow=true;scene.add(Reed);
 // Low playground details describe the public square rather than an invented building.
 const shelf=edge([-95,147],[-88.8,150.5]);
 edgeBox(0xc4a144,shelf,shelf.L*.51,heightAt(-92,148)+.31,.1,shelf.L,.18,1.92);
 edgeBox(0x567b91,shelf,shelf.L*.51,heightAt(-92,148)+.44,.62,shelf.L,.21,.17);
 edgeBox(0x567b91,shelf,shelf.L*.51,heightAt(-92,148)+.44,-.46,shelf.L,.21,.17);
 const M=new T.InstancedMesh(beamGeo,mat(c.gold),beams.length);
 beams.forEach(([a,b],i)=>{const f=new T.Vector3(...a),t=new T.Vector3(...b),dir=t.clone().sub(f);
  o.position.copy(f).addScaledVector(dir,.5);o.scale.set(1,dir.length(),1);o.quaternion.setFromUnitVectors(yAxis,dir.normalize());o.updateMatrix();M.setMatrixAt(i,o.matrix);
 });
 M.castShadow=true;M.receiveShadow=true;scene.add(M);
 return {preview:site.preview,lagoon:site.lagoon};
})();
