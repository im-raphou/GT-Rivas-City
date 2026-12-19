/* Exterior reconstruction, not an event setup survey or backstage plan.
   Main outline OSM W221708307. Reference: https://www.rivasciudad.es/equipamiento/auditorio-miguel-rios/ */
function buildMiguelRios(THREE,scene,height,{eventStage=true}={}){
 const center=[2864.86,1115.27],stage=[2822.5,1152.8],face=-39*Math.PI/180;
 const ux=Math.cos(face),uz=Math.sin(face),out=new Map(),parts=new Map();
 const polar=(r,a)=>[center[0]+r*Math.cos(a),center[1]+r*Math.sin(a)];
 const P=(p,y)=>[p[0],y,p[1]], G=(p,d=.07)=>P(p,height(...p)+d);
 const T=(c,a,b,d)=>{if(!out.has(c))out.set(c,[]);out.get(c).push(...a,...b,...d);};
 const Q=(c,a,b,d,e)=>{T(c,a,b,d);T(c,a,d,e);};
 const X=(x,z)=>[stage[0]+ux*x-uz*z,stage[1]+uz*x+ux*z];
 const SX=(x,z,y)=>P(X(x,z),y);
 const pointSet=(r0,r1,a0,a1)=>[polar(r0,a0),polar(r0,a1),polar(r1,a1),polar(r1,a0)];
 const Y=height(...stage); const foot=0xd4c1a8,paving=0xb6b8af,pink=0xae7363,edge=0xd7cfbe,riser=0x9b8065;
 const R=Math.PI/180, start=-105*R,end=27.1*R;
 const bands=[65,77,88,100,111,122,133.4],aisles=[-99,-75,-40,-7,22];
 function surf(c,a,b,d,e){Q(c,...[a,b,d,e].map(p=>G(p)));}
 const apron=[X(-4,-31),...Array.from({length:42},(_,i)=>polar(48.5,start+(end-start)*i/41)),X(-4,31)];
 const pol=apron.map(([x,z])=>new THREE.Vector2(x,z));
 function paveTri(a,b,d,depth=0){
  if(depth>3||Math.max(projected(a,b),projected(b,d),projected(d,a))<8){T(paving,...[a,b,d].map(p=>G(p,.12)));return;}
  const ab=fundMix(a,b,.5),bd=fundMix(b,d,.5),da=fundMix(d,a,.5);
  for(const q of [[a,ab,da],[ab,b,bd],[bd,d,da],[ab,bd,da]])paveTri(...q,depth+1);
 }
 for(const ids of THREE.ShapeUtils.triangulateShape(pol,[]))paveTri(...ids.map(i=>apron[i]));
 for(let i=0;i<64;i++){
  const a=start+(end-start)*i/64,b=start+(end-start)*(i+1)/64;
  for(const [r0,r1] of [[47,53],[53,59],[59,65]])surf(pink,...pointSet(r0,r1,a,b));
 }
 // Visible terrain-following terraces and five continuous radial public ways.
 const top=(r,a)=>Math.max(height(...polar(r-.18,a)),height(...polar(r+.85,a)))+.17;
 for(let j=0;j<bands.length-1;j++){
  const r=bands[j],R2=bands[j+1];
  for(let i=0;i<108;i++){
   const a=start+(end-start)*i/108,b=start+(end-start)*(i+1)/108;
   const deg=(a+b)*.5/R,aisle=aisles.some(v=>Math.abs(deg-v)<(j<2?1.55:1.04));
   if(aisle){
    for(let s=0;s<5;s++){
     const u=r+(R2-r)*s/5,v=r+(R2-r)*(s+1)/5;
     surf(paving,...pointSet(u,v,a,b));
     Q(0x9a9c92,G(polar(v-.18,a),.19),G(polar(v-.18,b),.19),G(polar(v+.12,b),.19),G(polar(v+.12,a),.19));
    }
    continue;
   }
   for(let s=0;s<3;s++){
    const u=r+1.78*s,v=u+1.78, A=polar(u,a),B=polar(u,b),C=polar(v,b),D=polar(v,a);
    const ya=top(u,a),yb=top(u,b),zc=Math.max(yb,height(...C)+.14),zd=Math.max(ya,height(...D)+.14);
    Q(s%2?0xc0ad93:foot,P(A,ya),P(B,yb),P(C,zc),P(D,zd));
    Q(riser,G(A,-.14),G(B,-.14),P(B,yb+.26),P(A,ya+.26));
    const U=polar(u+.31,a),V=polar(u+.31,b);
    Q(edge,P(A,ya+.26),P(B,yb+.26),P(V,yb+.26),P(U,ya+.26));
   }
   surf(paving,...pointSet(r+5.34,R2,a,b));
   if(j===bands.length-2){
    const A=polar(R2,a),B=polar(R2,b);
    Q(0xaea697,G(A,-.03),G(B,-.03),G(B,.46),G(A,.46));
   }
  }
 }
 const box=(c,p,w,h,d,angle=0)=>{
  if(!parts.has(c))parts.set(c,[]);
  const o=new THREE.Object3D();o.position.set(...p);o.rotation.y=angle;o.scale.set(w,h,d);o.updateMatrix();parts.get(c).push(o.matrix.clone());
 };
 // Low platform. Removable festival staging shown as a representative assembly.
 box(0x514b45,SX(0,0,Y+.58),14,1.15,30,-face);
 // Present the low permanent service frontage as concrete, not as apartment windows.
 box(0xa6a39b,SX(-8.8,0,Y+1.67),3.0,3.34,33.8,-face);
 for(const side of [-1,1]){
  box(0x6a6b63,SX(-7.23,side*16.52,Y+.92),.10,1.78,1.4,-face);
  box(0xb9b8ad,SX(-8.75,side*15.22,Y+3.44),3.34,.18,4.0,-face);
 }
 if(eventStage){
  const frame=0x353942,skin=0x23252b,trim=0x82858a;
  for(const x of [-7.35,7.35])for(const z of [-15.6,15.6]){
   box(frame,SX(x,z,Y+5.7),.55,11.1,.55,-face);
   for(let j=0;j<8;j++)box(trim,SX(x,z,Y+1.6+j*1.11),.66,.08,.66,-face);
  }
  box(skin,SX(0,0,Y+11.22),15.9,.45,32.2,-face);
  box(0x42454e,SX(7.7,0,Y+10.91),.44,1.04,32.0,-face);
  box(0x22242a,SX(-7.12,0,Y+5.36),.24,8.5,30.5,-face);
  for(const side of [-1,1]){
   for(let i=0;i<7;i++)box(0x282e36,SX(6.6,side*16.75,Y+9.3-.46*i),.76,.42,.49,-face);
   for(let i=0;i<4;i++)box(0x34383d,SX(7.4+.42*i,side*12.7,Y+.28-.06*i),.47,.38-.063*i,2.2,-face);
  }
 }
 const grp=new THREE.Group();grp.name='Auditorio Miguel Ríos · exterior';
 for(const [c,a] of out){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:c,side:THREE.DoubleSide,roughness:.92}));m.receiveShadow=true;grp.add(m);}
 const cube=new THREE.BoxGeometry(1,1,1);
 for(const [c,a] of parts){const m=new THREE.InstancedMesh(cube,new THREE.MeshStandardMaterial({color:c,roughness:.8}),a.length);a.forEach((v,i)=>m.setMatrixAt(i,v));m.instanceMatrix.needsUpdate=true;m.castShadow=true;m.receiveShadow=true;grp.add(m);}
 scene.add(grp);
 return {stage,center,extent:[2765,982,2998,1208],audience:[2890.95,1104.58],radiusM:133.4,terraces:bands.length-1,access:[2673.46,1168.44],estimated:true,eventStage};
}
const miguelRiosSite=buildMiguelRios(T,scene,heightAt,{eventStage:true});
