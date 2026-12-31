/* Reference-driven street details, not copied photo textures. */
const signedStores=(()=>{
 const done={};
 for(const [id,title,look,wood] of [['1074630676','Tiendanimal',[1714,2268],true]]){
  const row=D.b.find(b=>b[3]===id);if(!row)continue;
  const [q,h]=row,sum=q.reduce((r,[x,z],i)=>{const [a,b]=q[(i+1)%q.length];return r+x*b-z*a;},0),dir=Math.sign(sum)||1;
  const es=q.map((a,i)=>{const b=q[(i+1)%q.length],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);return {a,L,dx:dx/L,dz:dz/L,nx:dz/L*dir,nz:-dx/L*dir};});
  const score=e=>{const [x,z]=localPt(e,e.L*.5),dist=Math.max(2,Math.hypot(look[0]-x,look[1]-z));return e.L*.16+10*((look[0]-x)*e.nx+(look[1]-z)*e.nz)/dist;};
  const e=es.filter(a=>a.L>5).sort((a,b)=>score(b)-score(a))[0];
  const u=e.L*.50,[x,z]=localPt(e,u,.30),y=heightAt(x,z),W=wood?Math.min(e.L*.77,21.9):Math.min(e.L*.89,9.3),edge=wood?.46:.30;
  edgeBox(wood?0xa58661:0x495257,e,u,y+(wood?2.16:2.86),.196,W,wood?4.3:5.7,.32);
  if(wood)for(let i=0;i<34;i++){
   const k=u+W*(i+.50)/34-W/2;
   edgeBox(i%7===0?0x9b805f:i%3===0?0xb19068:0xad936d,e,k,y+2.18,.380,W/34-.026,4.23,.036);
  }
  for(const [v,w] of (wood?[[-W*.202,W*.43],[W*.218,W*.38]]:[[0,W-.20]])){
   edgeBox(0x546a6e,e,u+v,y+(wood?1.00:2.16),edge,w,wood?1.87:4.15,.095);
   for(let j=0;j<=4;j++)edgeBox(0x414a4c,e,u+v+w*(j/4-.5),y+(wood?1.00:2.16),edge+.057,.058,wood?1.93:4.21,.059);
   edgeBox(0x5c6769,e,u+v,y+(wood?1.94:2.73),edge+.055,w+.050,.087,.089);
  }
  edgeBox(0x454c4c,e,u,y+(wood?4.22:5.69),.65,W+.37,.19,1.30);
  sign(title,e,u,y+(wood?2.99:4.79),edge+.091,W*.9,wood?.89:.89,wood?'#86df43':'#f28852');
  done[id]={name:title,look:localPt(e,u,Math.min(17,W)),front:[x,z]};
 }
 return done;
})();

/* Los Artos / Mercadona César Manrique. Geometry uses the existing OSM outline,
   not a second store shell. The public façade reference is the listing photo
   (LoopNet 37764302 and Idealista cadastral 4174402VK5647S). */
const losArtosFacade=(()=>{
 const row=D.b.find(b=>b[3]==='456140257');if(!row)return null;
 const q=row[0];
 const dir=Math.sign(q.reduce((sum,[x,z],i)=>{const [a,b]=q[(i+1)%q.length];return sum+x*b-z*a;},0))||1;
 const facade=(a,b)=>{const L=projected(a,b),dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;return {a,b,L,dx,dz,nx:dz*dir,nz:-dx*dir};};
 const e=facade(q[0],q[1]),side=facade(q[11],q[0]); // Frontage along the mapped service apron.
 const frontage=(e,u,n)=>{const [x,z]=localPt(e,u,n);return heightAt(x,z);};
 const clad=0xc8beaa,joint=0xa79d89,metal=0x5f615b,pier=0xa89b80,charcoal=0x464d4b;
 const ground=frontage(e,15,.20);
 const split=[{u:7.15,w:8.30,h:4.28,label:'LOS ARTOS'},{u:17.95,w:10.35,h:3.72,label:'MERCADONA'}];
 // Beige slab grid around the two separate photographed commercial openings.
 const low=ground-.22,upper=ground+6.05,span=28.65;
 edgeBox(clad,e,span/2,(upper+low)*.5,.075,span,upper-low,.21);
 for(let u=.2;u<span;u+=2.41){edgeBox(joint,e,u,(upper+low)*.5,.188,.021,upper-low,.024);}
 for(let y=low+.73;y<upper-.15;y+=.73)edgeBox(joint,e,span/2,y,.190,span,.012,.026);
 const returnGround=frontage(side,side.L*.5,.15);
 edgeBox(clad,side,side.L/2,returnGround+2.94,.085,side.L,6.17,.23);
 for(let y=returnGround+.52;y<returnGround+5.82;y+=.73)edgeBox(joint,side,side.L/2,y,.212,side.L,.012,.022);
 // Independently framed envelope; door panes are modelled, not a counted real pane survey.
 for(const [i,d] of split.entries()){
  const y=frontage(e,d.u,.22),w=d.w,h=d.h,n=.24;
  edgeBox(charcoal,e,d.u,y+h/2,n,w,h,.20);
  for(let k=0;k<6;k++){
   const off=d.u+w*((k+.5)/6-.5);
   edgeBox([0x4c6666,0x405655,0x506365][k%3],e,off,y+h*.47,n+.11,w/6-.063,h*.89,.047);
   edgeBox(metal,e,off-w/12,y+h*.48,n+.137,.036,h*.97,.044);
   edgeBox(0x82a1a0,e,off,y+h*.80,n+.138,w/6-.061,h*.15,.021);
  }
  edgeBox(metal,e,d.u,y+h*.627,n+.17,w,.074,.051);
  edgeBox(metal,e,d.u,y+.08,n+.169,w,.083,.101);
  for(const a of [-1,1]){
   edgeBox(pier,e,d.u+a*(w*.5+.057),y+h*.5,n+.067,.19,h+.14,.29);
   const v=d.u+a*.19;edgeBox(0xc0c0af,e,v,y+1.00,n+.177,.044,.40,.047);
  }
  const header=y+h+.32,back=i?0xe9e9d8:0xbdb6a2;
  edgeBox(back,e,d.u,header,n+.035,w+.20,.66,.29);
  sign(d.label,e,d.u,header,n+.190,w*.93,.64,i?'#006a36':'#353f3c');
  if(i){
   // Inner line of double glazing, shown dark behind the front door frames.
   edgeBox(0x344c47,e,d.u,y+1.24,n+.167,3.55,2.38,.016);
   for(const a of [-1,0,1])edgeBox(0xa6b1a3,e,d.u+a*1.72,y+1.23,n+.181,.032,2.38,.016);
   edgeBox(0xc0c2ae,e,d.u,y+2.42,n+.182,3.49,.051,.035);
  }
 }
 // Visual terrace trim above the glazed openings; occupies only the existing front façade.
 edgeBox(0xb9b09b,e,span/2,upper-.089,.202,span,.19,.33);
 edgeBox(0xa6a59a,e,span/2,upper-.239,.198,span,.058,.15);
 return {osmFootprint:'w456140257',osmStore:'n4524192288',street:'César Manrique 2',
  model:'frente exterior aproximado',observedOpenings:2,shop:localPt(e,split[1].u,.35),
  front:localPt(e,13.4,.2),view:localPt(e,11.8,14),bodyUnchanged:true};
})();

