/* Covibar 2 and Zoco Rivas: representative public exteriors based on
   Todo en Rivas municipal photographs and original IGN/OSM footprints.
   All new pieces are opaque/decorative; original walls, roof, physical
   access and collisions remain intact. No reference photograph is bundled. */
const centros751=(()=>{
 const records=[],box0=new T.BoxGeometry(1,1,1).toNonIndexed(),cyl0=new T.CylinderGeometry(.5,.5,1,14,1,false).toNonIndexed(),paint=new T.Color();
 const outline=(q,a,b,i)=>{const dir=Math.sign(q.reduce((s,[x,z],k)=>{const [u,v]=q[(k+1)%q.length];return s+x*v-z*u;},0))||1,L=projected(a,b),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;return {a,b,L,dx,dz,nx:dz*dir,nz:-dx*dir,i};};
 const edge=(q,i)=>outline(q,q[i],q[(i+1)%q.length],i);
 function builder(name,id,q,base,top){
  const pos=[],nor=[],colors=[],parts=[],signs=[];
  const point=(e,u,n)=>localPt(e,u,n);
  function piece(e,u,y,n,w,h,d,c,tag,angle=0,shape=box0){
   if(!(w>.001&&h>.001&&d>.001&&Number.isFinite(y)))return;
   const [px,pz]=point(e,u,n),p=shape.attributes.position,nn=shape.attributes.normal,a=Math.cos(angle),b=Math.sin(angle);
   const order=e.dx*e.nz-e.dz*e.nx>0?[0,1,2]:[0,2,1];
   paint.setHex(c);
   for(let k=0;k<p.count;k+=3)for(const j of order){const i=k+j,vx=p.getX(i)*w,vy=p.getY(i)*h,vz=p.getZ(i)*d,x=vx*a-vy*b,Y=vx*b+vy*a,nx=nn.getX(i)/w,ny=nn.getY(i)/h,nz=nn.getZ(i)/d,X=nx*a-ny*b,NY=nx*b+ny*a,N=Math.hypot(X,NY,nz)||1;
    pos.push(px+x*e.dx+vz*e.nx,y+Y,pz+x*e.dz+vz*e.nz);nor.push((X*e.dx+nz*e.nx)/N,NY/N,(X*e.dz+nz*e.nz)/N);colors.push(paint.r,paint.g,paint.b);
   }
   parts.push({tag,edge:e.i,u,y,n,w,h,d,angle,center:[px,pz]});
  }
  function line(e,p,r,n,thick,d,c,tag){
   const dx=r[0]-p[0],dy=r[1]-p[1],L=Math.hypot(dx,dy);if(L<.01)return;
   piece(e,(p[0]+r[0])*.5,(p[1]+r[1])*.5,n,L,thick,d,c,tag,Math.atan2(dy,dx));
  }
  // An opaque local XY polygon with both faces and narrow edge returns.
  function polygon(e,pts,n,depth,c,tag){
   const shape=T.ShapeUtils.triangulateShape(pts.map(p=>new T.Vector2(p[0],p[1])),[]),vs=[];
   const to=(p,z)=>{const [x,v]=point(e,p[0],z);return [x,p[1],v];};
   const a=pts.map(p=>to(p,n+depth*.5)),b=pts.map(p=>to(p,n-depth*.5));
   for(const [i,j,k]of shape){vs.push(...a[i],...a[j],...a[k],...b[k],...b[j],...b[i]);}
   for(let i=0;i<pts.length;i++){const j=(i+1)%pts.length;vs.push(...a[i],...b[i],...b[j],...a[i],...b[j],...a[j]);}
   paint.setHex(c);for(let i=0;i<vs.length;i+=9){const ax=vs[i+3]-vs[i],ay=vs[i+4]-vs[i+1],az=vs[i+5]-vs[i+2],bx=vs[i+6]-vs[i],by=vs[i+7]-vs[i+1],bz=vs[i+8]-vs[i+2],nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx,L=Math.hypot(nx,ny,nz)||1;for(let j=0;j<3;j++){pos.push(...vs.slice(i+3*j,i+3*j+3));nor.push(nx/L,ny/L,nz/L);colors.push(paint.r,paint.g,paint.b);}}
   parts.push({tag,edge:e.i,polygon:pts,n,depth,triangles:vs.length/9});
  }
  function grid(e,u,y,n,w,h,cols,rows,frame,tag){
   piece(e,u,y,n,w,h,.10,frame,tag+' · frame');
   const cw=w/cols,ch=h/rows;
   for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    const color=[0x4c6066,0x596c73,0x3f5157,0x65757b][(i+j*3)%4];
    piece(e,u+(i+.5-cols/2)*cw,y+(j+.5-rows/2)*ch,n+.062,cw-.095,ch-.09,.026,color,tag+' · opaque glass');
   }
   for(let i=0;i<=cols;i++)piece(e,u+(i-cols/2)*cw,y,n+.085,.065,h+.06,.05,frame,tag+' · vertical mullion');
   for(let j=0;j<=rows;j++)piece(e,u,y+(j-rows/2)*ch,n+.085,w+.06,.065,.05,frame,tag+' · horizontal mullion');
  }
  function disc(e,u,y,n,r,frame,tag){
   const pts=Array.from({length:28},(_,i)=>[u+r*Math.cos(i*Math.PI*2/28),y+r*Math.sin(i*Math.PI*2/28)]);
   polygon(e,pts,n,.085,0x303f43,tag+' · opaque radial glass');
   for(let i=0;i<pts.length;i++)line(e,pts[i],pts[(i+1)%pts.length],n+.06,.075,.05,frame,tag+' · perimeter');
   for(let i=0;i<8;i++){const a=i*Math.PI/4;line(e,[u,y],[u+r*.96*Math.cos(a),y+r*.96*Math.sin(a)],n+.07,.05,.06,frame,tag+' · spoke');}
  }
  function plaque(text,e,u,y,n,w,h,fg,bg){
   const c=document.createElement('canvas');c.width=1024;c.height=192;const ctx=c.getContext('2d');if(bg){ctx.fillStyle=bg;ctx.fillRect(0,0,c.width,c.height);}ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='800 138px Arial, sans-serif';ctx.fillStyle=fg;ctx.fillText(text,512,96,984);mural(c,e,u,y,n,w,h);signs.push({text,edge:e.i,u,y,n,w,h});
  }
  function finish(){
   if(!pos.length)return;
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeBoundingBox();g.computeBoundingSphere();
   const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.83,metalness:.02,side:T.DoubleSide}));mesh.name=name;mesh.receiveShadow=true;mesh.castShadow=false;scene.add(mesh);
   records.push({name,id,q,base,top,parts,signs,vertices:pos.length/3,triangles:pos.length/9,bounds:[...g.boundingBox.min.toArray(),...g.boundingBox.max.toArray()]});
  }
  return {piece,polygon,line,grid,disc,plaque,finish};
 }
 // Covibar 2: municipal exterior photograph shows a cream commercial
 // frontage, cardinal-red mullions and columns, central triangular crest,
 // radial circular window and Plaza rooftop lettering. PNOA confirms south
 // frontage edges 23-26; exact pane/count and dimensions are representative.
 const cov=EXPANSION.b.find(r=>r[3]==='35630094');
 if(cov){
  const q=cov[0],base=datumOf(q).cy,top=base+cov[1],e=edge(q,24),u=e.L*.5,r=builder('Covibar 2 · fachada municipal 751','35630094',q,base,top);
  const cream=0xded7bc,red=0x9b4546,trim=0x984446,glassFrame=0x873a41;
  r.polygon(e,[[u-5.3,top-.10],[u+5.3,top-.10],[u,top+1.52]],-.045,.24,cream,'triangular cream crown');
  r.line(e,[u-5.3,top-.10],[u,top+1.52],.108,.075,.08,trim,'gable trim');
  r.line(e,[u,top+1.52],[u+5.3,top-.10],.108,.075,.08,trim,'gable trim');
  r.disc(e,u,base+4.92,.17,1.18,glassFrame,'central circular window');
  // Existing plain Covibar 2 sign remains a shorter plaque above circular
  // window (record updated, not an invented brand or doorway).
  r.grid(edge(q,25),edge(q,25).L*.47,base+5.56,.075,7.3,2.38,7,3,glassFrame,'west upper window bank');
  r.grid(edge(q,23),edge(q,23).L*.44,base+5.45,.075,4.95,2.12,5,3,glassFrame,'east upper windows');
  for(const idx of [23,24,25,26]){
   const f=edge(q,idx),w=f.L-.55;
   r.piece(f,f.L*.5,base+3.16,.11,w,.28,.18,red,'red horizontal fascia');
   // Photo shows glazed shopfronts under the red fascia. Use representative
   // opaque glass banks, not individual tenant doors. Ground contact is
   // derived from the exact local relief, and the fascia is the upper limit.
   for(const [t,frac,cols]of (idx===24?[[.25,.35,4],[.75,.35,4]]:idx===26?[[.5,.70,3]]:[[.5,.79,7]])){
    const k=f.L*t,width=f.L*frac,ground=heightAt(...localPt(f,k,.10))+.10,h=Math.min(2.48,base+2.99-ground);
    if(h>1.25)r.grid(f,k,ground+h/2,.065,width,h,cols,2,0x626c6e,'lower commercial glazing');
   }

   // Narrow columns stay attached to the façade, not in the road or open space.
   for(const t of (idx===26?[.50]:[.22,.78])){
    const k=f.L*t,pt=localPt(f,k,.25),ground=heightAt(...pt)+.025,h=base+3.03-ground;
    if(h>1.3&&h<4.7)r.piece(f,k,ground+h/2,.22,.35,h,.35,red,'round red column',0,cyl0);
   }
   for(const y of [base+3.73,base+7.82])r.piece(f,f.L*.5,y,.022,w,.023,.025,0xb7af97,'cream cladding joint');
  }
  const west=edge(q,25),roofU=west.L*.43,roofSignY=top+.75;
  r.piece(west,roofU,roofSignY,-.12,8.35,1.18,.18,0x193b67,'roof Plaza indicative panel');
  for(const x of [-3.6,3.6])r.piece(west,roofU+x,top+.24,-.12,.10,.53,.12,0x54636c,'roof sign support');
  r.plaque('SUPERMERCADOS PLAZA',west,roofU,roofSignY,-.015,8.24,1.09,'#f3bf37','#193b67');
  r.finish();
 }
 // Zoco: existing sand wings and roof retained. The public 2024 exterior
 // has a shallow grey curved crown above the parking face, a grey centre
 // and salmon structural accents. Historic tenant banner is not copied.
 const lm=choperaLandmarkAudit.find(x=>x.id==='90056232');
 if(lm){
  const q=lm.q,base=lm.base,top=lm.y,e=outline(q,q[13],q[0],13),u=e.L*.5,r=builder('Zoco Rivas · fachada municipal 751','90056232',q,base,top);
  const grey=0xb3b4b1,stone=0x8d9395,red=0xad755c,trim=0x687579;
  const arch=[[u-6.15,top-.14],[u+6.15,top-.14],...Array.from({length:17},(_,i)=>{const t=1-i/16;return [u-6.15+12.3*t,top+1.68*Math.sin(Math.PI*t)];})];
  r.polygon(e,arch,-.035,.25,grey,'curved grey crown');
  for(let i=0;i<16;i++){const a=i/16,b=(i+1)/16;r.line(e,[u-6.15+12.3*a,top+1.68*Math.sin(Math.PI*a)],[u-6.15+12.3*b,top+1.68*Math.sin(Math.PI*b)],.104,.055,.07,0x919896,'crown trim');}
  r.piece(e,u,(base+3.24+top)*.5,.075,11.65,top-(base+3.24),.135,grey,'grey centre cladding');
  r.grid(e,u,base+4.82,.18,8.9,1.92,5,2,trim,'upper centre opaque glazing');
  for(const k of [-5.15,5.15]){
   r.piece(e,u+k,base+4.82,.20,.63,2.92,.19,stone,'stone grey pier');
   for(let j=0;j<6;j++)r.piece(e,u+k,base+3.47+j*.45,.303,.63,.023,.026,0x707b7e,'stone joint');
  }
  r.piece(e,u,base+3.26,.20,11.6,.24,.25,stone,'upper sill');
  r.piece(e,u,top-.83,.206,11.0,.21,.23,red,'salmon structural fascia');
  const g=heightAt(...localPt(e,u,.25))+.025,lower=base+2.92,hh=lower-g;
  if(hh>1.1&&hh<4.8){r.piece(e,u,g+hh*.5,.22,.41,hh,.41,red,'central lower round column',0,cyl0);}
  if(lower>g+.75)r.grid(e,u,(g+lower)*.5,.12,9.7,Math.max(.7,lower-g-.24),5,1,0x626e70,'lower opaque glazing');
  // Distinct terracotta pilasters along the public facade; no doors or accesses.
  for(const k of [-11.5,11.5]){r.piece(e,u+k,base+3.75,.055,.67,6.6,.105,red,'terracotta wing pilaster');for(let j=0;j<5;j++)r.piece(e,u+k,base+.95+j*1.35,.116,.67,.033,.026,0xcfa88f,'pilaster joint');}
  r.plaque('ZOCO RIVAS',e,u,top+.43,.114,6.8,.78,'#346449',null);
  r.finish();
 }
 box0.dispose();cyl0.dispose();return records;
})();
/* Roof patch and solar/light panels traced as simple representative rectangles
   from the two public IGN PNOA tiles; their entire footprint is supported by
   flat existing BLD1 roof triangles. No roof access or collision changes. */
