/* Exterior only, original modeled representation. OSM w1488822152/194707932/
1488822153/194707914 and municipal page, with the dry pond in the comparison. */
const bellavistaSite=(()=>{
 const K=D.bella;if(!K||!K.spiral||!K.pond||!K.bridge)return null;
 const {spiral,pond,bank,bridge}=K,view=[1711.76,-.12],pondMid=[1656.7,61.3],parts=new Map();
 const world=(p,d=0)=>[p[0],heightAt(...p)+d,p[1]],M=(p,y)=>[p[0],y,p[1]];
 const lerp=(a,b,t)=>[mixR(a[0],b[0],t),mixR(a[1],b[1],t)];
 const move=(p,o,d)=>{const r=Math.hypot(p[0]-o[0],p[1]-o[1])||1;return [p[0]+(p[0]-o[0])*d/r,p[1]+(p[1]-o[1])*d/r];};
 function E(a,b){const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz)||1;return {a,b,L,dx:dx/L,dz:dz/L,nx:dz/L,nz:-dx/L};}
 function seg(q,max){let P=[q[0]];for(let i=1;i<q.length;i++){const a=q[i-1],b=q[i],n=Math.max(1,Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/max));for(let j=1;j<=n;j++)P.push(lerp(a,b,j/n));}return P;}
 function tri(c,a,b,d){if(!parts.has(c))parts.set(c,[]);parts.get(c).push(...a,...b,...d);}
 function quad(c,a,b,d,e){tri(c,a,b,d);tri(c,a,d,e);}
 function tess(a,b,d,c,lift,n){if(!n){tri(c,world(a,lift),world(b,lift),world(d,lift));return;}const ab=lerp(a,b,.5),ad=lerp(a,d,.5),bd=lerp(b,d,.5);for(const q of [[a,ab,ad],[ab,b,bd],[ad,bd,d],[ab,bd,ad]])tess(...q,c,lift,n-1);}
 function flat(q,c,d,n){for(const [i,j,k] of T.ShapeUtils.triangulateShape(q.map(([x,z])=>new T.Vector2(x,z)),[]))tess(q[i],q[j],q[k],c,d,n);}
 function ribbon(q,w,c){const P=seg(q,1.9);for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],e=E(a,b),off=(p,r)=>[p[0]+e.nx*r,p[1]+e.nz*r];quad(c,...[off(a,-w/2),off(b,-w/2),off(b,w/2),off(a,w/2)].map(p=>world(p,.10)));}}
 // The two visible rings are genuine volumes, not a tracing on the same heightfield.
 for(const i of [0,1]){
  const T=(i===0?zigurat.top:zigurat.mid),B=(i===0?zigurat.mid:zigurat.foot);
  for(let j=0;j<108;j++){
   const a=j*Math.PI/54,b=(j+1)*Math.PI/54,g=(zigurat.gate(i,a)+zigurat.gate(i,b))*.50;
   const A=zigurat.pt(zigurat.radius(i,a)+.06,a),D=zigurat.pt(zigurat.radius(i,b)+.06,b);
   const landA=heightAt(...zigurat.pt(zigurat.radius(i,a)+1.4,a)),landD=heightAt(...zigurat.pt(zigurat.radius(i,b)+1.4,b));
   const TA=T+.035,TD=T+.035;
   if(g<.41){
    const c=j%3===0?0x8c4d48:0x9a544e;
    quad(c,M(A,Math.min(landA-.12,B)),M(D,Math.min(landD-.12,B)),M(D,TD),M(A,TA));
    const Z=E(A,D);edgeBox(0x673c39,Z,Z.L*.5,(B+T)*.50,.022,.035,T-B,.056);
    quad(0xd0beb0,M(A,TA),M(D,TD),M(zigurat.pt(zigurat.radius(i,b)-.27,b),TD),M(zigurat.pt(zigurat.radius(i,a)-.27,a),TA));
   }
  }
 }
 const cap=Array.from({length:72},(_,i)=>{const a=i*Math.PI/36;return zigurat.pt(zigurat.radius(0,a)-.18,a);});
 flat(cap,0xcabda8,.034,3);
 for(let i=0;i<96;i++){
  const a=i*Math.PI/48,b=(i+1)*Math.PI/48,Oa=zigurat.pt(zigurat.radius(1,a)-.09,a),Ob=zigurat.pt(zigurat.radius(1,b)-.09,b),Ia=zigurat.pt(zigurat.radius(0,a)+1.78,a),Ib=zigurat.pt(zigurat.radius(0,b)+1.78,b);
  quad(0xc9baa4,world(Oa,.049),world(Ob,.049),world(Ib,.049),world(Ia,.049));
 }
 const rim=seg([...pond,pond[0]],2.25),inset=p=>move(p,pondMid,-1.67),edgeOut=p=>move(p,pondMid,.43);
 flat(pond.map(inset),0xc9baa1,.23,5);
 for(let i=1;i<rim.length;i++){
  const a=rim[i-1],b=rim[i];quad(0xddd8c6,world(edgeOut(a),.30),world(edgeOut(b),.30),world(inset(b),.245),world(inset(a),.245));
 }
 const bridgeA=bridge[0],bridgeB=bridge.at(-1),e=E(bridgeA,bridgeB);
 if(bank?.length){
  const chain=seg(bank,1.9);for(let i=1;i<chain.length;i++){
   const a=chain[i-1],b=chain[i],e=E(a,b),y=heightAt(...lerp(a,b,.5));
   quad(0x82725f,world(a,-.88),world(b,-.88),world(b,.34),world(a,.34));
   for(const f of [.15,.40,.65,.90])edgeBox(i%3?0x937557:0x7f664f,e,e.L*f,y-.23,0,e.L*.22,1.26,.105);
  }
 }
 ribbon([[1606.9,-29.81],[1607.83,-17.01],[1614.2,.25],[1621.94,13.43],[1631.04,22.07],[1640.77,28.27],[1645.94,30],bridgeA],2.65,0xc0ad8e);
 ribbon([bridgeB,[1687.03,48.66],[1693.84,63.41],[1708.4,68.85],[1729.33,70.22],[1746.69,67.65]],2.65,0xc0ad8e);

 const A=heightAt(...bridgeA),B=heightAt(...bridgeB);
 function bpt(u,w,h){const p=localPt(e,u,w);return M(p,(bellaBridge?bellaBridge.height(u/e.L):heightAt(...p)*.18+mixR(A,B,u/e.L)*.82+.19)+h);}
 for(let i=0;i<60;i++){
  const u=e.L*i/60,v=e.L*(i+1)/60,w=1.325;
  for(let k=0;k<6;k++){const a=mixR(-w,w,k/6),b=mixR(-w,w,(k+1)/6);
   quad(Math.floor(i/3)%2?0xa9a294:0xb1aba0,bpt(u,a,0),bpt(v,a,0),bpt(v,b,0),bpt(u,b,0));}
  for(const s of [-w,w]){
   quad(0x989d90,bpt(u,s,-.17),bpt(v,s,-.17),bpt(v,s,.03),bpt(u,s,.03));
   quad(0x646864,bpt(u,s,.90),bpt(v,s,.90),bpt(v,s,.967),bpt(u,s,.967));
   if(i%3===0)edgeBox(0x646864,e,u,bpt(u,s,.51)[1],s,.066,.98,.066);
  }
 }
 const treeCoords=(D.bella?.trees??[]).filter(([x,z])=>Math.hypot(x-view[0],z-view[1])>9.6&&!fundInside(x,z,pond));
 if(treeCoords.length){
  const treeObj=new T.Object3D(),v=new T.Color(),cap=new T.IcosahedronGeometry(1,2),stem=new T.CylinderGeometry(.075,.12,1,7);
  const trees=new T.InstancedMesh(cap,mat(0xffffff),treeCoords.length*5),trunks=new T.InstancedMesh(stem,mat(0x70644d),treeCoords.length);
  const palettes=[0x3f593c,0x4c6037,0x536d46,0x586840,0x637b50];
  for(const [i,[x,z,r]] of treeCoords.entries()){
   const seed=hashF(x*2.7+z*8.21),pine=seed>.56&&seed<.69,thin=seed>.91;
   const h=pine?r*1.52+2.30:thin?Math.max(3,r*2.40):r*1.08+1.79,base=heightAt(x,z);
   treeObj.position.set(x,base+h*.38,z);treeObj.scale.set(.6+r*.24,h*.78,.6+r*.24);treeObj.rotation.set(0,0,0);treeObj.updateMatrix();trunks.setMatrixAt(i,treeObj.matrix);
   for(let j=0;j<5;j++){
    const a=seed*6.28+j*2.4,s=j===0?.12:.49;
    treeObj.position.set(x+Math.sin(a)*r*(thin?.19:s),base+h*(thin?.36+j*.14:pine?.91:.68+.077*j),z+Math.cos(a)*r*(thin?.15:s));
    treeObj.scale.set(thin?r*.30:r*.64,thin?h*.23:pine?r*.35:r*.60,thin?r*.29:r*.61);treeObj.rotation.set(0,a,0);treeObj.updateMatrix();
    trees.setMatrixAt(i*5+j,treeObj.matrix);trees.setColorAt(i*5+j,v.setHex(palettes[(i+j)%palettes.length]));
   }
  }
  trunks.castShadow=true;trees.castShadow=true;trees.receiveShadow=true;scene.add(trunks,trees);
 }
 for(const [color,v] of parts)if(v.length)vertexMesh(v,3,[['position',3,0]],mat(color));
 return {treeCount:treeCoords.length,visit:[1626,96.2],look:[1681,33],lookout:view,lookoutLook:pondMid,pond,bridge:[bridgeA,bridgeB],publicExterior:true,wayId:'32683178'};
})();