/* Location-based exterior reconstructions, not copied photographs, official logos,
   exact current signs, or usable interiors. The real public building footprints stay unchanged.
   Aldi: mapped store, official location page and PNOA; its linked façade image is a design reference.
   Taco Bell: H2O public 2019 contractor exterior, PNOA terrace footprint; scale approximated. */
const commerce505=(()=>{
 const defs=[
  {id:"658258904",name:"ALDI",height:7,wall:0xe0ded3,primary:0x303b47},
  {id:"1074630682",name:"TACO BELL",height:4.1,wall:0x6d4c40,primary:0x74483c}
 ];
 const unit=new T.BoxGeometry(1,1,1).toNonIndexed(),cone=new T.ConeGeometry(1,1,8,1,false).toNonIndexed(),records=[];
 const colorObj=new T.Color();
 function edgeList(q){
  const dir=Math.sign(q.reduce((s,[x,z],i)=>{const b=q[(i+1)%q.length];return s+x*b[1]-z*b[0]},0))||1;
  return q.map((a,i)=>{const b=q[(i+1)%q.length],x=b[0]-a[0],z=b[1]-a[1],L=Math.hypot(x,z);return{a,b,L,dx:x/L,dz:z/L,nx:z/L*dir,nz:-x/L*dir,i}});
 }
 function ownGeometry(name,P,N,C){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.computeBoundingBox();g.computeBoundingSphere();
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.83}));mesh.name=name;mesh.castShadow=!mobileLite;mesh.receiveShadow=!mobileLite;scene.add(mesh);return mesh;
 }
 for(const def of defs){
  const row=D.b.find(b=>b[3]===def.id);if(!row)continue;
  const q=row[0],edges=edgeList(q),base=datumOf(q).cy,top=base+def.height,P=[],N=[],C=[],items=[],signs=[],terrace=[];let paving=null;
  const point=(e,u,n)=>localPt(e,u,n);
  const localGround=(e,u,n=.28)=>heightAt(...point(e,u,n));
  function emit(e,u,y,n,w,h,d,color,tag,shape=unit){
   if(!(w>.001&&h>.001&&d>.001&&Number.isFinite(y)))return;
   const [x,z]=point(e,u,n),a=shape.attributes.position,norm=shape.attributes.normal;
   colorObj.setHex(color);
   for(let j=0;j<a.count;j++){
    const vx=a.getX(j)*w,vz=a.getZ(j)*d;
    P.push(x+vx*e.dx-vz*e.dz,y+a.getY(j)*h,z+vx*e.dz+vz*e.dx);
    const nx=norm.getX(j)/w,ny=norm.getY(j)/h,nz=norm.getZ(j)/d,L=Math.hypot(nx,ny,nz)||1;
    N.push((nx*e.dx-nz*e.dz)/L,ny/L,(nx*e.dz+nz*e.dx)/L);C.push(colorObj.r,colorObj.g,colorObj.b);
   }
   items.push({tag,edge:e.i,u,n,y,w,h,d,color,x,z});
  }
  const b=(e,u,y,n,w,h,d,c,tag)=>emit(e,u,y,n,w,h,d,c,tag);
  const panel=(e,u,y,n,w,h,color,tag)=>b(e,u,y,n,w,h,.10,color,tag);
  function stripe(e,u,y,w,h,c,n=.14,tag='panel'){panel(e,u,y,n,w,h,c,tag);}
  function glass(e,u,w,y,h,door=false){
   const f=.17;
   panel(e,u,y+.5*h,f,w+.08,h+.10,0x29383c,'frame');
   panel(e,u,y+.5*h,f+.065,w,h,0x557178,'glazing');
   const cols=Math.max(2,Math.round(w/(door?1.12:1.55)));
   for(let k=0;k<=cols;k++)b(e,u+(k/cols-.5)*w,y+.5*h,f+.14,.045,h+.07,.045,0x263336,'mullion');
   b(e,u,y+.07,f+.14,w,.09,.06,0x39464a,'sill');
   b(e,u,y+h-.045,f+.14,w,.08,.06,0x39464a,'head');
   panel(e,u,y+h*.72,f+.135,w-.08,h*.18,0x799397,'reflection');
   if(door){
    for(const s of [-1,1])b(e,u+s*.15,y+Math.min(1.05,h*.5),f+.20,.055,.34,.045,0xaab5b4,'handle');
   }
  }
  function textSign(e,u,y,n,w,h,title,fg,background){
   // Plain-letter place label, deliberately not a reconstruction of a trademark graphic.
   const cv=document.createElement('canvas'),s=mobileLite?.5:1,cw=Math.round(Math.max(320,Math.min(1024,256*w/h)));cv.width=Math.round(cw*s);cv.height=Math.round(256*s);const ctx=cv.getContext('2d');ctx.scale(cv.width/cw,cv.height/256);
   if(background){ctx.fillStyle=background;ctx.fillRect(0,0,cw,256)}
   ctx.fillStyle=fg;ctx.font='800 192px system-ui';const font=Math.min(192,192*cw*.86/Math.max(1,ctx.measureText(title).width));ctx.font='800 '+font+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(title,cw/2,135,cw*.92);
   const count=scene.children.length;mural(cv,e,u,y,n,w,h);const m=scene.children[count];m.name='Commerce505 · '+def.name+' · sign '+signs.length;
   signs.push({title,edge:e.i,u,y,n,w,h,name:m.name,x:m.position.x,z:m.position.z});
  }
  function towerSign(e,u,y,n,w,h){
   const cv=document.createElement('canvas'),s=mobileLite?.5:1;cv.width=512*s;cv.height=512*s;const ctx=cv.getContext('2d');ctx.scale(s,s);
   ctx.fillStyle='#704684';ctx.fillRect(18,18,476,476);ctx.fillStyle='#f6f1e6';ctx.font='800 161px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('TACO',256,160,452);ctx.fillText('BELL',256,348,452);
   const count=scene.children.length;mural(cv,e,u,y,n,w,h);const m=scene.children[count];m.name='Commerce505 · TACO BELL · tower sign';
   signs.push({title:'TACO BELL',edge:e.i,u,y,n,w,h,name:m.name,x:m.position.x,z:m.position.z});
  }
  if(def.id==='658258904'){
   const e0=edges[0],e1=edges[1],dark=0x303b47,white=0xe0ded3;
   // The visible apron is on the NW/SW sides. The linked photograph suggests a
   // glazed corner and dark upper cladding; the exact door and panes are representative.
   for(const e of edges){
    const len=e.L-.08;
    stripe(e,e.L*.5,top-.24,len,.48,dark,.14,'upper trim');
   }
   for(const [e,start,end] of [[e0,.25,e0.L-.18],[e1,.20,e1.L-.20]]){
    const len=end-start,u=(start+end)*.5;
    stripe(e,u,base+4.83,len,3.95,dark,.14,'dark cladding');
    for(let i=2.6;i<len-.4;i+=2.6)b(e,start+i,base+4.83,.205,.025,3.83,.028,0x414a53,'cladding joint');
    b(e,u,base+3.01,.36,len,.16,.76,0xb7b6af,'upper lip');
   }
   const y0=Math.min(base-.08,localGround(e0,e0.L*.54)-.02),y1=Math.min(base-.08,localGround(e1,7.8)-.02);
   glass(e0,e0.L*.5,e0.L-.7,y0,2.88,false);
   glass(e1,3.65,7.1,y1,2.88,true);
   glass(e1,10.65,6.6,y1,2.88,false);
   // Rest of the long wall: lower pale surface and high narrow display ribbon.
   const left=14.2,right=e1.L-.27,u=(left+right)*.5,len=right-left;
   stripe(e1,u,base+.95,len,1.9,white,.14,'pale wall');
   stripe(e1,u,base+2.42,len,1.0,0x526a72,.15,'ribbon glazing');
   for(let k=left+2.1;k<right-.3;k+=2.1)b(e1,k,base+2.42,.23,.05,1.0,.045,0x384a51,'ribbon mullion');
   // Plain labels near the glazed corner, not traced company logo.
   for(const [e,u] of [[e0,e0.L-2.85],[e1,2.9]]){
    b(e,u,base+5.1,.29,2.85,2.5,.34,0xbc4d4b,'sign surround');
    b(e,u,base+5.1,.49,2.59,2.24,.15,0x244a72,'sign plate');
    textSign(e,u,base+5.1,.58,2.41,1.11,'ALDI','#f6f4ec',null);
   }
  }else{
   const wood=0x74483c, dark=0x514039,east=edges[11],corner=edges[7],side=edges[6];
   // Actual exterior has brown slats, glass to the terrace, and a taller corner tower.
   for(const e of edges){
    const w=e.L-.07;if(w<.6)continue;
    stripe(e,e.L*.5,top-.48,w,.89,wood,.11,'wood fascia');
    b(e,e.L*.5,top+.035,.12,w,.12,.17,0x5b3931,'parapet trim');
   }
   for(const e of [east,edges[9],side]){
    if(e.L<1.6)continue;
    const g=Math.min(base-.06,localGround(e,e.L*.5)-.02),w=e.L-.16;
    glass(e,e.L*.5,w,g,2.38,e===east);
    stripe(e,e.L*.5,base+3.12,w,1.05,wood,.15,'slatted red-brown fascia');
    for(let j=0;j<5;j++)b(e,e.L*.5,base+2.75+j*.18,.255,w,.052,.05,0x4f342a,'slat');
   }
   const u=corner.L*.5, w=Math.min(corner.L-.18,3.13);
   // Tower extends vertically in the mapped original footprint; exterior veneer
   // is thin and no new traversable access or collision volume is introduced.
   b(corner,u,base+3.19,-.47,w,6.45,.94,dark,'tower');
   panel(corner,u,base+3.2,.045,w,6.4,0x655149,'tower facing');
   for(let j=.57;j<6.35;j+=.63)b(corner,u,base+j,.108,w,.022,.027,0x4a3b33,'tower joint');
   towerSign(corner,u,base+5.01,.135,Math.min(w-0.35,2.55),2.02);
   b(east,east.L*.54,base+2.72,.27,Math.min(east.L*.78,6.4),.84,.19,0x3e322f,'wordmark plate');
   textSign(east,east.L*.54,base+2.72,.38,Math.min(east.L*.72,6.0),.73,'TACO BELL','#f2f1e9',null);
 
   // Conservative PNOA trace of the real paved terrace, inset from wall and road.
   // Terrain-draped visual surface only; no new collider, route, or access.
   {
    const poly=[[1712.437,2163.364],[1722.407,2160.132],[1727.307,2171.615],[1718.177,2176.177]],pp=[],cc=[],N=13,M=13;
    const points=Array.from({length:N+1},(_,i)=>Array.from({length:M+1},(_,j)=>{
     const u=i/N,v=j/M,x=(1-v)*(poly[0][0]+u*(poly[1][0]-poly[0][0]))+v*(poly[3][0]+u*(poly[2][0]-poly[3][0])),z=(1-v)*(poly[0][1]+u*(poly[1][1]-poly[0][1]))+v*(poly[3][1]+u*(poly[2][1]-poly[3][1]));
     return [x,heightAt(x,z)+.045,z];
    }));
    for(let i=0;i<N;i++)for(let j=0;j<M;j++){
     const a=points[i][j],b=points[i+1][j],c=points[i+1][j+1],d=points[i][j+1];
     const c0=new T.Color(0xadaaa2).multiplyScalar(.96+.085*hashF(i*73+j*17));
     // Upward face winding; the material is double-sided for numerical edge cases.
     pp.push(...a,...c,...b,...a,...d,...c);
     for(let k=0;k<6;k++)cc.push(c0.r,c0.g,c0.b);
    }
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pp,3));geo.setAttribute('color',new T.Float32BufferAttribute(cc,3));geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();
    const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.94,side:T.DoubleSide}));mesh.name='Commerce505 · TACO BELL · terrace paving';mesh.receiveShadow=!mobileLite;scene.add(mesh);
    paving={poly,name:mesh.name,vertices:pp.length/3,area:Math.abs(poly.reduce((s,p,i)=>{const q=poly[(i+1)%poly.length];return s+p[0]*q[1]-p[1]*q[0]},0))*.5};
   }
  // Representative public terrace furniture inside the visible paved apron.
   // Counts/umbrella placement are approximate; do not model access/entry paths.
   const arr=[[2.15,2.45,true],[6.05,2.45,false],[2.15,5.15,false],[6.05,5.15,true]];
   for(const [uu,nn,umbrella]of arr){
    const y=localGround(east,uu,nn);
    const [x,z]=point(east,uu,nn);terrace.push({x,z,y,u:uu,n:nn,umbrella});
    b(east,uu,y+.76,nn,1.63,.085,.75,0x438b86,'table');
    for(const s of [-1,1]){
     b(east,uu,y+.46,nn+s*.67,1.63,.075,.29,0x438b86,'bench');
     b(east,uu+s*.57,y+.38,nn,.10,.73,.11,0x41665f,'table leg');
     b(east,uu+s*.58,y+.23,nn+.67,.08,.46,.085,0x41665f,'bench leg');
     b(east,uu+s*.58,y+.23,nn-.67,.08,.46,.085,0x41665f,'bench leg');
    }
    if(umbrella){
     b(east,uu,y+1.24,nn,.055,2.48,.055,0x6a5874,'umbrella pole');
     emit(east,uu,y+2.5,nn,1.16,.38,1.16,0x725084,'umbrella canopy',cone);
    }
   }
  }
  const mesh=ownGeometry('Commerce505 · '+def.name+' · exterior',P,N,C);
  records.push({id:def.id,name:def.name,base,top,items,signs,terrace,paving,meshName:mesh.name,vertices:P.length/3,triangles:P.length/9,bounds:[...mesh.geometry.boundingBox.min.toArray(),...mesh.geometry.boundingBox.max.toArray()]});
 }
 unit.dispose();cone.dispose();return globalThis.__RIVAS_QA===true?records:null;
})();

