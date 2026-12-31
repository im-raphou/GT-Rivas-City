/* Reference: municipal image of Aigües Tortes courts, 2018, and IGN.
   Original simplified equipment. No inferred access, no school interior.
   Reuse terrain ground for grounding; fence panels are decorative in this
   version (no unverified gate layout or physical route modifications). */
const santaMartaEquipment=(()=>{
 const S=santaMartaGround,C=santaMartaData.courts,parts=[],posts=[];
 const interp=(q,u,v)=>fundMix(fundMix(q[0],q[1],u),fundMix(q[3],q[2],u),v);
 const V=(p,dy=0)=>new T.Vector3(p[0],S.ground(...p)+.071+dy,p[1]);
 const xAxis=new T.Vector3(0,1,0), boxGeometry=new T.BoxGeometry(1,1,1);
 const mats={metal:0x727d84,white:0xe1e1dc,board:0xb8c1be,rim:0xc46b32,net:0xc6cdc8};
 const buckets={};for(const k of Object.keys(mats))buckets[k]=[];
 const obj=new T.Object3D();
 function rod(k,a,b,w,d=w){
  const dir=b.clone().sub(a),L=dir.length();if(L<.01)return;
  obj.position.copy(a).add(b).multiplyScalar(.5);obj.quaternion.setFromUnitVectors(xAxis,dir.normalize());obj.scale.set(w,L,d);obj.updateMatrix();
  buckets[k].push(obj.matrix.clone());
 }
 function plank(k,p,y,w,h,d,yaw){
  obj.position.copy(V(p,y));obj.rotation.set(0,yaw,0);obj.scale.set(w,h,d);obj.updateMatrix();buckets[k].push(obj.matrix.clone());
 }
 function valid(p){return S.ground(...p)!=null&&clear(...p,true)&&!S.roadMask(...p)&&!outsideCut(...p);}
 for(const reverse of [false,true]){
  const q=C.football,u=reverse?.94:.06,front=interp(q,u,.5),back=interp(q,reverse?.966:.034,.5);
  const a=interp(q,u,.425),b=interp(q,u,.575),c=interp(q,reverse?.966:.034,.425),d=interp(q,reverse?.966:.034,.575);
  if(![a,b,c,d,front,back].every(valid))continue;
  const y=2.0;
  rod('white',V(a),V(a,y),.085);rod('white',V(b),V(b,y),.085);rod('white',V(a,y),V(b,y),.085);
  rod('metal',V(c),V(c,y*.78),.045);rod('metal',V(d),V(d,y*.78),.045);rod('metal',V(a,y),V(c,y*.78),.045);rod('metal',V(b,y),V(d,y*.78),.045);rod('metal',V(c,y*.78),V(d,y*.78),.045);
  // A light net of line segments, not dense meshes for each stitch.
  for(let i=0;i<=12;i++){const t=i/12,p=fundMix(a,b,t),r=fundMix(c,d,t);rod('net',V(p,y),V(r,y*.78),.011);rod('net',V(r),V(r,y*.78),.011);}
  for(let i=1;i<=7;i++){const t=i/7;rod('net',V(c,y*.78*t),V(d,y*.78*t),.011);}
  parts.push({kind:'goal',ground:front});
 }
 for(const reverse of [false,true]){
  const q=C.basketball,base=interp(q,reverse?.963:.037,.5),ring=interp(q,reverse?.899:.101,.5);
  const left=interp(q,reverse?.914:.086,.44),right=interp(q,reverse?.914:.086,.56);
  if(![base,ring,left,right].every(valid))continue;
  const yaw=Math.atan2(right[0]-left[0],right[1]-left[1])+Math.PI/2;
  rod('metal',V(base),V(base,3.55),.14);
  rod('metal',V(base,3.46),V(ring,3.15),.085);
  const board=fundMix(base,ring,.6);plank('board',board,3.48,1.58,.98,.08,yaw);
  const center=V(ring,3.05);
  for(let i=0;i<24;i++){
   const a=i/24*Math.PI*2,b=(i+1)/24*Math.PI*2,p=center.clone().add(new T.Vector3(.225*Math.cos(a),0,.225*Math.sin(a))),r=center.clone().add(new T.Vector3(.225*Math.cos(b),0,.225*Math.sin(b)));
   rod('rim',p,r,.018);
   if(i%3===0)rod('net',p,center.clone().add(new T.Vector3(.14*Math.cos(a),-.32,.14*Math.sin(a))),.01);
  }
  parts.push({kind:'hoop',ground:base});
 }
 // Representative high steel panels along the observed long sidelines.
 // Leave ends unspecified; the real gate configuration is not reconstructed.
 for(const q of Object.values(C))for(const v of [.005,.995]){
  const a=interp(q,.02,v),b=interp(q,.98,v),L=projected(a,b),N=Math.ceil(L/2.5);
  for(let i=0;i<N;i++){
   const p=fundMix(a,b,i/N),r=fundMix(a,b,(i+1)/N),m=fundMix(p,r,.5);
   if(![p,r,m].every(valid)||S.walkMask(...m))continue;
   for(const h of [.07,1.34,2.7])rod('metal',V(p,h),V(r,h),.045);
   rod('metal',V(p),V(p,2.7),.065);
   if(i===N-1)rod('metal',V(r),V(r,2.7),.065);
   const count=Math.ceil(projected(p,r)/.16);
   for(let j=1;j<count;j++){const v=fundMix(p,r,j/count);rod('metal',V(v,.09),V(v,2.69),.024);}
   posts.push({a:p,b:r});
  }
 }
 const meshes={};for(const [k,rows] of Object.entries(buckets)){
  if(!rows.length)continue;
  const m=new T.InstancedMesh(boxGeometry,new T.MeshStandardMaterial({color:mats[k],roughness:.88}),rows.length);
  m.name='Santa Marta · equipo '+k;rows.forEach((v,i)=>m.setMatrixAt(i,v));m.computeBoundingSphere();m.castShadow=k!=='net';m.receiveShadow=true;scene.add(m);meshes[k]=m;
 }
 return {parts,posts,meshes,...(globalThis.__RIVAS_QA===true?{valid}:{}),count:Object.fromEntries(Object.entries(buckets).map(([k,v])=>[k,v.length]))};
})();

if(globalThis.__RIVAS_QA!==true){delete santaMartaGround.ground;delete santaMartaGround.roadMask;delete santaMartaGround.walkMask;}
