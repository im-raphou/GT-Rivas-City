const AmbientTraffic=(()=>{
 const circuits=TRAFFIC||[],colors=[0x239193,0xb7b8b0,0x344337,0x4c6b89,0xcc6c45,0x8e3839,0xc0ad8e,0x5d5c61];
 const materials=new Map(),vehicles=[];
 const surfaceShadow=document.createElement('canvas');surfaceShadow.width=surfaceShadow.height=64;
 const sg=surfaceShadow.getContext('2d'),grad=sg.createRadialGradient(32,32,1,32,32,31);
 grad.addColorStop(0,'rgba(22,25,24,.35)');grad.addColorStop(.60,'rgba(23,25,24,.19)');grad.addColorStop(1,'rgba(22,25,24,0)');sg.fillStyle=grad;sg.fillRect(0,0,64,64);
 const shadowTex=new T.CanvasTexture(surfaceShadow),shadowMat=new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
 const glass=new T.MeshStandardMaterial({color:0x42565b,roughness:.36,metalness:.13});
 const lampFront=new T.MeshStandardMaterial({color:0xe5e8df,emissive:0xffe6c6,emissiveIntensity:0});
 const lampBack=new T.MeshStandardMaterial({color:0xa33132,emissive:0xd43f36,emissiveIntensity:0});
 const wheels=new T.CylinderGeometry(.30,.30,.15,9),rubber=mat(0x252928),trim=mat(0x333739),white=mat(0xe5e3d8);
 let enabled=true,lastNight=null;
 const wrap=(u,t)=>((u%t)+t)%t;
 function curve(c,d){
  const u=wrap(d,c.total),p=c.points,l=c.s;let i=0,j=l.length-1;
  while(i+1<j){const m=(i+j)>>1;if(l[m]<=u)i=m;else j=m;}
  const f=(u-l[i])/(l[i+1]-l[i]);return [mixR(p[i][0],p[i+1][0],f),mixR(p[i][1],p[i+1][1],f)];
 }
 function position(c,d,offset=1.38){
  const p=curve(c,d),before=curve(c,d-2.2),after=curve(c,d+2.2);
  const a=after[0]-before[0],b=after[1]-before[1],L=Math.hypot(a,b)||1;
  const dx=a/L,dz=b/L,x=p[0]-dz*offset,z=p[1]+dx*offset;
  return {x,z,dx,dz,y:heightAt(x,z)};
 }
 // Nominal simulator targets by OSM class, not posted limits (km/h).
 const classKmh={living_street:16,service:17,unclassified:29,residential:29,tertiary:35,secondary:43,primary:46};
 const edgeKey=(a,b)=>{const u=a.join(','),v=b.join(',');return u<v?u+'|'+v:v+'|'+u;};
 const mappedClass=new Map();
 for(const [q,,kind] of D.r||[])if(classKmh[kind])for(let i=1;i<q.length;i++)mappedClass.set(edgeKey(q[i-1],q[i]),kind);
 const pace=(actual,target,dt,accel,brake)=>actual+Math.max(-brake*dt,Math.min(accel*dt,target-actual));
 function follow(gap,leader,actual,stand,time,comfortable){
  const closing=Math.max(0,actual-leader),desired=stand+leader*time+closing*.35;
  return Math.sqrt(Math.max(0,leader*leader+2*comfortable*(gap-desired)));
 }
 function streetSegment(c,u){let l=0,h=c.s.length-1;u=wrap(u,c.total);while(l+1<h){const m=(l+h)>>1;if(c.s[m]<=u)l=m;else h=m;}return l;}
 function prepareStreet(c){
  c.kind=c.points.slice(1).map((b,j)=>mappedClass.get(edgeKey(c.points[j],b))||'unclassified');c.limit=c.kind.map(k=>classKmh[k]/3.6);c.turns=[];
  for(let i=0;i<c.s.length-1;i++){
   const u=c.s[i],a=curve(c,u-4),b=curve(c,u),d=curve(c,u+4),v=[b[0]-a[0],b[1]-a[1]],w=[d[0]-b[0],d[1]-b[1]],norm=Math.hypot(...v)*Math.hypot(...w);
   if(norm<.2)continue;const theta=Math.acos(Math.max(-1,Math.min(1,(v[0]*w[0]+v[1]*w[1])/norm)));
   if(theta>.16)c.turns.push([u,Math.max(3,Math.min(12.5,Math.sqrt(4.5/theta)))]);
  }
 }
 function streetTarget(v){
  const c=v.c,i=streetSegment(c,v.s);let top=c.limit[i]*v.bias;
  for(let j=1;j<=c.limit.length;j++){const k=(i+j)%c.limit.length,d=wrap(c.s[k]-v.s,c.total);if(d>45)break;top=Math.min(top,Math.sqrt((c.limit[k]*v.bias)**2+2*2.35*d));}
  for(const [at,cap] of c.turns){const f=wrap(at-v.s,c.total);if(f<45||f>c.total-2.5)top=Math.min(top,Math.sqrt(cap*cap+2*2.35*Math.max(0,(f>c.total-2.5?0:f)-1.5)));}
  return top;
 }
 function streetMotion(dt,activeCars,player){
  const n=Math.max(1,Math.ceil(dt/.05)),h=dt/n;
  for(let k=0;k<n;k++){
   for(const v of activeCars){
    const c=v.c,p=v.p,a=v.ahead,gap=wrap(a.s-v.s,c.total);let target=Math.min(streetTarget(v),follow(gap,a.v,v.v,6.65,1.35,2.4));
    const dx=player.x-p.x,dz=player.z-p.z,forward=dx*p.dx+dz*p.dz,side=Math.abs(-dx*p.dz+dz*p.dx);
    if(Math.abs(player.y-p.y)<2.05&&forward>0&&forward<35&&side<2.35){const approach=position(c,v.s+forward);if(Math.hypot(player.x-approach.x,player.z-approach.z)<2.9)target=Math.min(target,follow(forward,0,v.v,5.25,0,2.65));}
    const next=pace(v.v,target,h,1.75,4.55),plan=(v.v+next)*.5*h,ds=Math.min(plan,Math.max(0,gap-5.3+a.v*h));
    v.nextS=wrap(v.s+ds,c.total);v.nextV=h>0&&ds<plan?Math.min(next,ds/h):next;
   }
   for(const v of activeCars){v.s=v.nextS;v.v=v.nextV;v.p=position(v.c,v.s);}
  }
 }
 function makeBody(i){
  const g=new T.Group(),pick=colors[i%colors.length];let body=materials.get(pick);
  if(!body){body=new T.MeshStandardMaterial({color:pick,roughness:.36,metalness:.20});materials.set(pick,body);}
  const van=i%7===5,low=i%5===3;const L=van?4.65:low?4.09:3.87,h=van?1.69:low?1.25:1.41;
  function box(w,h,d,x,y,z,m){const obj=new T.Mesh(new T.BoxGeometry(w,h,d),m);obj.position.set(x,y,z);obj.receiveShadow=true;g.add(obj);return obj;}
  box(1.71,.55,L,0,.61,0,body);
  box(1.77,.14,L*.985,0,.36,0,trim);
  box(1.49,.38,L*(van?.60:.48),0,h-.23,.22,glass);
  box(1.47,.085,L*(van?.61:.47),0,h-.02,.22,body);
  box(1.55,.19,L*.218,0,.84,-L*.38,body);
  if(van){box(1.48,.65,L*.37,0,1.30,L*.25,body);}
  for(const x of [-.67,.67]){
   box(.30,.12,.038,x,.73,-L*.501,lampFront);box(.33,.10,.036,x,.68,L*.502,lampBack);
  }
  box(.36,.09,.024,0,.54,L*.508,white);
  for(const x of [-.81,.81])for(const z of [-L*.31,L*.30]){
   const w=new T.Mesh(wheels,rubber);w.rotation.z=Math.PI/2;w.position.set(x,.31,z);g.add(w);
  }
  const shade=new T.Mesh(new T.PlaneGeometry(2.85,L+1.05),shadowMat);shade.rotation.x=-Math.PI/2;shade.position.y=.024;g.add(shade);
  g.visible=false;scene.add(g);return g;
 }
 for(let r=0;r<circuits.length;r++){
  const c=circuits[r];c.s=[0];for(let i=1;i<c.points.length;i++)c.s.push(c.s.at(-1)+projected(c.points[i-1],c.points[i]));
  c.total=c.s.at(-1);prepareStreet(c);const ring=[];
  const xs=c.points.map(p=>p[0]),zs=c.points.map(p=>p[1]);c.box=[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)];
  const count=Number.isInteger(c.count)?Math.max(3,Math.min(12,c.count)):6+r%2;
  for(let i=0;i<count;i++){
   const distance=c.total*(i+(r===0?.34:.24))/(count+.13);
   const p=position(c,distance),body=makeBody(r*8+i);
   const v={c,s:distance,v:0,bias:[.79,.88,.92,.84,.96,.89,.93][(i+r)%7],p,body};
   vehicles.push(v);ring.push(v);
  }
  for(let i=0;i<ring.length;i++)ring[i].ahead=ring[(i+1)%ring.length];
 }
 /*A3_TRAFFIC*/
 function toggle(flag){
  enabled=flag;if(!flag)for(const v of vehicles)v.body.visible=false;
  return enabled;
 }
 function status(){return {on:enabled,circuits:circuits.length,a3:motorwayStatus(),count:vehicles.length,visible:vehicles.filter(v=>v.body.visible).length,moving:vehicles.filter(v=>v.v>.5&&v.body.visible).length};}
 function nearDistrict(c,x,z){return x>=c.box[0]-300&&x<=c.box[2]+300&&z>=c.box[1]-300&&z<=c.box[3]+300;}
 function update(dt,view,player,options={}){
  if(!enabled)return false;
  const live=options.live!==false,shown=options.night;
  if(shown!==lastNight){lampFront.emissiveIntensity=shown?.73:0;lampBack.emissiveIntensity=shown?.6:0;lastNight=shown;}
  let drawn=motorwayUpdate(dt,view,player,live);
  const circleLimit=(touch?165:290)**2;
  const city=vehicles.filter(v=>!v.motor&&nearDistrict(v.c,view.position.x,view.position.z));
  for(const v of vehicles)if(!v.motor)v.body.visible=false;
  if(live)streetMotion(dt,city,player);
  for(const v of city){
   const p=v.p,res=(p.x-view.position.x)**2+(p.z-view.position.z)**2<=circleLimit;
   v.body.visible=res;
   if(res){v.body.position.set(p.x,p.y,p.z);v.body.rotation.y=forwardYaw(p.dx,p.dz);drawn||=live&&v.v>.085;}
  }
  return drawn;
 }
 // The same hull used for impact and for leaving an existing overlap.
 function contact(x,y,z,heading){
  if(!enabled)return {depth:0,x:0,z:0};
  const u=[-Math.sin(heading),-Math.cos(heading)],v=[-u[1],u[0]];
  let best={depth:0,x:0,z:0};
  for(const a of vehicles){
   const p=a.p;if(!a.body.visible||Math.abs(y-p.y)>1.65||Math.abs(x-p.x)>5||Math.abs(z-p.z)>5)continue;
   const d=[x-p.x,z-p.z],f=[p.dx,p.dz],h=[-f[1],f[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
   let gap=99,dx=0,dz=0;
   for(const axis of [u,v,f,h]){
    const q=dot(d,axis),depth=1.69*Math.abs(dot(f,axis))+.78*Math.abs(dot(h,axis))+1.36*Math.abs(dot(u,axis))+.73*Math.abs(dot(v,axis))-Math.abs(q);
    if(depth<gap){gap=depth;const k=q<0?-1:1;dx=axis[0]*k;dz=axis[1]*k;}
    if(gap<=0)break;
   }
   if(gap>best.depth)best={depth:gap,x:dx,z:dz};
  }
  return best;
 }
 function blocksPoint(x,y,z){
  return contact(x,y,z,0).depth>.001;
 }

 return {toggle,status,update,blocksPoint,contact};
})();
