/* Rivas Oeste on-grade connectors: align paved ribbons to exact OSM traces.
 Heights are sampled from IGN; rail colors, islands and retaining finish use the reference photos. */
const oeste=(()=>{
 if(!D.oeste)return null;
 const pavement=[],deckPavement=[],deckStripes=[],deckEdges=[],deckBorders=[],edgeLines=[],stripes=[],borders=[],curbs=[],blue=[],island=[],hatch=[],asphalt=mat(0x535b61),white=mat(0xe3e1cf);
 function f(q,z){return q.map(([x,v])=>[x,heightAt(x,v)+z,v]);}
 function flat(q,z,arr){const pts=f(q,z),tt=T.ShapeUtils.triangulateShape(q.map(([x,z])=>new T.Vector2(x,z)),[]);for(const t of tt)for(const i of t)arr.push(...pts[i]);}
 function cutAt(x,z){return outsideCut(x,z);}
 function grade(a,group){
 if(group==="service")return heightAt(...a);
  const [x,z]=a;
  const b=nearestRoute(overpass,x,z);
  if(b.s>7&&b.s<overpass.total-.02&&b.dist<overpass.width*.50+5.0){
   const ground=heightAt(x,z),deck=atRoute(overpass,b.s,b.side).y-.19;
   const blend=1-smoothN(Math.max(0,b.dist-overpass.width*.5)/5.0);
   return Math.max(ground,mixR(ground,deck,blend));
  }
  return heightAt(x,z);
 }
 function road(id,q,n,one,group){
  if(q.length<2)return;
  // Bridges are an independent physical surface, not another road painted over the A3.
  if(id==='320826408')return;
  const {total,sample}=surfaceRoute(q),half=n*1.63+(group==='round'?.45:.60);
  const a=(s,v,h)=>{
   const [X,Z]=sample(s,v);
   // Exact adjacent OSM way 480076347 ends at this point; bridge the
   // tiny change of direction/width/height in the newly restored prefix.
   // Preserve the original mesh from station 12m onward.
   if(id==='246343657'&&s<12){
    const c=sample(s,0),J=q[0],P=[-536.62,-54.99],dx=J[0]-P[0],dz=J[1]-P[1],L=Math.hypot(dx,dz),f=smoothN(s/12),t=.30*(1-smoothN(s/2));
    const w=4.205/half,x=mixR(c[0]+v*dz/L*w,X,f)-dx/L*t,z=mixR(c[1]-v*dx/L*w,Z,f)-dz/L*t;
    return [x,grade([x,z],group)+h-.144*(1-f),z];
   }
   if(id==='32195026'&&s>total-10){
       const t=smoothN((s-(total-10))/10),c=sample(s,0),b=atRoute(overpass,0,-v*overpass.width/(half*2));
       const u=mixR(X,c[0]+b.x-q.at(-1)[0],t),w=mixR(Z,c[1]+b.z-q.at(-1)[1],t);
       return [u,mixR(grade([u,w],group)+h,b.y+h-.17,t),w];
   }
   return [X,grade([X,Z],group)+h,Z];
  };
  const strip=(dest,s,e,lo,hi,h)=>{
  const points=[a(s,lo,h),a(e,lo,h),a(e,hi,h),a(s,hi,h)],merge=group==='cityUp'||group==='cityDown';
  if(merge){
   const center=sample((s+e)*.5,(lo+hi)*.5),b=nearestRoute(overpass,...center);
   if(b.s>overpass.end-.05&&b.s<overpass.total-.02&&b.dist<overpass.width*.5-.10){if(dest!==pavement)return;for(const p of points){const n=nearestRoute(overpass,p[0],p[2]);if(n.s>overpass.end-.05&&n.s<overpass.total-.02&&n.dist<overpass.width*.5)p[1]=Math.min(p[1],atRoute(overpass,n.s,n.side).y-.025);}}
  }
  quadTo(dest,...points);
  };
  const deck=group==='round';
  const pav=deck?deckPavement:pavement,el=deck?deckEdges:edgeLines,st=deck?deckStripes:stripes,bd=deck?deckBorders:borders;
  const guard=group==='loopIn'||group==='loopOut'||id==='32195026'||id==='48244105';
  const dd=.92,cross=Math.ceil(half*2/1.05);
  for(let i=0,d=0;d<total;i++,d=i*dd){
   const e=Math.min(total,d+dd),p=sample((d+e)*.5);
   if((p[0]<-460&&id!=='246343657')||p[0]>25||p[1]<-28||p[1]>540)continue;
   if(cutAt(...p)&&['cityUp','cityDown','eastOuter','southLink'].includes(group))continue;
   for(let j=0;j<cross;j++)strip(pav,d,e,mixR(-half,half,j/cross),mixR(-half,half,(j+1)/cross),.17);
   for(const v of [-half+.19,half-.19]){
    const a=sample((d+e)*.5,v),road=nearCorridors(a[0],a[1],-.29);
    if(road.some(([e])=>e.id!==id))continue;
    strip(el,d,e,v-.065,v+.065,.206);
   }
   for(let j=1;j<n;j++){
    const side=(j-n*.50)*3.27;
    if((!one&&j===Math.floor(n/2))||d%9.45<4.1)strip(st,d,e,side-.072,side+.072,.207);
   }
   for(const k of [-1,1]){
    const s=k*half,lo=Math.min(s,s+k*.39),hi=Math.max(s,s+k*.39);
    if(!nearCorridors(...sample((d+e)*.5, (lo+hi)*.5),-.24).some(([e])=>e.id!==id))strip(bd,d,e,lo,hi,.123);
    if(group==='round'||group==='cityUp'||group==='eastOuter'){const l=a(d,s+.08*k,.13),r=a(e,s+.08*k,.13);quadTo(curbs,l,r,[r[0],r[1]+.11,r[2]],[l[0],l[1]+.11,l[2]]);}
    if(guard&&(k===1||group==='westTie')&&d>3&&(d<total-5||id==="32195026")){
     const u=a(d,s+k*.57,.76),v=a(e,s+k*.57,.76),lo=a(d,s+k*.57,.61),hi=a(e,s+k*.57,.61);
     const U=[u[0],u[2]],V=[v[0],v[2]];
     if(Array.from({length:7},(_,i)=>[mixR(U[0],V[0],i/6),mixR(U[1],V[1],i/6)]).some(([x,z])=>nearCorridors(x,z,.24).length))continue;
     auditRail(U,V,true);
     quadTo(blue,lo,hi,v,u);
     if(i%5===0)axisBatch811.queue('oeste-post',...a(d,s+k*.57,.09),...u,.061,.070,mat(0x687a80));
    }
   }
  }
 }
 for(const [g,rows] of Object.entries(D.oeste))for(const [id,q,n,one] of rows)road(id,q,n,one,g);
 axisBatch811.flush();
 // Colored median pockets at the curved ramp, following the aerial wedges; not driveable decks.
 const patches=[
  [[-320,385],[-303,385],[-291,376],[-285,362],[-290,351],[-310,322],[-335,302],[-365,289],[-353,321],[-340,354]],
  [[-319,179],[-301,166],[-288,157],[-271,152],[-281,173],[-295,188],[-307,193]],
  [[-252,96],[-248,91],[-244,79],[-246,75],[-255,87],[-260,101]],
  [[-244,48],[-249,54],[-248,66],[-261,91],[-260,73],[-251,50]],
  [[-267,149],[-277,164],[-293,181],[-263,168],[-252,149]],
  [[-154,5],[-147,4],[-109,-2],[-121,1],[-142,9]]
 ];
 // Only the broad landscaped inside of the hairpin is paved as soil; narrow tips are hatching and kerbs.
 const raw=patches[0]; flat(raw,.050,island);
 const q=[[-300,161],[-292,154],[-286,148],[-289,154],[-295,162],[-299,165]];
 for(let i=0;i<5;i++){
  const t=(i+1)/6,lo=fundMix(q[0],q[2],t),hi=fundMix(q[5],q[3],t);
  const [x,z]=lo,[x1,z1]=hi;flat([[x,z],[x1,z1],[x1+.31,z1+.18],[x+.31,z+.18]],.118,hatch);
 }
 for(let i=1;i<patches.length;i++){
  const P=patches[i],xs=P.map(p=>p[0]),zs=P.map(p=>p[1]);
  for(let j=0;j<7;j++){
   const x=mixR(Math.min(...xs),Math.max(...xs),hashF(i*72+j*4.4)),z=mixR(Math.min(...zs),Math.max(...zs),hashF(i*36+j*2.7));
   if(!fundInside(x,z,P)||cutAt(x,z))continue;
   const o=new T.Mesh(new T.IcosahedronGeometry(.39+hashF(i*9+j)*.31,1),mat(j%2?0x756535:0x858052));
   o.scale.y=.61;o.position.set(x,heightAt(x,z)+.29,z);scene.add(o);
  }
 }
 for(const [dest,m] of [[island,mat(0xab9270)],[pavement,asphalt],[borders,mat(0xadab9e)],[edgeLines,white],[stripes,white],[hatch,white],[curbs,mat(0xc3b9a2)],[blue,mat(0x667c86)]]){
  if(dest.length){const M=m.clone();if(dest!==blue&&dest!==curbs)clipTunnelMaterial(M);const mesh=fromTriangles(dest,M);mesh.castShadow=dest===blue;}
 }
 for(const [arr,m] of [[deckPavement,asphalt],[deckStripes,white],[deckEdges,white],[deckBorders,mat(0xadab9e)]]){
  if(arr.length)fromTriangles(arr,m).castShadow=false;
 }
 // Approach lamp heads are set back from the shoulders and bracket the main bends.
 for(const [x,z,dx,dz] of [[-386,329,1,-1],[-361,371,1,-1],[-301,401,0,-1],[-276,359,-1,.3],[-379,244,-1,.2],[-351,202,0,-1],[-324,185,0,-1],[-291,160,.3,-1],[-249,87,1,0],[-222,67,-1,-1],[-172,44,-1,-1],[-160,4,0,1]]){
  const n=nearestRoute(overpass,x,z);
  if(n.dist<overpass.width*.5+.32&&n.s>0&&n.s<overpass.total)continue;
  if(nearCorridors(x,z,.38).length)continue;
  const Y=heightAt(x,z); axisBox(x,Y,z,x,Y+7.6,z,.13,.13,mat(0x7d8380));
  const P=[x+dx*1.18,Y+8.08,z+dz*1.18];
  axisBox(x,Y+7.52,z,...P,.087,.089,mat(0x7d8380));
  axisBox(...P,P[0]+dx*.51,P[1]-.08,P[2]+dz*.51,.20,.27,mat(0xa6aa9f));
 }
 return {ways:Object.values(D.oeste).flat().length,loop:D.oeste.loopIn.at(-1)[1],profile:'Rivas Oeste'};
})();
