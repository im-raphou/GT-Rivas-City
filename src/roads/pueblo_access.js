/* A-3 PK19, Rivas Este. OSM 30111327 at layer -1 between the exact two ramp mouths.
   Heights are estimated for the game from local IGN MDT05 and the existing terrain datum.
   The motorways and slip roads remain at ground/upper level. This is not a road viaduct. */
const puebloLevels=(()=>{
 const mouthW=[2298.01,3255.98],mouthE=[2335.25,3219.77];
 const q=[[2265.94,3285.05],[2271.03,3280.97],[2275.46,3277.32],[2282.63,3270.85],[2290.01,3263.75],mouthW,mouthE,
 [2340.77,3213.89],[2346.60,3206.72],[2349.78,3201.74],[2352.29,3194.87],[2353.48,3189.18],[2353.73,3183.58]];
 const roadW=7.20, spanW=10.60, mid={id:'puebloPk19',bounds:[2251,3167,2367,3300],osm:'30111327'};
 const r=makeRoute({q,cover:[mouthW,mouthE],width:spanW},mid.id);
 r.puebloDeck=true;Object.assign(r,mid);routeById[r.id]=r;
 const ground0=heightAt(...q[0])+.035,ground1=heightAt(...q.at(-1))+.035;
 // A floor estimate of 534.0–534.2 m allows the 25 m terrain/upper roads to stay undisturbed.
 const L=534.08-H.origin,E=534.18-H.origin;
 const floorAt=s=>s<r.start?mixR(ground0,L,smoothN(s/r.start)):s>r.end?
   mixR(E,ground1,smoothN((s-r.end)/(r.total-r.end))):mixR(L,E,(s-r.start)/(r.end-r.start));
 const covered=s=>s>=r.start&&s<=r.end;
 function at(_,s,side=0){s=clampN(s,0,r.total);const p=planAt(r,s),a=planAt(r,s-.42),b=planAt(r,s+.42);
  const d=Math.hypot(b.x-a.x,b.z-a.z)||1,dx=(b.x-a.x)/d,dz=(b.z-a.z)/d;
  return {...p,x:p.x-dz*side,z:p.z+dx*side,dx,dz,y:floorAt(s)+.05*clampN((Math.abs(side)-roadW*.5)/.52,0,1),side,covered:covered(s)};
 }
 const inBox=(x,z)=>x>2251&&x<2367&&z>3167&&z<3300;
 const ends=[planAt(r,0),planAt(r,r.total)];
 function entry(x,z,layer,currentY,radius,from){
  const on=layer===r.id;
  if((layer!=='ground'&&!on)||!inBox(x,z))return null;
  const hs=nearestRoute(r,x,z),d=at(r,hs.s,hs.side),[a,b]=ends;
  const aw=(x-a.x)*a.dx+(z-a.z)*a.dz,be=(x-b.x)*b.dx+(z-b.z)*b.dz;
  if(on&&(aw<-.07||be>.07)){
   const y=heightAt(x,z)+curbGrid.rise(x,z);
   return Math.abs(y-currentY)<.90?{layer:'ground',y,hit:null}:null;
  }
  if(hs.dist>(radius>=.55?roadW:spanW)*.5-radius-.035||aw<-.07||be>.07)return null;
  if(on)return {layer:r.id,y:d.y,hit:hs};
  const u=from?(x-from[0])*d.dx+(z-from[1])*d.dz:0;
  if((hs.s<=3.35&&u>0||hs.s>=r.total-3.35&&u<0)&&Math.abs(currentY-d.y)<.8)return {layer:r.id,y:d.y,hit:hs};
  return null;
 }
 function ownsGround(x,z){
  if(!inBox(x,z))return false;
  const m=nearestRoute(r,x,z);
  return m.s>.12&&m.s<r.total-.12&&!covered(m.s)&&m.dist<spanW*.5-.035;
 }
 // Cut only the open approaches; motorway/connector lanes over the span remain intact.
 const points=[...r.dist], cut=points.slice(1).flatMap((b,i)=>{
  const a=points[i];if(covered((a+b)*.5))return [];
  const c=planAt(r,a),d=planAt(r,b);
  return [[c.x,c.z,d.x,d.z]];
 });
 const glsl=varName=>'if('+varName+'.x>2251.&&'+varName+'.x<2367.&&'+varName+'.y>3167.&&'+varName+'.y<3300.){'+cut.map(([a,b,c,d],i)=>{
  const m=v=>v.toFixed(5);
  return `vec2 pa${i}=vec2(${m(a)},${m(b)}),pb${i}=vec2(${m(c)},${m(d)}),pv${i}=pb${i}-pa${i};float pu${i}=dot(${varName}-pa${i},pv${i})/dot(pv${i},pv${i}); if(pu${i}>-.025&&pu${i}<1.025&&length(${varName}-pa${i}-pu${i}*pv${i})<${(spanW*.5-.025).toFixed(3)}) discard;`;
 }).join('')+'}';
 const palette={asphalt:0x555b64,wall:0x9b9b93,roof:0x71726e,walk:0xb8b3a5,line:0xd9d8c6,light:0xdac6a0};
 const verts=Object.fromEntries(Object.keys(palette).map(k=>[k,[]]));
 const vv=(s,v,y)=>{
  const p=at(r,s,v);return [p.x,p.y+y,p.z];
 };
 const flat=(k,a,b,c,d,y)=>quad(k,vv(a,c,y),vv(b,c,y),vv(b,d,y),vv(a,d,y));
 const quad=(k,a,b,c,d)=>verts[k].push(...a,...b,...c,...a,...c,...d);
 const lip=(s,v)=>{
  const p=at(r,s,v);return [p.x,heightAt(p.x,p.z)+.065,p.z];
 };
 const underTop=(s,v)=>{
  const p=at(r,s,v),roof=Math.max(p.y+3.90,heightAt(p.x,p.z)-.39);
  return [p.x,roof,p.z];
 };
 let clearance=Infinity;
 const stations=[...new Set([...r.dist,...Array.from({length:Math.ceil(r.total/.75)},(_,i)=>i*.75),r.total])].sort((a,b)=>a-b);
 for(let i=1;i<stations.length;i++){
  const a=stations[i-1],b=stations[i],s=(a+b)*.5,under=covered(s);
  flat('asphalt',a,b,-roadW*.5,roadW*.5,.030);
  if(s%8<3.8)flat('line',a,b,-.058,.058,.045);
  for(const sign of [-1,1]){
   const w=sign*spanW*.5,v=sign*roadW*.5;
   flat('walk',a,b,v,w,.053);
   const p=under?underTop(a,w):lip(a,w),z=under?underTop(b,w):lip(b,w);
   quad('wall',vv(a,w,.031),vv(b,w,.031),z,p);
   flat('line',a,b,sign*(roadW*.5-.18),sign*(roadW*.5-.24),.049);
   if(under&&s%9<.80)quad('light',underTop(a,w-sign*.20),underTop(b,w-sign*.20),underTop(b,w-sign*.54),underTop(a,w-sign*.54));
  }
  if(under){
   for(const v of [-spanW*.5,0,spanW*.5])clearance=Math.min(clearance,underTop(s,v)[1]-at(r,s,v).y);
   quad('roof',underTop(a,-spanW*.5),underTop(b,-spanW*.5),underTop(b,spanW*.5),underTop(a,spanW*.5));
  }
 }
 for(const [k,c] of Object.entries(palette)){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts[k],3));g.computeVertexNormals();
  const material=new T.MeshStandardMaterial({color:c,side:T.DoubleSide,roughness:.93,emissive:k==='light'?0xb59e69:0x000000,emissiveIntensity:k==='light'?.85:0});
  const m=new T.Mesh(g,material);m.name='PK19 '+k;m.receiveShadow=true;m.castShadow=k==='wall'||k==='roof';scene.add(m);
 }
 return {id:r.id,r,at,entry,ownsGround,glsl,shaderCuts367:cut.map(q=>q.map(v=>Number(v.toFixed(5)))),audit:{osm:r.osm,actualSpanM:Math.round((r.end-r.start)*100)/100,modeledClearanceM:Math.round(clearance*100)/100,totalApproachesM:Math.round(r.total*100)/100,mouthW,mouthE}};
})();
