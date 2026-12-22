/* Fictional low-poly civilian fleet. Geometry and materials shared by family;
   none of the much heavier player cars are instantiated for traffic. */
const npcModel=(()=>{
 const profiles=[
  {id:'compact',label:'Compacto',L:3.88,W:1.75,H:1.45,r:.286,deck:.84,hood:-.112,back:.458,roof:[-.055,.34],cab:.88,pace:1.02,accel:1.82,brake:4.65,gap:1.26},
  {id:'sedan',label:'Berlina',L:4.67,W:1.86,H:1.47,r:.316,deck:.86,hood:-.181,back:.33,roof:[-.095,.18],cab:.86,pace:1.00,accel:1.62,brake:4.82,gap:1.42},
  {id:'suv',label:'SUV',L:4.51,W:1.89,H:1.75,r:.349,deck:.99,hood:-.133,back:.475,roof:[-.059,.395],cab:.92,pace:.95,accel:1.46,brake:4.16,gap:1.57},
  {id:'van',label:'Furgoneta',L:4.84,W:1.93,H:2.04,r:.335,deck:1.035,hood:-.285,back:.486,roof:[-.18,.446],cab:.97,pace:.87,accel:1.13,brake:3.94,gap:1.84},
  {id:'coupe',label:'Coupé',L:4.27,W:1.83,H:1.27,r:.306,deck:.745,hood:-.182,back:.385,roof:[-.085,.105],cab:.85,pace:1.055,accel:2.03,brake:5.06,gap:1.31}
 ];
 const colors=[0x287a82,0xb7b8b0,0x293d35,0x385c81,0xa34b35,0x772d3b,0xb9a386,0x515158];
 const materials=new Map(),templates=new Map();
 const glass=new T.MeshStandardMaterial({color:0x344c55,roughness:.36,metalness:.22,side:T.DoubleSide});
 const trim=new T.MeshStandardMaterial({color:0x252a29,roughness:.69,side:T.DoubleSide});
 const lampFront=new T.MeshStandardMaterial({color:0xe9ebe4,emissive:0xffe6c6,emissiveIntensity:0});
 const lampBack=new T.MeshStandardMaterial({color:0x873235,emissive:0xc5372b,emissiveIntensity:0});
 const lampStop=new T.MeshStandardMaterial({color:0xff6a46,emissive:0xff442a,emissiveIntensity:1.05});
 const plate=new T.MeshStandardMaterial({color:0xd9d3bb,roughness:.76});
 const canvas=document.createElement('canvas');canvas.width=canvas.height=48;
 const g=canvas.getContext('2d'),shadow=g.createRadialGradient(24,24,1,24,24,23);
 shadow.addColorStop(0,'rgba(22,25,24,.35)');shadow.addColorStop(.6,'rgba(23,25,24,.17)');shadow.addColorStop(1,'rgba(22,25,24,0)');
 g.fillStyle=shadow;g.fillRect(0,0,48,48);
 const shadowMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
 const bodyGeometry=(f)=>{
  const {L,W,H,deck}=f,v=[];
  const quad=(p,a,b,c,d)=>p.push(...a,...b,...c,...a,...c,...d);
  function slice(z,bottom,top,width){
   const x=width*W/2,j=z*L;
   return [[-x*.87,bottom,j],[-x,bottom+.14,j],[-x,top-.10,j],[-x*.8,top,j],
     [x*.8,top,j],[x,top-.10,j],[x,bottom+.14,j],[x*.87,bottom,j]];
  }
  const rings=[
   slice(-.50,f.r+.06,deck-.145,.79),slice(-.430,f.r-.08,deck-.028,.96),
   slice(f.hood,f.r-.11,deck,1),slice(.23,f.r-.11,deck+.005,1),
   slice(.455,f.r-.06,deck-.009,.97),slice(.50,f.r+.045,deck-.076,.85)
  ];
  for(let i=1;i<rings.length;i++)for(let j=0;j<8;j++){
   const k=(j+1)%8;quad(v,rings[i-1][j],rings[i][j],rings[i][k],rings[i-1][k]);
  }
  const a=rings[0],b=rings.at(-1);
  for(let i=1;i<7;i++){v.push(...a[0],...a[i+1],...a[i],...b[0],...b[i],...b[i+1]);}
  const xb=W*f.cab*.5,xt=xb*(f.id==='van'?.94:.82),F=f.hood*L,R=f.back*L,
   A=f.roof[0]*L,B=f.roof[1]*L,y=H-.055;
  const [a0,b0,c0,d0]=[[-xb,deck-.009,F],[xb,deck-.009,F],[xb,deck-.009,R],[-xb,deck-.009,R]],
   [a1,b1,c1,d1]=[[-xt,y,A],[xt,y,A],[xt,y,B],[-xt,y,B]];
  // A sculpted roof with a slight crown, and glass on the cabin's four faces.
  const up=(p)=>[p[0],p[1]+.045,p[2]],gt=[];
  quad(v,a1,b1,c1,d1);quad(v,up(d1),up(c1),up(b1),up(a1));
  for(let i=0,ring=[a1,b1,c1,d1];i<4;i++){const p=ring[i],q=ring[(i+1)%4];quad(v,p,q,up(q),up(p));}
  quad(gt,a0,a1,b1,b0);quad(gt,d0,c0,c1,d1);
  quad(gt,a0,d0,d1,a1);quad(gt,b0,b1,c1,c0);
  // Van's closed cargo sides and tail are painted, leaving only its front cabin glazed.
  if(f.id==='van'){
   gt.length=0;quad(gt,a0,a1,b1,b0);
   const p=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
   const mid0=p(a0,d0,.25),mid1=p(a1,d1,.20),mid2=p(b0,c0,.25),mid3=p(b1,c1,.20);
   quad(gt,a0,mid0,mid1,a1);quad(gt,b0,b1,mid3,mid2);
   quad(v,d0,c0,c1,d1);quad(v,mid0,d0,d1,mid1);quad(v,mid2,mid3,c1,c0);
  }
  const geo=(p)=>{const a=new T.BufferGeometry();a.setAttribute('position',new T.Float32BufferAttribute(p,3));a.computeVertexNormals();return a;};
  return [geo(v),geo(gt)];
 };
 function twin(W,H,D,X,Y,Z){
  const one=new T.BoxGeometry(W,H,D).toNonIndexed(),p=one.attributes.position,n=one.attributes.normal,v=[],norm=[];
  for(const x of [-X,X])for(let i=0;i<p.count;i++){
   v.push(p.getX(i)+x,p.getY(i)+Y,p.getZ(i)+Z);norm.push(n.getX(i),n.getY(i),n.getZ(i));
  }
  one.dispose();const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(v,3));geom.setAttribute('normal',new T.Float32BufferAttribute(norm,3));return geom;
 }
 function template(f){
  if(templates.has(f.id))return templates.get(f.id);
  const [body,windows]=bodyGeometry(f),bumper=new T.BoxGeometry(f.W*.86,.115,f.L*.974);
  bumper.translate(0,f.r+.026,0);
  const faces=[
   body,windows,bumper,twin(.263,.104,.038,f.W*.36,f.deck-.18,-f.L*.499),
   twin(f.id==='van'?.158:.313,f.id==='van'?.235:.110,.037,f.W*.355,f.deck-.15,f.L*.501),
   new T.BoxGeometry(.37,.105,.024).translate(0,f.deck-.32,f.L*.504),
   new T.CylinderGeometry(f.r,f.r,.164,10).rotateZ(Math.PI/2),
   new T.PlaneGeometry(f.W*1.50,f.L*1.19).rotateX(-Math.PI/2)
  ];
  templates.set(f.id,faces);return faces;
 }
 function create(seed){
  const f=profiles[(seed+(Math.floor(seed/7)%3))%profiles.length];
  const geo=template(f),group=new T.Group();
  const c=colors[(seed*5+Math.floor(seed/5))%colors.length];
  if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.43,metalness:.23,side:T.DoubleSide}));
  function mesh(i,m,x=0,y=0,z=0){
   const o=new T.Mesh(geo[i],m);o.position.set(x,y,z);o.receiveShadow=i<6;group.add(o);return o;
  }
  mesh(0,materials.get(c));mesh(1,glass);mesh(2,trim);mesh(3,lampFront);const rear=mesh(4,lampBack);mesh(5,plate);
  for(const x of [-f.W*.448,f.W*.448])for(const z of [-f.L*.316,f.L*.305])mesh(6,trim,x,f.r,z);
  mesh(7,shadowMat,0,.026);
  group.visible=false;group.name='Tráfico · '+f.label;scene.add(group);
  group.userData.npc=f;group.userData.tail=rear;
  return group;
 }
 function lights(night){lampFront.emissiveIntensity=night?.73:0;lampBack.emissiveIntensity=night?.53:0;}
 function braking(group,on){group.userData.tail.material=on?lampStop:lampBack;}
 return {create,lights,braking,profiles};
})();