const centrosRoof751Data=[{"id":"35630094","name":"western red roof","kind":"surface","q":[[1195.243,-2212.713],[1193.053,-2243.737],[1150.126,-2238.965],[1151.645,-2211.473],[1151.733,-2211.479],[1151.758,-2211.48],[1151.782,-2211.478],[1151.806,-2211.474],[1151.83,-2211.467],[1151.853,-2211.458],[1151.875,-2211.447],[1151.896,-2211.433],[1151.915,-2211.418],[1151.932,-2211.401],[1151.948,-2211.382],[1151.962,-2211.362],[1151.974,-2211.34],[1151.984,-2211.318],[1151.992,-2211.294],[1151.997,-2211.27],[1151.999,-2211.246],[1152.139,-2209.036],[1152.175,-2208.475]],"cols":0,"rows":0},{"id":"35630094","name":"west solar array","kind":"solar","q":[[1151.709,-2225.208],[1184.781,-2228.417],[1185.419,-2218.159],[1152.272,-2214.95]],"cols":16,"rows":5},{"id":"35630094","name":"central light roof panel","kind":"light","q":[[1214.074,-2236.859],[1233.047,-2238.228],[1234.596,-2229.978],[1215.126,-2228.355]],"cols":0,"rows":0},{"id":"90056232","name":"south solar array","kind":"solar","q":[[836.14,-1236.31],[849.463,-1242.525],[856.024,-1231.678],[842.333,-1224.334]],"cols":8,"rows":6}];
const centrosRoof751=(()=>{
 const pos=[],colors=[],records=[],C=new T.Color();
 function tri(a,b,c,color){if((b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0])>0)[b,c]=[c,b];C.setHex(color);for(const v of [a,b,c]){pos.push(...v);colors.push(C.r,C.g,C.b);}}
 function flat(q,y,color){for(const [a,b,c]of T.ShapeUtils.triangulateShape(q.map(p=>new T.Vector2(p[0],p[1])),[])){const v=[a,b,c].map(i=>[q[i][0],y,q[i][1]]);tri(...v,color);}}
 function quad(a,b,c,d,color){tri(a,b,c,color);tri(a,c,d,color);}
 const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
 for(const r of centrosRoof751Data){
  const lm=centros751.find(x=>x.id===r.id);if(!lm)continue;
  const top=lm.top,start=pos.length/9,q=r.q,point=(p,y)=>[p[0],y,p[1]];
  let units=0;
  if(r.kind==='surface')flat(q,top+.022,0xb08d77);
  else if(r.kind==='solar'){
   const at=(u,v)=>mix(mix(q[0],q[1],u),mix(q[3],q[2],u),v),cols=r.cols,rows=r.rows;
   for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    // The west array is stepped at the end in aerial imagery. Representative
    // cell layout, not a count or exact specification of the actual equipment.
    if(r.id==='35630094'&&j===rows-1&&i>=12)continue;
    const a=at((i+.025)/cols,(j+.04)/rows),b=at((i+.975)/cols,(j+.04)/rows),c=at((i+.975)/cols,(j+.96)/rows),d=at((i+.025)/cols,(j+.96)/rows);
    flat([a,b,c,d],top+.086,0x828e94);
    flat([at((i+.09)/cols,(j+.12)/rows),at((i+.91)/cols,(j+.12)/rows),at((i+.91)/cols,(j+.88)/rows),at((i+.09)/cols,(j+.88)/rows)],top+.119,[0x263e50,0x304b60,0x365568,0x294457][(i+j)%4]);
    units++;
   }
  }else if(r.kind==='light'){
   const a=mix(q[0],q[3],.5),b=mix(q[1],q[2],.5),lo=top+.23,hi=top+.55;
   quad(point(q[0],lo),point(q[1],lo),point(b,hi),point(a,hi),0xc7d1d1);
   quad(point(a,hi),point(b,hi),point(q[2],lo),point(q[3],lo),0xd6dddd);
   for(let i=0;i<4;i++){const j=(i+1)%4;quad(point(q[i],top+.035),point(q[j],top+.035),point(q[j],lo),point(q[i],lo),0xa7b0b0);}
   tri(point(q[0],lo),point(a,hi),point(q[3],lo),0xbfc8c9);tri(point(q[1],lo),point(q[2],lo),point(b,hi),0xbfc8c9);
   units=1;
  }
  records.push({...r,top,units,triangles:pos.length/9-start});
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
 const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.72,metalness:.1,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}));mesh.name='Covibar 2 y Zoco · cubiertas 751';mesh.receiveShadow=true;scene.add(mesh);
 return {records,vertices:pos.length/3,triangles:pos.length/9,bounds:[...g.boundingBox.min.toArray(),...g.boundingBox.max.toArray()]};
})();
