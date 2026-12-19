/* PK17 A3 / Rivas Futura. Plan OSM 33720273 & 35626034 incl linked ways. PNOA visible structure; deck elevations estimated using IGN MDT05 running below bridge. Distinct from Av. Aurelio Álvarez deck over metro. */
const entry17=(()=>{
 const mm=new Map((D.motorways||[]).map(([id,q,n])=>[String(id),{q,n}]));
 const specs=[{id:'entry17ToValencia',bridge:'33720273',pre:'33720274',post:'30111404',portalTop:[551.28,551.35],label:'Rivas → A-3 Valencia'},{id:'entry17FromMadrid',bridge:'35626034',pre:'319535388',post:'35626057',portalTop:[551.25,551.50],label:'A-3 desde Madrid → Rivas'}];
 const roads=[],ids=new Set(),geom={deck:[],face:[],guard:[],paint:[]};
 for(const t of specs){
  const before=mm.get(t.pre)?.q,span=mm.get(t.bridge)?.q,after=mm.get(t.post)?.q;
  if(!before||!span||!after||span.length!==2)continue;
  const [a,b]=span,q=[before.at(-2),a,b,after[1]];
  if(projected(before.at(-1),a)>.03||projected(b,after[0])>.03)continue;
  const r=makeRoute({q,span,width:8.48},t.id,true);
  r.entry17Deck=true;r.osm=t.bridge;r.label=t.label;
  const y0=heightAt(...q[0])+.10,y3=heightAt(...q[3])+.10;
  r.profile17=[[0,y0],[r.start,t.portalTop[0]-H.origin],[r.end,t.portalTop[1]-H.origin],[r.total,y3]];
  roads.push(r);routeById[r.id]=r;ids.add(t.bridge);
 }
 const at=(r,s,side=0)=>{
  s=clampN(s,0,r.total);const p=planAt(r,s),p0=planAt(r,s-.5),p1=planAt(r,s+.5);
  const L=Math.hypot(p1.x-p0.x,p1.z-p0.z)||1,dx=(p1.x-p0.x)/L,dz=(p1.z-p0.z)/L,x=p.x-dz*side,z=p.z+dx*side;
  const rows=r.profile17,i=s<r.start?0:s>r.end?2:1,[a,h]=rows[i],[b,k]=rows[i+1];let y=mixR(h,k,(s-a)/(b-a));
  if(i!==1){const f=s<r.start?s/r.start:(r.total-s)/(r.total-r.end);y=Math.max(y,heightAt(x,z)+.108);y=mixR(heightAt(x,z)+.101,y,smoothN(f*2.7));}
  return {...p,x,z,dx,dz,y,side,covered:false};
 };
 function entry(x,z,layer,currentY,radius,from){
  if(x<848||x>1055||z<1930||z>2054||radius<.55)return null;
  if(layer!=='ground'&&!layer.startsWith('entry17'))return null;
  for(const r of roads){
   const on=layer===r.id;if(!on&&layer!=='ground')continue;
   const o=nearestRoute(r,x,z),p=at(r,o.s,o.side),a=planAt(r,0),b=planAt(r,r.total);
   const v0=(x-a.x)*a.dx+(z-a.z)*a.dz,v1=(x-b.x)*b.dx+(z-b.z)*b.dz,moving=from?(x-from[0])*p.dx+(z-from[1])*p.dz:0;
   if(on&&(v0<-.07||v1>.07)){const ground=heightAt(x,z)+curbGrid.rise(x,z);if(Math.abs(ground-currentY)<1.02&&Math.abs(o.side)<r.width*.5+.25)return {layer:'ground',y:ground,hit:null};return null;}
   if(v0<-.045||v1>.045||o.dist>r.width*.5-radius-.085)continue;
   if(on)return {layer:r.id,y:p.y,hit:o};
   if((o.s<3.65&&moving>.001||o.s>r.total-3.65&&moving<-.001)&&Math.abs(currentY-p.y)<.38)return {layer:r.id,y:p.y,hit:o};
  }
  return null;
 }
 function point(r,u,v,h=0){const p=at(r,u,v);return [p.x,p.y+h,p.z];}
 function quad(key,a,b,c,d){geom[key].push(...a,...b,...c,...a,...c,...d);}
 for(const r of roads){
  const h=r.width*.5,n=Math.ceil(r.total/.84),step=r.total/n,P=(a,b,c)=>point(r,a,b,c);
  for(let i=0;i<n;i++){
   const a=step*i,b=step*(i+1),mid=(a+b)*.5;
   const surface=(k,l,u,y)=>quad(k,P(a,l,y),P(b,l,y),P(b,u,y),P(a,u,y));
   const wall=(k,v,l,u)=>quad(k,P(a,v,l),P(b,v,l),P(b,v,u),P(a,v,u));
   surface('deck',-h,h,.020);if(mid%8.5<3.65)surface('paint',-.067,.067,.039);
   for(const v of [-h,h]){const inner=v*.911;surface('paint',inner-.058,inner+.058,.039);if(mid>=r.start-7&&mid<=r.end+7){wall('face',v,-.58,.075);wall('guard',v*.977,.635,.77);}}
   if(mid>=r.start&&mid<=r.end)surface('face',-h,h,-.58);
  }
  const pos=new T.InstancedMesh(new T.BoxGeometry(.077,.71,.077),mat(0x697176),(Math.floor((r.end-r.start+14)/2.80)+1)*2),o=new T.Object3D();
  let ix=0;for(let s=r.start-7;s<=r.end+7;s+=2.80)for(const v of [-h*.977,h*.977]){o.position.set(...P(s,v,.39));o.updateMatrix();pos.setMatrixAt(ix++,o.matrix);}
  pos.count=ix;pos.name='PK17 · guardarraíles laterales';scene.add(pos);
 }
 for(const [k,c] of Object.entries({deck:0x555962,face:0x94948d,guard:0x737b81,paint:0xe1e0cf})){
  if(!geom[k].length)continue;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(geom[k],3));g.computeVertexNormals();
  const m=mat(c).clone();m.side=T.DoubleSide;const mesh=new T.Mesh(g,m);mesh.name='PK17 · '+k;mesh.castShadow=k==='face';mesh.receiveShadow=true;scene.add(mesh);
 }
 function approach(osm,dist,lateral,title){
  const points=mm.get(osm)?.q;if(!points)return null;let left=dist;
  for(let i=1;i<points.length;i++){const [x,z]=points[i-1],[u,v]=points[i],L=Math.hypot(u-x,v-z);if(left>L){left-=L;continue;}const dx=(u-x)/L,dz=(v-z)/L;return {point:[x+dx*left-dz*lateral,z+dz*left+dx*lateral],yaw:forwardYaw(dx,dz),osm,title};}
  return null;
 }
 const starts=[approach('246343621',92,3.48,'PK 17 · Llegada desde Madrid'),approach('246343646',102,3.48,'PK 17 · Llegada desde Valencia')].filter(Boolean);
 const joins={
  fromMadrid:['246343621','30111414','319535388','35626034','35626057','852051278','30111424'],
  fromValencia:['246343646','35626938','449139078','480076355','35625718','852051278','30111424'],
  toMadrid:['30111421','32683770','459806964','30111428','480076353','480076352','112412722','246343603'],
  toValencia:['30111421','32683770','459806964','33720274','33720273','30111404','480076354','246343598','246343628']
 };
 function omit(q,osm){if(osm!==undefined)return ids.has(String(osm));
  return q?.length===2&&roads.some(r=>r.q[1].join(',')===q[0].join(',')&&r.q[2].join(',')===q[1].join(',')||r.q[2].join(',')===q[0].join(',')&&r.q[1].join(',')===q[1].join(','));}
 return {roads,starts,entry,at,omit,joins,center:[942,2006],stats:roads.map(r=>({osm:r.osm,spanM:r.end-r.start,lanes:2,height:[r.profile17[1][1]+H.origin,r.profile17[2][1]+H.origin]}))};
})();