/* Santa Ana public industrial/showroom façades. OSM footprints, PNOA roof tones,
   historical MDSn representative heights. Six branch-specific AMDA exterior photos
   are visual references only: original simplified geometry and plain text labels,
   no copied images, logos, exact door/access, fence, private or playable interiors. */
const commerce506=(()=>{
 const defs=[
  {id:"670997057",name:"CITROËN",h:7,wall:0xe5e6e2,trim:0x9ca5a6,fronts:[8,10,11],style:"citroen"},
  {id:"670613403",name:"TOYOTA",h:6,wall:0xd9dede,trim:0x9aa3a3,fronts:[4,3],style:"toyota"},
  {id:"671051194",name:"KIA",h:7,wall:0xe1e4e0,trim:0xb6b8b8,fronts:[3,4],style:"kia"},
  {id:"670338404",name:"FORD",h:9,wall:0xadb7be,trim:0x87959e,fronts:[3,2],style:"ford"},
  {id:"670338403",name:"MAZDA",h:9,wall:0xc2c9cb,trim:0x858d91,fronts:[2,3],style:"mazda"},
  {id:"670338402",name:"HYUNDAI",h:11.5,wall:0xd0d5d7,trim:0xababaa,fronts:[0,1],style:"hyundai"},
  {id:"670338401",name:"ANEXO COMERCIAL",h:3.6,wall:0xd0d5d7,trim:0xababaa,fronts:[0,1,2,3,4],style:"annex"}
 ];
 const box=new T.BoxGeometry(1,1,1).toNonIndexed(),color=new T.Color(),audit=[];
 const glassColors=[0x3e5962,0x405e69,0x4a626b,0x4c6972,0x415b65];
 const toEdge=q=>{const dir=Math.sign(q.reduce((s,[x,z],i)=>{const b=q[(i+1)%q.length];return s+x*b[1]-z*b[0]},0))||1;return q.map((a,i)=>{const b=q[(i+1)%q.length],x=b[0]-a[0],z=b[1]-a[1],L=Math.hypot(x,z);return{a,b,L,dx:x/L,dz:z/L,nx:z/L*dir,nz:-x/L*dir,i}})};
 for(const def of defs){
  const row=D.b.find(b=>b[3]===def.id);if(!row)continue;
  const q=row[0],edges=toEdge(q),base=datumOf(q).cy,top=base+def.h,P=[],N=[],C=[],items=[],signs=[];
  function b(e,u,y,n,w,h,d,c,tag){
   if(!(w>.02&&h>.02&&d>.001&&u-w/2>=-.015&&u+w/2<=e.L+.015&&Number.isFinite(y)))return;
   const [x,z]=localPt(e,u,n),p=box.attributes.position,no=box.attributes.normal;color.setHex(c);
   for(let j=0;j<p.count;j++){
    const vx=p.getX(j)*w,vz=p.getZ(j)*d;
    P.push(x+vx*e.dx-vz*e.dz,y+p.getY(j)*h,z+vx*e.dz+vz*e.dx);
    const nx=no.getX(j)/w,ny=no.getY(j)/h,nz=no.getZ(j)/d,L=Math.hypot(nx,ny,nz)||1;
    N.push((nx*e.dx-nz*e.dz)/L,ny/L,(nx*e.dz+nz*e.dx)/L);C.push(color.r,color.g,color.b);
   }
   items.push({tag,edge:e.i,u,y,n,w,h,d,x,z});
  }
  function panel(e,u,y,w,h,c,tag,n=.075,d=.08){b(e,u,y,n,w,h,d,c,tag)}
  const full=(e,y,h,c,tag,n=.075,d=.08)=>panel(e,e.L/2,y,e.L-.12,h,c,tag,n,d);
  function glass(e,u,w,lo,hi,frame=0x9ba8ab,cols=4){
   if(w<.5||hi-lo<.55)return;
   const h=hi-lo,y=(hi+lo)/2;panel(e,u,y,w,h,frame,'frame',.13,.09);
   const usable=w-.09;const count=Math.max(1,Math.min(cols,Math.round(usable/.72)));
   for(let j=0;j<count;j++){
    const ww=usable/count-.055,uu=u-usable/2+(j+.5)*usable/count;
    panel(e,uu,y,ww,h-.11,glassColors[(j+e.i)%glassColors.length],'glazing',.188,.065);
    panel(e,uu,lo+h*.72,ww-.015,h*.11,0x69848d,'reflected sky',.224,.013);
   }
   panel(e,u,lo+h*.47,w-.045,.062,frame,'horizontal transom',.226,.052);
   panel(e,u,lo+.045,w-.02,.085,frame,'sill',.226,.055);
   panel(e,u,hi-.04,w-.02,.075,frame,'head',.226,.055);
  }
  function cladding(e,lo,hi,fill,gridColor,span=2.8,rows=3){
   if(hi-lo<.25)return;
   full(e,(lo+hi)/2,hi-lo,fill,'metal cladding',.06,.08);
   for(let j=1;j<rows;j++)full(e,lo+(hi-lo)*j/rows,.023,gridColor,'horizontal panel seam',.111,.012);
   const k=Math.max(1,Math.round(e.L/span));for(let i=1;i<k;i++)panel(e,i*e.L/k,(lo+hi)/2,.022,hi-lo-.03,gridColor,'vertical panel seam',.111,.013);
  }
  function sign(e,u,y,w,h,label,fg,bg=null){
   if(w<.7||u-w/2<0||u+w/2>e.L)return;
   const cw=Math.round(Math.max(320,Math.min(1024,256*w/h))),cv=document.createElement('canvas'),s=mobileLite?.5:1;cv.width=Math.round(cw*s);cv.height=Math.round(256*s);
   const ctx=cv.getContext('2d');ctx.scale(cv.width/cw,cv.height/256);
   if(bg){ctx.fillStyle=bg;ctx.fillRect(0,0,cw,256)}
   ctx.font='800 192px system-ui';const font=Math.min(192,192*cw*.94/Math.max(1,ctx.measureText(label).width));ctx.font='800 '+font+'px system-ui';
   ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(label,cw/2,135,cw*.96);
   const n=.28;const before=scene.children.length;mural(cv,e,u,y,n,w,h);const m=scene.children[before];m.name='Commerce506 · '+def.name+' · sign '+signs.length;
   signs.push({label,edge:e.i,u,y,n,w,h,name:m.name,x:m.position.x,z:m.position.z});
  }
  function bay(e,u,w,lo,hi,frame,cols=4){glass(e,u,w,base+lo,base+hi,frame,cols)}
  function divided(e,lo,hi,frame,slot=4,max=8){
   const count=Math.max(1,Math.min(max,Math.round((e.L-.5)/slot))),pitch=(e.L-.6)/count;
   for(let j=0;j<count;j++)bay(e,.3+(j+.5)*pitch,pitch-.20,lo,hi,frame,Math.max(2,Math.round(pitch/1.05)));
  }
  const front=def.fronts.map(i=>edges[i]);
  for(const e of front){
   if(def.style==='citroen'){
    // AMDA shows a white panel-clad showroom with deep glazed lower wall.
    cladding(e,base+4.0,top,def.wall,0xb7bdbe,3.3,3);
    divided(e,.25,3.90,0xe0e0da,4.6,7);
    full(e,base+3.99,.18,0xc0c7c7,'lintel',.22,.19);
    if(e.i===10)sign(e,e.L*.5,base+5.33,Math.min(e.L*.77,13.2),1.85,'CITROËN','#c82b39');
    if(e.i===11)sign(e,e.L*.5,base+5.28,Math.min(e.L*.77,10.4),1.6,'MOSANCAR','#545e64');
   }else if(def.style==='toyota'){
    // White cladding, upper punched windows, slatted timber entrance surround.
    cladding(e,base+2.9,top,def.wall,0xb1babc,3.4,3);
    const u=e.i===4?3.9:e.L*.5,entry=e.i===4;
    if(entry){
     const dw=4.8,lo=.28,hi=4.13;
     panel(e,u,base+(lo+hi)/2,dw,hi-lo,0x896a4d,'wood-look entry surround',.14,.11);
     for(let k=0;k<14;k++){
      const yy=lo+.18+(hi-lo-.27)*k/14;
      if(yy<2.58){const side=(dw-2.67)/2;for(const s of [-1,1])panel(e,u+s*(2.67/2+side/2),base+yy,side-.045,.064,0xa98d6a,'timber-like side slat',.23,.035);}
      else panel(e,u,base+yy,dw-.06,.064,0xa98d6a,'timber-like upper slat',.23,.035);
     }
     // Opaque glass veneer, not a modeled entrance.
     bay(e,u,2.50,.30,2.52,0x454c4d,2);
     panel(e,u,base+4.18,dw,.18,0xb62634,'red cap',.27,.14);
     sign(e,u,base+3.30,4.0,.90,'TOYOTA','#f0eee7');
     const start=u+dw/2+.24,remain=e.L-.26-start;
     if(remain>1.5)bay(e,start+remain/2,remain,.32,2.78,0xb5bfc0,Math.round(remain/1.6));
    }else{
     divided(e,.32,2.78,0xa9b6b8,4.7,6);
     sign(e,e.L*.48,base+5.15,Math.min(e.L*.62,10),1.20,'TOYOTA','#b42d37');
    }
    const count=Math.max(2,Math.round(e.L/5.5));
    for(let k=0;k<count;k++){const uu=(k+.5)*e.L/count;if(entry&&Math.abs(uu-u)<3.0)continue;bay(e,uu,Math.min(3.2,e.L/count-.5),3.49,4.50,0x9daaad,3)}
   }else if(def.style==='kia'){
    // Reference: white facade, black/navy upper band, tall turquoise glass.
    cladding(e,base+4.15,top,def.wall,0xaeb6bb,3.4,2);
    full(e,base+5.98,1.95,0x222d3a,'upper navy fascia',.135,.12);
    full(e,base+4.62,.75,0xd4d8d8,'light fascia divider',.13,.10);
    if(e.i===3){divided(e,.35,4.0,0xaebcbd,4.3,6);sign(e,e.L*.32,base+6.03,Math.min(e.L*.43,6.8),1.40,'KIA','#f4f4ef');sign(e,e.L*.75,base+6.03,Math.min(e.L*.42,7.3),.82,'CAETANO MÓVIL','#f1f1ee')}
    else{bay(e,e.L*.35,e.L*.60,.35,4.0,0xaebcbd,4)}
   }else if(def.style==='ford'){
    // Silver panel envelope and low continuous showroom display.
    cladding(e,base+4.0,top,def.wall,0x7f8e98,3.0,4);
    full(e,base+4.03,.22,0x72808b,'shadow header',.20,.23);
    divided(e,.28,3.74,0x687a80,4.5,8);
    if(e.i===3){
     panel(e,e.L*.48,base+6.54,10.2,1.55,0xd4d7d4,'name board',.17,.12);
     sign(e,e.L*.48,base+6.54,9.7,1.30,'FORD · JOTA ROCAL','#243f60');
    }else sign(e,e.L*.5,base+6.46,7.2,1.50,'FORD','#e7eff4','#263f5a');
   }else if(def.style==='mazda'){
    // Glazed vertical bays and silver metal mesh band below parapet.
    cladding(e,base+.25,top,def.wall,0x8c999d,3.3,5);
    full(e,base+7.13,1.28,0x69777c,'mesh backing',.135,.10);
    for(let k=0;k<12;k++)full(e,base+6.55+k*.103,.035,0xadb7b9,'mesh-like horizontal strip',.20,.022);
    const cnt=e.i===2?3:2,span=e.L/cnt;
    for(let j=0;j<cnt;j++){
     const u=(j+.5)*span,w=Math.min(span-.95,5.25);
     bay(e,u,w,.30,6.36,0x9aa6aa,3);
     panel(e,u,base+3.18,w-.08,.13,def.wall,'horizontal glazing rail',.25,.04)
    }
    panel(e,e.L*.45,base+7.14,Math.min(e.L*.7,11.4),1.22,0x303a44,'name plate',.235,.06);
    sign(e,e.L*.45,base+7.14,Math.min(e.L*.65,10.8),1.05,e.i===2?'MAZDA · AUTORIENTE':'MAZDA','#f0f0ef');
   }else if(def.style==='annex'){
    // Low mapped L-shaped commercial frontage in front of the taller volume.
    // Existing 3.6m body/footprint preserved (MDSn median ~4m), exterior finish only.
    cladding(e,base+.30,top-.10,def.wall,0xb3bdbf,2.75,2);
    const grade=Math.min(base,...Array.from({length:Math.max(3,Math.ceil(e.L/2)+1)},(_,i)=>{const a=localPt(e,e.L*i/Math.max(2,Math.ceil(e.L/2)),.04);return heightAt(a[0],a[1]);}));
    const lo=grade-.06,hi=base+.34;if(hi>lo+.03)full(e,(lo+hi)/2,hi-lo,0xa7adb0,'grade-following silver plinth',.19,.12);
    if(e.i===1||e.i===2){
     divided(e,.32,2.78,0x9ca7a9,3.8,12);
     full(e,base+3.16,.52,0xc3cacc,'continuous silver fascia',.14,.095);
    }
   }else if(def.style==='hyundai'){
    // Vertical glazing paired with silver panels; brown long fascia and tall workshop grid.
    cladding(e,base+.30,top,def.wall,0xb3bdbf,3.3,5);
    full(e,base+8.50,1.42,0x614d42,'brown showroom fascia',.14,.12);
    if(e.i===0){
     const reserved=5.5,pitch=(e.L-reserved-.9)/4;
     for(let j=0;j<4;j++){let u=.45+(j+.5)*pitch;bay(e,u,Math.min(4.65,pitch-.70),3.72,7.64,0xa2adb1,3)}
     // Decorated grid suggests a workshop frontage, no real access or door mechanics.
     const u=e.L-reserved/2-.20;bay(e,u,reserved-.60,3.72,6.32,0xc6cece,4);
     for(let k=1;k<7;k++)panel(e,u,base+3.72+k*2.60/7,reserved-.67,.10,0xc5cacc,'workshop grid',.252,.035);
     sign(e,e.L*.26,base+8.50,12.4,1.20,'HYUNDAI','#f1eee9');sign(e,e.L*.72,base+8.50,13.4,1.0,'ROCAL AUTOMOCIÓN','#f0efe9');
    }else{
     const u=e.L*.5;bay(e,u,e.L*.65,3.72,7.60,0xa2adb1,8);
     sign(e,u,base+8.50,Math.min(12.0,e.L*.73),1.10,'HYUNDAI','#f1eee9')
    }
   }
   full(e,base+.16,.32,0x9a9f9e,'ground plinth',.075,.11);
  }
  // Restrict all new decoration to the selected exposed outer walls. In particular,
  // the Mazda / Hyundai common wall and the annex shared walls get no additional ground-level decoration.
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.computeBoundingBox();g.computeBoundingSphere();
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.7}));mesh.name='Commerce506 · '+def.name+' · exterior';mesh.castShadow=!mobileLite;mesh.receiveShadow=!mobileLite;scene.add(mesh);
  if(globalThis.__RIVAS_QA===true)audit.push({id:def.id,name:def.name,base,top,fronts:def.fronts,items,signs,meshName:mesh.name,vertices:P.length/3,triangles:P.length/9,bounds:[...g.boundingBox.min.toArray(),...g.boundingBox.max.toArray()]});
 }
 box.dispose();return globalThis.__RIVAS_QA===true?audit:null;
})();

/* Exterior interpretation: Centro Cívico Comercial Covibar, Avenida de Covibar 8.
   Public facade photograph (PequePlanMadrid Sala Covibar), public footprint OSM w90056350,
   IGN PNOA roof outline. Existing structure/collision stays; roof and facade heights representative.
   No image textures copied, no functional doors, interiors or access layout. */
const civicCovibar746=(()=>{
 const row=D.b.find(b=>b[3]==='90056350');if(!row)return null;
 const [q,h]=row,d=datumOf(q),top=d.cy+h,a=q[2],b=q[4],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L;
 const dir=Math.sign(q.reduce((s,[x,z],i)=>{const [u,v]=q[(i+1)%q.length];return s+x*v-z*u;},0))||1,nx=uz*dir,nz=-ux*dir,e={a,L,dx:ux,dz:uz,nx,nz};
 const at=(u,y,v=.035)=>[a[0]+u*ux+v*nx,y,a[1]+u*uz+v*nz],base=heightAt(...localPt(e,L*.5,.35));
 const P=[],C=[],items=[];const c=new T.Color();
 function tri(a,b,c0,tone){P.push(...a,...b,...c0);c.setHex(tone);for(let i=0;i<3;i++)C.push(c.r,c.g,c.b);}
 function quad(a,b,c,d,tone){tri(a,b,c,tone);tri(a,c,d,tone);}
 function panel(u0,u1,y0,y1,tone,v=.05){if(u1<=u0||y1<=y0)return;quad(at(u0,y0,v),at(u1,y0,v),at(u1,y1,v),at(u0,y1,v),tone);}
 const cream=0xc6c2b9,cream2=0xbeb9ad,trim=0x87514f,glass=0x64828d,glint=0x9aadb0,maroon=0x663b39;
 // A pale, simple masonry frontage and the visible dark red ground-floor band.
 // Do not infer the real individual shop doors or access arrangements.
 panel(.03,L-.03,base-.12,top-.006,cream,.045);
 panel(.03,L-.03,base+.25,base+2.72,0x897e76,.065);
 panel(.03,L-.03,base+2.56,base+2.93,maroon,.083);
 panel(.03,L-.03,base+.04,base+.32,0x62615b,.08);
 for(let j=0;j<7;j++){
  const u=1.2+(j+.5)*(L-2.4)/7,w=(L-2.4)/7-.48;
  panel(u-w/2,u+w/2,base+.65,base+2.45,j%3===0?0x4c575c:0x5c655f,.095);
  for(let k=1;k<4;k++)panel(u-w/2+k*w/4-.028,u-w/2+k*w/4+.028,base+.65,base+2.45,0x66514d,.108);
 }
 // Three unmistakable pitched front crowns, aligned to the photographed
 // western street facade. Roof projection stays inside mapped outline.
 const peakU=[L*.42,L*.56,L*.70],span=L*.138,depth=3.35,rise=2.58;
 for(let j=0;j<peakU.length;j++){
  const u=peakU[j],l=u-span*.5,r=u+span*.5,p=u+span*.19,Y=top+.035;
  const A=at(l,Y,.045),B=at(r,Y,.045),K=at(p,Y+rise,.045),A2=at(l,Y,-depth),B2=at(r,Y,-depth),K2=at(p,Y+rise,-depth);
  tri(A,B,K,cream2);tri(B2,A2,K2,0xaead9f);quad(A,A2,K2,K,0xb7b5af);quad(B,K,K2,B2,0x999f9d);
  items.push({type:'front crown',u:[l,r],peak:p,height:rise,depth});
 }
 // Pointed, red-framed upper windows under the three crowns, including a
 // representative grid of red mullions; not a precise pane count.
 function tall(u,w,y0,shoulder,apex){const l=u-w/2,r=u+w/2,fac=.086;quad(at(l,y0,fac),at(r,y0,fac),at(r,shoulder,fac),at(l,shoulder,fac),trim);tri(at(l,shoulder,fac),at(r,shoulder,fac),at(u,apex,fac),trim);
  const pad=.11,sh=shoulder-.06,ap=apex-.15;quad(at(l+pad,y0+pad,.099),at(r-pad,y0+pad,.099),at(r-pad,sh,.099),at(l+pad,sh,.099),glass);tri(at(l+pad,sh,.099),at(r-pad,sh,.099),at(u,ap,.099),glass);
  for(const x of [u-w*.235,u,u+w*.235])panel(x-.032,x+.032,y0+.09,shoulder-.015,trim,.115);
  const n=7;for(let j=1;j<n;j++){const y=y0+(shoulder-y0)*j/n;panel(l+.075,r-.075,y-.035,y+.035,trim,.115);}
  panel(l+.14,l+.25,y0+.16,shoulder-.22,glint,.107);
 }
 for(const u of peakU)tall(u,span*.48,base+3.26,top-1.37,top-.43);
 // Slim burgundy-framed arched bays at either end of the facade.
 function slim(u,w,y0,y1){const l=u-w/2,r=u+w/2,rr=w/2;panel(l,r,y0,y1,trim,.09);for(let i=0;i<8;i++){const A=Math.PI*i/8,B=Math.PI*(i+1)/8;tri(at(u,y1,.09),at(u+Math.cos(A)*rr,y1+Math.sin(A)*rr,.09),at(u+Math.cos(B)*rr,y1+Math.sin(B)*rr,.09),trim);}
  panel(l+.075,r-.075,y1-.89,y1-.08,glass,.105);panel(l+.075,r-.075,y0+.08,y0+.68,0x77888b,.105);panel(l+.06,r-.06,y1-.53,y1-.48,trim,.118);
 }
 for(const u of [L*.205,L*.262,L*.319,L*.827,L*.874,L*.921,L*.968])slim(u,.84,base+3.38,top-1.47);
 // Distinct roof covers and central glazed pyramidal skylight interpreted
 // from the IGN ortho. Horizontal geometry stays in the existing rooftop.
 const roof={"north":[[-235.809,-1133.379],[-207.838,-1133.552],[-207.727,-1115.531],[-235.697,-1115.358]],"southwest":[[-211.298,-1100.658],[-197.812,-1100.741],[-197.635,-1072.041],[-211.121,-1071.957]],"southeast":[[-197.25,-1090.566],[-183.098,-1090.654],[-182.983,-1072.132],[-197.135,-1072.044]],"skylight":[[-221.187,-1111.276],[-206.199,-1110.868],[-206.441,-1096.015],[-221.093,-1096.091]]};
 function rect(q0,tone,y){quad(...q0.map(p=>[p[0],y,p[1]]),tone);}
 function metal(q0,tone){rect(q0,tone,top+.035);const A=q0[0],B=q0[1],C0=q0[2],D0=q0[3],w=Math.hypot(B[0]-A[0],B[1]-A[1]),n=Math.max(2,Math.round(w/1.05));for(let j=1;j<n;j++){const t=j/n,dt=.038/w,f=(a,b,t)=>[a[0]+(b[0]-a[0])*t,top+.055,a[1]+(b[1]-a[1])*t];quad(f(A,B,t-dt),f(A,B,t+dt),f(D0,C0,t+dt),f(D0,C0,t-dt),0x9f9c95);}}
 metal(roof.north,0xb8b3a9);metal(roof.southwest,0xb6b0a7);metal(roof.southeast,0xbdaea5);
 const sq=roof.skylight,centre=[sq.reduce((s,p)=>s+p[0],0)/4,top+1.40,sq.reduce((s,p)=>s+p[1],0)/4];
 const mats=[0xbac7c8,0xa0b2b7,0xaebfc0,0xc0caca];
 for(let j=0;j<4;j++){const a=sq[j],b=sq[(j+1)%4],A=[a[0],top+.13,a[1]],B=[b[0],top+.13,b[1]];tri(A,B,centre,mats[j]);quad([a[0],top+.03,a[1]],[b[0],top+.03,b[1]],B,A,0xa5aaa6);}
 items.push({type:'roof covers',areas:Object.keys(roof).slice(0,3)},{type:'central skylight',height:1.4});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.82,side:T.DoubleSide}));mesh.name='Covibar746 · exterior';mesh.receiveShadow=true;mesh.castShadow=!mobileLite;scene.add(mesh);
 // The public centre name is typographic, not a copied logo.
 const signs=[];function label(text,u,y,w,hh,fg){const c=document.createElement('canvas'),s=mobileLite?.5:1;c.width=1024*s;c.height=192*s;const g=c.getContext('2d');g.scale(s,s);g.font='800 127px Arial, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=fg;if(text==='COVIBAR'){g.strokeStyle='#4e5e5c';g.lineWidth=9;g.lineJoin='round';g.strokeText(text,512,96,984);}g.fillText(text,512,96,984);const old=scene.children.length;mural(c,e,u,y,.135,w,hh);const m=scene.children[old];if(m){m.name='Covibar746 · '+text;signs.push(m.name);}}
 label('CENTRO CÍVICO COMERCIAL',L*.168,top-.52,L*.296,.70,'#355d5e');label('COVIBAR',L*.168,top-1.25,L*.209,1.22,'#f3f1e7');
 return {id:row[3],base,top,L,front:[a,b],vertices:P.length/3,triangles:P.length/9,bounds:[...g.boundingBox.min.toArray(),...g.boundingBox.max.toArray()],items,signs,roof,refs:['https://www.covibar.es/patrimonio','https://www.pequeplanmadrid.es/los-mejores-sitios/espacios-culturales/sala-covibar-rivas-vaciamadrid-597.aspx','IGN PNOA / OSM w90056350']};
})();
